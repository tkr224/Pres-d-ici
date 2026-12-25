// @ts-nocheck
'use client';
import { useGarde, Ecran, Entete, Champ, Bouton } from '@/components/ui';
import { useState } from 'react';
import { EnvelopeSimpleIcon } from '@phosphor-icons/react';
import { changerEmail, vibrer } from '@/lib/store';
function Page() {
  let e = useGarde();
  let [etat1, setEtat1] = useState('');
  let [etat2, setEtat2] = useState('');
  let [etat3, setEtat3] = useState(false);
  let [etat4, setEtat4] = useState(false);
  if (!e) {
    return <Ecran>{null}</Ecran>;
  }
  let h = /^\S+@\S+\.\S+$/.test(etat1) && etat1.trim().toLowerCase() !== e.email.toLowerCase();
  return (
    <Ecran>
      <Entete titre="Email" retour="/profil/" />
      <div className="p-4 rounded-2xl bg-surface border border-ligne flex items-center gap-3">
        <EnvelopeSimpleIcon size={22} weight="bold" />
        <span className="flex-1 min-w-0">
          <span className="block text-xs text-doux">Email actuel</span>
          <b className="block truncate">{e.email}</b>
        </span>
      </div>
      {etat3 ? (
        <div className="p-4 rounded-2xl bg-surface border border-ligne flex flex-col gap-1.5 sheet-in">
          <b>Vérifie tes deux boîtes mail</b>
          <p className="text-sm text-doux">
            On a envoyé un lien à <b className="text-encre">{etat1}</b> pour confirmer. Selon les réglages, ton ancienne adresse peut aussi
            recevoir un lien à valider. Le changement se fait une fois confirmé.
          </p>
        </div>
      ) : (
        <form
          className="flex flex-col gap-3"
          onSubmit={async (e) => {
            e.preventDefault();
            setEtat4(true);
            setEtat2('');
            let t = await changerEmail(etat1);
            setEtat4(false);
            if (t) {
              vibrer([30, 60, 30]);
              setEtat2(t);
            } else {
              vibrer([10, 40, 10]);
              setEtat3(true);
            }
          }}
        >
          <Champ label="Nouvel email" type="email" value={etat1} onChange={(e) => setEtat1(e.target.value)} autoComplete="email" />
          {etat2 && (
            <p role="alert" className="text-sm text-alerte font-semibold">
              {etat2}
            </p>
          )}
          <Bouton type="submit" disabled={!h || etat4}>
            {etat4 ? 'Envoi…' : 'Recevoir le lien de confirmation'}
          </Bouton>
        </form>
      )}
    </Ecran>
  );
}
export default Page;
