// @ts-nocheck
'use client';
import { useGarde, Ecran, Entete, Champ, ChampNombre, Bouton, Case } from '@/components/ui';
import { useEtat, vibrer, uid, modifierPro } from '@/lib/store';
import { useState } from 'react';
import { TrashIcon, PlusIcon, CheckCircleIcon } from '@phosphor-icons/react';
function Page() {
  let e = useGarde('pro');
  let a = useEtat().pros.find((a) => a.id === (e == null ? undefined : e.proId));
  let [etat1, setEtat1] = useState(null);
  let [etat2, setEtat2] = useState(null);
  let [etat3, setEtat3] = useState(null);
  let [etat4, setEtat4] = useState(null);
  let [etat5, setEtat5] = useState(false);
  let [etat6, setEtat6] = useState('');
  let [etat7, setEtat7] = useState(false);
  if (!a) {
    return <Ecran>{null}</Ecran>;
  }
  let f = etat1 ?? a.services;
  let A = etat2 ?? a.salon;
  let b = etat3 ?? a.domicile;
  let j = etat4 ?? a.fraisDeplacement;
  let F = (e, a) => {
    setEtat7(false);
    setEtat1(
      f.map((l, t) =>
        t === e
          ? {
              ...l,
              ...a,
            }
          : l,
      ),
    );
  };
  let N = f.length > 0 && f.every((e) => e.nom.trim() && e.prix > 0 && e.duree >= 5) && (A || b);
  return (
    <Ecran>
      <Entete titre="Mes services" retour="/pro/" />
      <p className="text-sm text-doux">Ce que les clients voient et réservent sur ta fiche.</p>
      <div className="flex flex-col gap-2.5 cascade">
        {f.map((e, a) => (
          <div className="p-3 bg-surface border border-ligne rounded-2xl flex flex-col gap-2" key={e.id}>
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <Champ
                  label="Service"
                  value={e.nom}
                  onChange={(e) =>
                    F(a, {
                      nom: e.target.value,
                    })
                  }
                  placeholder="Coupe + dégradé"
                />
              </div>
              {f.length > 1 && (
                <button
                  aria-label="Supprimer ce service"
                  onClick={() => {
                    setEtat7(false);
                    setEtat1(f.filter((e, l) => l !== a));
                    vibrer();
                  }}
                  className="appui w-12 h-12 rounded-xl border border-ligne flex items-center justify-center text-alerte"
                >
                  <TrashIcon size={18} weight="bold" />
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <ChampNombre
                label="Durée"
                suffixe="min"
                valeur={e.duree}
                change={(e) =>
                  F(a, {
                    duree: e,
                  })
                }
              />
              <ChampNombre
                label="Prix"
                suffixe="GNF"
                valeur={e.prix}
                change={(e) =>
                  F(a, {
                    prix: e,
                  })
                }
              />
            </div>
          </div>
        ))}
      </div>
      <Bouton
        v="contour"
        onClick={() => {
          setEtat7(false);
          setEtat1([
            ...f,
            {
              id: uid('s'),
              nom: '',
              duree: 60,
              prix: 0,
            },
          ]);
        }}
        icone={<PlusIcon size={18} weight="bold" />}
      >
        Ajouter un service
      </Bouton>
      <Case
        checked={A}
        onChange={(e) => {
          setEtat7(false);
          setEtat2(e);
        }}
      >
        Je reçois au salon
      </Case>
      <Case
        checked={b}
        onChange={(e) => {
          setEtat7(false);
          setEtat3(e);
        }}
      >
        Je me déplace à domicile
      </Case>
      {etat6 && (
        <p role="alert" className="text-sm text-alerte font-semibold">
          {etat6}
        </p>
      )}
      {etat7 && (
        <p role="status" className="p-3 rounded-xl bg-lime/25 border border-lime text-sm font-bold flex items-center gap-2 sheet-in">
          <CheckCircleIcon size={18} weight="fill" />
          Services enregistrés.
        </p>
      )}
      <Bouton
        className="mt-auto"
        disabled={!N || etat5}
        onClick={async () => {
          setEtat5(true);
          setEtat6('');
          let e = await modifierPro(a.id, {
            services: f.map((e) => ({
              ...e,
              nom: e.nom.trim(),
            })),
            salon: A,
            domicile: b,
            frais_deplacement: b ? j : 0,
          });
          setEtat5(false);
          if (e) {
            setEtat6(e);
          } else {
            vibrer([10, 40, 10]);
            setEtat1(null);
            setEtat2(null);
            setEtat3(null);
            setEtat4(null);
            setEtat7(true);
          }
        }}
      >
        {etat5 ? 'Enregistrement…' : 'Enregistrer'}
      </Bouton>
    </Ecran>
  );
}
export default Page;
