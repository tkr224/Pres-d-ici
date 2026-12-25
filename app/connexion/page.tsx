// @ts-nocheck
'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { connexion, etatActuel, motDePasseOublie } from '@/lib/store';
import { Ecran, Entete, Champ, Bouton, BoutonGoogle } from '@/components/ui';
function Page() {
  let e = useRouter();
  let [etat1, setEtat1] = useState('');
  let [etat2, setEtat2] = useState('');
  let [etat3, setEtat3] = useState('');
  let [etat4, setEtat4] = useState(false);
  let [etat5, setEtat5] = useState(false);
  let [etat6, setEtat6] = useState('');
  let [etat7, setEtat7] = useState('');
  let S = async (s) => {
    s.preventDefault();
    setEtat4(true);
    setEtat3('');
    let a = await connexion(etat1, etat2);
    setEtat4(false);
    if (a) {
      setEtat3(a);
      return;
    }
    let l = etatActuel();
    let n = l.users.find((e) => e.id === l.sessionId);
    e.push(n.onboarded ? (n.role === 'admin' ? '/admin/' : '/accueil/') : '/onboarding/');
  };
  return (
    <Ecran>
      <Entete titre="Se connecter" retour="/bienvenue/" />
      <form onSubmit={S} className="flex flex-col gap-3">
        <Champ label="Email ou nom d’utilisateur" value={etat1} onChange={(e) => setEtat1(e.target.value)} autoComplete="username" />
        <Champ
          label="Mot de passe"
          type="password"
          value={etat2}
          onChange={(e) => setEtat2(e.target.value)}
          autoComplete="current-password"
        />
        {etat3 && (
          <p role="alert" className="text-sm text-alerte font-semibold">
            {etat3}
          </p>
        )}
        <Bouton type="submit" disabled={!etat1 || !etat2 || etat4}>
          {etat4 ? 'Connexion…' : 'Se connecter'}
        </Bouton>
      </form>
      <div className="flex items-center gap-3 text-xs text-doux">
        <span className="h-px flex-1 bg-ligne" />
        ou
        <span className="h-px flex-1 bg-ligne" />
      </div>
      <BoutonGoogle />
      <button type="button" onClick={() => setEtat5(!etat5)} className="text-sm font-semibold text-doux">
        Mot de passe oublié ?
      </button>
      {etat5 && (
        <form
          className="flex flex-col gap-2.5 sheet-in"
          onSubmit={async (e) => {
            e.preventDefault();
            let t = await motDePasseOublie(etat6);
            setEtat7(t ?? 'Si un compte existe, un lien a été envoyé à cette adresse.');
          }}
        >
          <Champ label="Ton email" type="email" value={etat6} onChange={(e) => setEtat6(e.target.value)} />
          <Bouton v="contour" type="submit" disabled={!/\S+@\S+\.\S+/.test(etat6)}>
            Recevoir un lien
          </Bouton>
          {etat7 && (
            <p role="status" className="text-sm text-doux">
              {etat7}
            </p>
          )}
        </form>
      )}
    </Ecran>
  );
}
export default Page;
