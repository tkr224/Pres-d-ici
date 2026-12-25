// Teste les vraies fonctions SQL sur une base locale (voir README, « Tests »).
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';

const URL_BASE = process.env.BASE_TEST || 'postgres://postgres@localhost:5544/test';
const db = new pg.Client({ connectionString: URL_BASE });
const q = async (s, v) => (await db.query(s, v)).rows;
const ids = {};
// exécute une requête comme le ferait le téléphone de quelqu'un
async function comme(qui, sql, v = []) {
  await db.query('begin');
  try {
    await db.query(`set local role ${qui ? 'authenticated' : 'anon'}`);
    await db.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify(qui ? { sub: ids[qui], role: 'authenticated' } : { role: 'anon' })]);
    const r = (await db.query(sql, v)).rows;
    await db.query('commit');
    return r;
  } catch (e) { await db.query('rollback'); throw e; }
}
const f = async (qui, nom, ...a) => Object.values((await comme(qui, `select public.${nom}(${a.map((_, i) => '$' + (i + 1)).join(',')}) x`, a))[0])[0];
const HOR = JSON.stringify(Array(7).fill({ ouvert: true, debut: '09:00', fin: '20:00' }));
// un jour à venir, à l'heure h (UTC = Conakry)
const le = (jours, h, m = 0) => { const d = new Date(); d.setUTCDate(d.getUTCDate() + jours); d.setUTCHours(h, m, 0, 0); return d.toISOString(); };
const reserver = (qui, quand, o = {}) => f(qui, 'reserver', ids.pro, o.s || 's1', quand, 'salon', '', null, o.mode || 'total', o.membre || null);
const rdv = async (id) => (await q('select * from rdvs where id=$1', [id]))[0];
const code = async (id) => (await q('select code from rdv_codes where rdv_id=$1', [id]))[0].code;
const solde = async (qui) => (await q('select solde from profiles where id=$1', [ids[qui]]))[0].solde;
const crediter = (qui, n) => q(`select public._crediter($1,$2,'test')`, [ids[qui], n]);
const vide = () => q('truncate rdvs, versements, paiements, conges, code_essais cascade');
async function confirme(qui, quand, o) { const r = await reserver(qui, quand, o); assert.ok(r.id, r.erreur); assert.equal(await f('patron', 'repondre_rdv', r.id, true), null); await crediter(qui, 500000); assert.equal(await f(qui, 'payer_solde', r.id), null); return r.id; }

before(async () => {
  await db.connect();
  for (const [n, e] of [['patron', 'patron@x.gn'], ['awa', 'awa@x.gn'], ['binta', 'binta@x.gn'], ['rival', 'rival@x.gn'], ['chef', 'chef@x.gn']]) {
    ids[n] = (await q(`insert into auth.users(email, raw_user_meta_data) values ($1, $2) returning id`, [e, JSON.stringify({ prenom: n, username: n, tel: '62000000' + n.length })]))[0].id;
  }
  await q(`select set_config('app.systeme','oui',false)`);
  await q(`update profiles set role='admin' where id=$1`, [ids.chef]);
  const S = JSON.stringify([{ id: 's1', nom: 'Coupe', prix: 50000, duree: 60 }, { id: 's2', nom: 'Tresses', prix: 100000, duree: 120 }]);
  for (const [k, o] of [['pro', 'patron'], ['pro2', 'rival']]) {
    ids[k] = (await q(`insert into pros(owner_id,nom,categorie,services,horaires,salon) values ($1,$2,'coiffure',$3,$4,true) returning id`, [ids[o], 'Salon ' + o, S, HOR]))[0].id;
    await q(`update pros set statut='valide', plan='pro', plan_jusqua=now()+interval '30 days' where id=$1`, [ids[k]]);
  }
  await q(`select set_config('app.systeme','',false)`);
});
after(() => db.end());

test('fermé au public tant que le paiement n’est pas actif', async () => {
  await q(`update reglages set valeur='true' where cle='reservation_ouverte'`);
  assert.match((await reserver('awa', le(3, 10))).erreur, /bientôt/);
  await q(`update reglages set valeur='true' where cle='paiement_actif'`);
  assert.ok((await reserver('awa', le(3, 10))).id);
  await assert.rejects(f(null, 'reserver', ids.pro, 's1', le(3, 12), 'salon', '', null, 'total', null));
});

