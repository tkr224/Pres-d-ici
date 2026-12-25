// @ts-nocheck
'use client';
import { Fragment, useEffect, useState, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useGarde, nomCategorie, CATEGORIES, Photo } from '@/components/ui';
import { useEtat, distance, vibrer, texteDistance, gnf } from '@/lib/store';
import { estOuvert, NoteEtoile, prixMin } from '@/components/cartes-pro';
import { MagnifyingGlassIcon, XIcon, SealCheckIcon, NavigationArrowIcon, ListBulletsIcon } from '@phosphor-icons/react';
import Link from 'next/link';
let _Component = dynamic(() => import('@/components/carte-map'), {
  loadableGenerated: {
    webpack: () => [21872],
  },
  ssr: false,
  loading: () => <div className="w-full h-full bg-fond animate-pulse" />,
});
let j = (e) => e.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function Page() {
  let e = useGarde();
  let t = useEtat();
  useEffect(() => {
    try {
      localStorage.setItem('presdici:bulle:carte-vue', '1');
    } catch (e) {}
  }, []);
  let [etat1, setEtat1] = useState(null);
  let [etat2, setEtat2] = useState(false);
  let [etat3, setEtat3] = useState('');
  let [etat4, setEtat4] = useState(true);
  let N = useMemo(
    () =>
      t.pros
        .filter(
          (t) =>
            t.statut === 'valide' &&
            !(e == null ? undefined : e.prosMasques.includes(t.id)) &&
            (!etat1 || t.categorie === etat1) &&
            (!etat2 || estOuvert(t)) &&
            (!etat3.trim() ||
              j(`${t.nom} ${t.quartier} ${nomCategorie(t.categorie)} ${t.services.map((e) => e.nom).join(' ')}`).includes(j(etat3.trim()))),
        )
        .sort((e, a) => (t.ici && e.lat != null && a.lat != null ? distance(t.ici, e) - distance(t.ici, a) : 0)),
    [t.pros, t.ici, etat1, etat2, etat3, e == null ? undefined : e.prosMasques],
  );
  let Z = N.filter((e) => e.lat != null);
  let E = useMemo(() => new Set(N.filter((e) => estOuvert(e)).map((e) => e.id)), [N]);
  let [etat5, setEtat5] = useState();
  let H = useRef(null);
  let _ = useRef(false);
  let S = (e) => {
    var t;
    setEtat5(e);
    setEtat4(true);
    vibrer(8);
    _.current = true;
    let a = (t = H.current) == null ? undefined : t.querySelector(`[data-id="${e}"]`);
    if (a != null) {
      a.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
    setTimeout(() => {
      _.current = false;
    }, 600);
  };
  return (
    <main className="fixed inset-0 lg:left-[248px] fade-in">
      <div className="absolute inset-0">
        <_Component pros={Z} choisi={etat5} onChoix={S} ouverts={E} />
      </div>
      <div className="absolute top-3 inset-x-0 z-[500] mx-auto max-w-[520px] px-3 flex flex-col gap-2 pointer-events-none">
        <label className="pointer-events-auto flex items-center gap-2 h-12 px-4 rounded-2xl bg-surface border border-ligne shadow-lg">
          <MagnifyingGlassIcon size={18} weight="bold" className="text-doux" />
          <input
            value={etat3}
            onChange={(e) => setEtat3(e.target.value)}
            placeholder="Chercher un pro, un quartier…"
            className="flex-1 bg-transparent outline-none text-[15px]"
          />
          {etat3 ? (
            <button aria-label="Effacer" onClick={() => setEtat3('')}>
              <XIcon size={16} weight="bold" />
            </button>
          ) : (
            <span className="text-xs font-bold text-doux whitespace-nowrap">{Z.length} sur la carte</span>
          )}
        </label>
        <div className="pointer-events-auto flex gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            aria-pressed={etat2}
            onClick={() => setEtat2(!etat2)}
            className={`h-9 px-3.5 rounded-xl text-[13px] font-bold border whitespace-nowrap shadow-sm flex items-center gap-1.5 ${etat2 ? 'bg-encre text-fond border-encre' : 'bg-surface border-ligne'}`}
          >
            <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
            Ouvert maintenant
          </button>
          {CATEGORIES.map((e) => (
            <button
              aria-pressed={etat1 === e.id}
              onClick={() => setEtat1(etat1 === e.id ? null : e.id)}
              className={`h-9 px-3.5 rounded-xl text-[13px] font-bold border whitespace-nowrap shadow-sm flex items-center gap-1.5 ${etat1 === e.id ? 'bg-encre text-fond border-encre' : 'bg-surface border-ligne'}`}
              key={e.id}
            >
              <e.Icone size={15} weight="bold" />
              {e.nom}
            </button>
          ))}
        </div>
      </div>
      <div className="absolute bottom-[100px] lg:bottom-4 inset-x-0 z-[500] flex flex-col gap-2 pointer-events-none">
        {!etat4 && N.length > 0 && (
          <button
            onClick={() => setEtat4(true)}
            className="pointer-events-auto self-center h-10 px-4 rounded-full bg-encre text-fond text-sm font-bold shadow-lg flex items-center gap-2"
          >
            <ListBulletsIcon size={16} weight="bold" />
            Voir les {N.length} pros
          </button>
        )}
        {!N.length && (
          <div className="pointer-events-auto mx-3 p-4 rounded-2xl bg-surface border border-ligne text-sm sheet-in">
            Aucun pro ne correspond. Essaie un autre filtre.
          </div>
        )}
        {etat4 && N.length > 0 && (
          <>
            <button
              aria-label="Cacher la liste"
              onClick={() => setEtat4(false)}
              className="pointer-events-auto self-center w-10 h-1.5 rounded-full bg-encre/30"
            />
            <div
              ref={H}
              onScroll={() => {
                let e;
                if (_.current || !H.current) {
                  return;
                }
                let t = H.current;
                let a = t.scrollLeft + t.clientWidth / 2;
                let l = Infinity;
                t.querySelectorAll('[data-id]').forEach((t) => {
                  let n = t.offsetLeft + t.offsetWidth / 2;
                  if (Math.abs(n - a) < l) {
                    l = Math.abs(n - a);
                    e = t.dataset.id;
                  }
                });
                if (e && e !== etat5) {
                  setEtat5(e);
                }
              }}
              className="pointer-events-auto flex gap-2.5 overflow-x-auto no-scrollbar snap-x snap-mandatory px-[max(12px,calc(50%-170px))] pb-1"
            >
              {N.map((e) => {
                let a = e.id === etat5;
                let n = t.ici && e.lat != null ? texteDistance(distance(t.ici, e)) : e.quartier;
                return (
                  <div
                    data-id={e.id}
                    onClick={() => {
                      if (!a) {
                        S(e.id);
                      }
                    }}
                    className={`snap-center shrink-0 w-[300px] lg:w-[340px] p-2.5 rounded-2xl bg-surface border flex gap-3 shadow-lg transition-all ${a ? 'border-encre' : 'border-ligne opacity-90'}`}
                    key={e.id}
                  >
                    {e.photos[0] ? (
                      <Photo k={e.photos[0]} className="w-[84px] h-[104px] rounded-xl" alt={e.nom} />
                    ) : (
                      <span className="w-[84px] h-[104px] rounded-xl bg-nuit" />
                    )}
                    <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                      <b className="text-[15px] flex items-center gap-1">
                        <span className="truncate">{e.nom}</span>
                        {e.verifie && <SealCheckIcon size={14} weight="fill" className="shrink-0" />}
                      </b>
                      <span className="text-xs text-doux truncate">
                        {nomCategorie(e.categorie)}
                        {n ? ` · ${n}` : ''}
                        {e.lat == null ? ' · pas sur la carte' : ''}
                      </span>
                      <span className="flex items-center gap-2 text-xs">
                        <NoteEtoile proId={e.id} />
                        {E.has(e.id) && <span className="text-[#16A34A] font-bold">● Ouvert</span>}
                      </span>
                      <span className="mt-auto flex gap-1.5">
                        <Link
                          href={`/fiche/?id=${e.id}`}
                          className="flex-1 h-9 rounded-lg bg-lime text-[#111114] text-xs font-extrabold flex items-center justify-center whitespace-nowrap"
                        >
                          Voir · dès {gnf(prixMin(e)).replace(' GNF', '')}
                        </Link>
                        {e.lat != null && (
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${e.lat},${e.lng}`}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Itinéraire"
                            className="w-9 h-9 rounded-lg border border-ligne flex items-center justify-center"
                          >
                            <NavigationArrowIcon size={16} weight="bold" />
                          </a>
                        )}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
export default Page;
