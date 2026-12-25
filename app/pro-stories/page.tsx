// @ts-nocheck
'use client';
import { useState, useRef, useEffect } from 'react';
import { sonsDuMoment, chercherSons, vibrer, gnf, useEtat, statsStories, posterStory, modifierStory, supprimerStory } from '@/lib/store';
import {
  XIcon,
  MagnifyingGlassIcon,
  PauseIcon,
  PlayIcon,
  CheckIcon,
  MusicNotesIcon,
  ArrowCounterClockwiseIcon,
  TrashIcon,
  TextAaIcon,
  TagIcon,
  MagicWandIcon,
  EyeIcon,
  HeartIcon,
  PushPinSlashIcon,
  PushPinIcon,
  CheckCircleIcon,
  CameraIcon,
  VideoCameraIcon,
  ImageIcon,
} from '@phosphor-icons/react';
import { useGarde, Ecran, Entete, Bouton, Squelette, Feuille } from '@/components/ui';
import { reprendre } from '@/lib/attente';
import { LecteurStories } from '@/components/stories';
function S(e) {
  let { valeur: valeur2, change: change2 } = e;
  let [etat1, setEtat1] = useState('');
  let [etat2, setEtat2] = useState([]);
  let [etat3, setEtat3] = useState(false);
  let [etat4, setEtat4] = useState('');
  let [etat5, setEtat5] = useState(null);
  let f = useRef(null);
  let g = useRef(null);
  let b = useRef(null);
  let [etat6, setEtat6] = useState([]);
  useEffect(() => {
    sonsDuMoment()
      .then(setEtat6)
      .catch(() => {});
    return () => {
      var e;
      if ((e = f.current) != null) {
        e.pause();
      }
    };
  }, []);
  useEffect(() => {
    clearTimeout(g.current);
    if (etat1.trim().length < 2) {
      setEtat2([]);
      return;
    }
    g.current = setTimeout(async () => {
      setEtat3(true);
      setEtat4('');
      try {
        setEtat2(await chercherSons(etat1));
      } catch (e) {
        setEtat4('Recherche impossible. Vérifie ta connexion.');
      }
      setEtat3(false);
    }, 400);
  }, [etat1]);
  let S = function (e) {
    var t;
    var l;
    let s = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 0;
    if (etat5 === e.id && s === 0) {
      if ((l = f.current) != null) {
        l.pause();
      }
      setEtat5(null);
      return;
    }
    if ((t = f.current) != null) {
      t.pause();
    }
    f.current = new Audio(e.preview);
    f.current.currentTime = s;
    f.current.play().catch(() => {});
    setEtat5(e.id);
    f.current.onended = () => setEtat5(null);
  };
  if (valeur2) {
    return (
      <div className="flex flex-col gap-2.5 p-3 rounded-2xl bg-surface border border-ligne sheet-in">
        <div className="flex items-center gap-3">
          {valeur2.cover ? (
            <img src={valeur2.cover} alt="" className="w-12 h-12 rounded-lg" />
          ) : (
            <span className="w-12 h-12 rounded-lg bg-nuit" />
          )}
          <span className="flex-1 min-w-0">
            <b className="block text-sm truncate">{valeur2.titre}</b>
            <span className="text-xs text-doux truncate block">{valeur2.artiste}</span>
          </span>
          <button
            aria-label="Retirer la musique"
            onClick={() => {
              var e;
              if ((e = f.current) != null) {
                e.pause();
              }
              setEtat5(null);
              change2(null);
            }}
            className="w-9 h-9 rounded-lg border border-ligne flex items-center justify-center"
          >
            <XIcon size={15} weight="bold" />
          </button>
        </div>
        <label className="flex items-center gap-3 text-xs font-bold text-doux">
          Début
          <input
            type="range"
            min={0}
            max={15}
            step={1}
            value={valeur2.debut}
            onChange={(e) =>
              change2({
                ...valeur2,
                debut: +e.target.value,
              })
            }
            onMouseUp={() => b.current && S(b.current, valeur2.debut)}
            onTouchEnd={() => b.current && S(b.current, valeur2.debut)}
            className="flex-1 accent-[#C8F04A]"
          />
          <span className="w-8 text-right">{valeur2.debut}s</span>
        </label>
        <p className="text-[11px] text-doux">Extrait Deezer de 30 s. Bouge le curseur pour choisir le passage.</p>
      </div>
    );
  } else {
    return (
      <div className="flex flex-col gap-2 p-3 rounded-2xl bg-surface border border-ligne sheet-in">
        <label className="flex items-center gap-2 h-11 px-3 rounded-xl border border-ligne bg-fond">
          <MagnifyingGlassIcon size={18} weight="bold" className="text-doux" />
          <input
            autoFocus={true}
            value={etat1}
            onChange={(e) => setEtat1(e.target.value)}
            placeholder="Cherche un son ou un artiste"
            className="flex-1 bg-transparent outline-none text-[15px]"
          />
        </label>
        {etat3 && <p className="text-xs text-doux">Recherche…</p>}
        {etat4 && <p className="text-xs text-alerte font-semibold">{etat4}</p>}
        {!etat3 && etat1.trim().length >= 2 && !etat2.length && !etat4 && <p className="text-xs text-doux">Aucun son trouvé.</p>}
        <div className="flex flex-col max-h-[280px] overflow-y-auto">
          {!etat1.trim() && etat6.length > 0 && (
            <span className="text-xs font-extrabold uppercase tracking-wider text-doux pt-1">Sons du moment</span>
          )}
          {(etat1.trim().length >= 2 ? etat2 : etat6).map((e) => (
            <div className="flex items-center gap-3 py-2 border-b border-ligne last:border-0" key={e.id}>
              <button
                aria-label={etat5 === e.id ? 'Pause' : 'Écouter'}
                onClick={() => S(e)}
                className="relative w-11 h-11 rounded-lg overflow-hidden shrink-0"
              >
                {e.cover && <img src={e.cover} alt="" className="w-full h-full object-cover" />}
                <span className="absolute inset-0 bg-black/40 text-white flex items-center justify-center">
                  {etat5 === e.id ? <PauseIcon size={16} weight="fill" /> : <PlayIcon size={16} weight="fill" />}
                </span>
              </button>
              <span className="flex-1 min-w-0">
                <b className="block text-sm truncate">{e.titre}</b>
                <span className="block text-xs text-doux truncate">{e.artiste}</span>
              </span>
              <button
                onClick={() => {
                  b.current = e;
                  change2({
                    id: e.id,
                    titre: e.titre,
                    artiste: e.artiste,
                    cover: e.cover,
                    debut: 0,
                  });
                  S(e, 0);
                }}
                className="appui h-9 px-3 rounded-lg bg-lime text-[#111114] text-xs font-extrabold flex items-center gap-1"
              >
                <CheckIcon size={13} weight="bold" />
                Choisir
              </button>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-doux flex items-center gap-1.5">
          <MusicNotesIcon size={13} weight="bold" />
          Musique fournie par Deezer (extraits de 30 s).
        </p>
      </div>
    );
  }
}
let z = ['#FFFFFF', '#111114', '#C8F04A', '#FF5A5F', '#4AB8F0'];
let R = [
  {
    n: 'Normal',
    f: 'none',
  },
  {
    n: 'Chaud',
    f: 'sepia(0.25) saturate(1.3)',
  },
  {
    n: 'N&B',
    f: 'grayscale(1) contrast(1.1)',
  },
  {
    n: 'Éclat',
    f: 'contrast(1.2) saturate(1.2)',
  },
  {
    n: 'Doux',
    f: 'brightness(1.08) contrast(0.92) saturate(0.9)',
  },
];
function P(e) {
  let {
    fichier: fichier2,
    services: services2,
    legende: legende2,
    setLegende: setLegende2,
    annuler: annuler2,
    publier: publier2,
    envoi: envoi2,
  } = e;
  let u = useRef(null);
  let x = useRef(null);
  let [p] = useState(() => URL.createObjectURL(fichier2));
  let [etat1, setEtat1] = useState({
    w: 0,
    h: 0,
    iw: 1,
    ih: 1,
  });
  let [etat2, setEtat2] = useState({
    s: 1,
    x: 0,
    y: 0,
  });
  let [etat3, setEtat3] = useState([]);
  let [etat4, setEtat4] = useState(null);
  let [etat5, setEtat5] = useState('');
  let [etat6, setEtat6] = useState(null);
  let [etat7, setEtat7] = useState(0);
  let T = useRef(new Map());
  let X = useRef(null);
  let _ = useRef(null);
  useEffect(() => {
    let e = new Image();
    e.onload = () => {
      x.current = e;
      q(e);
    };
    e.src = p;
    let t = () => x.current && q(x.current);
    window.addEventListener('resize', t);
    return () => window.removeEventListener('resize', t);
  }, [p]);
  let q = (e) => {
    let t = u.current.getBoundingClientRect();
    setEtat1({
      w: t.width,
      h: t.height,
      iw: e.naturalWidth,
      ih: e.naturalHeight,
    });
  };
  let Y = Math.max(etat1.w / etat1.iw, etat1.h / etat1.ih);
  let O = (e) => {
    let t = Math.min(4, Math.max(1, e.s));
    let l = (etat1.iw * Y * t - etat1.w) / 2;
    let s = (etat1.ih * Y * t - etat1.h) / 2;
    return {
      s: t,
      x: Math.max(-l, Math.min(l, e.x)),
      y: Math.max(-s, Math.min(s, e.y)),
    };
  };
  let V = (e) => {
    T.current.delete(e.pointerId);
    let t = [...T.current.values()];
    X.current =
      t.length === 1
        ? {
            d: 0,
            s: etat2.s,
            cx: t[0].x,
            cy: t[0].y,
            vx: etat2.x,
            vy: etat2.y,
          }
        : null;
  };
  let W = (e) => {
    let t = Date.now();
    setEtat3((l) => [
      ...l,
      {
        ...e,
        id: t,
        x: 0.5,
        y: e.type === 'prix' ? 0.78 : 0.42,
      },
    ]);
    setEtat4(t);
    vibrer(10);
  };
  let G = (e, t) =>
    setEtat3((l) =>
      l.map((l) =>
        l.id === e
          ? {
              ...l,
              ...t,
            }
          : l,
      ),
    );
  let H = etat3.find((e) => e.id === etat4);
  let J = (e) => {
    if (!_.current) {
      return;
    }
    e.stopPropagation();
    let t = _.current;
    G(t.id, {
      x: Math.min(0.95, Math.max(0.05, e.clientX / etat1.w - t.dx)),
      y: Math.min(0.95, Math.max(0.05, e.clientY / etat1.h - t.dy)),
    });
  };
  let K = (e) =>
    e.type === 'prix'
      ? {
          background: '#C8F04A',
          color: '#111114',
        }
      : e.fond
        ? {
            background: e.couleur === '#FFFFFF' || e.couleur === '#C8F04A' ? 'rgba(17,17,20,.75)' : '#FFFFFF',
            color: (e.couleur === '#FFFFFF' || e.couleur, e.couleur),
          }
        : {
            color: e.couleur,
            textShadow: '0 1px 6px rgba(0,0,0,.55)',
          };
  let Q = async () => {
    let e = x.current;
    if (!e || !etat1.w) {
      return;
    }
    let t = 1080 / etat1.w;
    let l = document.createElement('canvas');
    l.width = 1080;
    l.height = 1920;
    let s = l.getContext('2d');
    s.fillStyle = '#000';
    s.fillRect(0, 0, 1080, 1920);
    s.filter = R[etat7].f;
    let r = etat1.iw * Y * etat2.s * t;
    let n = etat1.ih * Y * etat2.s * t;
    s.drawImage(e, 540 + etat2.x * t - r / 2, 960 + etat2.y * t - n / 2, r, n);
    s.filter = 'none';
    let a = getComputedStyle(document.body).fontFamily;
    for (let e of etat3) {
      if (!e.txt.trim()) {
        continue;
      }
      let t = e.taille * 1080;
      s.font = `800 ${t}px ${a}`;
      s.textAlign = 'center';
      s.textBaseline = 'middle';
      let l = e.x * 1080;
      let r = e.y * 1920;
      let n = K(e);
      let i = s.measureText(e.txt).width;
      if (n.background) {
        let e = t * 0.55;
        let a = t * 0.4;
        s.fillStyle = n.background;
        s.beginPath();
        if (s.roundRect) {
          s.roundRect(l - i / 2 - e, r - t / 2 - a, i + e * 2, t + a * 2, t * 0.45);
        } else {
          s.rect(l - i / 2 - e, r - t / 2 - a, i + e * 2, t + a * 2);
        }
        s.fill();
      } else {
        s.shadowColor = 'rgba(0,0,0,.55)';
        s.shadowBlur = t * 0.25;
      }
      s.fillStyle = n.color;
      s.fillText(e.txt, l, r + t * 0.04);
      s.shadowBlur = 0;
    }
    publier2(
      new File([await new Promise((e) => l.toBlob((t) => e(t), 'image/jpeg', 0.9))], 'story.jpg', {
        type: 'image/jpeg',
      }),
      etat6,
    );
  };
  let Z = etat1.iw * Y * etat2.s;
  let $ = etat1.ih * Y * etat2.s;
  return (
    <div className="flex flex-col gap-3 sheet-in">
      <div
        ref={u}
        className="relative rounded-3xl overflow-hidden bg-black aspect-[9/16] touch-none select-none"
        onPointerDown={(e) => {
          var t;
          var l;
          if ((t = (l = e.target).setPointerCapture) != null) {
            t.call(l, e.pointerId);
          }
          T.current.set(e.pointerId, {
            x: e.clientX,
            y: e.clientY,
          });
          setEtat4(null);
          let s = [...T.current.values()];
          X.current =
            s.length === 2
              ? {
                  d: Math.hypot(s[0].x - s[1].x, s[0].y - s[1].y),
                  s: etat2.s,
                  cx: (s[0].x + s[1].x) / 2,
                  cy: (s[0].y + s[1].y) / 2,
                  vx: etat2.x,
                  vy: etat2.y,
                }
              : {
                  d: 0,
                  s: etat2.s,
                  cx: e.clientX,
                  cy: e.clientY,
                  vx: etat2.x,
                  vy: etat2.y,
                };
        }}
        onPointerMove={(e) => {
          if (!T.current.has(e.pointerId) || !X.current) {
            return;
          }
          T.current.set(e.pointerId, {
            x: e.clientX,
            y: e.clientY,
          });
          let t = [...T.current.values()];
          let l = X.current;
          if (t.length === 2 && l.d) {
            let e = Math.hypot(t[0].x - t[1].x, t[0].y - t[1].y);
            let s = (t[0].x + t[1].x) / 2;
            let r = (t[0].y + t[1].y) / 2;
            setEtat2(
              O({
                s: l.s * (e / l.d),
                x: l.vx + s - l.cx,
                y: l.vy + r - l.cy,
              }),
            );
          } else if (t.length === 1) {
            setEtat2(
              O({
                s: etat2.s,
                x: l.vx + e.clientX - l.cx,
                y: l.vy + e.clientY - l.cy,
              }),
            );
          }
        }}
        onPointerUp={V}
        onPointerCancel={V}
        onWheel={(e) =>
          setEtat2(
            O({
              ...etat2,
              s: etat2.s * (e.deltaY < 0 ? 1.08 : 0.93),
            }),
          )
        }
      >
        {etat1.w > 0 && (
          <img
            src={p}
            alt=""
            draggable={false}
            className="absolute max-w-none pointer-events-none"
            style={{
              width: Z,
              height: $,
              left: etat1.w / 2 + etat2.x - Z / 2,
              top: etat1.h / 2 + etat2.y - $ / 2,
              filter: R[etat7].f,
            }}
          />
        )}
        {etat3.map((e) => (
          <span
            onPointerDown={(t) => {
              var l;
              var s;
              t.stopPropagation();
              if ((l = (s = t.target).setPointerCapture) != null) {
                l.call(s, t.pointerId);
              }
              setEtat4(e.id);
              setEtat5(e.type === 'texte' ? 'texte' : '');
              _.current = {
                id: e.id,
                dx: t.clientX / etat1.w - e.x,
                dy: t.clientY / etat1.h - e.y,
              };
            }}
            onPointerMove={J}
            onPointerUp={(e) => {
              e.stopPropagation();
              _.current = null;
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-extrabold cursor-move ${etat4 === e.id ? 'ring-2 ring-white/80 ring-offset-2 ring-offset-transparent' : ''}`}
            style={{
              left: `${e.x * 100}%`,
              top: `${e.y * 100}%`,
              fontSize: e.taille * etat1.w,
              lineHeight: 1,
              padding: K(e).background ? `${e.taille * etat1.w * 0.4}px ${e.taille * etat1.w * 0.55}px` : 0,
              borderRadius: e.taille * etat1.w * 0.45,
              ...K(e),
            }}
            key={e.id}
          >
            {e.txt || ' '}
          </span>
        ))}
        {etat2.s > 1.01 && (
          <button
            aria-label="Recadrer comme au départ"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() =>
              setEtat2({
                s: 1,
                x: 0,
                y: 0,
              })
            }
            className="absolute top-3 left-3 w-9 h-9 rounded-full bg-black/55 text-white flex items-center justify-center"
          >
            <ArrowCounterClockwiseIcon size={18} weight="bold" />
          </button>
        )}
        {H && (
          <button
            aria-label="Supprimer"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => {
              setEtat3((e) => e.filter((e) => e.id !== H.id));
              setEtat4(null);
            }}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/55 text-white flex items-center justify-center"
          >
            <TrashIcon size={18} weight="bold" />
          </button>
        )}
        {!etat3.length && etat2.s === 1 && (
          <span className="absolute bottom-3 inset-x-0 text-center text-[11px] font-semibold text-white/80 pointer-events-none">
            Pince pour zoomer, glisse pour cadrer
          </span>
        )}
      </div>
      <div className="grid grid-cols-4 gap-2">
        {[
          {
            k: 'texte',
            I: TextAaIcon,
            t: 'Texte',
          },
          {
            k: 'prix',
            I: TagIcon,
            t: 'Prix',
          },
          {
            k: 'filtre',
            I: MagicWandIcon,
            t: 'Filtres',
          },
          {
            k: 'musique',
            I: MusicNotesIcon,
            t: etat6 ? 'Son ✓' : 'Son',
          },
        ].map((e) => {
          let { k: k2, I: I2, t: t2 } = e;
          return (
            <button
              aria-pressed={etat5 === k2}
              onClick={() => {
                setEtat5(etat5 === k2 ? '' : k2);
                if (k2 === 'texte' && etat5 !== 'texte' && !H) {
                  W({
                    type: 'texte',
                    txt: '',
                    couleur: '#FFFFFF',
                    fond: false,
                    taille: 0.075,
                  });
                }
              }}
              className={`appui h-12 rounded-xl border flex items-center justify-center gap-1.5 text-[13px] font-bold ${etat5 === k2 ? 'bg-encre text-fond border-encre' : 'bg-surface border-ligne'}`}
              key={k2}
            >
              <I2 size={19} weight="bold" />
              {t2}
            </button>
          );
        })}
      </div>
      {etat5 === 'texte' && (H == null ? undefined : H.type) === 'texte' && (
        <div className="flex flex-col gap-2.5 p-3 rounded-2xl bg-surface border border-ligne sheet-in">
          <input
            autoFocus={true}
            value={H.txt}
            maxLength={40}
            onChange={(e) =>
              G(H.id, {
                txt: e.target.value,
              })
            }
            placeholder="Écris ici…"
            className="h-11 px-3 rounded-xl border border-ligne bg-fond font-bold"
          />
          <div className="flex items-center gap-2">
            {z.map((e) => (
              <button
                aria-label={`Couleur ${e}`}
                onClick={() =>
                  G(H.id, {
                    couleur: e,
                  })
                }
                className={`w-8 h-8 rounded-full border-2 ${H.couleur === e ? 'border-encre scale-110' : 'border-ligne'}`}
                style={{
                  background: e,
                }}
                key={e}
              />
            ))}
            <button
              aria-pressed={H.fond}
              onClick={() =>
                G(H.id, {
                  fond: !H.fond,
                })
              }
              className={`ml-auto h-8 px-3 rounded-lg text-xs font-extrabold ${H.fond ? 'bg-encre text-fond' : 'border border-ligne'}`}
            >
              Fond
            </button>
          </div>
          <label className="flex items-center gap-3 text-xs font-bold text-doux">
            Taille
            <input
              type="range"
              min={0.045}
              max={0.14}
              step={0.005}
              value={H.taille}
              onChange={(e) =>
                G(H.id, {
                  taille: +e.target.value,
                })
              }
              className="flex-1 accent-[#C8F04A]"
            />
          </label>
          <button
            onClick={() =>
              W({
                type: 'texte',
                txt: '',
                couleur: '#FFFFFF',
                fond: false,
                taille: 0.075,
              })
            }
            className="text-xs font-bold underline self-start"
          >
            + Autre texte
          </button>
        </div>
      )}
      {etat5 === 'prix' && (
        <div className="flex flex-col gap-2 p-3 rounded-2xl bg-surface border border-ligne sheet-in">
          <span className="text-xs font-bold text-doux">Ajoute l’étiquette d’un de tes services</span>
          <div className="flex flex-wrap gap-2">
            {services2
              .filter((e) => e.nom)
              .map((e) => (
                <button
                  onClick={() => {
                    W({
                      type: 'prix',
                      txt: `${e.nom} · ${gnf(e.prix)}`,
                      couleur: '#111114',
                      fond: true,
                      taille: 0.05,
                    });
                    setEtat5('');
                  }}
                  className="appui h-9 px-3 rounded-full bg-lime text-[#111114] text-xs font-extrabold"
                  key={e.id}
                >
                  {e.nom} · {gnf(e.prix)}
                </button>
              ))}
          </div>
          <button
            onClick={() => {
              W({
                type: 'prix',
                txt: 'Réserve sur Près d’ici',
                couleur: '#111114',
                fond: true,
                taille: 0.05,
              });
              setEtat5('');
            }}
            className="appui h-9 px-3 rounded-full border border-ligne text-xs font-extrabold self-start"
          >
            Réserve sur Près d’ici
          </button>
        </div>
      )}
      {etat5 === 'filtre' && (
        <div className="flex gap-2 overflow-x-auto pb-1 sheet-in">
          {R.map((e, t) => (
            <button
              aria-pressed={etat7 === t}
              onClick={() => setEtat7(t)}
              className="shrink-0 flex flex-col items-center gap-1 text-[11px] font-bold"
              key={e.n}
            >
              <span className={`w-16 h-16 rounded-xl overflow-hidden border-2 ${etat7 === t ? 'border-lime' : 'border-transparent'}`}>
                <img
                  src={p}
                  alt=""
                  className="w-full h-full object-cover"
                  style={{
                    filter: e.f,
                  }}
                />
              </span>
              {e.n}
            </button>
          ))}
        </div>
      )}
      {(etat5 === 'musique' || etat6) && <S valeur={etat6} change={setEtat6} />}
      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-doux">Légende sous la story (facultatif)</span>
        <input
          value={legende2}
          onChange={(e) => setLegende2(e.target.value.slice(0, 140))}
          placeholder="Tresses collées · 3 h · dès 150 000"
          className="h-12 px-3.5 rounded-xl bg-surface border border-ligne text-[15px] focus:border-encre"
        />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={annuler2}
          className="appui h-[52px] rounded-xl border border-ligne font-bold flex items-center justify-center gap-2"
        >
          <XIcon size={18} weight="bold" />
          Annuler
        </button>
        <button
          onClick={Q}
          disabled={envoi2 || !etat1.w}
          className="appui h-[52px] rounded-xl bg-lime text-[#111114] font-bold flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <CheckIcon size={18} weight="bold" />
          {envoi2 ? 'Envoi…' : 'Publier'}
        </button>
      </div>
    </div>
  );
}
function Page() {
  let e = useGarde('pro');
  let t = useEtat();
  let l = t.pros.find((t) => t.id === (e == null ? undefined : e.proId));
  let [etat1, setEtat1] = useState(null);
  let [etat2, setEtat2] = useState('');
  let [etat3, setEtat3] = useState('');
  let [etat4, setEtat4] = useState('');
  let [etat5, setEtat5] = useState(false);
  let [etat6, setEtat6] = useState(false);
  let [etat7, setEtat7] = useState(null);
  let [etat8, setEtat8] = useState(null);
  let [etat9, setEtat9] = useState(null);
  let D = useRef(null);
  let T = useRef(null);
  let X = useRef(null);
  let _ = l ? t.stories.filter((e) => e.proId === l.id).sort((e, t) => t.at - e.at) : [];
  let q = _.filter((e) => e.expire > Date.now());
  let Y = _.filter((e) => e.aLaUne);
  useEffect(() => {
    if (_.length) {
      statsStories(_.map((e) => e.id)).then(setEtat7);
    } else {
      setEtat7({});
    }
  }, [_.map((e) => e.id).join()]);
  let [etat10, setEtat10] = useState(() => reprendre());
  let W = useRef(() => {});
  useEffect(() => {
    if (l && etat10) {
      W.current(etat10);
      setEtat10(null);
    }
  }, [l == null ? undefined : l.id, etat10]);
  if (!l) {
    return <Ecran>{null}</Ecran>;
  }
  let G = async (e) => {
    if (e) {
      setEtat4('');
      setEtat6(false);
      if (e.type.startsWith('video/')) {
        let t = URL.createObjectURL(e);
        let l = await new Promise((e) => {
          let l = document.createElement('video');
          l.preload = 'metadata';
          l.onloadedmetadata = () => e(l.duration);
          l.onerror = () => e(0);
          l.src = t;
        });
        if (l > 15.5) {
          setEtat4(`Ta vidéo fait ${Math.round(l)} s. 15 secondes maximum : coupe-la avant de la poster.`);
          URL.revokeObjectURL(t);
          return;
        }
        if (e.size > 26214400) {
          setEtat4('Vidéo trop lourde (25 Mo max).');
          return;
        }
        setEtat2(t);
      } else {
        setEtat2(URL.createObjectURL(e));
      }
      setEtat1(e);
    }
  };
  W.current = G;
  let H = async (e, t) => {
    let s = e || etat1;
    if (!s) {
      return;
    }
    setEtat5(true);
    setEtat4('');
    let r = await posterStory(l.id, s, etat3, t);
    setEtat5(false);
    if (r) {
      setEtat4(r);
      vibrer([30, 60, 30]);
      return;
    }
    vibrer([10, 40, 10]);
    setEtat1(null);
    setEtat2('');
    setEtat3('');
    setEtat6(true);
  };
  let J = (e) => {
    var t;
    var r;
    let { s: s2 } = e;
    return (
      <div className="flex gap-3 p-2.5 rounded-2xl bg-surface border border-ligne items-center">
        <button
          aria-label="Revoir la story"
          onClick={() =>
            setEtat8({
              g: [
                {
                  pro: l,
                  stories: [s2],
                },
              ],
              i: 0,
            })
          }
          className="appui relative w-16 h-24 rounded-xl overflow-hidden bg-nuit shrink-0"
        >
          {s2.type === 'video' ? (
            <>
              <video src={s2.media} muted={true} playsInline={true} preload="metadata" className="w-full h-full object-cover" />
              <PlayIcon size={20} weight="fill" className="absolute inset-0 m-auto text-white" />
            </>
          ) : (
            <img src={s2.media} alt="" className="w-full h-full object-cover" />
          )}
        </button>
        <span className="flex-1 min-w-0 flex flex-col gap-1">
          <span className="text-sm font-semibold line-clamp-2">{s2.legende || <span className="text-doux">Sans légende</span>}</span>
          <span className="text-xs text-doux">
            {s2.expire > Date.now()
              ? `Encore ${((e) => {
                  let t = Math.max(0, Math.round((e - Date.now()) / 3600000));
                  if (t < 1) {
                    return 'moins d’1 h';
                  } else {
                    return `${t} h`;
                  }
                })(s2.expire)}`
              : 'Expirée'}
            {s2.aLaUne && ' · À la une'}
            {s2.masquee && ' · masquée par l’équipe'}
          </span>
          <span className="flex gap-3 text-xs font-bold">
            <span className="flex items-center gap-1">
              <EyeIcon size={14} weight="bold" />
              {etat7 ? (((t = etat7[s2.id]) == null ? undefined : t.vues) ?? 0) : '…'}
            </span>
            <span className="flex items-center gap-1">
              <HeartIcon size={14} weight="fill" />
              {etat7 ? (((r = etat7[s2.id]) == null ? undefined : r.coeurs) ?? 0) : '…'}
            </span>
          </span>
        </span>
        <span className="flex flex-col gap-1.5">
          <button
            aria-label={s2.aLaUne ? 'Retirer de À la une' : 'Épingler à la une'}
            onClick={() => {
              vibrer();
              modifierStory(s2.id, {
                a_la_une: !s2.aLaUne,
              });
            }}
            className={`appui w-10 h-10 rounded-xl border flex items-center justify-center ${s2.aLaUne ? 'bg-lime border-lime text-[#111114]' : 'border-ligne'}`}
          >
            {s2.aLaUne ? <PushPinSlashIcon size={18} weight="bold" /> : <PushPinIcon size={18} weight="bold" />}
          </button>
          <button
            aria-label="Supprimer"
            onClick={() => setEtat9(s2)}
            className="appui w-10 h-10 rounded-xl border border-ligne flex items-center justify-center text-alerte"
          >
            <TrashIcon size={18} weight="bold" />
          </button>
        </span>
      </div>
    );
  };
  let K = etat7
    ? q.reduce((e, t) => {
        var l;
        return e + (((l = etat7[t.id]) == null ? undefined : l.vues) ?? 0);
      }, 0)
    : null;
  let Q = etat7
    ? q.reduce((e, t) => {
        var l;
        return e + (((l = etat7[t.id]) == null ? undefined : l.coeurs) ?? 0);
      }, 0)
    : null;
  return (
    <Ecran>
      <Entete titre="Mes stories" retour="/pro/" />
      <input
        ref={D}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => {
          var t;
          return G((t = e.target.files) == null ? undefined : t[0]);
        }}
      />
      <input
        ref={T}
        type="file"
        accept="video/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => {
          var t;
          return G((t = e.target.files) == null ? undefined : t[0]);
        }}
      />
      <input
        ref={X}
        type="file"
        accept="image/*,video/*"
        className="sr-only"
        onChange={(e) => {
          var t;
          return G((t = e.target.files) == null ? undefined : t[0]);
        }}
      />
      {etat2 && etat1 && !etat1.type.startsWith('video/') ? (
        <>
          <P
            fichier={etat1}
            services={l.services}
            legende={etat3}
            setLegende={setEtat3}
            envoi={etat5}
            annuler={() => {
              setEtat1(null);
              setEtat2('');
            }}
            publier={(e, t) => H(e, t)}
            key={etat2}
          />
          {etat4 && (
            <p role="alert" className="text-sm text-alerte font-semibold">
              {etat4}
            </p>
          )}
        </>
      ) : etat2 && etat1 ? (
        <div className="flex flex-col gap-3 sheet-in">
          <div className="relative rounded-3xl overflow-hidden bg-black aspect-[9/14]">
            {etat1.type.startsWith('video/') ? (
              <video src={etat2} autoPlay={true} loop={true} muted={true} playsInline={true} className="w-full h-full object-contain" />
            ) : (
              <img src={etat2} alt="Aperçu" className="w-full h-full object-contain" />
            )}
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-doux">Légende sous la story (facultatif)</span>
            <input
              value={etat3}
              onChange={(e) => setEtat3(e.target.value.slice(0, 140))}
              placeholder="Tresses collées · 3 h · dès 150 000"
              className="h-12 px-3.5 rounded-xl bg-surface border border-ligne text-[15px] focus:border-encre"
            />
          </label>
          {etat4 && (
            <p role="alert" className="text-sm text-alerte font-semibold">
              {etat4}
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Bouton
              v="contour"
              onClick={() => {
                setEtat1(null);
                setEtat2('');
              }}
            >
              Annuler
            </Bouton>
            <Bouton onClick={() => H()} disabled={etat5}>
              {etat5 ? 'Envoi…' : 'Publier'}
            </Bouton>
          </div>
          <p className="text-xs text-doux text-center">
            Visible 24 h par tout le monde. Épingle-la « À la une » pour la garder sur ta fiche.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {etat6 && (
            <p role="status" className="p-3 rounded-xl bg-lime/25 border border-lime text-sm font-bold flex items-center gap-2 sheet-in">
              <CheckCircleIcon size={18} weight="fill" />
              Story publiée. Tes abonnés sont prévenus.
            </p>
          )}
          <div className="grid grid-cols-3 gap-2">
            {[
              {
                I: CameraIcon,
                t: 'Photo',
                r: D,
              },
              {
                I: VideoCameraIcon,
                t: 'Vidéo 15 s',
                r: T,
              },
              {
                I: ImageIcon,
                t: 'Galerie',
                r: X,
              },
            ].map((e) => {
              let { I: I2, t: t2, r } = e;
              return (
                <button
                  onClick={() => {
                    var e;
                    if ((e = r.current) == null) {
                      return undefined;
                    } else {
                      return e.click();
                    }
                  }}
                  className="appui h-24 rounded-2xl bg-surface border border-ligne flex flex-col items-center justify-center gap-1.5 text-sm font-bold"
                  key={t2}
                >
                  <I2 size={26} weight="bold" />
                  {t2}
                </button>
              );
            })}
          </div>
          {etat4 && (
            <p role="alert" className="text-sm text-alerte font-semibold">
              {etat4}
            </p>
          )}
        </div>
      )}
      {!etat2 && (
        <>
          <div className="grid grid-cols-3 gap-2">
            <div className="p-3 rounded-xl bg-nuit text-[#F4F4F5]">
              <b className="titre block text-2xl">{q.length}</b>
              <span className="text-[11px] opacity-75">En ligne</span>
            </div>
            <div className="p-3 rounded-xl bg-surface border border-ligne">
              <b className="titre block text-2xl">{K ?? '…'}</b>
              <span className="text-[11px] text-doux">Vues (24 h)</span>
            </div>
            <div className="p-3 rounded-xl bg-surface border border-ligne">
              <b className="titre block text-2xl">{Q ?? '…'}</b>
              <span className="text-[11px] text-doux">Cœurs (24 h)</span>
            </div>
          </div>
          <h2 className="text-lg font-bold">En ligne maintenant</h2>
          <div className="flex flex-col gap-2 cascade">
            {etat7 === null ? (
              <Squelette className="h-[116px]" />
            ) : q.length ? (
              q.map((e) => <J s={e} key={e.id} />)
            ) : (
              <p className="text-sm text-doux text-center py-4">Aucune story en ligne. Poste une photo de ton dernier travail !</p>
            )}
          </div>
          {Y.length > 0 && (
            <>
              <h2 className="text-lg font-bold">À la une</h2>
              <div className="flex flex-col gap-2 cascade">
                {Y.filter((e) => e.expire <= Date.now()).map((e) => (
                  <J s={e} key={e.id} />
                ))}
                {Y.every((e) => e.expire > Date.now()) && (
                  <p className="text-xs text-doux">Tes stories épinglées restent sur ta fiche après 24 h.</p>
                )}
              </div>
            </>
          )}
        </>
      )}
      {etat8 && <LecteurStories groupes={etat8.g} depart={etat8.i} fermer={() => setEtat8(null)} />}
      <Feuille ouvert={!!etat9} fermer={() => setEtat9(null)} titre="Supprimer cette story ?">
        <p className="text-sm text-doux">Elle disparaît pour tout le monde, avec ses vues et ses cœurs.</p>
        <div className="grid grid-cols-2 gap-2 mt-4">
          <Bouton v="contour" onClick={() => setEtat9(null)}>
            Garder
          </Bouton>
          <Bouton
            v="danger"
            onClick={async () => {
              if (etat9) {
                await supprimerStory(etat9.id);
              }
              vibrer();
              setEtat9(null);
            }}
          >
            Supprimer
          </Bouton>
        </div>
      </Feuille>
    </Ecran>
  );
}
export default Page;
