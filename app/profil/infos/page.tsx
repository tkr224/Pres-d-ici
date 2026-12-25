// @ts-nocheck
'use client';
import { useGarde, Ecran, Entete, Champ, Bouton } from '@/components/ui';
import { useState, useEffect } from 'react';
import { modifierMoi, vibrer } from '@/lib/store';
function Page() {
  let e = useGarde();
  let [etat1, setEtat1] = useState({
    prenom: '',
    nom: '',
    tel: '',
    quartier: '',
  });
  let [etat2, setEtat2] = useState(false);
  useEffect(() => {
    if (e) {
      setEtat1({
        prenom: e.prenom,
        nom: e.nom,
        tel: e.tel,
        quartier: e.quartier,
      });
    }
  }, [e == null ? undefined : e.id]);
  if (!e) {
    return <Ecran>{null}</Ecran>;
  }
  let m = (e) => (t) => {
    setEtat2(false);
    setEtat1({
      ...etat1,
      [e]: t.target.value,
    });
  };
  let u = etat1.prenom !== e.prenom || etat1.nom !== e.nom || etat1.tel !== e.tel || etat1.quartier !== e.quartier;
  return (
    <Ecran>
      <Entete titre="Infos personnelles" retour="/profil/" />
      <form
        className="flex flex-col gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          await modifierMoi((e) =>
            Object.assign(e, {
              ...etat1,
              prenom: etat1.prenom.trim(),
              nom: etat1.nom.trim(),
            }),
          );
          vibrer([10, 40, 10]);
          setEtat2(true);
        }}
      >
        <div className="grid grid-cols-2 gap-2.5">
          <Champ label="Prénom" value={etat1.prenom} onChange={m('prenom')} autoComplete="given-name" required={true} />
          <Champ label="Nom" value={etat1.nom} onChange={m('nom')} autoComplete="family-name" />
        </div>
        <Champ label="Téléphone" type="tel" value={etat1.tel} onChange={m('tel')} placeholder="6XX XX XX XX" autoComplete="tel" />
        <Champ label="Quartier" value={etat1.quartier} onChange={m('quartier')} placeholder="Kipé" />
        <p className="text-xs text-doux">Ton téléphone n’est montré à un pro qu’après un rendez-vous confirmé.</p>
        {etat2 && (
          <p role="status" className="text-sm text-ok font-semibold sheet-in">
            Enregistré.
          </p>
        )}
        <Bouton type="submit" disabled={!u || !etat1.prenom.trim()}>
          Enregistrer
        </Bouton>
      </form>
    </Ecran>
  );
}
export default Page;
