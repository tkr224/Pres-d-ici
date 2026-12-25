// @ts-nocheck
'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { forceMotDePasse, inscription } from '@/lib/store';
import { Ecran, Entete, Bouton, Champ, Case, BoutonGoogle } from '@/components/ui';
import { EnvelopeSimpleIcon } from '@phosphor-icons/react';
import { ChampMotDePasse, JaugeMotDePasse } from '@/components/mot-de-passe';
function Page() {
  let e = useRouter();
  let [etat1, setEtat1] = useState({
    prenom: '',
    nom: '',
    username: '',
    email: '',
    password: '',
    tel: '',
    quartier: '',
  });
  let [etat2, setEtat2] = useState(false);
  let [etat3, setEtat3] = useState('');
  useEffect(() => {
    let e = new URLSearchParams(location.search).get('parrain');
    if (e) {
      setEtat3(e);
      try {
        sessionStorage.setItem('presdici:parrain', e);
      } catch (e) {}
    } else {
      try {
        setEtat3(sessionStorage.getItem('presdici:parrain') || '');
      } catch (e) {}
    }
  }, []);
  let [etat4, setEtat4] = useState('');
  let [etat5, setEtat5] = useState(false);
  let [etat6, setEtat6] = useState(false);
  let f = (e) => (l) =>
    setEtat1({
      ...etat1,
      [e]: l.target.value,
    });
  let b =
    etat1.prenom &&
    etat1.nom &&
    /^[a-zA-Z0-9_.]{3,20}$/.test(etat1.username) &&
    /\S+@\S+\.\S+/.test(etat1.email) &&
    forceMotDePasse(etat1.password, [etat1.prenom, etat1.nom, etat1.username, etat1.email.split('@')[0]]).ok &&
    etat2 &&
    !etat5;
  let E = async (t) => {
    t.preventDefault();
    if (!b) {
      return;
    }
    setEtat5(true);
    setEtat4('');
    let l = await inscription({
      ...etat1,
      parrain: etat3,
    });
    setEtat5(false);
    if (l.erreur) {
      setEtat4(l.erreur);
      return;
    } else if (l.confirmer) {
      setEtat6(true);
      return;
    } else {
      e.push('/onboarding/');
      return;
    }
  };
  if (etat6) {
    return (
      <Ecran>
        <Entete titre="" retour="/bienvenue/" />
        <div className="flex flex-col items-center text-center gap-3 py-14">
          <span className="w-16 h-16 rounded-2xl bg-lime text-[#111114] flex items-center justify-center">
            <EnvelopeSimpleIcon size={30} weight="bold" />
          </span>
          <h1 className="text-2xl font-bold">Vérifie ton email</h1>
          <p className="text-sm text-doux max-w-[280px]">
            On a envoyé un lien à <b className="text-encre">{etat1.email}</b>. Clique dessus pour activer ton compte, puis connecte-toi.
          </p>
          <Bouton v="contour" href="/connexion/">
            Aller à la connexion
          </Bouton>
        </div>
      </Ecran>
    );
  } else {
    return (
      <Ecran>
        <Entete titre="Créer un compte" retour="/bienvenue/" />
        {etat3 && <p className="text-sm p-3 rounded-xl bg-lime/20 border border-lime font-semibold sheet-in">Invité par @{etat3} 🎉</p>}
        <form onSubmit={E} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2.5">
            <Champ label="Prénom" value={etat1.prenom} onChange={f('prenom')} autoComplete="given-name" required={true} />
            <Champ label="Nom" value={etat1.nom} onChange={f('nom')} autoComplete="family-name" required={true} />
          </div>
          <Champ
            label="Nom d’utilisateur (lettres, chiffres, _ et .)"
            value={etat1.username}
            onChange={f('username')}
            autoComplete="username"
            required={true}
          />
          <Champ label="Email" type="email" value={etat1.email} onChange={f('email')} autoComplete="email" required={true} />
          <ChampMotDePasse
            label="Mot de passe"
            value={etat1.password}
            onChange={(e) =>
              setEtat1({
                ...etat1,
                password: e,
              })
            }
          />
          <JaugeMotDePasse pw={etat1.password} extras={[etat1.prenom, etat1.nom, etat1.username, etat1.email.split('@')[0]]} />
          <div className="grid grid-cols-2 gap-2.5">
            <Champ label="Téléphone" type="tel" value={etat1.tel} onChange={f('tel')} placeholder="6XX XX XX XX" />
            <Champ label="Quartier" value={etat1.quartier} onChange={f('quartier')} placeholder="Kipé" />
          </div>
          <Case checked={etat2} onChange={setEtat2}>
            J’ai au moins 13 ans
          </Case>
          {etat4 && (
            <p role="alert" className="text-sm text-alerte font-semibold">
              {etat4}
            </p>
          )}
          <Bouton type="submit" disabled={!b}>
            {etat5 ? 'Création…' : 'Continuer'}
          </Bouton>
          <div className="flex items-center gap-3 text-xs text-doux">
            <span className="h-px flex-1 bg-ligne" />
            ou
            <span className="h-px flex-1 bg-ligne" />
          </div>
          <BoutonGoogle />
        </form>
      </Ecran>
    );
  }
}
export default Page;