test('le code : le client le voit, le pro et les autres non', async () => {
  await vide();
  const id = await confirme('awa', le(3, 10));
  assert.match((await comme('awa', 'select code from rdv_codes where rdv_id=$1', [id]))[0].code, /^\d{6}$/);
  for (const x of ['patron', 'binta', 'rival']) assert.equal((await comme(x, 'select * from rdv_codes')).length, 0, x);
  await assert.rejects(comme(null, 'select * from rdv_codes'));
  const vu = (await comme('patron', 'select * from rdvs where id=$1', [id]))[0];
  assert.equal(vu.code, null);
  assert.ok(!JSON.stringify(vu).includes(`"${await code(id)}"`));
});

test('scanner : le bon jour, une seule fois, et pas de devinette', async () => {
  await vide();
  const id = await confirme('awa', le(3, 10)); const c = await code(id);
  assert.match((await f('patron', 'valider_code', c)).erreur, /inconnu/, 'pas encore le jour du RDV');
  await q(`update rdvs set debut=now()-interval '5 min' where id=$1`, [id]);
  assert.match((await f('rival', 'valider_code', c)).erreur, /inconnu/, 'un autre pro');
  const ok = await f('patron', 'valider_code', c);
  assert.equal(ok.ok, true); assert.equal(ok.total, 50000);
  assert.match((await f('patron', 'valider_code', c)).erreur, /déjà/);
  assert.deepEqual((await q('select montant, statut from versements')), [{ montant: 50000, statut: 'a_verser' }]);
  await q('truncate code_essais');
  for (let i = 0; i < 5; i++) await f('patron', 'valider_code', '00000' + i);
  assert.match((await f('patron', 'valider_code', c)).erreur, /Trop d’essais/);
});

test('payer après accord : 30 min, sinon l’heure se libère', async () => {
  await vide();
  const a = await reserver('awa', le(4, 10));
  assert.match(await f('awa', 'payer_solde', a.id), /Rien à payer/);
  assert.match(await f('rival', 'repondre_rdv', a.id, true), /autorisé/);
  await f('patron', 'repondre_rdv', a.id, true);
  assert.equal((await rdv(a.id)).statut, 'a_payer');
  assert.match((await reserver('binta', le(4, 10, 30))).erreur, /pris/);
  await q(`update rdvs set payer_avant=now()-interval '1 min' where id=$1`, [a.id]);
  await crediter('awa', 200000);
  assert.match(await f('awa', 'payer_solde', a.id), /Trop tard/);
  assert.ok((await reserver('binta', le(4, 10, 30))).id, 'libre tout de suite');
  await q('select public.envoyer_rappels()');
  assert.equal((await rdv(a.id)).statut, 'expire');
});

test('payer avec le solde débite le bon montant', async () => {
  await vide(); const s0 = await solde('awa');
  const id = await confirme('awa', le(4, 12));
  assert.equal(await solde('awa'), s0 + 500000 - 55000);
  assert.equal((await rdv(id)).statut, 'confirme');
  assert.match(await f('awa', 'payer_solde', id), /Rien/);
});

test('acompte : le reste doit être payé avant le scan', async () => {
  await vide();
  const id = await confirme('awa', le(4, 12), { mode: 'acompte' });
  assert.equal((await rdv(id)).paye, 30000);
  await q(`update rdvs set debut=now()+interval '1 min' where id=$1`, [id]);
  assert.match((await f('patron', 'valider_code', await code(id))).erreur, /25000/);
  assert.equal(await f('awa', 'payer_solde', id), null);
  assert.equal((await f('patron', 'valider_code', await code(id))).ok, true);
});

test('prestataire : double confirmation, mauvais montant, retard', async () => {
  await vide();
  const a = await reserver('awa', le(5, 10)); await f('patron', 'repondre_rdv', a.id, true);
  await assert.rejects(f('awa', 'initier_paiement', a.id, ids.awa, 'orange'), /permission/);
  await assert.rejects(f('awa', 'confirmer_paiement', a.id, 'x', 1, true), /permission/);
  const ini = (await q(`select initier_paiement($1,$2,'orange') x`, [a.id, ids.awa]))[0].x;
  const conf = async (id, ref, m) => (await q('select confirmer_paiement($1,$2,$3,true) x', [id, ref, m]))[0].x;
  assert.equal(await conf(ini.id, 'R1', 10), 'montant');
  assert.equal(await conf(ini.id, 'R1', 55000), 'ok');
  assert.equal(await conf(ini.id, 'R1', 55000), 'deja');
  assert.equal((await rdv(a.id)).paye, 55000);
  const b = await reserver('binta', le(5, 14)); await f('patron', 'repondre_rdv', b.id, true);
  const i2 = (await q(`select initier_paiement($1,$2,'orange') x`, [b.id, ids.binta]))[0].x;
  await q(`update rdvs set payer_avant=now()-interval '1 min' where id=$1`, [b.id]);
  const s = await solde('binta');
  assert.equal(await conf(i2.id, 'R2', 55000), 'solde');
  assert.equal(await solde('binta'), s + 55000, 'l’argent n’est jamais perdu');
});

