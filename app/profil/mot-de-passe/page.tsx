// @ts-nocheck
'use client';
import { useGarde, Ecran, Bouton, Entete } from '@/components/ui';
import { useState } from 'react';
import { forceMotDePasse, changerMotDePasse, vibrer, motDePasseOublie } from '@/lib/store';
import { CheckCircleIcon } from '@phosphor-icons/react';
import { ChampMotDePasse, JaugeMotDePasse } from '@/components/mot-de-passe';
import Link from 'next/link';
function Page() {
  let e = useGarde();
  let [etat1, setEtat1] = useState('');
  let [etat2, setEtat2] = useState('');
  let [etat3, setEtat3] = useState('');
  let [etat4, setEtat4] = useState('');
  let [etat5, setEtat5] = useState(false);
  let [etat6, setEtat6] = useState(false);
  let [etat7, setEtat7] = useState('');
  if (!e) {
    return <Ecran>{null}</Ecran>;
  }
  let E = [e.prenom, e.nom, e.username, e.email.split('@')[0]];
  let b = forceMotDePasse(etat2, E);
  let j = etat1.length > 0 && b.ok && etat2 === etat3;
  if (etat6) {
    return (
      <Ecran>
        <div className="flex flex-col items-center text-center gap-3 pt-20">
          <CheckCircleIcon size={60} weight="fill" className="rebond" />
          <h1 className="text-2xl font-bold">Mot de passe changé</h1>
          <p className="text-doux text-[15px]">Tu recevras un email de confirmation.</p>
          <Bouton href="/profil/" className="w-full mt-2">
            Retour au profil
          </Bouton>
        </div>
      </Ecran>
    );
  } else {
    return (
      <Ecran>
        <Entete titre="Mot de passe" retour="/profil/" />
        <form
          className="flex flex-col gap-3"
          onSubmit={async (e) => {
            e.preventDefault();
            setEtat4('');
            if (etat2 !== etat3) {
              return setEtat4('Les deux nouveaux mots de passe ne sont pas pareils.');
            }
            setEtat5(true);
            let t = await changerMotDePasse(etat1, etat2);
            setEtat5(false);
            if (t) {
              vibrer([30, 60, 30]);
              setEtat4(t);
            } else {
              vibrer([10, 40, 10]);
              setEtat6(true);
            }
          }}
        >
          <ChampMotDePasse label="Mot de passe actuel" value={etat1} onChange={setEtat1} auto="current-password" />
          <ChampMotDePasse label="Nouveau mot de passe" value={etat2} onChange={setEtat2} />
          <JaugeMotDePasse pw={etat2} extras={E} />
          <ChampMotDePasse label="Confirme le nouveau mot de passe" value={etat3} onChange={setEtat3} />
          {etat3 && etat2 !== etat3 && <p className="text-sm text-alerte font-semibold">Les deux ne sont pas pareils.</p>}
          {etat4 && (
            <p role="alert" className="text-sm text-alerte font-semibold">
              {etat4}
            </p>
          )}
          <Bouton type="submit" disabled={!j || etat5}>
            {etat5 ? 'Vérification…' : 'Changer le mot de passe'}
          </Bouton>
        </form>
        <button
          className="text-sm font-semibold text-doux underline-offset-4 hover:underline"
          onClick={async () => {
            let a = await motDePasseOublie(e.email);
            setEtat7(a ?? `Lien envoyé à ${e.email}.`);
          }}
        >
          Mot de passe oublié ?
        </button>
        {etat7 && (
          <p role="status" className="text-sm text-doux text-center">
            {etat7}
          </p>
        )}
        <p className="text-xs text-doux text-center">
          Connecté avec Google ? Utilise « Mot de passe oublié » pour en créer un.{' '}
          <Link href="/aide/" className="underline">
            Aide
          </Link>
        </p>
      </Ecran>
    );
  }
}
export default Page;
