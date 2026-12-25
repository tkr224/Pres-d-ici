// @ts-nocheck
'use client';
import { Photo, Feuille, nomCategorie } from '@/components/ui';
import {
  useEtat,
  useMoi,
  storiesActives,
  vibrer,
  marquerVue,
  statsStories,
  extraitDeezer,
  basculerCoeur,
  masquerPro,
  signalerStory,
} from '@/lib/store';
import { useState, useRef, useCallback, useEffect } from 'react';
import {
  MusicNotesIcon,
  SpeakerSlashIcon,
  SpeakerHighIcon,
  DotsThreeIcon,
  XIcon,
  HeartIcon,
  EyeIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  CalendarCheckIcon,
  WhatsappLogoIcon,
  LinkSimpleIcon,
  EyeSlashIcon,
  FlagIcon,
  CaretDownIcon,
  WarningIcon,
} from '@phosphor-icons/react';
import Link from 'next/link';
function RondStory(e) {
  let { pro: pro2, vu: vu2, taille: taille2 = 64, label: label2 } = e;
  return (
    <span
      className="flex flex-col items-center gap-1.5 shrink-0"
      style={{
        width: taille2 + 8,
      }}
    >
      <span className={`anneau ${vu2 ? 'vu' : ''}`}>
        <span
          className="block overflow-hidden bg-nuit"
          style={{
            width: taille2,
            height: taille2,
          }}
        >
          {pro2.photos[0] && <Photo k={pro2.photos[0]} className="w-full h-full" alt={pro2.nom} />}
        </span>
      </span>
      <span className="text-[11px] font-bold truncate w-full text-center">{label2 ?? pro2.nom}</span>
    </span>
  );
}
function BarreStories(e) {
  let { pros: pros2, ouvrir: ouvrir2 } = e;
  let n = useEtat();
  let a = useMoi();
  let r = pros2
    .map((e) => ({
      pro: e,
      stories: storiesActives(n, e.id),
    }))
    .filter((e) => e.stories.length)
    .sort((e, t) => {
      let s = (e) => +!!e.stories.every((e) => n.vues.includes(e.id));
      let l = (e) => +!n.suivis.includes(e.pro.id);
      return s(e) - s(t) || l(e) - l(t) || t.stories[t.stories.length - 1].at - e.stories[e.stories.length - 1].at;
    });
  let o = (a == null ? undefined : a.proId) ? n.pros.find((e) => e.id === a.proId && e.statut === 'valide') : null;
  if (r.length || o) {
    return (
      <div className="flex gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4 py-0.5 cascade">
        {o && !r.some((e) => e.pro.id === o.id) && (
          <Link href="/pro-stories/" className="appui flex flex-col items-center gap-1.5 shrink-0 w-[72px]">
            <span className="w-[69px] h-[69px] rounded-full border-2 border-dashed border-ligne flex items-center justify-center text-2xl font-bold text-doux">
              +
            </span>
            <span className="text-[11px] font-bold">Ta story</span>
          </Link>
        )}
        {r.map((e, t) => (
          <button
            className="appui"
            onClick={() => {
              vibrer(8);
              ouvrir2(r, t);
            }}
            aria-label={`Stories de ${e.pro.nom}`}
            key={e.pro.id}
          >
            <RondStory
              pro={e.pro}
              vu={e.stories.every((e) => n.vues.includes(e.id))}
              label={e.pro.id === (a == null ? undefined : a.proId) ? 'Ta story' : undefined}
            />
          </button>
        ))}
      </div>
    );
  } else {
    return null;
  }
}
function LecteurStories(e) {
  var t;
  var s;
  let { groupes: groupes2, depart: depart2, fermer: fermer2 } = e;
  let P = useEtat();
  let q = useMoi();
  let [etat1, setEtat1] = useState(depart2);
  let R = groupes2[etat1];
  let _ = (e) =>
    Math.max(
      0,
      e.stories.findIndex((e) => !P.vues.includes(e.id)),
    );
  let [etat2, setEtat2] = useState(() => _(groupes2[depart2]));
  let [etat3, setEtat3] = useState(false);
  let [etat4, setEtat4] = useState(5000);
  let [etat5, setEtat5] = useState(0);
  let [etat6, setEtat6] = useState(0);
  let [etat7, setEtat7] = useState(false);
  let [etat8, setEtat8] = useState('');
  let [etat9, setEtat9] = useState(false);
  let [etat10, setEtat10] = useState(false);
  let [etat11, setEtat11] = useState(false);
  let [etat12, setEtat12] = useState({});
  let el = useRef(null);
  let en = useRef(null);
  let [etat13, setEtat13] = useState(false);
  let er = useRef(0);
  let eo = useRef(0);
  let ec = useRef(null);
  let ed = R == null ? undefined : R.stories[etat2];
  let eu = !!ed && ed.ownerId === (q == null ? undefined : q.id);
  let ex = useCallback(() => {
    if (R) {
      if (etat2 < R.stories.length - 1) {
        setEtat2(etat2 + 1);
        setEtat5((e) => e + 1);
      } else if (etat1 < groupes2.length - 1) {
        let e = etat1 + 1;
        setEtat1(e);
        setEtat2(_(groupes2[e]));
        setEtat5((e) => e + 1);
      } else {
        fermer2();
      }
    }
  }, [R, etat2, etat1, groupes2, fermer2]);
  let ep = () => {
    if (etat2 > 0) {
      setEtat2(etat2 - 1);
      setEtat5((e) => e + 1);
    } else if (etat1 > 0) {
      let e = etat1 - 1;
      setEtat1(e);
      setEtat2(groupes2[e].stories.length - 1);
      setEtat5((e) => e + 1);
    } else {
      setEtat5((e) => e + 1);
    }
  };
  useEffect(() => {
    if (ed) {
      marquerVue(ed.id);
      if (ed.type === 'photo') {
        setEtat4(5000);
      }
    }
  }, [ed == null ? undefined : ed.id]);
  useEffect(() => {
    if (eu && ed) {
      statsStories(R.stories.map((e) => e.id)).then(setEtat12);
    }
  }, [eu, etat1]);
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    let e = (e) => {
      if (e.key === 'Escape') {
        fermer2();
      }
      if (e.key === 'ArrowRight') {
        ex();
      }
      if (e.key === 'ArrowLeft') {
        ep();
      }
    };
    window.addEventListener('keydown', e);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', e);
    };
  });
  useEffect(() => {
    let e = el.current;
    if (e) {
      if (etat3 || etat7) {
        e.pause();
      } else {
        e.play().catch(() => {});
      }
    }
  }, [etat3, etat7, ed == null ? undefined : ed.id]);
  useEffect(() => {
    let e = ed == null ? undefined : ed.musique;
    if (!e) {
      return;
    }
    let t = null;
    let s = false;
    extraitDeezer(e.id).then((l) => {
      if (l && !s) {
        (t = new Audio(l)).loop = true;
        t.muted = etat13;
        t.currentTime = e.debut || 0;
        en.current = t;
        t.play().catch(() => {});
      }
    });
    return () => {
      s = true;
      if (t) {
        t.pause();
        t.src = '';
      }
      en.current = null;
    };
  }, [ed == null ? undefined : ed.id]);
  useEffect(() => {
    let e = en.current;
    if (e) {
      e.muted = etat13;
      if (etat3 || etat7) {
        e.pause();
      } else {
        e.play().catch(() => {});
      }
    }
  }, [etat3, etat7, etat13]);
  useEffect(() => {
    if (ed) {
      var e;
      let t = R.stories.slice(etat2 + 1, etat2 + 2)[0] || ((e = groupes2[etat1 + 1]) == null ? undefined : e.stories[0]);
      if ((t == null ? undefined : t.type) === 'photo') {
        new Image().src = t.media;
      }
    }
  }, [ed == null ? undefined : ed.id]);
  if (!R || !ed) {
    return null;
  }
  let em = P.reactions.includes(ed.id);
  let ef = etat3 || etat7;
  return (
    <div
      className="fixed inset-0 z-[80] bg-black flex items-center justify-center voile"
      role="dialog"
      aria-modal="true"
      aria-label={`Story de ${R.pro.nom}`}
    >
      <div
        className="relative w-full h-full max-w-[440px] bg-black overflow-hidden select-none"
        onPointerDown={(e) => {
          er.current = Date.now();
          ec.current = e.clientY;
          setEtat3(true);
        }}
        onPointerUp={(e) => {
          setEtat3(false);
          if (ec.current !== null && e.clientY - ec.current > 110) {
            fermer2();
            return;
          }
          ec.current = null;
          ((e) => {
            let t = Date.now();
            if (Date.now() - er.current > 250) {
              return;
            }
            let s = e.clientX / window.innerWidth;
            if (t - eo.current < 280 && s > 0.33) {
              eo.current = 0;
              if (!em) {
                basculerCoeur(ed.id);
              }
              setEtat6((e) => e + 1);
              vibrer([8, 30, 8]);
              return;
            }
            eo.current = t;
            setTimeout(() => {
              if (eo.current === t) {
                if (s < 0.33) {
                  ep();
                } else {
                  ex();
                }
              }
            }, 280);
          })(e);
        }}
        onPointerCancel={() => setEtat3(false)}
      >
        {ed.type === 'video' ? (
          <video
            ref={el}
            src={ed.media}
            className="absolute inset-0 w-full h-full object-contain"
            autoPlay={true}
            playsInline={true}
            muted={!etat9}
            onLoadedMetadata={(e) => setEtat4(Math.min(15, e.currentTarget.duration || 15) * 1000)}
            onEnded={ex}
            key={ed.id}
          />
        ) : (
          <img
            src={ed.media}
            alt={ed.legende || `Story de ${R.pro.nom}`}
            className="absolute inset-0 w-full h-full object-contain fade-in"
            draggable={false}
            key={ed.id}
          />
        )}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />
        <div className="absolute top-3 inset-x-3 flex gap-1 z-10">
          {R.stories.map((e, t) => (
            <span className="h-[3px] flex-1 rounded-full bg-white/30 overflow-hidden" key={e.id}>
              {t < etat2 ? (
                <span className="block h-full bg-white" />
              ) : t === etat2 ? (
                <span
                  className="block h-full bg-white avance"
                  onAnimationEnd={() => ed.type === 'photo' && ex()}
                  style={{
                    animationDuration: `${etat4}ms`,
                    animationPlayState: ef ? 'paused' : 'running',
                  }}
                  key={etat5}
                />
              ) : null}
            </span>
          ))}
        </div>
        <div
          className="absolute top-7 inset-x-3 flex items-center gap-2.5 z-10 text-white"
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
        >
          <Link href={`/fiche/?id=${R.pro.id}`} onClick={fermer2} className="flex items-center gap-2.5 flex-1 min-w-0">
            {R.pro.photos[0] ? (
              <Photo k={R.pro.photos[0]} className="w-9 h-9 rounded-full" alt={R.pro.nom} />
            ) : (
              <span className="w-9 h-9 rounded-full bg-[#2A2A30]" />
            )}
            <span className="min-w-0">
              <b className="block text-sm truncate">{R.pro.nom}</b>
              <span className="text-xs text-white/70 flex items-center gap-1 min-w-0">
                {((e) => {
                  let t = Math.round((Date.now() - e) / 60000);
                  if (t < 1) {
                    return 'à l’instant';
                  } else if (t < 60) {
                    return `${t} min`;
                  } else if (t < 1440) {
                    return `${Math.round(t / 60)} h`;
                  } else {
                    return `${Math.round(t / 1440)} j`;
                  }
                })(ed.at)}
                {ed.aLaUne && ' · À la une'}
                {ed.musique && (
                  <span className="flex items-center gap-1 truncate">
                    {' '}
                    · <MusicNotesIcon size={12} weight="bold" className="shrink-0" />
                    <span className="truncate">
                      {ed.musique.titre} · {ed.musique.artiste}
                    </span>
                  </span>
                )}
              </span>
            </span>
          </Link>
          {ed.musique && ed.type !== 'video' && (
            <button
              aria-label={etat13 ? 'Activer la musique' : 'Couper la musique'}
              onClick={() => setEtat13(!etat13)}
              className="w-10 h-10 flex items-center justify-center"
            >
              {etat13 ? <SpeakerSlashIcon size={22} weight="bold" /> : <SpeakerHighIcon size={22} weight="bold" />}
            </button>
          )}
          {ed.type === 'video' && (
            <button
              aria-label={etat9 ? 'Couper le son' : 'Activer le son'}
              onClick={() => setEtat9(!etat9)}
              className="w-10 h-10 flex items-center justify-center"
            >
              {etat9 ? <SpeakerHighIcon size={22} weight="bold" /> : <SpeakerSlashIcon size={22} weight="bold" />}
            </button>
          )}
          <button aria-label="Plus d’options" onClick={() => setEtat7(true)} className="w-10 h-10 flex items-center justify-center">
            <DotsThreeIcon size={26} weight="bold" />
          </button>
          <button aria-label="Fermer" onClick={fermer2} className="w-10 h-10 flex items-center justify-center">
            <XIcon size={24} weight="bold" />
          </button>
        </div>
        {etat6 > 0 && (
          <HeartIcon
            size={110}
            weight="fill"
            className="gros-coeur absolute top-1/2 left-1/2 -ml-[55px] -mt-[55px] text-lime pointer-events-none z-10"
            key={etat6}
          />
        )}
        <div
          className="absolute bottom-0 inset-x-0 p-4 pb-8 z-10 flex flex-col gap-3 text-white"
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
        >
          {ed.legende && (
            <p className="self-start max-w-full px-3.5 py-2 rounded-2xl bg-black/55 backdrop-blur text-[15px] leading-snug font-semibold">
              {ed.legende}
            </p>
          )}
          {eu ? (
            <div className="flex items-center gap-4 text-sm font-bold">
              <span className="flex items-center gap-1.5">
                <EyeIcon size={18} weight="bold" />
                {((t = etat12[ed.id]) == null ? undefined : t.vues) ?? '…'} vues
              </span>
              <span className="flex items-center gap-1.5">
                <HeartIcon size={18} weight="fill" />
                {((s = etat12[ed.id]) == null ? undefined : s.coeurs) ?? '…'}
              </span>
              <Link href="/pro-stories/" onClick={fermer2} className="ml-auto underline underline-offset-4">
                Gérer
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                href={`/fiche/?id=${R.pro.id}`}
                onClick={fermer2}
                className="appui flex-1 h-12 rounded-xl bg-lime text-[#111114] font-bold text-[15px] flex items-center justify-center gap-2"
              >
                Voir le pro et réserver
                <ArrowRightIcon size={18} weight="bold" />
              </Link>
              <button
                aria-label={em ? 'Je n’aime plus' : 'J’aime'}
                aria-pressed={em}
                onClick={() => {
                  basculerCoeur(ed.id);
                  vibrer(10);
                  if (!em) {
                    setEtat6((e) => e + 1);
                  }
                }}
                className="appui w-12 h-12 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center"
              >
                <HeartIcon size={24} weight={em ? 'fill' : 'bold'} className={em ? 'text-lime rebond' : ''} key={String(em)} />
              </button>
            </div>
          )}
        </div>
      </div>
      <Feuille
        ouvert={etat7}
        fermer={() => {
          setEtat7(false);
          setEtat8('');
          setEtat10(false);
        }}
      >
        {etat8 ? (
          <div className="flex flex-col items-center text-center gap-2 py-6 sheet-in">
            <CheckCircleIcon size={40} weight="fill" className="text-lime" />
            <b>{etat8}</b>
            <span className="text-sm text-doux">On garde ton signalement anonyme.</span>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <Link
              href={`/fiche/?id=${R.pro.id}`}
              onClick={fermer2}
              className="appui flex items-center gap-3 p-3 rounded-2xl bg-surface border border-ligne"
            >
              {R.pro.photos[0] ? (
                <Photo k={R.pro.photos[0]} className="w-12 h-12 rounded-full" alt={R.pro.nom} />
              ) : (
                <span className="w-12 h-12 rounded-full bg-nuit" />
              )}
              <span className="flex-1 min-w-0">
                <b className="block truncate">{R.pro.nom}</b>
                <span className="text-xs text-doux">{nomCategorie(R.pro.categorie)} · voir sa fiche</span>
              </span>
              <ArrowRightIcon size={18} weight="bold" />
            </Link>
            {!eu && (
              <Link
                href={`/fiche/?id=${R.pro.id}`}
                onClick={fermer2}
                className="appui h-12 rounded-xl bg-lime text-[#111114] font-bold flex items-center justify-center gap-2"
              >
                <CalendarCheckIcon size={20} weight="bold" />
                Réserver avec ce pro
              </Link>
            )}
            <div className={`grid gap-2 ${eu ? 'grid-cols-2' : 'grid-cols-3'}`}>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`Regarde ce pro sur Près d’ici : ${location.origin}/fiche/?id=${R.pro.id}`)}`}
                target="_blank"
                rel="noreferrer"
                className="appui h-[72px] rounded-xl bg-surface border border-ligne flex flex-col items-center justify-center gap-1 text-xs font-bold"
              >
                <WhatsappLogoIcon size={22} weight="bold" />
                WhatsApp
              </a>
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(`${location.origin}/fiche/?id=${R.pro.id}`);
                    setEtat11(true);
                    vibrer();
                  } catch (e) {}
                }}
                className="appui h-[72px] rounded-xl bg-surface border border-ligne flex flex-col items-center justify-center gap-1 text-xs font-bold"
              >
                {etat11 ? <CheckCircleIcon size={22} weight="fill" className="text-ok" /> : <LinkSimpleIcon size={22} weight="bold" />}
                {etat11 ? 'Copié' : 'Copier le lien'}
              </button>
              {!eu && (
                <button
                  onClick={async () => {
                    await masquerPro(R.pro.id, true);
                    vibrer();
                    fermer2();
                  }}
                  className="appui h-[72px] rounded-xl bg-surface border border-ligne flex flex-col items-center justify-center gap-1 text-xs font-bold"
                >
                  <EyeSlashIcon size={22} weight="bold" />
                  Masquer
                </button>
              )}
            </div>
            {!eu && (
              <>
                <button
                  aria-expanded={etat10}
                  onClick={() => setEtat10(!etat10)}
                  className="appui h-12 px-4 rounded-xl border border-ligne flex items-center gap-2.5 font-semibold text-alerte"
                >
                  <FlagIcon size={18} weight="bold" />
                  <span className="flex-1 text-left">Signaler cette story</span>
                  <CaretDownIcon size={16} weight="bold" className={`transition-transform ${etat10 ? 'rotate-180' : ''}`} />
                </button>
                {etat10 && (
                  <div className="flex flex-col gap-1.5 sheet-in">
                    {[
                      'Contenu choquant ou violent',
                      'Contenu sexuel',
                      'Arnaque ou fausse info',
                      'Ce n’est pas son travail',
                      'Autre chose',
                    ].map((e) => (
                      <button
                        onClick={async () => {
                          let t = await signalerStory(ed, e);
                          setEtat8(t ?? 'Merci, l’équipe va regarder.');
                          vibrer();
                        }}
                        className="appui h-11 px-4 rounded-xl bg-surface border border-ligne text-sm font-semibold text-left flex items-center gap-2.5"
                        key={e}
                      >
                        <WarningIcon size={16} weight="bold" className="text-doux" />
                        {e}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </Feuille>
    </div>
  );
}
export { RondStory };
export { BarreStories };
export { LecteurStories };
