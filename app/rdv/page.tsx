'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import QRCode from 'qrcode';
import { CalendarCheckIcon, CheckCircleIcon, FlaskIcon, HourglassIcon, LockIcon, NavigationArrowIcon, PhoneIcon, WalletIcon, XCircleIcon, XIcon } from '@phosphor-icons/react';
import { Bouton, Photo, useGarde } from '@/components/ui';
import { StatutRdv } from '@/components/statut';
import { annulerRdv, dateLongue, gnf, heure, recharger, useEtat, vibrer } from '@/lib/store';
import { aPayer, payerSolde, payerTest, statutDe } from '@/lib/rdv';

const TITRES: Record<string, [string, string]> = {
  en_attente: ['Demande envoyée.', 'Le pro doit répondre.'],
  a_payer: ['Le pro est d’accord !', 'Paie pour confirmer.'],
  confirme: ['C’est réservé !', 'Montre ce QR au pro.'],
  expire: ['Heure libérée.', 'Tu n’as pas payé à temps.'],
  refuse: ['Le pro n’est pas dispo.', 'Tu n’as rien payé.'],
  annule_auto: ['Pas de réponse du pro.', 'Tu n’as rien payé.'],
  annule: ['RDV annulé.', ''],
  a_verifier: ['On vérifie ce RDV.', 'Réponse sous 48 h.'],
  absent: ['RDV manqué.', ''],
  termine: ['RDV terminé.', 'Merci !'],
};

/** Secondes restantes, remises à jour chaque seconde. */
function useReste(fin?: number) {
  const [t, setT] = useState(() => Date.now());
  useEffect(() => {
    if (!fin) return;
    const i = setInterval(() => setT(Date.now()), 1000);
    return () => clearInterval(i);
  }, [fin]);
  return fin ? Math.max(0, Math.ceil((fin - t) / 1000)) : 0;
}

