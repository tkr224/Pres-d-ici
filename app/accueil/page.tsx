// @ts-nocheck
'use client';
import { useEtat, basculerCoeur, vibrer, gnf, prosVus, storiesActives, distance } from '@/lib/store';
import { useState, useMemo, useEffect } from 'react';
import { Photo, nomCategorie, useGarde, Ecran, Logo, CATEGORIES, Squelette } from '@/components/ui';
import {
  SealCheckIcon,
  PushPinIcon,
  PlayIcon,
  HeartIcon,
  ImagesIcon,
  CalendarCheckIcon,
  MapPinIcon,
  MapTrifoldIcon,
  BellIcon,
  MagnifyingGlassIcon,
  SlidersHorizontalIcon,
  BriefcaseIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
  ClockCounterClockwiseIcon,
} from '@phosphor-icons/react';
import { Visionneuse } from '@/components/visionneuse';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { estOuvert, CartePro } from '@/components/cartes-pro';
import { Bulle, CartesAFaire, AstuceDuJour } from '@/components/astuces';
import { BarreStories, LecteurStories } from '@/components/stories';
import Link from 'next/link';
function F(e) {
  let { pros: pros2, ouvrirStory: ouvrirStory2 } = e;
  let a = useEtat();
  let [etat1, setEtat1] = useState(6);
  let [etat2, setEtat2] = useState(null);
  let [etat3, setEtat3] = useState('');
  let p = useMemo(() => {
    pros2.map((e) => e.id);
    return [].sort((e, s) => s.at - e.at);
  }, [a.stories, pros2]);
  let m = pros2
    .flatMap((e) =>
      e.realisations.map((s, l) => ({
        k: s,
        i: l,
        p: e,
      })),
    )
    .slice(0, 12);
  if (!p.length && !m.length) {
    return null;
  }
  let h = (e) => (e.services.length ? Math.min(...e.services.map((e) => e.prix)) : 0);
  return (
    <div className="flex flex-col gap-4">
      {m.length > 0 && (
        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-bold">Réalisations</h2>
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
            {m.map((e) => {
              let { k: k2, i: i2, p: p2 } = e;
              return (
                <button
                  onClick={() =>
                    setEtat2({
                      images: p2.realisations,
                      i: i2,
                      titre: p2.nom,
                    })
                  }
                  className="appui shrink-0 w-[118px] text-left"
                  key={p2.id + i2}
                >
                  <Photo k={k2} className="w-[118px] h-[148px] rounded-2xl" alt={`Réalisation de ${p2.nom}`} />
                  <span className="block mt-1 text-xs font-bold truncate">{p2.nom}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      {p.length > 0 && (
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-bold">L’actu des pros</h2>
          <span className="text-sm text-doux">
            {p.length} {p.length > 1 ? 'stories' : 'story'}
          </span>
        </div>
      )}
      <div className="flex flex-col gap-4 cascade">
        {p.slice(0, etat1).map((e) => {
          let s = e.story;
          let i = !!s && a.reactions.includes(s.id);
          return (
            <article className="bg-surface border border-ligne rounded-3xl overflow-hidden" key={e.cle}>
              <Link href={`/fiche/?id=${e.pro.id}`} className="flex items-center gap-3 p-3">
                {e.pro.photos[0] ? (
                  <Photo k={e.pro.photos[0]} className="w-10 h-10 rounded-full" alt={e.pro.nom} />
                ) : (
                  <span className="w-10 h-10 rounded-full bg-nuit" />
                )}
                <span className="flex-1 min-w-0">
                  <b className="text-sm flex items-center gap-1">
                    <span className="truncate">{e.pro.nom}</span>
                    {e.pro.verifie && <SealCheckIcon size={15} weight="fill" className="text-ok shrink-0" />}
                  </b>
                  <span className="text-xs text-doux">
                    {nomCategorie(e.pro.categorie)} ·{' '}
                    {s
                      ? s.expire > Date.now()
                        ? ((e) => {
                            let s = Math.round((Date.now() - e) / 60000);
                            if (s < 60) {
                              return `${Math.max(1, s)} min`;
                            } else if (s < 1440) {
                              return `${Math.round(s / 60)} h`;
                            } else if (s < 43200) {
                              return `${Math.round(s / 1440)} j`;
                            } else {
                              return 'il y a un moment';
                            }
                          })(s.at)
                        : 'À la une'
                      : 'Réalisations'}
                  </span>
                </span>
                {(s == null ? undefined : s.aLaUne) && <PushPinIcon size={16} weight="fill" className="text-doux" />}
              </Link>
              {s ? (
                <button
                  onClick={() => {
                    ouvrirStory2(
                      [
                        {
                          pro: e.pro,
                          stories: [s],
                        },
                      ],
                      0,
                    );
                  }}
                  onDoubleClick={() => {
                    if (!i) {
                      basculerCoeur(s.id);
                      vibrer(10);
                      setEtat3(s.id);
                      setTimeout(() => setEtat3(''), 900);
                    }
                  }}
                  className="relative block w-full aspect-[4/5] bg-black"
                >
                  {s.type === 'video' ? (
                    <>
                      <video src={s.media} muted={true} playsInline={true} preload="metadata" className="w-full h-full object-cover" />
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-14 h-14 rounded-full bg-black/50 text-white flex items-center justify-center">
                          <PlayIcon size={26} weight="fill" />
                        </span>
                      </span>
                    </>
                  ) : (
                    <img src={s.media} alt={s.legende || `Story de ${e.pro.nom}`} loading="lazy" className="w-full h-full object-cover" />
                  )}
                  {etat3 === s.id && (
                    <HeartIcon size={96} weight="fill" className="gros-coeur absolute inset-0 m-auto text-lime pointer-events-none" />
                  )}
                </button>
              ) : (
                <div
                  className={`grid gap-0.5 ${e.images.length === 1 ? 'grid-cols-1' : e.images.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}
                >
                  {e.images.slice(0, 6).map((s, l) => (
                    <button
                      onClick={() =>
                        setEtat2({
                          images: e.images,
                          i: l,
                          titre: e.pro.nom,
                        })
                      }
                      className={`relative bg-nuit ${e.images.length < 3 ? 'aspect-[4/5]' : l === 0 ? 'col-span-2 row-span-2 aspect-square' : 'aspect-square'}`}
                      key={l}
                    >
                      <Photo k={s} className="absolute inset-0 w-full h-full" alt={`Réalisation de ${e.pro.nom}`} />
                      {l === 5 && e.images.length > 6 && (
                        <span className="absolute inset-0 bg-black/55 text-white font-bold flex items-center justify-center">
                          +{e.images.length - 6}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
              {(s == null ? undefined : s.legende) && <p className="px-3.5 pt-3 text-sm">{s.legende}</p>}
              <div className="flex items-center gap-2 p-3">
                {s ? (
                  <button
                    aria-label={i ? 'Je n’aime plus' : 'J’aime'}
                    aria-pressed={i}
                    onClick={() => {
                      basculerCoeur(s.id);
                      vibrer(10);
                    }}
                    className="appui w-11 h-11 rounded-xl border border-ligne flex items-center justify-center"
                  >
                    <HeartIcon size={22} weight={i ? 'fill' : 'bold'} className={i ? 'text-lime rebond' : ''} />
                  </button>
                ) : (
                  <button
                    onClick={() =>
                      setEtat2({
                        images: e.images,
                        i: 0,
                        titre: e.pro.nom,
                      })
                    }
                    className="appui h-11 px-3 rounded-xl border border-ligne text-sm font-bold flex items-center gap-1.5"
                  >
                    <ImagesIcon size={18} weight="bold" />
                    {e.images.length} photo{e.images.length > 1 ? 's' : ''}
                  </button>
                )}
                <Link
                  href={`/fiche/?id=${e.pro.id}`}
                  className="appui flex-1 h-11 rounded-xl bg-lime text-[#111114] text-sm font-bold flex items-center justify-center gap-2"
                >
                  <CalendarCheckIcon size={18} weight="bold" />
                  <span className="whitespace-nowrap">Réserver{h(e.pro) ? ` · dès ${gnf(h(e.pro)).replace(' GNF', '')}` : ''}</span>
                </Link>
              </div>
            </article>
          );
        })}
      </div>
      {etat1 < p.length && (
        <button onClick={() => setEtat1(etat1 + 6)} className="appui h-12 rounded-xl border border-ligne bg-surface font-bold text-sm">
          Voir plus
        </button>
      )}
      {etat2 && <Visionneuse images={etat2.images} depart={etat2.i} titre={etat2.titre} fermer={() => setEtat2(null)} />}
    </div>
  );
}
let _ = dynamic(() => import('@/components/carte-map'), {
  loadableGenerated: {
    webpack: () => [21872],
  },
  ssr: false,
  loading: () => <div className="w-full h-full squelette" />,
});
function Page() {
  let e = useGarde();
  let s = useEtat();
  let l = useRouter();
  let [etat1, setEtat1] = useState('tous');
  let [etat2, setEtat2] = useState(null);
  let [etat3, setEtat3] = useState(null);
  let [etat4, setEtat4] = useState([]);
  useEffect(() => {
    setEtat4(prosVus());
  }, []);
  let C = s.notifs.filter((s) => s.userId === (e == null ? undefined : e.id) && !s.lu).length;
  let q = new Date().getHours();
  let T = useMemo(
    () => s.pros.filter((s) => s.statut === 'valide' && !(e == null ? undefined : e.prosMasques.includes(s.id))),
    [s.pros, e == null ? undefined : e.prosMasques],
  );
  useEffect(() => {
    let e = new URLSearchParams(location.search).get('story');
    if (!e || !s.pret) {
      return;
    }
    let l = T.find((s) => s.id === e);
    let t = l ? storiesActives(s, l.id) : [];
    if (l && t.length) {
      setEtat3({
        g: [
          {
            pro: l,
            stories: t,
          },
        ],
        i: 0,
      });
    }
    history.replaceState(null, '', '/accueil/');
  }, [s.pret]);
  let A = useMemo(
    () =>
      T.filter((e) => etat1 === 'tous' || (etat1 === 'salon' ? e.salon : e.domicile))
        .filter((e) => !etat2 || e.categorie === etat2)
        .sort((e, l) => {
          let i = (e) => (e.miseEnAvantJusqua && e.miseEnAvantJusqua > Date.now() ? 0 : 1);
          return i(e) - i(l) || (s.ici ? (distance(s.ici, e) ?? 99) - (distance(s.ici, l) ?? 99) : l.createdAt - e.createdAt);
        }),
    [T, s.ici, etat1, etat2],
  );
  let D = A.filter(estOuvert).length;
  let B = etat4
    .map((e) => T.find((s) => s.id === e))
    .filter(Boolean)
    .slice(0, 8);
  let P = s.pret || s.pros.length > 0;
  return (
    <Ecran nav={true} large="plein">
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-8 lg:items-start">
        <div className="flex flex-col gap-4 min-w-0">
          <div className="flex items-center gap-2">
            <span className="lg:hidden w-12 h-12 rounded-full bg-surface border border-ligne flex items-center justify-center">
              <Logo taille={22} />
            </span>
            <Link
              href="/profil/infos/"
              className="appui flex-1 min-w-0 h-12 rounded-full bg-surface border border-ligne flex items-center gap-2 px-4 text-sm font-bold"
            >
              <MapPinIcon size={18} weight="bold" className="shrink-0" />
              <span className="truncate">{(e == null ? undefined : e.quartier) || 'Ton quartier'}</span>
            </Link>
            <Bulle
              id="carte"
              texte="Ouvre la carte pour voir tous les pros autour de toi."
              alignement="droite"
              fleche="right-[66px]"
              className="flex"
            >
              <span className="flex h-12 rounded-full bg-surface border border-ligne overflow-hidden">
                <Link href="/carte/" aria-label="Carte" className="appui w-12 flex items-center justify-center">
                  <MapTrifoldIcon size={20} weight="bold" />
                </Link>
                <span className="w-px bg-ligne" />
                <Link
                  href="/notifications/"
                  aria-label={`Notifications, ${C} non lues`}
                  className="appui relative w-12 flex items-center justify-center"
                >
                  <BellIcon size={20} weight="bold" />
                  {C > 0 && <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-lime ring-2 ring-surface animate-pulse" />}
                </Link>
              </span>
            </Bulle>
          </div>
          <div>
            <p className="text-sm text-doux">
              {q < 5 ? 'Bonne nuit' : q < 12 ? 'Bonjour' : q < 18 ? 'Bon après-midi' : 'Bonsoir'} {e == null ? undefined : e.prenom},
            </p>
            <h1 className="text-[26px] leading-tight font-bold">On te fait quoi aujourd’hui ?</h1>
          </div>
          {e && <CartesAFaire moi={e} />}
          <Bulle
            id="stories"
            texte="Les stories des pros : touche un rond pour voir leur travail du jour."
            alignement="gauche"
            className="block"
          >
            <BarreStories
              pros={T}
              ouvrir={(e, s) =>
                setEtat3({
                  g: e,
                  i: s,
                })
              }
            />
          </Bulle>
          <div className="flex gap-2">
            <Link
              href="/recherche/"
              className="appui flex-1 h-[52px] flex items-center gap-2.5 px-4 bg-surface border border-ligne rounded-full text-[15px] text-doux"
            >
              <MagnifyingGlassIcon size={19} weight="bold" />
              Tresses, barbier, ongles…
            </Link>
            <Bulle id="filtres" texte="Filtre par prix, distance ou pros ouverts maintenant." alignement="droite" className="flex">
              <Link
                href="/recherche/?filtres=1"
                aria-label="Filtres"
                className="appui w-[52px] h-[52px] rounded-full bg-encre text-fond flex items-center justify-center"
              >
                <SlidersHorizontalIcon size={20} weight="bold" />
              </Link>
            </Bulle>
          </div>
          <div className="relative flex p-1 bg-surface border border-ligne rounded-xl" role="tablist">
            <span
              aria-hidden="true"
              className="absolute top-1 bottom-1 w-[calc((100%-8px)/3)] rounded-lg bg-encre transition-[left] duration-300 ease-[cubic-bezier(.2,.8,.2,1)]"
              style={{
                left: `calc(4px + ${['tous', 'salon', 'domicile'].indexOf(etat1)} * (100% - 8px) / 3)`,
              }}
            />
            {['tous', 'salon', 'domicile'].map((e) => (
              <button
                role="tab"
                aria-selected={etat1 === e}
                onClick={() => {
                  vibrer(8);
                  setEtat1(e);
                }}
                className={`relative z-10 flex-1 h-10 rounded-lg text-sm font-bold transition-colors duration-300 ${etat1 === e ? 'text-fond' : 'text-doux'}`}
                key={e}
              >
                {e === 'tous' ? 'Tous' : e === 'salon' ? 'Au salon' : 'À domicile'}
              </button>
            ))}
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4">
            {CATEGORIES.map((e) => {
              let { id: id2, nom: nom2, Icone: Icone2 } = e;
              let i = etat2 === id2;
              return (
                <button
                  aria-pressed={i}
                  onClick={() => {
                    vibrer(8);
                    setEtat2(i ? null : id2);
                  }}
                  className="appui flex flex-col items-center gap-1.5 text-[11px] font-bold shrink-0 w-[58px]"
                  key={id2}
                >
                  <span
                    className={`w-[54px] h-[54px] rounded-2xl flex items-center justify-center border transition-all duration-300 ${i ? 'bg-lime border-lime text-[#111114] scale-105' : 'bg-surface border-ligne'}`}
                  >
                    <Icone2 size={22} weight={i ? 'fill' : 'bold'} />
                  </span>
                  {nom2}
                </button>
              );
            })}
          </div>
          <div
            role="link"
            tabIndex={0}
            aria-label="Ouvrir la carte"
            onClick={() => l.push('/carte/')}
            onKeyDown={(e) => e.key === 'Enter' && l.push('/carte/')}
            className="lg:hidden appui relative h-[150px] rounded-2xl overflow-hidden border border-ligne cursor-pointer"
          >
            <div className="absolute inset-0">
              <_
                pros={A}
                interactive={false}
                onChoix={(e) => {
                  vibrer(8);
                  l.push(`/fiche/?id=${e}`);
                }}
              />
            </div>
            <span className="absolute left-3 bottom-3 z-[500] px-2.5 py-1.5 rounded-md bg-lime text-[#111114] text-[11px] font-extrabold flex items-center gap-1.5 pointer-events-none">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111114] animate-pulse" />
              Ouverts maintenant · {D}
            </span>
            <span className="absolute right-3 bottom-3 z-[500] h-9 px-3 rounded-lg bg-surface flex items-center gap-1.5 text-xs font-bold pointer-events-none">
              <MapTrifoldIcon size={16} weight="bold" />
              Agrandir
            </span>
          </div>
          {(e == null ? undefined : e.role) === 'pro' && (
            <Link href="/pro/" className="lg:hidden appui flex items-center gap-3 p-4 rounded-2xl bg-nuit text-[#F4F4F5]">
              <BriefcaseIcon size={22} weight="bold" color="#C8F04A" />
              <span className="flex-1 font-bold">Mon espace pro</span>
              <ArrowRightIcon size={18} weight="bold" />
            </Link>
          )}
          {(e == null ? undefined : e.role) === 'admin' && (
            <Link href="/admin/" className="lg:hidden appui flex items-center gap-3 p-4 rounded-2xl bg-nuit text-[#F4F4F5]">
              <ShieldCheckIcon size={22} weight="bold" color="#C8F04A" />
              <span className="flex-1 font-bold">Espace admin</span>
              <ArrowRightIcon size={18} weight="bold" />
            </Link>
          )}
          {B.length > 0 && (
            <>
              <h2 className="text-lg font-bold flex items-center gap-2">
                <ClockCounterClockwiseIcon size={20} weight="bold" />
                Vus récemment
              </h2>
              <div className="flex gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4 cascade">
                {B.map((e) => (
                  <Link
                    href={`/fiche/?id=${e.id}`}
                    className="appui shrink-0 w-[120px] rounded-2xl overflow-hidden bg-surface border border-ligne"
                    key={e.id}
                  >
                    {e.photos[0] ? (
                      <Photo k={e.photos[0]} className="w-full h-[80px]" alt={e.nom} />
                    ) : (
                      <span className="block w-full h-[80px] bg-nuit" />
                    )}
                    <span className="block p-2 text-xs font-bold truncate">{e.nom}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
          <div className="flex justify-between items-baseline">
            <span>
              <h2 className="text-lg font-bold">Tous les pros</h2>
              {s.ici && <span className="block text-xs text-doux">Du plus proche au plus loin</span>}
            </span>
            <span className="text-sm text-doux">{P ? `${A.length} pro${A.length > 1 ? 's' : ''}` : ''}</span>
          </div>
          {P ? (
            A.length ? (
              <div className="grid grid-cols-2 2xl:grid-cols-3 gap-2.5 cascade" key={`${etat1}${etat2}`}>
                {A.map((e) => (
                  <CartePro p={e} key={e.id} />
                ))}
              </div>
            ) : T.length ? (
              <p className="text-sm text-doux text-center py-8 fade-in">Aucun pro ne correspond. Essaie une autre catégorie.</p>
            ) : (
              <div className="p-5 rounded-2xl bg-surface border border-ligne flex flex-col gap-2 text-center items-center">
                <b>Les premiers pros arrivent</b>
                <p className="text-sm text-doux">
                  Près d’ici vient d’ouvrir. Tu proposes un service beauté ? Sois parmi les premiers : 2 mois Pro offerts.
                </p>
                {(e == null ? undefined : e.role) === 'client' && !e.proId && (
                  <Link
                    href="/devenir-pro/"
                    className="appui mt-1 h-11 px-4 rounded-xl bg-encre text-fond font-bold text-sm flex items-center"
                  >
                    Devenir pro
                  </Link>
                )}
              </div>
            )
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {[0, 1, 2, 3].map((e) => (
                <Squelette className="h-[196px]" key={e} />
              ))}
            </div>
          )}
          <F
            pros={A.length ? A : T}
            ouvrirStory={(e, s) =>
              setEtat3({
                g: e,
                i: s,
              })
            }
          />
        </div>
        <aside className="hidden lg:block sticky top-8 h-[calc(100dvh-64px)] rounded-3xl overflow-hidden border border-ligne">
          <_ pros={A} onChoix={(e) => l.push(`/fiche/?id=${e}`)} />
          <span className="absolute left-4 top-4 z-[500] px-3 py-2 rounded-xl bg-surface border border-ligne text-sm font-bold pointer-events-none">
            {A.length} pros sur la carte
          </span>
        </aside>
      </div>
      {etat3 && <LecteurStories groupes={etat3.g} depart={etat3.i} fermer={() => setEtat3(null)} />}
      {e && <AstuceDuJour moi={e} />}
    </Ecran>
  );
}
export default Page;
