// @ts-nocheck
'use client';
import { useState } from 'react';
import { CheckIcon } from '@phosphor-icons/react';
let s = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
let d = [1, 2, 3, 4, 5, 6, 0];
let i = (e, a, t) =>
  [0, 1, 2, 3, 4, 5, 6].map((l) => ({
    ouvert: e.includes(l),
    debut: a,
    fin: t,
  }));
let HORAIRES_RAPIDES = [
  {
    id: 'lun-sam',
    t: 'Lun – Sam',
    s: '9 h – 20 h, fermé le dimanche',
    h: () => i([1, 2, 3, 4, 5, 6], '09:00', '20:00'),
  },
  {
    id: 'tous',
    t: 'Tous les jours',
    s: '9 h – 20 h',
    h: () => i([0, 1, 2, 3, 4, 5, 6], '09:00', '20:00'),
  },
  {
    id: 'lun-ven',
    t: 'Lun – Ven',
    s: '8 h – 18 h, week-end fermé',
    h: () => i([1, 2, 3, 4, 5], '08:00', '18:00'),
  },
  {
    id: 'soir',
    t: 'Soirs et week-end',
    s: 'Semaine 17 h – 22 h, Sam-Dim 10 h – 20 h',
    h: () =>
      [0, 1, 2, 3, 4, 5, 6].map((e) =>
        e === 0 || e === 6
          ? {
              ouvert: true,
              debut: '10:00',
              fin: '20:00',
            }
          : {
              ouvert: true,
              debut: '17:00',
              fin: '22:00',
            },
      ),
  },
];
function ChoixHoraires(e) {
  let { valeur: valeur2, change: change2 } = e;
  let [etat1, setEtat1] = useState(() => HORAIRES_RAPIDES.find((x) => JSON.stringify(x.h()) === JSON.stringify(valeur2.map((j) => ({ ouvert: j.ouvert, debut: j.debut, fin: j.fin }))))?.id ?? 'perso');
  let m = (e, l, n) => {
    setEtat1('perso');
    change2(
      valeur2.map((a, t) =>
        t === e
          ? {
              ...a,
              [l]: n,
            }
          : a,
      ),
    );
  };
  return (
    <div className="flex flex-col gap-2">
      {HORAIRES_RAPIDES.map((e) => (
        <button
          aria-pressed={etat1 === e.id}
          onClick={() => {
            setEtat1(e.id);
            change2(e.h());
          }}
          className={`appui flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors ${etat1 === e.id ? 'bg-encre text-fond border-encre' : 'bg-surface border-ligne'}`}
          key={e.id}
        >
          <span className="flex-1">
            <b className="block text-[15px]">{e.t}</b>
            <span className={`text-xs ${etat1 === e.id ? 'opacity-70' : 'text-doux'}`}>{e.s}</span>
          </span>
          {etat1 === e.id && (
            <span className="w-6 h-6 rounded-full bg-lime text-[#111114] flex items-center justify-center">
              <CheckIcon size={14} weight="bold" />
            </span>
          )}
        </button>
      ))}
      <p className="text-[13px] font-semibold text-doux mt-2">Ajuste jour par jour</p>
      <div className="bg-surface border border-ligne rounded-2xl overflow-hidden">
        {d.map((e) => {
          let t = valeur2[e];
          return (
            <div className="flex items-center gap-2 px-3 py-2 border-b border-ligne last:border-0" key={e}>
              <button
                aria-pressed={t.ouvert}
                onClick={() => m(e, 'ouvert', !t.ouvert)}
                className={`w-12 h-11 rounded-lg shrink-0 text-xs font-extrabold ${t.ouvert ? 'bg-lime text-[#111114]' : 'bg-fond text-doux border border-ligne'}`}
              >
                {s[e]}
              </button>
              {t.ouvert ? (
                <span className="flex-1 flex items-center gap-1.5 justify-end text-sm">
                  <input
                    type="time"
                    aria-label={`Ouverture ${s[e]}`}
                    value={t.debut}
                    onChange={(a) => m(e, 'debut', a.target.value)}
                    className="heure-courte h-11 min-w-0 px-2 rounded-lg border border-trait bg-fond"
                  />
                  <span className="text-doux">à</span>
                  <input
                    type="time"
                    aria-label={`Fermeture ${s[e]}`}
                    value={t.fin}
                    onChange={(a) => m(e, 'fin', a.target.value)}
                    className="heure-courte h-11 min-w-0 px-2 rounded-lg border border-trait bg-fond"
                  />
                </span>
              ) : (
                <span className="flex-1 text-right text-sm text-doux">Fermé</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
export { HORAIRES_RAPIDES };
export { ChoixHoraires };
