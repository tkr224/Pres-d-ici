'use client';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowsClockwiseIcon, ClockIcon, FlaskIcon, LockKeyIcon, MapPinIcon, UsersIcon } from '@phosphor-icons/react';
import { Avatar, Bouton, Case, Champ, Ecran, Entete, Photo, Squelette, useGarde } from '@/components/ui';
import { enHeure, gnf, localiser, reservationOuverte, reserver, useEtat, vibrer } from '@/lib/store';
import { FRAIS, acompteDe, aujourdhui, creneaux, dureeTexte, equipeActive, faitLeService, jourOuvert, occupations, type Membre, type Occupation } from '@/lib/rdv';

const JOURS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
const NB_JOURS = 14;
const JOUR = 86400000;
const lire = (c: string) => { try { return localStorage.getItem(c) || ''; } catch { return ''; } };
const ecrire = (c: string, v: string) => { try { localStorage.setItem(c, v); } catch {} };

function Reserver() {
  const moi: any = useGarde(undefined);
  const etat: any = useEtat();
  const params = useSearchParams();
  const pro = etat.pros.find((p: any) => p.id === params.get('pro'));

  if (!pro) {
    return (
      <Ecran>
        <Entete titre="Réserver" />
        {etat.synchro ? <p className="text-sm text-doux">Ce pro n’est plus disponible.</p> : <><Squelette className="h-20" /><Squelette className="h-40" /><Squelette className="h-64" /></>}
      </Ecran>
    );
  }
  if (!pro.services.length) {
    return <Ecran><Entete titre="Réserver" /><p className="text-sm text-doux">{pro.nom} n’a pas encore ajouté de service.</p></Ecran>;
  }
  return <Formulaire key={pro.id} pro={pro} moi={moi} equipe={equipeActive(etat.equipe, pro)} serviceDepart={params.get('s')} />;
}