function Rdv() {
  const moi: any = useGarde(undefined);
  const etat: any = useEtat();
  const router = useRouter();
  const id = useSearchParams().get('id');
  const r = etat.rdvs.find((x: any) => x.id === id);
  const pro = r && etat.pros.find((p: any) => p.id === r.proId);
  const [qr, setQr] = useState('');
  const [confirmer, setConfirmer] = useState(false);
  const [msg, setMsg] = useState('');
  const [attente, setAttente] = useState(false);
  const reste = useReste(r?.statut === 'a_payer' ? r.payerAvant : undefined);

  useEffect(() => {
    if (r?.code && r.statut === 'confirme') QRCode.toDataURL(r.code, { margin: 1, width: 440, color: { dark: '#111114', light: '#FFFFFF' } }).then(setQr);
  }, [r?.code, r?.statut]);
  // en attente d'une réponse : on regarde toutes les 20 s si ça a bougé
  useEffect(() => {
    if (!r || !['en_attente', 'a_payer'].includes(r.statut)) return;
    const i = setInterval(() => !document.hidden && recharger(), 20000);
    return () => clearInterval(i);
  }, [r?.statut]);

  if (!r) {
    return <main className="sur-nuit min-h-dvh bg-nuit text-[#F4F4F5] p-6">{etat.synchro ? <>RDV introuvable. <button onClick={() => router.push('/mes-rdv/')} className="underline">Mes RDV</button></> : 'Chargement…'}</main>;
  }
  const expire = r.statut === 'a_payer' && (reste === 0 || statutDe(r) === 'expire');
  const statut = expire ? 'expire' : r.statut;
  const nom = r.serviceNom || pro?.services.find((s: any) => s.id === r.serviceId)?.nom || 'Service';
  const membre = etat.equipe.find((m: any) => m.id === r.membreId);
  const du = expire ? 0 : aPayer(r);
  const actif = ['en_attente', 'a_payer', 'confirme'].includes(statut) && r.debut > Date.now();
  const [titre, suite0] = TITRES[statut] ?? [nom, ''];
  const suite = statut === 'annule' ? (r.paye ? 'Tu es remboursé sur ton solde.' : 'Tu n’as rien payé.') : suite0;
  const agir = async (f: () => Promise<string | null>) => {
    setAttente(true); setMsg('');
    const e = await f();
    setAttente(false);
    if (e) setMsg(e); else vibrer([10, 40, 10] as any);
  };
  const agenda = () => {
    const z = (d: number) => new Date(d).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pres d ici//FR', 'BEGIN:VEVENT', `UID:${r.id}`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(r.debut)}`, `DTEND:${z(r.debut + r.duree * 60000)}`, `SUMMARY:${nom} chez ${pro?.nom ?? 'ton pro'}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' }));
    a.download = 'rdv-pres-dici.ics';
    a.click();
  };
  const tuile = 'h-16 rounded-2xl bg-[#24242A] flex flex-col items-center justify-center gap-1.5 text-xs font-bold';

  return (
    <main className="sur-nuit min-h-dvh bg-nuit text-[#F4F4F5]">
      <div className="mx-auto max-w-[440px] px-5 pt-5 pb-10 flex flex-col gap-4 page-in">
        <div className="flex justify-between items-center">
          <button aria-label="Fermer" onClick={() => router.push('/mes-rdv/')} className="w-11 h-11 rounded-full bg-[#24242A] flex items-center justify-center"><XIcon size={20} weight="bold" /></button>
          <StatutRdv s={statut} />
        </div>
        <h1 aria-live="polite" className="text-[28px] leading-tight font-bold">{titre}{suite && <><br />{suite}</>}</h1>

        <div className="bg-white text-[#111114] rounded-3xl p-5 flex flex-col items-center gap-3.5">
          {statut === 'confirme' && r.code && (
            <>
              {qr ? <img src={qr} alt={`QR code du rendez-vous, code ${r.code}`} className="w-[200px] h-[200px]" /> : <div className="w-[200px] h-[200px]" />}
              <span className="font-mono font-bold tracking-wider text-sm">{r.code}</span>
              <span className="text-xs text-[#55555F] flex items-center gap-1.5 text-center"><LockIcon size={14} weight="bold" className="shrink-0" />Montre-le seulement sur place. Une seule utilisation.</span>
              <span className="text-xs text-[#55555F] text-center">Pro absent ? Ne le montre pas : tu es remboursé à 100 % sur ton solde.</span>
            </>
          )}
          {statut === 'en_attente' && <div className="w-full py-5 flex flex-col items-center gap-2 text-center"><HourglassIcon size={44} weight="fill" /><b>On prévient {pro?.nom ?? 'le pro'}</b><span className="text-xs text-[#55555F]">Tu ne paies que s’il accepte. Sans réponse avant l’heure du RDV, la demande s’annule.</span></div>}
          {statut === 'a_payer' && (
            <div className="w-full py-3 flex flex-col items-center gap-1 text-center" role="timer" aria-label={`Il reste ${Math.ceil(reste / 60)} minutes pour payer`}>
              <span className="titre text-[52px] leading-none font-bold tabular-nums">{String(Math.floor(reste / 60)).padStart(2, '0')}:{String(reste % 60).padStart(2, '0')}</span>
              <span className="text-xs text-[#55555F]">pour payer {gnf(du)}. Après, l’heure se libère.</span>
              <span className="mt-2 w-full h-2 rounded-full bg-[#E4E4DE] overflow-hidden"><span className="block h-full rounded-full bg-[#111114]" style={{ width: `${Math.min(100, reste / 18)}%` }} /></span>
            </div>
          )}
          {statut === 'termine' && <CheckCircleIcon size={56} weight="fill" color="#2F6B1E" />}
          {['expire', 'refuse', 'annule', 'annule_auto', 'absent'].includes(statut) && <XCircleIcon size={48} weight="fill" color="#8A8A94" />}
          <span className="w-full h-px bg-[#E4E4DE]" />
          <div className="w-full flex gap-3 items-center">
            {pro?.photos[0] && <Photo k={pro.photos[0]} className="w-12 h-12 rounded-xl" alt={pro.nom} />}
            <span className="flex-1 min-w-0">
              <b className="block truncate">{pro?.nom ?? 'Pro'}</b>
              <span className="text-xs text-[#55555F] block">{nom}{membre ? ` · avec ${membre.nom}` : ''}</span>
              <span className="text-xs text-[#55555F] block">{dateLongue(r.debut)} · {heure(r.debut)}</span>
            </span>
            <b className={`text-sm whitespace-nowrap ${['annule', 'refuse', 'expire', 'annule_auto'].includes(statut) ? 'line-through text-[#8A8A94]' : ''}`}>{gnf(r.total)}</b>
          </div>
          {r.lieu === 'domicile' && <p className="w-full text-xs text-[#55555F]">À domicile : {r.adresse?.split(' · ')[0]}</p>}
        </div>

        {du > 0 && (
          <div className="p-4 rounded-2xl bg-[#24242A] flex flex-col gap-2.5">
            <span className="flex justify-between text-sm"><b>{statut === 'confirme' ? 'Reste à payer' : r.modePaiement === 'acompte' ? 'Acompte à payer' : 'À payer'}</b><b>{gnf(du)}</b></span>
            {statut === 'confirme' && <span className="text-xs text-[#A1A1AA]">À payer ici avant que le pro scanne ton QR.</span>}
            {moi?.solde >= du && <Bouton disabled={attente} onClick={() => agir(() => payerSolde(r.id))} icone={<WalletIcon size={18} weight="bold" />}>{attente ? 'Un instant…' : `Payer avec mon solde (${gnf(moi.solde)})`}</Bouton>}
            {moi?.role === 'admin' && <Bouton v="contour" disabled={attente} onClick={() => agir(() => payerTest(r.id))} icone={<FlaskIcon size={18} weight="bold" />}>Faux paiement (test admin)</Bouton>}
            {!(moi?.solde >= du) && moi?.role !== 'admin' && <span className="h-12 rounded-xl border border-[#34343B] flex items-center justify-center text-sm font-bold text-[#A1A1AA]">Orange Money arrive bientôt</span>}
          </div>
        )}

        {statut === 'confirme' && (
          <div className="grid grid-cols-3 gap-2">
            {r.telPro ? <a href={`tel:${r.telPro}`} className={tuile}><PhoneIcon size={20} weight="bold" color="#C8F04A" />Appeler</a> : <span className={tuile + ' opacity-50'}><PhoneIcon size={20} weight="bold" />Pas de numéro</span>}
            {r.lieu === 'salon' && pro?.lat != null ? <a href={`https://www.google.com/maps/dir/?api=1&destination=${pro.lat},${pro.lng}`} target="_blank" rel="noreferrer" className={tuile}><NavigationArrowIcon size={20} weight="bold" color="#C8F04A" />Y aller</a> : <span className={tuile + ' opacity-50'}><NavigationArrowIcon size={20} weight="bold" />{r.lieu === 'salon' ? 'Pas de position' : 'Il vient chez toi'}</span>}
            <button onClick={agenda} className={tuile}><CalendarCheckIcon size={20} weight="bold" color="#C8F04A" />Agenda</button>
          </div>
        )}
        {statut === 'confirme' && r.lieu === 'salon' && pro?.adresse && <p className="text-sm text-center text-[#A1A1AA]">{pro.adresse}</p>}
        {r.rembourse > 0 && <Bouton v="contour" href="/solde/" icone={<WalletIcon size={18} weight="bold" />}>{gnf(r.rembourse)} remboursés sur ton solde</Bouton>}
        {statut === 'termine' && !r.avisFait && <Bouton href={`/avis/?rdv=${r.id}`}>Laisser un avis</Bouton>}
        {['expire', 'refuse', 'annule_auto', 'annule'].includes(statut) && pro && <Bouton href={`/reserver/?pro=${pro.id}&s=${r.serviceId}`}>Choisir une autre heure</Bouton>}

        {actif && (confirmer ? (
          <div className="p-4 rounded-2xl bg-[#24242A] flex flex-col gap-2.5">
            <b>Annuler ce RDV ?</b>
            <span className="text-xs text-[#A1A1AA]">{!r.paye ? 'Tu n’as rien payé.' : r.debut - Date.now() < 86400000 ? `Moins de 24 h avant : ça compte comme une absence. Tu récupères ${moi?.absences ? '90' : '100'} % sur ton solde.` : 'Plus de 24 h avant : 100 % remboursé sur ton solde.'}</span>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setConfirmer(false)} className="h-11 rounded-xl bg-[#34343B] text-sm font-bold">Garder</button>
              <button disabled={attente} onClick={() => agir(() => annulerRdv(r.id)).then(() => setConfirmer(false))} className="h-11 rounded-xl bg-[#D13438] text-white text-sm font-bold">Annuler le RDV</button>
            </div>
          </div>
        ) : <button onClick={() => setConfirmer(true)} className="h-11 text-sm font-bold text-[#A1A1AA] underline underline-offset-4">Annuler ce rendez-vous</button>)}
        {msg && <p role="alert" className="text-sm text-center text-[#F4A3A6]">{msg}</p>}
      </div>
    </main>
  );
}

export default function Page() {
  return <Suspense><Rdv /></Suspense>;
}
