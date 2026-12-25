// @ts-nocheck
'use client';
import { Fragment, useState } from 'react';
import { useGarde, Ecran, Entete, Bouton } from '@/components/ui';
import { useEtat, modifierPro } from '@/lib/store';
import { HORAIRES_RAPIDES } from '@/components/horaires';
import { Conges } from '@/components/conges';
import { XIcon, PlusIcon, CoffeeIcon } from '@phosphor-icons/react';
let p = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
function Page() {
  let e = useGarde('pro');
  let a = useEtat().pros.find((a) => a.id === (e == null ? undefined : e.proId));
  let [etat1, setEtat1] = useState(null);
  let [etat2, setEtat2] = useState(undefined);
  let [etat3, setEtat3] = useState(null);
  let [etat5, setEtat5] = useState(false);
  let [erreur, setErreur] = useState('');
  if (!a) {
    return <Ecran>{null}</Ecran>;
  }
  let Z = etat1 ?? a.horaires;
  let j = etat2 === undefined ? a.pause : etat2;
  let A = etat3 ?? a.joursOff;
  let N = (e, a, t) => {
    setEtat5(false);
    setEtat1(
      Z.map((l, n) =>
        n === e
          ? {
              ...l,
              [a]: t,
            }
          : l,
      ),
    );
  };
  return (
    <Ecran>
      <Entete titre="Mes horaires" />
      <p className="text-sm text-doux">Les clients choisissent leur heure seulement dans ces horaires.</p>
      <div className="flex gap-2 overflow-x-auto -mx-1 px-1 pb-1">
        {HORAIRES_RAPIDES.map((e) => (
          <button
            onClick={() => {
              setEtat5(false);
              setEtat1(e.h());
            }}
            className="appui shrink-0 h-10 px-3.5 rounded-xl bg-surface border border-ligne text-[13px] font-bold"
            key={e.id}
          >
            {e.t}
          </button>
        ))}
      </div>
      <div className="bg-surface border border-ligne rounded-2xl overflow-hidden">
        {[1, 2, 3, 4, 5, 6, 0].map((e) => {
          let a = Z[e];
          return (
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 border-b border-ligne last:border-0" key={e}>
              <span className={`w-[72px] shrink-0 text-sm font-bold ${a.ouvert ? '' : 'text-doux'}`}>{p[e]}</span>
              <span className="flex-1 min-w-0 flex items-center gap-1.5">
                {a.ouvert ? (
                  <>
                    <input
                      aria-label={`Ouverture ${p[e]}`}
                      type="time"
                      value={a.debut}
                      onChange={(a) => N(e, 'debut', a.target.value)}
                      className="heure-courte h-11 min-w-0 flex-1 px-1 rounded-lg bg-fond text-[13px] font-bold"
                    />
                    <span className="text-doux text-sm">à</span>
                    <input
                      aria-label={`Fermeture ${p[e]}`}
                      type="time"
                      value={a.fin}
                      onChange={(a) => N(e, 'fin', a.target.value)}
                      className="heure-courte h-11 min-w-0 flex-1 px-1 rounded-lg bg-fond text-[13px] font-bold"
                    />
                  </>
                ) : (
                  <span className="text-sm text-doux">Fermé</span>
                )}
              </span>
              <button
                role="switch"
                aria-checked={a.ouvert}
                aria-label={`${p[e]} ouvert`}
                onClick={() => N(e, 'ouvert', !a.ouvert)}
                className={`relative w-11 h-[26px] rounded-full shrink-0 transition ${a.ouvert ? 'bg-lime' : 'bg-trait'}`}
              >
                <span
                  className={`absolute top-[3px] w-5 h-5 rounded-full transition-all duration-300 ${a.ouvert ? 'left-[21px] bg-[#111114]' : 'left-[3px] bg-surface'}`}
                />
              </button>
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-3 p-3.5 bg-surface border border-ligne rounded-xl">
        <CoffeeIcon size={20} weight="bold" />
        <span className="flex-1 text-sm font-bold">Pause chaque jour</span>
        {j ? (
          <span className="flex items-center gap-1">
            <input
              aria-label="Début de pause"
              type="time"
              value={j.debut}
              onChange={(e) => {
                setEtat5(false);
                setEtat2({
                  ...j,
                  debut: e.target.value,
                });
              }}
              className="heure-courte h-11 px-1.5 rounded-lg bg-fond text-sm font-bold"
            />
            <input
              aria-label="Fin de pause"
              type="time"
              value={j.fin}
              onChange={(e) => {
                setEtat5(false);
                setEtat2({
                  ...j,
                  fin: e.target.value,
                });
              }}
              className="heure-courte h-11 px-1.5 rounded-lg bg-fond text-sm font-bold"
            />
            <button aria-label="Enlever la pause" onClick={() => setEtat2(null)}>
              <XIcon size={16} weight="bold" />
            </button>
          </span>
        ) : (
          <button
            onClick={() =>
              setEtat2({
                debut: '13:00',
                fin: '14:00',
              })
            }
            className="text-sm font-bold flex items-center gap-1"
          >
            <PlusIcon size={14} weight="bold" />
            Ajouter
          </button>
        )}
      </div>
      <Conges pro={a} />
      {A.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-doux">Jours off déjà notés :</span>
          {A.map((e) => (
            <button
              onClick={() => { setEtat5(false); setEtat3(A.filter((a) => a !== e)); }}
              aria-label={`Enlever le ${new Date(e).toLocaleDateString('fr-FR')}`}
              className="h-11 px-3 rounded-xl bg-surface border border-ligne text-xs font-bold flex items-center gap-1"
              key={e}
            >
              {new Date(e).toLocaleDateString('fr-FR')}
              <XIcon size={12} weight="bold" />
            </button>
          ))}
        </div>
      )}
      {erreur && (
        <p role="alert" className="text-sm font-semibold text-alerte">
          {erreur}
        </p>
      )}
      {etat5 && (
        <p role="status" className="text-sm font-semibold text-ok">
          Horaires enregistrés.
        </p>
      )}
      <Bouton
        className="mt-auto"
        onClick={async () => {
          setEtat5(false);
          let faux = (x) => !x.debut || !x.fin || x.fin <= x.debut;
          let jour = Z.findIndex((x) => x.ouvert && faux(x));
          if (jour >= 0) {
            return setErreur(`${p[jour]} : la fin doit être après le début.`);
          }
          if (j && faux(j)) {
            return setErreur('Pause : la fin doit être après le début.');
          }
          let x = await modifierPro(a.id, {
            horaires: Z,
            pause: j ?? null,
            jours_off: A,
          });
          setErreur(x || '');
          setEtat5(!x);
        }}
      >
        Enregistrer
      </Bouton>
    </Ecran>
  );
}
export default Page;
