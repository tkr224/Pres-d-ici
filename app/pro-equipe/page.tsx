'use client';
import { useState } from 'react';
import { BedIcon, CameraIcon, CaretRightIcon, PlusIcon, UsersThreeIcon } from '@phosphor-icons/react';
import { Avatar, Bouton, Champ, Ecran, Entete, Feuille, Interrupteur, useGarde } from '@/components/ui';
import { ChoixHoraires } from '@/components/horaires';
import { NOM_FORMULE, planEffectif, useEtat, vibrer } from '@/lib/store';
import { MAX_EQUIPE, ajouterConge, aujourdhui, enregistrerMembre, equipeActive, supprimerMembre, type Membre } from '@/lib/rdv';

type Brouillon = Partial<Membre> & { services: string[] };
const VIDE: Brouillon = { nom: '', metier: '', services: [], horaires: null, actif: true };

/** Photo carrée de 400 px, assez pour un avatar. */
async function carre(f: File): Promise<string> {
  const b = await createImageBitmap(f);
  const c = document.createElement('canvas');
  const t = Math.min(b.width, b.height);
  c.width = c.height = 400;
  c.getContext('2d')!.drawImage(b, (b.width - t) / 2, (b.height - t) / 2, t, t, 0, 0, 400, 400);
  return c.toDataURL('image/jpeg', 0.85);
}

