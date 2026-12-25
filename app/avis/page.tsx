// @ts-nocheck
'use client';
import { useGarde, Ecran, Entete, Bouton, Photo } from '@/components/ui';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEtat, vibrer, laisserAvis } from '@/lib/store';
import { useState, Suspense } from 'react';
import { CheckCircleIcon, StarIcon } from '@phosphor-icons/react';
let m = ['Ponctuel', 'Propre', 'Bon accueil', 'Résultat top', 'Bon prix', 'Je reviendrai'];
function _Component() {
  useGarde();
  let e = useSearchParams();
  let a = useEtat();
  useRouter();
  let l = a.rdvs.find((a) => a.id === e.get('rdv'));
  let o = l && a.pros.find((e) => e.id === l.proId);
  let [etat1, setEtat1] = useState(0);
  let [etat2, setEtat2] = useState([]);
  let [etat3, setEtat3] = useState('');
  let [etat4, setEtat4] = useState('');
  let [etat5, setEtat5] = useState(false);
  let [etat6, setEtat6] = useState(false);
  if (l && o) {
    if (etat5 || l.avisFait) {
      return (
        <Ecran>
          <Entete titre="Ton avis" />
          <div className="flex flex-col items-center text-center gap-3 py-12">
            <CheckCircleIcon size={56} weight="fill" className="text-ok" />
            <h1 className="text-2xl font-bold">Merci !</h1>
            <p className="text-sm text-doux">Ton avis aide les autres à choisir.</p>
            <Bouton href={`/fiche/?id=${o.id}`}>Voir la fiche de {o.nom}</Bouton>
          </div>
        </Ecran>
      );
    } else if (l.statut !== 'termine') {
      return (
        <Ecran>
          <Entete titre="Ton avis" />
          <p className="text-sm text-doux">L’avis s’ouvre après le RDV, quand le pro a scanné ton QR.</p>
          <Bouton v="contour" href={`/rdv/?id=${l.id}`}>
            Voir le RDV
          </Bouton>
        </Ecran>
      );
    } else {
      return (
        <Ecran>
          <Entete titre="Ton avis" />
          <div className="flex items-center gap-3">
            <Photo k={o.photos[0]} className="w-14 h-14 rounded-2xl" alt={o.nom} />
            <span>
              <b className="block">{o.nom}</b>
              <span className="text-sm text-doux">Comment ça s’est passé ?</span>
            </span>
          </div>
          <div className="flex justify-center gap-2 py-3">
            {[1, 2, 3, 4, 5].map((e) => (
              <button
                aria-label={`${e} étoile${e > 1 ? 's' : ''}`}
                onClick={() => {
                  setEtat1(e);
                  vibrer(8);
                }}
                className="appui"
                key={e}
              >
                <StarIcon size={44} weight={e <= etat1 ? 'fill' : 'bold'} className={e <= etat1 ? 'text-lime' : 'text-doux'} />
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {m.map((e) => {
              let a = etat2.includes(e);
              return (
                <button
                  aria-pressed={a}
                  onClick={() => setEtat2(a ? etat2.filter((a) => a !== e) : [...etat2, e])}
                  className={`h-9 px-3.5 rounded-full border text-sm font-bold ${a ? 'bg-encre text-fond border-encre' : 'bg-surface border-ligne'}`}
                  key={e}
                >
                  {e}
                </button>
              );
            })}
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-doux">Un mot (facultatif)</span>
            <textarea
              value={etat3}
              onChange={(e) => setEtat3(e.target.value.slice(0, 500))}
              className="h-28 p-3 rounded-xl border border-ligne bg-surface resize-none"
              placeholder="Ce que tu as aimé, ce qui peut être mieux"
            />
          </label>
          {etat4 && (
            <p role="alert" className="text-sm font-semibold text-alerte">
              {etat4}
            </p>
          )}
          <Bouton
            className="mt-auto"
            disabled={!etat1 || etat6}
            onClick={async () => {
              setEtat6(true);
              let e = await laisserAvis(l.id, etat1, etat2, etat3);
              setEtat6(false);
              if (e) {
                setEtat4(e);
              } else {
                vibrer([10, 40, 10]);
                setEtat5(true);
              }
            }}
          >
            {etat6 ? 'Envoi…' : 'Publier mon avis'}
          </Bouton>
        </Ecran>
      );
    }
  } else {
    return (
      <Ecran>
        <Entete titre="Ton avis" />
        <p className="text-sm text-doux">RDV introuvable.</p>
        <Bouton v="contour" href="/mes-rdv/">
          Mes RDV
        </Bouton>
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
