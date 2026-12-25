// @ts-nocheck
'use client';
import { useGarde, Ecran, Entete, Vide, Bouton } from '@/components/ui';
import { useEtat } from '@/lib/store';
import { CartePro } from '@/components/cartes-pro';
import { StorefrontIcon } from '@phosphor-icons/react';
function Page() {
  let e = useGarde();
  let a = useEtat();
  if (!e) {
    return <Ecran>{null}</Ecran>;
  }
  let t = a.pros.filter((e) => a.suivis.includes(e.id) && e.statut === 'valide');
  return (
    <Ecran>
      <Entete titre="Pros suivis" retour="/profil/" />
      {t.length ? (
        <div className="grid grid-cols-2 gap-2.5 cascade">
          {t.map((e) => (
            <CartePro p={e} key={e.id} />
          ))}
        </div>
      ) : (
        <Vide
          icone={<StorefrontIcon size={34} weight="bold" />}
          titre="Tu ne suis personne"
          texte="Suis tes pros préférés pour être prévenu quand ils postent une story."
          action={
            <Bouton href="/accueil/" className="mt-2">
              Découvrir des pros
            </Bouton>
          }
        />
      )}
    </Ecran>
  );
}
export default Page;
