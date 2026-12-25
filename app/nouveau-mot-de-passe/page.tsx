// @ts-nocheck
'use client';
import { useState, useEffect } from 'react';
import { sb, forceMotDePasse, changerMotDePasseOublie, etatActuel } from '@/lib/store';
import { Ecran, Bouton, Entete } from '@/components/ui';
import { CheckCircleIcon } from '@phosphor-icons/react';
import { ChampMotDePasse, JaugeMotDePasse } from '@/components/mot-de-passe';
function Page() {
  let [etat1, setEtat1] = useState('');
  let [etat2, setEtat2] = useState('');
  let [etat3, setEtat3] = useState('');
  let [etat4, setEtat4] = useState(false);
  let [etat5, setEtat5] = useState(false);
  let [etat6, setEtat6] = useState('attente');
  useEffect(() => {
    let e = false;
    let t = () => {
      e = true;
      setEtat6('ok');
    };
    sb.auth.getSession().then((e) => {
      let { data: data2 } = e;
      if (data2.session) {
        t();
      }
    });
    let { data: data3 } = sb.auth.onAuthStateChange((e, a) => {
      if (a && (e === 'PASSWORD_RECOVERY' || e === 'SIGNED_IN' || e === 'INITIAL_SESSION')) {
        t();
      }
    });
    let l = setTimeout(() => {
      if (!e) {
        setEtat6('expire');
      }
    }, 6000);
    return () => {
      data3.subscription.unsubscribe();
      clearTimeout(l);
    };
  }, []);
  let g = forceMotDePasse(etat1).ok && etat1 === etat2;
  let f = async (t) => {
    t.preventDefault();
    setEtat3('');
    if (etat1 !== etat2) {
      setEtat3('Les deux mots de passe ne sont pas pareils.');
      return;
    }
    setEtat4(true);
    let l = await changerMotDePasseOublie(etat1);
    setEtat4(false);
    if (l) {
      setEtat3(l);
      return;
    }
    setEtat5(true);
  };
  if (etat5) {
    return (
      <Ecran>
        <div className="flex flex-col items-center text-center gap-3 pt-16">
          <CheckCircleIcon size={56} weight="fill" className="text-encre" />
          <h1 className="text-2xl font-bold">Mot de passe changé</h1>
          <p className="text-doux text-[15px]">Tu peux maintenant te connecter avec ton nouveau mot de passe.</p>
          <Bouton
            href={(() => {
              let e = etatActuel();
              let t = e.users.find((t) => t.id === e.sessionId);
              if (t) {
                if (t.role === 'admin') {
                  return '/admin/';
                } else {
                  return '/accueil/';
                }
              } else {
                return '/connexion/';
              }
            })()}
            className="w-full mt-2"
          >
            Continuer
          </Bouton>
        </div>
      </Ecran>
    );
  } else {
    return (
      <Ecran>
        <Entete titre="Nouveau mot de passe" retour="/connexion/" />
        {etat6 === 'expire' ? (
          <div className="flex flex-col gap-3">
            <p className="text-[15px] text-doux">Ce lien a expiré ou a déjà servi. Redemande un lien depuis « Mot de passe oublié ».</p>
            <Bouton href="/connexion/">Retour à la connexion</Bouton>
          </div>
        ) : (
          <form onSubmit={f} className="flex flex-col gap-3">
            <p className="text-[15px] text-doux">Choisis un nouveau mot de passe d’au moins 8 caractères.</p>
            <ChampMotDePasse label="Nouveau mot de passe" value={etat1} onChange={setEtat1} />
            <JaugeMotDePasse pw={etat1} />
            <ChampMotDePasse label="Confirme le mot de passe" value={etat2} onChange={setEtat2} />
            {etat2.length > 0 && etat1 !== etat2 && (
              <p className="text-sm text-alerte font-semibold">Les deux mots de passe ne sont pas pareils.</p>
            )}
            {etat3 && (
              <p role="alert" className="text-sm text-alerte font-semibold">
                {etat3}
              </p>
            )}
            <Bouton type="submit" disabled={!g || etat4 || etat6 !== 'ok'}>
              {etat4 ? 'Enregistrement…' : etat6 === 'attente' ? 'Vérification du lien…' : 'Enregistrer'}
            </Bouton>
          </form>
        )}
      </Ecran>
    );
  }
}
export default Page;