test('annuler : 100 % avant 24 h, puis 100 % et 90 % en retard', async () => {
  await vide(); await q(`select set_config('app.systeme','oui',false)`); await q('update profiles set absences=0'); await q(`select set_config('app.systeme','',false)`);
  let id = await confirme('awa', le(5, 10)); let s = await solde('awa');
  await f('awa', 'annuler_rdv', id); assert.equal(await solde('awa') - s, 55000);
  assert.match(await f('awa', 'annuler_rdv', id), /plus être annulé/); assert.equal(await solde('awa') - s, 55000);
  for (const attendu of [55000, 49500]) {
    id = await confirme('awa', le(5, 10)); await q(`update rdvs set debut=now()+interval '2 hours' where id=$1`, [id]); s = await solde('awa');
    await f('awa', 'annuler_rdv', id); assert.equal(await solde('awa') - s, attendu);
  }
  id = await confirme('binta', le(5, 10)); await q(`update rdvs set debut=now()+interval '2 hours' where id=$1`, [id]); s = await solde('binta');
  await f('patron', 'annuler_rdv', id); assert.equal(await solde('binta') - s, 55000);
  id = await confirme('awa', le(5, 10)); await q(`update rdvs set debut=now()-interval '2 hours' where id=$1`, [id]);
  assert.match(await f('awa', 'annuler_rdv', id), /passée/, 'pas de remboursement après le service');
  assert.match(await f('rival', 'annuler_rdv', id), /autorisé/);
});

test('mode test admin : aucun vrai argent créé', async () => {
  await vide();
  const a = await reserver('chef', le(6, 10)); await f('patron', 'repondre_rdv', a.id, true);
  assert.match(await f('awa', 'payer_test', a.id), /admin/);
  assert.equal(await f('chef', 'payer_test', a.id), null);
  const s = await solde('chef'); await f('chef', 'annuler_rdv', a.id); assert.equal(await solde('chef'), s);
  const b = await reserver('chef', le(6, 10)); await f('patron', 'repondre_rdv', b.id, true); await f('chef', 'payer_test', b.id);
  await q(`update rdvs set debut=now() where id=$1`, [b.id]);
  assert.equal((await f('patron', 'valider_code', await code(b.id))).ok, true);
  assert.equal((await q('select * from versements')).length, 0);
});

test('QR jamais scanné : l’admin tranche', async () => {
  await vide();
  const id = await confirme('awa', le(5, 10)); await q(`update rdvs set debut=now()-interval '2 days' where id=$1`, [id]);
  await q('select envoyer_rappels()'); assert.equal((await rdv(id)).statut, 'a_verifier');
  assert.match(await f('patron', 'trancher_rdv', id, 'venu'), /admin/);
  assert.equal(await f('chef', 'trancher_rdv', id, 'venu'), null);
  const v = (await comme('patron', 'select * from versements'))[0]; assert.equal(v.montant, 50000);
  assert.equal((await comme('rival', 'select * from versements')).length, 0);
  assert.match(await f('patron', 'marquer_verse', v.id, 'OM123'), /admin/);
  assert.equal(await f('chef', 'marquer_verse', v.id, 'OM123'), null);
  assert.match(await f('chef', 'marquer_verse', v.id, 'OM123'), /Déjà/);
  const b = await confirme('binta', le(5, 10)); await q(`update rdvs set debut=now()-interval '2 days' where id=$1`, [b]); const s = await solde('binta');
  assert.equal(await f('chef', 'trancher_rdv', b, 'pro_absent'), null); assert.equal(await solde('binta') - s, 55000);
});

