// @ts-nocheck
'use client';
import { useGarde, Ecran, Entete, Bouton } from '@/components/ui';
import { useState, useRef } from 'react';
import { ClockIcon, AtIcon } from '@phosphor-icons/react';
import { sb, changerUsername, vibrer } from '@/lib/store';
function Page() {
  let e = useGarde();
  let [etat1, setEtat1] = useState(null);
  let [etat2, setEtat2] = useState('');
  let [etat3, setEtat3] = useState('');
  let [etat4, setEtat4] = useState(false);
  let [etat5, setEtat5] = useState(null);
  let A = useRef(null);
  if (!e) {
    return <Ecran>{null}</Ecran>;
  }
  let f = (etat1 ?? e.username).toLowerCase();
  let E = e.usernameChangeLe ? e.usernameChangeLe + 1209600000 : 0;
  let Z = E > Date.now();
  let b = Math.ceil((E - Date.now()) / 86400000);
  let C = /^[a-z0-9_.]{3,20}$/.test(f);
  let j = f !== e.username;
  return (
    <Ecran>
      <Entete titre="Nom d’utilisateur" retour="/profil/" />
      {Z && (
        <div className="p-3.5 rounded-2xl bg-surface border border-ligne flex gap-3 items-center sheet-in">
          <ClockIcon size={22} weight="bold" />
          <p className="text-sm">
            Tu l’as changé récemment. Tu pourras le modifier dans{' '}
            <b>
              {b} jour{b > 1 ? 's' : ''}
            </b>
            .
          </p>
        </div>
      )}
      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-doux">Ton nom d’utilisateur</span>
        <span
          className={`h-12 flex items-center gap-1 px-3.5 rounded-xl bg-surface border transition-colors ${!C && j ? 'border-alerte' : 'border-ligne'} focus-within:border-encre`}
        >
          <AtIcon size={18} weight="bold" className="text-doux" />
          <input
            value={f}
            disabled={Z}
            onChange={(t) =>
              ((t) => {
                let l = t
                  .toLowerCase()
                  .replace(/[^a-z0-9_.]/g, '')
                  .slice(0, 20);
                setEtat1(l);
                setEtat2('');
                setEtat3('');
                setEtat5(null);
                clearTimeout(A.current);
                if (/^[a-z0-9_.]{3,20}$/.test(l) && l !== e.username) {
                  A.current = setTimeout(async () => {
                    let { data: data2 } = await sb.rpc('username_libre', {
                      u: l,
                    });
                    setEtat5(data2 !== false);
                  }, 350);
                }
              })(t.target.value)
            }
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="flex-1 min-w-0 bg-transparent text-[15px] outline-none disabled:text-doux"
          />
        </span>
      </label>
      <p className="text-xs text-doux -mt-2">
        3 à 20 caractères : lettres, chiffres, « _ » et « . ». Tu peux le changer une fois tous les {14} jours.
      </p>
      {j && C && etat5 !== null && (
        <p className={`text-sm font-semibold sheet-in ${etat5 ? 'text-ok' : 'text-alerte'}`}>
          {etat5 ? `@${f} est libre` : `@${f} est déjà pris`}
        </p>
      )}
      {etat2 && (
        <p role="alert" className="text-sm text-alerte font-semibold">
          {etat2}
        </p>
      )}
      {etat3 && (
        <p role="status" className="text-sm text-ok font-semibold sheet-in">
          {etat3}
        </p>
      )}
      <Bouton
        disabled={Z || !j || !C || etat5 === false || etat4}
        onClick={async () => {
          setEtat4(true);
          let e = await changerUsername(f);
          setEtat4(false);
          if (e) {
            vibrer([30, 60, 30]);
            setEtat2(e);
          } else {
            vibrer([10, 40, 10]);
            setEtat1(null);
            setEtat3('C’est fait : ton nouveau nom est enregistré.');
          }
        }}
      >
        {etat4 ? 'Enregistrement…' : 'Enregistrer'}
      </Bouton>
    </Ecran>
  );
}
export default Page;
