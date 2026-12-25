// @ts-nocheck
'use client';
import { useState, useRef, useEffect } from 'react';
import { XIcon, CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
let l = (e) => (e.startsWith('data:') || e.startsWith('http') ? e : `/img/${e}.jpg`);
function Visionneuse(e) {
  let { images: images2, depart: depart2 = 0, titre: titre2, fermer: fermer2 } = e;
  let [etat1, setEtat1] = useState(depart2);
  let [etat2, setEtat2] = useState(false);
  let [etat3, setEtat3] = useState(0);
  let [etat4, setEtat4] = useState(0);
  let g = useRef(null);
  let j = useRef(0);
  let w = (e) => {
    setEtat2(false);
    setEtat1((s) => Math.max(0, Math.min(images2.length - 1, s + e)));
  };
  useEffect(() => {
    let e = (e) => {
      if (e.key === 'Escape') {
        fermer2();
      }
      if (e.key === 'ArrowRight') {
        w(1);
      }
      if (e.key === 'ArrowLeft') {
        w(-1);
      }
    };
    window.addEventListener('keydown', e);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', e);
      document.body.style.overflow = '';
    };
  }, []);
  if (images2.length) {
    return (
      <div
        role="dialog"
        aria-label="Photos"
        className="fixed inset-0 z-[80] bg-black/95 flex flex-col fade-in select-none"
        style={{
          opacity: 1 - Math.min(Math.abs(etat4) / 400, 0.6),
        }}
      >
        <div className="flex items-center justify-between p-3 text-white z-10">
          <span className="text-sm font-semibold truncate">
            {titre2}
            {images2.length > 1 && (
              <span className="text-white/60">
                {' '}
                · {etat1 + 1}/{images2.length}
              </span>
            )}
          </span>
          <button aria-label="Fermer" onClick={fermer2} className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center">
            <XIcon size={22} weight="bold" />
          </button>
        </div>
        <div
          className="flex-1 relative overflow-hidden touch-none"
          onPointerDown={(e) => {
            g.current = {
              x: e.clientX,
              y: e.clientY,
            };
          }}
          onPointerMove={(e) => {
            if (!g.current || etat2) {
              return;
            }
            let t = e.clientX - g.current.x;
            let s = e.clientY - g.current.y;
            if (Math.abs(t) > Math.abs(s)) {
              setEtat3(t);
            } else if (s > 0) {
              setEtat4(s);
            }
          }}
          onPointerUp={() => {
            if (Math.abs(etat3) > 60) {
              w(etat3 < 0 ? 1 : -1);
            } else if (etat4 > 120) {
              return fermer2();
            } else if (Math.abs(etat3) < 6 && etat4 < 6) {
              let e = Date.now();
              if (e - j.current < 300) {
                setEtat2((e) => !e);
              }
              j.current = e;
            }
            setEtat3(0);
            setEtat4(0);
            g.current = null;
          }}
        >
          <div
            className="absolute inset-0 flex transition-transform duration-300 ease-out"
            style={{
              transform: `translateX(calc(${-(etat1 * 100)}% + ${etat3}px)) translateY(${etat4}px)`,
              transitionDuration: etat3 || etat4 ? '0ms' : undefined,
            }}
          >
            {images2.map((e, t) => (
              <div className="w-full h-full shrink-0 flex items-center justify-center p-2" key={t}>
                {Math.abs(t - etat1) <= 1 && (
                  <img
                    src={l(e)}
                    alt={titre2 ? `${titre2}, photo ${t + 1}` : `Photo ${t + 1}`}
                    draggable={false}
                    className="max-w-full max-h-full object-contain transition-transform duration-300"
                    style={{
                      transform: t === etat1 && etat2 ? 'scale(2)' : 'none',
                    }}
                  />
                )}
              </div>
            ))}
          </div>
          {etat1 > 0 && (
            <button
              aria-label="Précédente"
              onClick={() => w(-1)}
              className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/15 text-white items-center justify-center"
            >
              <CaretLeftIcon size={22} weight="bold" />
            </button>
          )}
          {etat1 < images2.length - 1 && (
            <button
              aria-label="Suivante"
              onClick={() => w(1)}
              className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/15 text-white items-center justify-center"
            >
              <CaretRightIcon size={22} weight="bold" />
            </button>
          )}
        </div>
        {images2.length > 1 && (
          <div className="flex gap-1.5 justify-center p-3 overflow-x-auto no-scrollbar">
            {images2.map((e, t) => (
              <button
                aria-label={`Photo ${t + 1}`}
                onClick={() => {
                  setEtat2(false);
                  setEtat1(t);
                }}
                className={`shrink-0 w-12 h-12 rounded-lg overflow-hidden border-2 transition-opacity ${t === etat1 ? 'border-lime' : 'border-transparent opacity-50'}`}
                key={t}
              >
                <img src={l(e)} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    );
  } else {
    return null;
  }
}
export { Visionneuse };
