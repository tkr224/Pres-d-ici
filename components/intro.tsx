// @ts-nocheck
'use client';
import { useState, useEffect } from 'react';
function Intro() {
  let [etat1, setEtat1] = useState(true);
  useEffect(() => {
    let e = false;
    try {
      e = !!sessionStorage.getItem('presdici:intro');
      sessionStorage.setItem('presdici:intro', '1');
    } catch (e) {}
    let s = setTimeout(() => setEtat1(false), !e * 1750);
    return () => clearTimeout(s);
  }, []);
  if (etat1) {
    return (
      <div aria-hidden="true" className="intro fixed inset-0 z-[100] bg-[#111114] text-[#F4F4F5] flex items-center justify-center">
        <div className="flex items-center gap-3.5">
          <svg width="64" height="64" viewBox="0 0 100 100" className="text-[#F4F4F5] overflow-visible">
            <mask id="intro-trou">
              <rect x="-20" y="-20" width="140" height="140" fill="#fff" />
              <circle cx="50" cy="50" r="15" fill="#000" />
            </mask>
            <g mask="url(#intro-trou)" fill="currentColor">
              {[
                [12, 12],
                [54, 12],
                [12, 54],
                [54, 54],
              ].map((e) => {
                let [t, s] = e;
                return <rect className="b" x={t} y={s} width="34" height="34" rx="11" key={`${t}${s}`} />;
              })}
            </g>
            <circle className="h" cx="50" cy="50" r="7.5" fill="#C8F04A" />
            <circle className="p" cx="50" cy="50" r="7.5" fill="#C8F04A" />
          </svg>
          <span className="mot titre text-[34px] font-bold tracking-tight">Près d’ici</span>
        </div>
      </div>
    );
  } else {
    return null;
  }
}
export { Intro };