function Formulaire({ pro, moi, equipe, serviceDepart }: { pro: any; moi: any; equipe: Membre[]; serviceDepart: string | null }) {
  const router = useRouter();
  const [ouverte, setOuverte] = useState<boolean | null>(null);
  const [serviceId, setServiceId] = useState(pro.services.some((s: any) => s.id === serviceDepart) ? serviceDepart! : pro.services[0].id);
  const [lieu, setLieu] = useState(pro.salon ? 'salon' : 'domicile');
  const [adresse, setAdresse] = useState(() => lire('presdici:adresse'));
  const [position, setPosition] = useState('');
  const [membreId, setMembreId] = useState<string | null>(null);
  const [occ, setOcc] = useState<Occupation[] | null>(null);
  const [panne, setPanne] = useState(false);
  const [minute, setMinute] = useState<number | null>(null);
  const [mode, setMode] = useState('total');
  const [note, setNote] = useState('');
  const [accord, setAccord] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');

  const jours = useMemo(() => Array.from({ length: NB_JOURS }, (_, i) => { const d = aujourdhui(); d.setUTCDate(d.getUTCDate() + i); return d; }), []);
  const service = pro.services.find((s: any) => s.id === serviceId) ?? pro.services[0];
  const capables = equipe.filter((m) => faitLeService(m, service.id));
  const membre = capables.find((m) => m.id === membreId) ?? null;
  const personne = equipe.length > 0 && !capables.length; // personne ne fait ce service
  const qui = membre ? [membre] : capables;
  const pour = (j: Date) => (occ && !personne ? creneaux(pro, qui, occ, j, service.duree) : []);

  const charger = () => {
    setPanne(false);
    Promise.all([occupations(pro.id, +jours[0], +jours[0] + NB_JOURS * JOUR), reservationOuverte()]).then(([o, r]) => { setOcc(o); setOuverte(r); }).catch(() => setPanne(true));
  };
  useEffect(charger, []);

  // premier jour avec de la place, tant que le client n'a rien choisi
  const [choisi, setChoisi] = useState<Date | null>(null);
  const jour = choisi ?? jours.find((j) => pour(j).some((c) => c.libre)) ?? jours.find((j) => jourOuvert(pro, j)) ?? jours[0];
  const liste = pour(jour);
  const heureOk = minute !== null && liste.some((c) => c.minute === minute && c.libre);
  const horaire = pro.horaires[jour.getUTCDay()];

  const total = service.prix + FRAIS;
  const acompte = acompteDe(service.prix);
  const test = ouverte === false && moi?.role === 'admin';
  const manque = !heureOk ? 'Choisis une heure' : lieu === 'domicile' && adresse.trim().length < 4 ? 'Indique ton adresse' : !accord ? 'Coche les règles du RDV' : '';

  const envoyer = async () => {
    setEnvoi(true); setErreur('');
    const r: any = await reserver({ proId: pro.id, serviceId: service.id, membreId: membre?.id, debut: +jour + minute! * 60000, mode, lieu, note, adresse: lieu === 'domicile' ? adresse + (position.startsWith('http') ? ' · ' + position : '') : '' });
    setEnvoi(false);
    if (r?.id) { vibrer([10, 40, 10] as any); router.push(`/rdv/?id=${r.id}`); return; }
    setErreur(r?.erreur || 'Envoi impossible. Réessaie.');
    vibrer([30, 60, 30] as any);
    charger(); // l'heure vient peut-être d'être prise
  };

  return (
    <Ecran>
      <Entete titre="Réserver" />
      <div className="flex gap-3 items-center p-3 bg-surface border border-ligne rounded-2xl">
        {pro.photos[0] && <Photo k={pro.photos[0]} className="w-[52px] h-[52px] rounded-xl" alt={pro.nom} />}
        <label className="flex-1 min-w-0">
          <span className="sr-only">Service</span>
          <select value={service.id} onChange={(e) => setServiceId(e.target.value)} className="w-full bg-transparent font-bold text-[15px]">
            {pro.services.map((s: any) => <option value={s.id} key={s.id}>{s.nom} · {gnf(s.prix)}</option>)}
          </select>
          <span className="text-xs text-doux">{pro.nom} · {dureeTexte(service.duree)}</span>
        </label>
      </div>

      {pro.salon && pro.domicile && (
        <div className="flex p-1 bg-surface border border-ligne rounded-xl">
          {[['salon', 'Au salon'], ['domicile', 'Chez moi']].map(([id, t]) => (
            <button aria-pressed={lieu === id} onClick={() => setLieu(id)} className={`flex-1 h-11 rounded-lg text-sm font-bold ${lieu === id ? 'bg-encre text-fond' : 'text-doux'}`} key={id}>{t}</button>
          ))}
        </div>
      )}
      {lieu === 'domicile' && (
        <div className="flex flex-col gap-2">
          <Champ label="Ton adresse" value={adresse} onChange={(e: any) => { setAdresse(e.target.value); ecrire('presdici:adresse', e.target.value); }} placeholder="Quartier, repère (ex. Kipé, près de la pharmacie)" />
          <button onClick={async () => { setPosition('Recherche…'); const p: any = await localiser(); setPosition(p ? `https://maps.google.com/?q=${p.lat.toFixed(5)},${p.lng.toFixed(5)}` : 'Position refusée'); }} className="self-start h-11 px-3.5 rounded-xl border border-ligne bg-surface text-xs font-bold flex items-center gap-1.5">
            <MapPinIcon size={14} weight="bold" />
            {position.startsWith('http') ? 'Position ajoutée' : position || 'Ajouter ma position exacte'}
          </button>
        </div>
      )}

      {capables.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-[13px] font-bold text-doux mb-2">Avec qui ?</legend>
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5">
            {[null, ...capables].map((m) => {
              const on = (membre?.id ?? null) === (m?.id ?? null);
              return (
                <button key={m?.id ?? 'tous'} aria-pressed={on} onClick={() => { setMembreId(m?.id ?? null); vibrer(8); }} className={`appui shrink-0 w-[92px] py-3 px-2 rounded-2xl border flex flex-col items-center gap-2 ${on ? 'border-encre bg-lime/15' : 'border-ligne bg-surface'}`}>
                  {m ? <Avatar photo={m.photo} nom={m.nom} taille={44} /> : <span className="w-11 h-11 rounded-full bg-fond border border-ligne flex items-center justify-center"><UsersIcon size={20} weight="bold" /></span>}
                  <span className="w-full text-center leading-tight">
                    <b className="block text-[13px] truncate">{m?.nom ?? 'Peu importe'}</b>
                    <span className="block text-[11px] text-doux truncate">{m ? m.metier || 'Équipe' : 'Plus de choix'}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <span className="text-[13px] font-bold text-doux">Quel jour ?</span>
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 lg:flex-wrap lg:mx-0 lg:px-0">
        {jours.map((j) => {
          const on = +j === +jour;
          const dispo = jourOuvert(pro, j) && (!occ || pour(j).some((c) => c.libre));
          return (
            <button disabled={!dispo} aria-pressed={on} aria-label={j.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }) + (dispo ? '' : ', indisponible')} onClick={() => { setChoisi(j); setMinute(null); }} className={`shrink-0 w-[52px] h-16 rounded-xl flex flex-col items-center justify-center border ${on && dispo ? 'bg-encre text-fond border-encre' : dispo ? 'bg-surface border-ligne' : 'bg-fond border-ligne text-doux line-through opacity-60'}`} key={+j}>
              <span className="text-[11px] font-semibold opacity-75">{JOURS[j.getUTCDay()]}</span>
              <span className="titre text-lg font-bold">{j.getUTCDate()}</span>
            </button>
          );
        })}
      </div>

      <div className="p-4 bg-surface border border-ligne rounded-2xl flex flex-col gap-3">
        <div className="flex justify-between items-center gap-2">
          <span className="text-[13px] font-bold">À quelle heure tu viens ?</span>
          <span className="text-xs text-doux flex items-center gap-1"><ClockIcon size={14} weight="bold" />{jourOuvert(pro, jour) ? `${horaire.debut} à ${horaire.fin}` : 'Fermé'}</span>
        </div>
        {panne ? (
          <button onClick={charger} className="h-11 rounded-xl border border-ligne text-sm font-bold flex items-center justify-center gap-2"><ArrowsClockwiseIcon size={16} weight="bold" />Heures pas chargées. Réessayer</button>
        ) : !occ ? (
          <Squelette className="h-28" />
        ) : personne ? (
          <p className="text-sm text-doux">Personne dans l’équipe ne fait ce service pour l’instant. Choisis-en un autre.</p>
        ) : liste.some((c) => c.libre) ? (
          <div className="grid grid-cols-4 gap-1.5">
            {liste.map((c) => (
              <button disabled={!c.libre} aria-pressed={minute === c.minute} onClick={() => { setChoisi(jour); setMinute(c.minute); vibrer(8); }} className={`h-11 rounded-lg font-bold text-sm border transition-colors ${minute === c.minute && c.libre ? 'bg-encre text-fond border-encre' : c.libre ? 'border-ligne bg-fond' : 'border-transparent text-doux/50 line-through'}`} key={c.minute}>{enHeure(c.minute)}</button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-doux">{membre ? `${membre.nom} n’a plus de place ce jour-là. Essaie un autre jour ou « Peu importe ».` : 'Plus de place ce jour-là. Essaie un autre jour.'}</p>
        )}
      </div>

      {ouverte === null ? null : ouverte || test ? (
        <div className="mt-auto flex flex-col gap-2.5">
          {test && <p className="p-2.5 rounded-xl bg-lime/20 border border-lime text-xs font-bold flex items-center gap-2"><FlaskIcon size={16} weight="bold" className="shrink-0" />Mode test admin : les réservations sont fermées au public.</p>}
          <div className="p-4 rounded-2xl bg-surface border border-ligne flex flex-col gap-1.5 text-sm">
            <span className="flex justify-between gap-3"><span>{service.nom}</span><b className="whitespace-nowrap">{gnf(service.prix)}</b></span>
            <span className="flex justify-between text-doux"><span>Frais de service</span><span>{gnf(FRAIS)}</span></span>
            <span className="h-px bg-ligne my-1" />
            <span className="flex justify-between text-[15px]"><b>Total</b><b>{gnf(total)}</b></span>
            <span className="mt-2 text-[13px] font-bold">Quand le pro accepte, tu paies :</span>
            {[['total', 'Tout', total, 'Rien à payer au RDV'], ['acompte', 'Acompte de 50 %', acompte, `Puis ${gnf(total - acompte)} dans l’app, au RDV, avant le scan`]].map(([id, t, m, d]: any) => (
              <button type="button" aria-pressed={mode === id} onClick={() => { setMode(id); vibrer(8); }} className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${mode === id ? 'border-encre bg-lime/15' : 'border-ligne'}`} key={id}>
                <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${mode === id ? 'border-encre' : 'border-trait'}`}>{mode === id && <span className="w-2.5 h-2.5 rounded-full bg-encre" />}</span>
                <span className="flex-1"><b className="block text-sm">{t}</b><span className="text-xs text-doux">{d}</span></span>
                <b className="text-sm whitespace-nowrap">{gnf(m)}</b>
              </button>
            ))}
            {heureOk && <span className="text-xs text-doux">{jour.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })} à {enHeure(minute!)} · {lieu === 'salon' ? 'au salon' : 'chez toi'}{membre ? ` · avec ${membre.nom}` : ''}</span>}
          </div>
          <Champ label="Un mot pour le pro (facultatif)" value={note} maxLength={200} onChange={(e: any) => setNote(e.target.value)} placeholder="Cheveux longs, étage…" />
          <Case checked={accord} onChange={setAccord} sous="Si le pro accepte, j’ai 30 min pour payer. Annulation gratuite jusqu’à 24 h avant. Un remboursement va sur mon solde, pour un autre RDV : il ne se retire pas en argent.">J’ai compris les règles du RDV</Case>
          {erreur && <p role="alert" className="text-sm font-semibold text-alerte">{erreur}</p>}
          <Bouton disabled={!!manque || envoi} onClick={envoyer}>{envoi ? 'Envoi…' : manque || 'Envoyer la demande'}</Bouton>
          <p className="text-[12px] text-doux text-center">Tu ne paies rien maintenant.</p>
        </div>
      ) : (
        <div className="mt-auto flex flex-col gap-2">
          <div className="flex gap-2.5 p-3.5 rounded-xl bg-surface border border-ligne"><LockKeyIcon size={20} weight="bold" className="shrink-0" /><span className="text-[13px] text-doux">Les réservations ouvrent bientôt, avec le paiement Orange Money : l’argent restera bloqué en sécurité jusqu’au RDV.</span></div>
          <Bouton disabled>Réservation bientôt disponible</Bouton>
        </div>
      )}
    </Ecran>
  );
}

export default function Page() {
  return <Suspense><Reserver /></Suspense>;
}
