// @ts-nocheck
'use client';
import { useGarde, Ecran, Vide, Bouton } from '@/components/ui';
import { useEtat } from '@/lib/store';
import { CartePro } from '@/components/cartes-pro';
import { HeartIcon, MagnifyingGlassIcon } from '@phosphor-icons/react';
function Page() {
  let e = useGarde();
  let t = useEtat().pros.filter((t) => (e == null ? undefined : e.favoris.includes(t.id)) && t.statut === 'valide');
  return (
    <Ecran nav={true} large="large">
      <h1 className="text-[28px] font-bold">Favoris</h1>
      {t.length ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
          {t.map((e) => (
            <CartePro p={e} key={e.id} />
          ))}
        </div>
      ) : (
        <Vide
          icone={<HeartIcon size={34} weight="bold" />}
          titre="Aucun favori pour l’instant"
          texte="Touche le cœur sur un pro pour le retrouver ici en un clic."
          action={
            <Bouton v="encre" href="/accueil/" icone={<MagnifyingGlassIcon size={18} weight="bold" />}>
              Trouver un pro
            </Bouton>
          }
        />
      )}
    </Ecran>
  );
}
export default Page;
