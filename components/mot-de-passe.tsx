// @ts-nocheck
'use client';
import { useState } from 'react';
import { EyeSlashIcon, EyeIcon, CheckIcon, XIcon } from '@phosphor-icons/react';
import { forceMotDePasse } from '@/lib/store';
function ChampMotDePasse(e) {
  let { label: label2, value: value2, onChange: onChange2, auto: auto2 = 'new-password' } = e;
  let [etat1, setEtat1] = useState(false);
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-semibold text-doux">{label2}</span>
      <span className="relative">
        <input
          type={etat1 ? 'text' : 'password'}
          value={value2}
          onChange={(e) => onChange2(e.target.value)}
          autoComplete={auto2}
          className="h-12 w-full pl-3.5 pr-12 rounded-xl bg-surface border border-ligne text-[15px] text-encre focus:border-encre transition-colors"
        />
        <button
          type="button"
          aria-label={etat1 ? 'Cacher' : 'Afficher'}
          onClick={() => setEtat1(!etat1)}
          className="absolute right-1 top-1 w-10 h-10 flex items-center justify-center text-doux"
        >
          {etat1 ? <EyeSlashIcon size={19} weight="bold" /> : <EyeIcon size={19} weight="bold" />}
        </button>
      </span>
    </label>
  );
}
let d = ['bg-alerte', 'bg-alerte', 'bg-attente', 'bg-ok', 'bg-ok'];
function JaugeMotDePasse(e) {
  let { pw: pw2, extras: extras2 = [] } = e;
  if (!pw2) {
    return null;
  }
  let n = forceMotDePasse(pw2, extras2);
  let s = [
    ['8 caractères minimum', pw2.length >= 8],
    ['Au moins une lettre', /[a-zA-Z]/.test(pw2)],
    ['Au moins un chiffre', /\d/.test(pw2)],
    ['Pas trop facile à deviner', !n.manque.some((e) => e.startsWith('pas trop'))],
  ];
  return (
    <div className="flex flex-col gap-2 sheet-in" aria-live="polite">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((e) => (
          <span
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${e < Math.max(1, n.score) ? d[n.score] : 'bg-ligne'}`}
            key={e}
          />
        ))}
      </div>
      <span className="text-xs font-bold">{n.label}</span>
      <ul className="grid grid-cols-2 gap-x-2 gap-y-1">
        {s.map((e) => {
          let [a, t] = e;
          return (
            <li className={`text-xs flex items-center gap-1.5 transition-colors ${t ? 'text-ok' : 'text-doux'}`} key={a}>
              {t ? <CheckIcon size={13} weight="bold" /> : <XIcon size={13} weight="bold" />}
              {a}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
export { ChampMotDePasse };
export { JaugeMotDePasse };
