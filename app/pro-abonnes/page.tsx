// @ts-nocheck
'use client';
import { useState, useEffect } from 'react';
import { useGarde, Ecran, Entete, Squelette, Avatar, Vide, Feuille, Bouton } from '@/components/ui';
import { useEtat, abonnes, bloquerClient, vibrer } from '@/lib/store';
import { UsersIcon, ProhibitIcon } from '@phosphor-icons/react';
function Page() {
  let t = useGarde('pro');
  let a = useEtat().pros.find((e) => e.id === (t == null ? undefined : t.proId));
  let [etat1, setEtat1] = useState(null);
  let [etat2, setEtat2] = useState(null);
  let h = () => a && abonnes(a.id).then(setEtat1);
  useEffect(() => {
    h();
  }, [a == null ? undefined : a.id]);
  if (a) {
    return (
      <Ecran>
        <Entete titre="Abonnés" retour="/pro/" />
        <p className="text-sm text-doux">
          {etat1
            ? `${etat1.length} personne${etat1.length > 1 ? 's' : ''} te sui${etat1.length > 1 ? 'vent' : 't'}. Elles sont prévenues à chaque story.`
            : ' '}
        </p>
        <div className="flex flex-col gap-2 cascade">
          {etat1 === null ? (
            [0, 1, 2].map((e) => <Squelette className="h-16" key={e} />)
          ) : etat1.length ? (
            etat1.map((e) => (
              <div className="p-3 rounded-2xl bg-surface border border-ligne flex items-center gap-3" key={e.id}>
                <Avatar photo={e.photo} nom={e.prenom} taille={42} />
                <span className="flex-1 min-w-0">
                  <b className="block text-sm truncate">{e.prenom}</b>
                  <span className="text-xs text-doux">
                    {e.username ? `@${e.username} · ` : ''}depuis le{' '}
                    {new Date(e.at).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                </span>
                <button
                  onClick={() => setEtat2(e)}
                  className="appui h-9 px-3 rounded-lg border border-ligne text-xs font-bold text-alerte flex items-center gap-1"
                >
                  <ProhibitIcon size={14} weight="bold" />
                  Bloquer
                </button>
              </div>
            ))
          ) : (
            <Vide
              icone={<UsersIcon size={34} weight="bold" />}
              titre="Pas encore d’abonnés"
              texte="Poste des stories régulièrement : les clients te suivent pour voir ton travail."
            />
          )}
        </div>
        {a.bloques.length > 0 && (
          <p className="text-xs text-doux text-center">
            {a.bloques.length} personne{a.bloques.length > 1 ? 's' : ''} bloquée{a.bloques.length > 1 ? 's' : ''}.{' '}
            <button
              className="underline"
              onClick={async () => {
                for (let e of a.bloques) {
                  await bloquerClient(a.id, e, false);
                }
                vibrer();
              }}
            >
              Tout débloquer
            </button>
          </p>
        )}
        <Feuille ouvert={!!etat2} fermer={() => setEtat2(null)} titre={`Bloquer ${(etat2 == null ? undefined : etat2.prenom) ?? ''} ?`}>
          <p className="text-sm text-doux">Cette personne ne te suivra plus et ne verra plus tes stories. Elle n’est pas prévenue.</p>
          <div className="grid grid-cols-2 gap-2 mt-4">
            <Bouton v="contour" onClick={() => setEtat2(null)}>
              Annuler
            </Bouton>
            <Bouton
              v="danger"
              onClick={async () => {
                await bloquerClient(a.id, etat2.id, true);
                vibrer();
                setEtat2(null);
                h();
              }}
            >
              Bloquer
            </Bouton>
          </div>
        </Feuille>
      </Ecran>
    );
  } else {
    return <Ecran>{null}</Ecran>;
  }
}
export default Page;