test('équipe : limites, deux RDV à la même heure, choix automatique', async () => {
  await vide(); await q('delete from equipe');
  const aj = (qui, nom, extra = {}) => comme(qui, 'insert into equipe(pro_id,nom,services,horaires) values ($1,$2,$3,$4) returning id', [ids.pro, nom, extra.s || [], extra.h || null]);
  await assert.rejects(aj('rival', 'Intrus'), /row-level/);
  const m1 = (await aj('patron', 'Mariam'))[0].id; const m2 = (await aj('patron', 'Fatou', { s: ['s1'] }))[0].id; await aj('patron', 'Issa');
  await assert.rejects(aj('patron', 'Trop'), /3 personnes/);
  await comme('patron', `delete from equipe where nom='Issa'`);
  const A = await reserver('awa', le(7, 10)); const B = await reserver('binta', le(7, 10));
  assert.ok(A.id && B.id); assert.notEqual((await rdv(A.id)).membre_id, (await rdv(B.id)).membre_id);
  assert.match((await reserver('chef', le(7, 10))).erreur, /pris/);
  assert.match((await reserver('chef', le(8, 10), { s: 's2', membre: m2 })).erreur, /ne fait pas/);
  assert.equal((await rdv((await reserver('chef', le(8, 10), { s: 's2' })).id)).membre_id, m1);
  await assert.rejects(comme('patron', 'delete from equipe where id=$1', [m1]), /RDV à venir/);
  await assert.rejects(comme('patron', 'update equipe set actif=false where id=$1', [m1]), /RDV à venir/);
  assert.equal((await comme(null, 'select nom from equipe')).length, 2);
  await q(`select set_config('app.systeme','oui',false)`); await q(`update pros set plan='gratuit', plan_jusqua=null where id=$1`, [ids.pro]);
  assert.match((await reserver('awa', le(7, 10))).erreur, /pris/, 'sans formule : une seule personne');
  await q(`update pros set plan='pro' where id=$1`, [ids.pro]); await q(`select set_config('app.systeme','',false)`);
});

test('congés : bloquent la boutique ou une personne, motif privé', async () => {
  await vide(); const [m1, m2] = (await q('select id from equipe order by created_at')).map((x) => x.id);
  assert.match((await f('rival', 'ajouter_conge', ids.pro, le(9, 0), le(10, 0), '', null)).erreur, /autorisé/);
  assert.match((await f('patron', 'ajouter_conge', ids.pro, le(10, 0), le(9, 0), '', null)).erreur, /après/);
  const id = (await reserver('awa', le(9, 11), { membre: m1 })).id; assert.ok(id);
  const c = await f('patron', 'ajouter_conge', ids.pro, le(9, 10), le(9, 14), 'Médecin', m1); assert.equal(c.rdvs, 1);
  assert.match((await reserver('binta', le(9, 12, 30), { membre: m1 })).erreur, /disponible/);
  assert.equal((await rdv((await reserver('binta', le(9, 12, 30))).id)).membre_id, m2);
  await f('patron', 'ajouter_conge', ids.pro, le(11, 0), le(13, 0), 'Vacances', null);
  assert.match((await reserver('chef', le(12, 10))).erreur, /disponible/);
  assert.equal((await comme('awa', 'select * from conges')).length, 0);
  const o = await comme(null, 'select * from occupations($1,$2,$3)', [ids.pro, le(9, 0), le(14, 0)]);
  assert.equal(o.length, 4); assert.deepEqual(Object.keys(o[0]), ['membre_id', 'debut', 'fin']);
  await comme('patron', 'delete from conges'); assert.ok((await reserver('chef', le(12, 10))).id);
});

test('deux clients au même instant : un seul gagne', async () => {
  await vide(); await q('delete from equipe');
  const tenter = async (qui) => {
    const c = new pg.Client({ connectionString: URL_BASE });
    await c.connect();
    try {
      await c.query('begin'); await c.query('set local role authenticated');
      await c.query(`select set_config('request.jwt.claims',$1,true)`, [JSON.stringify({ sub: ids[qui] })]);
      const x = (await c.query('select reserver($1,$2,$3,$4,$5) x', [ids.pro, 's1', le(6, 15), 'salon', ''])).rows[0].x;
      await c.query('commit');
      return x;
    } finally { await c.end(); }
  };
  const r = await Promise.all(['awa', 'binta', 'chef', 'rival'].map(tenter));
  assert.equal(r.filter((x) => x.id).length, 1);
});

test('course annulation / scan : jamais remboursé ET payé', async () => {
  for (let k = 0; k < 6; k++) {
    await vide(); const id = await confirme('awa', le(6, 10)); await q(`update rdvs set debut=now()+interval '1 hour' where id=$1`, [id]); const c = await code(id);
    const jouer = async (qui, sql, v, pause) => { const x = new pg.Client({ connectionString: URL_BASE }); await x.connect(); try { await x.query('begin'); await x.query('set local role authenticated'); await x.query(`select set_config('request.jwt.claims',$1,true)`, [JSON.stringify({ sub: ids[qui] })]); await x.query(sql, v); if (pause) await new Promise((r) => setTimeout(r, 60)); await x.query('commit'); } catch { await x.query('rollback'); } finally { await x.end(); } };
    const a = () => jouer('awa', 'select annuler_rdv($1)', [id], true); const b = () => jouer('patron', 'select valider_code($1)', [c], true);
    await Promise.all(k % 2 ? [a(), b()] : [b(), a()]);
    const r = await rdv(id); const v = (await q('select * from versements')).length;
    assert.ok((r.rembourse === null) !== (v === 0), `statut ${r.statut}, remboursé ${r.rembourse}, versements ${v}`);
  }
});

