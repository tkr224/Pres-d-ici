'use client';
import { useState } from 'react';
import { CalendarXIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { Bouton, Champ, Feuille, Interrupteur } from '@/components/ui';
import { dateCourte, heure, useEtat, vibrer } from '@/lib/store';
import { ajouterConge, aujourdhui, cle, equipeActive, supprimerConge } from '@/lib/rdv';

const JOUR = 86400000;

const texte = (c: any) => {
  const minuit = (t: number) => t % JOUR === 0;
  if (minuit(c.debut) && minuit(c.fin)) {
    const dernier = c.fin - JOUR / 2; // la fin est le lendemain à minuit
    return dateCourte(c.debut) === dateCourte(dernier) ? dateCourte(c.debut) : `${dateCourte(c.debut)} au ${dateCourte(dernier)}`;
  }
  return `${dateCourte(c.debut)}, ${heure(c.debut)} à ${heure(c.fin)}`;
};

export function Conges({ pro }: { pro: any }) {
  const etat: any = useEtat();
  const equipe = equipeActive(etat.equipe, pro);
  const liste = etat.conges.filter((c: any) => c.proId === pro.id && c.fin > Date.now());
  const auj = cle(aujourdhui());
  const [ouvert, setOuvert] = useState(false);
  const [entier, setEntier] = useState(true);
  const [du, setDu] = useState(auj);
  const [au, setAu] = useState(auj);
  const [de, setDe] = useState('12:00');
  const [a, setA] = useState('15:00');
  const [motif, setMotif] = useState('');
  const [membre, setMembre] = useState('');
  const [msg, setMsg] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const date = (j: string, h = '00:00') => new Date(`${j}T${h}:00Z`);

  const ajouter = async () => {
    setErreur(''); setMsg('');
    if (!du || (entier && !au) || (!entier && (!de || !a))) return setErreur('Remplis les dates.');
    const fin = entier ? date(au < du ? du : au) : date(du, a);
    if (entier) fin.setUTCDate(fin.getUTCDate() + 1);
    if (equipe.length && !membre) return setErreur('Choisis pour qui.');
    setEnvoi(true);
    const r = await ajouterConge(pro.id, entier ? date(du) : date(du, de), fin, motif, membre && membre !== 'tous' ? membre : null);
    setEnvoi(false);
    if (r.erreur) return setErreur(r.erreur);
    vibrer(10);
    setOuvert(false); setMotif('');
    setMsg(r.rdvs ? `Ajouté. Attention : ${r.rdvs} RDV ${r.rdvs > 1 ? 'sont déjà pris' : 'est déjà pris'} sur cette période. Ouvre ton agenda pour ${r.rdvs > 1 ? 'les' : 'le'} garder ou l’annuler.` : 'Ajouté. Les clients ne peuvent plus réserver à ce moment.');
  };
  const date2 = 'h-12 w-full px-3 rounded-xl bg-surface border border-trait text-[15px]';

  return (
    <div className="p-3.5 bg-surface border border-ligne rounded-xl flex flex-col gap-2.5">
      <span className="flex items-center gap-3">
        <CalendarXIcon size={20} weight="bold" />
        <span className="flex-1 text-sm font-bold">Congés et absences</span>
        <button onClick={() => { setErreur(''); setOuvert(true); }} className="h-11 px-2 text-sm font-bold flex items-center gap-1"><PlusIcon size={14} weight="bold" />Ajouter</button>
      </span>
      {!liste.length && <p className="text-[13px] text-doux">Vacances, rendez-vous perso, fête : bloque un moment, les clients ne pourront pas réserver.</p>}
      {liste.map((c: any) => (
        <span key={c.id} className="flex items-center gap-2 pl-3 rounded-xl bg-fond">
          <span className="flex-1 min-w-0 py-2">
            <b className="block text-sm">{texte(c)}</b>
            <span className="block text-xs text-doux truncate">{[c.membreId ? etat.equipe.find((m: any) => m.id === c.membreId)?.nom : equipe.length ? 'Toute la boutique' : '', c.motif].filter(Boolean).join(' · ') || 'Bloqué'}</span>
          </span>
          <button aria-label={`Enlever : ${texte(c)}`} onClick={async () => { const e = await supprimerConge(c.id); setMsg(e || 'Enlevé. Les clients peuvent de nouveau réserver.'); }} className="w-11 h-11 flex items-center justify-center text-doux"><TrashIcon size={17} weight="bold" /></button>
        </span>
      ))}
      {msg && <p role="status" className="text-[13px] font-semibold">{msg}</p>}

      <Feuille ouvert={ouvert} fermer={() => setOuvert(false)} titre="Bloquer un moment">
        <div className="flex flex-col gap-4">
          <button role="switch" aria-checked={entier} onClick={() => setEntier(!entier)} className="flex items-center gap-3 p-3.5 rounded-xl bg-surface border border-ligne text-left">
            <span className="flex-1 text-sm font-bold">Journée entière</span><Interrupteur on={entier} />
          </button>
          <div className="grid grid-cols-2 gap-2.5">
            <label className={`flex flex-col gap-1.5 ${entier ? '' : 'col-span-2'}`}><span className="text-[13px] font-semibold text-doux">{entier ? 'Du' : 'Le'}</span><input type="date" min={auj} value={du} onChange={(e) => { setDu(e.target.value); if (au < e.target.value) setAu(e.target.value); }} className={date2} /></label>
            {entier ? (
              <label className="flex flex-col gap-1.5"><span className="text-[13px] font-semibold text-doux">Au (compris)</span><input type="date" min={du} value={au} onChange={(e) => setAu(e.target.value)} className={date2} /></label>
            ) : (
              <>
                <label className="flex flex-col gap-1.5"><span className="text-[13px] font-semibold text-doux">De</span><input type="time" value={de} onChange={(e) => setDe(e.target.value)} className={date2} /></label>
                <label className="flex flex-col gap-1.5"><span className="text-[13px] font-semibold text-doux">À</span><input type="time" value={a} onChange={(e) => setA(e.target.value)} className={date2} /></label>
              </>
            )}
          </div>
          {equipe.length > 0 && (
            <label className="flex flex-col gap-1.5"><span className="text-[13px] font-semibold text-doux">Pour qui ?</span>
              <select value={membre} onChange={(e) => setMembre(e.target.value)} className={date2}><option value="" disabled>Choisis…</option><option value="tous">Toute la boutique (on ferme)</option>{equipe.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}</select>
            </label>
          )}
          <Champ label="Raison (toi seul la vois)" value={motif} maxLength={60} onChange={(e: any) => setMotif(e.target.value)} placeholder="Vacances, mariage…" />
          {erreur && <p role="alert" className="text-sm font-semibold text-alerte">{erreur}</p>}
          <Bouton disabled={envoi} onClick={ajouter}>{envoi ? 'Un instant…' : 'Bloquer'}</Bouton>
        </div>
      </Feuille>
    </div>
  );
}
