// @ts-nocheck
'use client';
import { useGarde, Ecran, Entete, Bouton, Photo, Case } from '@/components/ui';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEtat, dateCourte, signaler } from '@/lib/store';
import { useState, Suspense } from 'react';
import { FlagIcon } from '@phosphor-icons/react';
let i = [
  'Le pro n’était pas là',
  'Il a demandé de payer en dehors de l’app',
  'Comportement irrespectueux ou dangereux',
  'Le service ne correspond pas',
  'Photos trompeuses',
  'Prix différent de celui affiché',
  'Autre',
];
let o = [
  'Le client n’est pas venu',
  'Comportement irrespectueux ou dangereux',
  'Il a demandé à payer en dehors de l’app',
  'Adresse fausse (RDV à domicile)',
  'Autre',
];
function _Component() {
  var e;
  useGarde();
  useRouter();
  let u = useSearchParams();
  let x = useEtat();
  let p = x.rdvs.find((e) => e.id === u.get('rdv'));
  let m = (p == null ? undefined : p.proId) ?? u.get('pro');
  let h = u.get('client');
  let g = x.pros.find((e) => e.id === m);
  let f = h ? o : i;
  let [etat1, setEtat1] = useState([]);
  let [etat2, setEtat2] = useState('');
  let [etat3, setEtat3] = useState(false);
  let [etat4, setEtat4] = useState('');
  let [etat5, setEtat5] = useState(false);
  if (etat3) {
    return (
      <Ecran>
        <Entete titre="Signaler" />
        <div className="flex flex-col items-center text-center gap-3 py-12 page-in">
          <FlagIcon size={40} weight="bold" />
          <h1 className="text-xl font-bold">Signalement envoyé</h1>
          <p className="text-sm text-doux">L’équipe enquête et te répond sous 48 h.</p>
          <Bouton href="/accueil/">Retour à l’accueil</Bouton>
        </div>
      </Ecran>
    );
  } else {
    return (
      <Ecran>
        <Entete titre="Signaler" />
        {g && (
          <div className="flex gap-3 items-center p-3 bg-surface border border-ligne rounded-2xl">
            <Photo k={g.photos[0] ?? 'salon2'} className="w-12 h-12 rounded-xl" alt={g.nom} />
            <span>
              <b className="block">{h ? ((e = x.users.find((e) => e.id === h)) == null ? undefined : e.prenom) : g.nom}</b>
              {p && <span className="text-xs text-doux">RDV du {dateCourte(p.debut)}</span>}
            </span>
          </div>
        )}
        <span className="text-[13px] font-bold text-doux">Que s’est-il passé ? (plusieurs choix possibles)</span>
        <div className="flex flex-col gap-2">
          {f.map((e) => (
            <Case checked={etat1.includes(e)} onChange={(t) => setEtat1(t ? [...etat1, e] : etat1.filter((t) => t !== e))} key={e}>
              {e}
            </Case>
          ))}
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-bold text-doux">Explique-nous (obligatoire)</span>
          <textarea
            value={etat2}
            onChange={(e) => setEtat2(e.target.value)}
            placeholder="Ce qui s’est passé"
            className="h-24 p-3 rounded-xl border border-ligne bg-surface resize-none"
          />
        </label>
        <Bouton
          v="encre"
          disabled={!etat1.length || etat2.trim().length < 10 || etat5}
          icone={<FlagIcon size={18} weight="bold" />}
          onClick={async () => {
            setEtat5(true);
            let e = await signaler({
              rdvId: p == null ? undefined : p.id,
              cible: h ? 'client' : 'pro',
              cibleId: h ?? m,
              motifs: etat1,
              texte: etat2.trim(),
            });
            setEtat5(false);
            if (e) {
              setEtat4(e);
            } else {
              setEtat3(true);
            }
          }}
        >
          Envoyer le signalement
        </Bouton>
        {etat4 && (
          <p role="alert" className="text-sm text-alerte font-semibold">
            {etat4}
          </p>
        )}
        <p className="text-xs text-doux text-center">L’équipe enquête et te répond sous 48 h.</p>
      </Ecran>
    );
  }
}
function Page() {
  return (
    <Suspense>
      <_Component />
    </Suspense>
  );
}
export default Page;
