// @ts-nocheck
'use client';
import { useGarde, Ecran, Entete, Photo, nomCategorie, Vide } from '@/components/ui';
import { useEtat, vibrer, masquerPro } from '@/lib/store';
import { EyeSlashIcon } from '@phosphor-icons/react';
function Page() {
  let e = useGarde();
  let a = useEtat();
  if (!e) {
    return <Ecran>{null}</Ecran>;
  }
  let l = a.pros.filter((a) => e.prosMasques.includes(a.id));
  return (
    <Ecran>
      <Entete titre="Pros masqués" retour="/profil/" />
      {l.length ? (
        <div className="flex flex-col gap-2 cascade">
          {l.map((e) => (
            <div className="p-3 rounded-2xl bg-surface border border-ligne flex items-center gap-3" key={e.id}>
              {e.photos[0] ? <Photo k={e.photos[0]} className="w-12 h-12 rounded-xl" /> : <span className="w-12 h-12 rounded-xl bg-nuit" />}
              <span className="flex-1 min-w-0">
                <b className="block text-sm truncate">{e.nom}</b>
                <span className="text-xs text-doux">{nomCategorie(e.categorie)}</span>
              </span>
              <button
                onClick={() => {
                  vibrer();
                  masquerPro(e.id, false);
                }}
                className="appui h-9 px-3 rounded-lg bg-encre text-fond text-xs font-bold"
              >
                Afficher
              </button>
            </div>
          ))}
        </div>
      ) : (
        <Vide
          icone={<EyeSlashIcon size={34} weight="bold" />}
          titre="Aucun pro masqué"
          texte="Sur la fiche d’un pro, tu peux le masquer pour ne plus le voir dans tes listes ni ses stories."
        />
      )}
    </Ecran>
  );
}
export default Page;