export default function Page() {
  const moi: any = useGarde('pro');
  const etat: any = useEtat();
  const pro = etat.pros.find((p: any) => p.id === moi?.proId);
  const [m, setM] = useState<Brouillon | null>(null);
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [supprimer, setSupprimer] = useState(false);
  const [absence, setAbsence] = useState<{ nom: string; rdvs: number } | null>(null);
  if (!pro) return <Ecran>{null}</Ecran>;

  const plan = (planEffectif as any)(pro);
  const max = MAX_EQUIPE[plan];
  const equipe: Membre[] = etat.equipe.filter((x: Membre) => x.proId === pro.id);
  const enService = equipeActive(equipe, pro).map((x) => x.id);
  const plein = equipe.filter((x) => x.actif).length >= max;
  const ouvrir = (x: Brouillon) => { setErreur(''); setSupprimer(false); setM({ ...x }); };
  const fini = (e: string | null) => { setEnvoi(false); if (e) { setErreur(e); vibrer([30, 60, 30] as any); } else { vibrer(10); setM(null); } };
  const basculer = (id: string) => setM((b) => b && { ...b, services: b.services.includes(id) ? b.services.filter((s) => s !== id) : [...b.services, id] });

  return (
    <Ecran>
      <Entete titre="Mon équipe" retour="/pro/" />
      {!max ? (
        <div className="p-5 rounded-2xl bg-nuit text-[#F4F4F5] flex flex-col gap-3">
          <UsersThreeIcon size={32} weight="fill" className="text-lime" />
          <h1 className="text-xl font-bold">Plusieurs RDV à la même heure</h1>
          <p className="text-sm text-[#A1A1AA]">Chaque personne a son agenda. Le client choisit avec qui. Jusqu’à 3 personnes avec Plus, 6 avec Équipe.</p>
          <p className="text-sm font-bold">Les formules payantes ouvrent avec Orange Money.</p>
        </div>
      ) : (
        <p className="text-sm text-doux">Ajoute chaque personne qui prend des RDV, <b className="text-encre">toi compris</b>. Chacun a son agenda, et le client choisit avec qui.</p>
      )}

      {absence && (
        <div role="status" className="p-3.5 rounded-2xl border border-lime bg-lime/15 flex flex-col gap-2 text-sm">
          <span><b>{absence.nom} ne prend plus de RDV aujourd’hui.</b> {absence.rdvs ? `${absence.rdvs} RDV déjà pris : donne-${absence.rdvs > 1 ? 'les' : 'le'} à quelqu’un d’autre ou annule.` : 'Aucun RDV à déplacer.'}</span>
          {absence.rdvs > 0 && <Bouton v="encre" href="/pro/?agenda=1">Voir l’agenda</Bouton>}
        </div>
      )}
      {equipe.length > 0 && (
        <div className="bg-surface border border-ligne rounded-2xl overflow-hidden">
          {equipe.map((x) => (
            <button key={x.id} onClick={() => ouvrir(x)} className="appui w-full flex items-center gap-3 p-3.5 border-b border-ligne last:border-0 text-left">
              <span className={enService.includes(x.id) ? '' : 'opacity-40'}><Avatar photo={x.photo} nom={x.nom} taille={44} /></span>
              <span className="flex-1 min-w-0">
                <b className="block text-[15px] truncate">{x.nom}</b>
                <span className="block text-xs text-doux truncate">
                  {enService.includes(x.id) ? [x.metier, x.services.length ? `${x.services.length} service${x.services.length > 1 ? 's' : ''}` : 'Tous les services', x.horaires ? 'horaires perso' : ''].filter(Boolean).join(' · ') : x.actif ? 'Hors de ta formule : ne prend pas de RDV' : 'En pause : ne prend pas de RDV'}
                </span>
              </span>
              <CaretRightIcon size={16} weight="bold" className="text-doux" />
            </button>
          ))}
        </div>
      )}
      {max > 0 && (
        <>
          <Bouton v={equipe.length ? 'contour' : 'lime'} disabled={plein} onClick={() => ouvrir(VIDE)} icone={<PlusIcon size={18} weight="bold" />}>{plein ? `${max} personnes maximum` : 'Ajouter une personne'}</Bouton>
          <p className="text-xs text-doux text-center">Formule {(NOM_FORMULE as any)[plan]} : {equipe.filter((x) => x.actif).length} sur {max}</p>
        </>
      )}

      <Feuille ouvert={!!m} fermer={() => setM(null)} titre={m?.id ? m.nom : 'Nouvelle personne'}>
        {m && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <label className="relative cursor-pointer rounded-full focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-encre">
                <Avatar photo={m.photo} nom={m.nom || '?'} taille={64} />
                <span className="absolute -right-1 -bottom-1 w-7 h-7 rounded-full bg-encre text-fond flex items-center justify-center"><CameraIcon size={14} weight="bold" /></span>
                <input type="file" accept="image/*" aria-label="Changer la photo" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) try { const photo = await carre(f); setM((b) => b && { ...b, photo }); } catch { setErreur('Cette photo ne s’ouvre pas. Essaie un JPG ou un PNG.'); } }} />
              </label>
              <span className="flex-1 flex flex-col gap-2">
                <Champ label="Prénom" value={m.nom} maxLength={40} onChange={(e: any) => setM({ ...m, nom: e.target.value })} placeholder="Mariam" />
              </span>
            </div>
            <Champ label="Spécialité (facultatif)" value={m.metier} maxLength={40} onChange={(e: any) => setM({ ...m, metier: e.target.value })} placeholder="Tresses, coupe…" />
            <fieldset>
              <legend className="text-[13px] font-semibold text-doux mb-1.5">Ses services</legend>
              <div className="flex flex-wrap gap-2">
                <button aria-pressed={!m.services.length} onClick={() => setM({ ...m, services: [] })} className={`h-11 px-3.5 rounded-xl border text-sm font-bold ${!m.services.length ? 'bg-encre text-fond border-encre' : 'bg-surface border-ligne'}`}>Tous</button>
                {pro.services.map((s: any) => <button key={s.id} aria-pressed={m.services.includes(s.id)} onClick={() => basculer(s.id)} className={`h-11 px-3.5 rounded-xl border text-sm font-bold ${m.services.includes(s.id) ? 'bg-encre text-fond border-encre' : 'bg-surface border-ligne'}`}>{s.nom}</button>)}
              </div>
            </fieldset>
            <button role="switch" aria-checked={!!m.horaires} onClick={() => setM({ ...m, horaires: m.horaires ? null : pro.horaires })} className="flex items-center gap-3 p-3.5 rounded-xl bg-surface border border-ligne text-left">
              <span className="flex-1"><b className="block text-sm">Horaires à part</b><span className="text-xs text-doux">Sinon, les mêmes que la boutique</span></span>
              <Interrupteur on={!!m.horaires} />
            </button>
            {m.horaires && <ChoixHoraires valeur={m.horaires} change={(h: any) => setM({ ...m, horaires: h })} />}
            {m.id && (
              <button role="switch" aria-checked={m.actif} onClick={() => setM({ ...m, actif: !m.actif })} className="flex items-center gap-3 p-3.5 rounded-xl bg-surface border border-ligne text-left">
                <span className="flex-1"><b className="block text-sm">Prend des RDV</b><span className="text-xs text-doux">Éteins si cette personne arrête un moment</span></span>
                <Interrupteur on={m.actif} />
              </button>
            )}
            {m.id && enService.includes(m.id) && (
              <Bouton v="contour" disabled={envoi} icone={<BedIcon size={18} weight="bold" />} onClick={async () => {
                setEnvoi(true); setErreur('');
                const r = await ajouterConge(pro.id, new Date(), new Date(+aujourdhui() + 86400000), 'Absence', m.id!);
                if (!r.erreur) setAbsence({ nom: m.nom!, rdvs: r.rdvs || 0 });
                fini(r.erreur || null);
              }}>Absent(e) aujourd’hui</Bouton>
            )}
            {erreur && <p role="alert" className="text-sm font-semibold text-alerte">{erreur}</p>}
            <Bouton disabled={(m.nom || '').trim().length < 2 || envoi} onClick={async () => { setEnvoi(true); setErreur(''); fini(await enregistrerMembre(pro.id, moi.id, m)); }}>{envoi ? 'Un instant…' : 'Enregistrer'}</Bouton>
            {m.id && (supprimer
              ? <Bouton v="danger" disabled={envoi} onClick={async () => { setEnvoi(true); setErreur(''); fini(await supprimerMembre(m.id!)); }}>Oui, enlever {m.nom}</Bouton>
              : <button onClick={() => setSupprimer(true)} className="h-11 text-sm font-bold text-alerte">Enlever de l’équipe</button>)}
          </div>
        )}
      </Feuille>
    </Ecran>
  );
}