test('compte : impossible de partir avec l’argent des autres', async () => {
  await vide(); const id = await confirme('awa', le(6, 10));
  for (const x of ['patron', 'awa']) { await assert.rejects(f(x, 'supprimer_mon_compte'), /argent en attente/); await assert.rejects(comme(x, 'delete from profiles where id=$1', [ids[x]]), /argent en attente/); }
  assert.ok(await rdv(id));
});

test('donner un RDV à quelqu’un d’autre', async () => {
  await vide(); await q('delete from equipe');
  const vieux = await confirme('awa', le(7, 10)); // pris avant l'équipe
  const [m1, m2] = [await comme('patron', `insert into equipe(pro_id,nom) values ($1,'Mariam') returning id`, [ids.pro]), await comme('patron', `insert into equipe(pro_id,nom,services) values ($1,'Fatou','{s1}') returning id`, [ids.pro])].map((x) => x[0].id);
  assert.match((await reserver('binta', le(7, 10))).erreur, /pris/, 'pas attribué : bloque tout le monde');
  assert.match(await f('rival', 'attribuer_rdv', vieux, m1), /autorisé/);
  assert.equal(await f('patron', 'attribuer_rdv', vieux, m1), null);
  const b = await reserver('binta', le(7, 10)); assert.equal((await rdv(b.id)).membre_id, m2);
  assert.match(await f('patron', 'attribuer_rdv', vieux, m2), /pas libre/);
});

test('sans formule, le congé d’une personne ne ferme pas la boutique', async () => {
  await vide(); const m = (await q('select id from equipe limit 1'))[0].id;
  await f('patron', 'ajouter_conge', ids.pro, le(9, 0), le(10, 0), '', m);
  await q(`select set_config('app.systeme','oui',false)`); await q(`update pros set plan='gratuit' where id=$1`, [ids.pro]);
  assert.equal((await comme(null, 'select * from occupations($1,$2,$3)', [ids.pro, le(9, 0), le(10, 0)])).length, 0);
  assert.ok((await reserver('awa', le(9, 12))).id);
  await q(`update pros set plan='pro', plan_jusqua=now()+interval '5 days' where id=$1`, [ids.pro]); await q(`select set_config('app.systeme','',false)`);
  await q('select envoyer_rappels()'); await q('select envoyer_rappels()');
  assert.equal((await q(`select count(*)::int n from notifs where cle like 'formule-7%' and user_id=$1`, [ids.patron]))[0].n, 1);
});

test('numéro du pro : seulement si confirmé', async () => {
  await vide(); await q(`insert into pro_prives(pro_id,om,tel) values ($1,'620','622334455') on conflict do nothing`, [ids.pro]);
  const a = await reserver('awa', le(6, 10)); assert.equal((await comme('awa', 'select * from contacts_rdv()')).length, 0);
  await f('patron', 'repondre_rdv', a.id, true); await crediter('awa', 100000); await f('awa', 'payer_solde', a.id);
  assert.equal((await comme('awa', 'select * from contacts_rdv()'))[0].tel, '622334455');
  assert.equal((await comme('binta', 'select * from contacts_rdv()')).length, 0);
});

test('un client ne peut rien écrire directement', async () => {
  for (const s of [`update rdvs set statut='confirme'`, `update profiles set solde=999999`]) {
    await comme('awa', s); }
  assert.notEqual(await solde('awa'), 999999);
  assert.equal((await q(`select count(*)::int n from rdvs where statut='confirme' and paye=0`))[0].n, 0);
  for (const t of ['versements', 'paiements', 'rdv_codes', 'conges']) await assert.rejects(comme('awa', `insert into ${t} default values`), /permission/);
  for (const g of ['_crediter', '_encaisser', '_terminer', '_rembourser']) await assert.rejects(comme('awa', `select public.${g}(null${g === '_terminer' ? '' : ',null'}${/credit|rembo/.test(g) ? ',null' : ''})`), /permission/);
});
