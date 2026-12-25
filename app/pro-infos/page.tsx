// @ts-nocheck
'use client';
import { useGarde, Ecran, Photo, Entete, Champ, CATEGORIES, Bouton } from '@/components/ui';
import { useEtat, MAX_PHOTOS, planEffectif, modifierInfosPro, vibrer } from '@/lib/store';
import { useState } from 'react';
import { StarIcon, XIcon, CameraIcon, CheckCircleIcon } from '@phosphor-icons/react';
function d(e) {
  return new Promise((a) => {
    let t = new Image();
    t.onload = () => {
      let e = document.createElement('canvas');
      let l = Math.min(1, 1080 / Math.max(t.width, t.height));
      e.width = t.width * l;
      e.height = t.height * l;
      e.getContext('2d').drawImage(t, 0, 0, e.width, e.height);
      a(e.toDataURL('image/jpeg', 0.8));
    };
    t.src = URL.createObjectURL(e);
  });
}
function Page() {
  let e = useGarde('pro');
  let a = useEtat().pros.find((a) => a.id === (e == null ? undefined : e.proId));
  let [etat1, setEtat1] = useState(null);
  let [etat2, setEtat2] = useState(false);
  let [etat3, setEtat3] = useState('');
  let [etat4, setEtat4] = useState(false);
  if (!a) {
    return <Ecran>{null}</Ecran>;
  }
  let f = MAX_PHOTOS[planEffectif(a)];
  let b = etat1 ?? {
    nom: a.nom,
    categorie: a.categorie,
    quartier: a.quartier,
    om: a.om || '',
    photos: a.photos,
    realisations: a.realisations,
  };
  let Z = (e) => {
    setEtat4(false);
    setEtat1({
      ...b,
      ...e,
    });
  };
  let E = async (e, a) => {
    let t = Array.from(e.target.files || []).slice(0, 6);
    let l = await Promise.all(t.map(d));
    Z({
      [a]: [...b[a], ...l].slice(0, f),
    });
    e.target.value = '';
  };
  let M = (e, a, t) => (
    <div className="flex flex-col gap-2">
      <span className="flex items-baseline justify-between">
        <b className="text-[15px]">{a}</b>
        <span className="text-xs text-doux">
          {b[e].length}/{f}
        </span>
      </span>
      <span className="text-xs text-doux -mt-1">{t}</span>
      <div className="grid grid-cols-3 gap-2">
        {b[e].map((t, r) => (
          <div className="relative" key={t.slice(-24) + r}>
            <Photo k={t} className="w-full aspect-square rounded-xl" alt={a} />
            {e === 'photos' && r === 0 && (
              <span className="absolute left-1.5 bottom-1.5 px-1.5 py-0.5 rounded-md bg-lime text-[#111114] text-[10px] font-extrabold flex items-center gap-1">
                <StarIcon size={10} weight="fill" />
                Profil
              </span>
            )}
            {e === 'photos' && r > 0 && (
              <button
                onClick={() =>
                  Z({
                    photos: [t, ...b.photos.filter((e, a) => a !== r)],
                  })
                }
                className="absolute left-1.5 bottom-1.5 px-1.5 py-0.5 rounded-md bg-black/60 text-white text-[10px] font-bold"
              >
                Mettre en 1er
              </button>
            )}
            <button
              aria-label="Retirer"
              onClick={() =>
                Z({
                  [e]: b[e].filter((e, a) => a !== r),
                })
              }
              className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center"
            >
              <XIcon size={13} weight="bold" />
            </button>
          </div>
        ))}
        {b[e].length < f && (
          <label className="appui aspect-square rounded-xl border-2 border-dashed border-ligne flex flex-col items-center justify-center gap-1 text-xs font-bold text-doux cursor-pointer">
            <CameraIcon size={22} weight="bold" />
            Ajouter
            <input type="file" accept="image/*" multiple={true} className="sr-only" onChange={(a) => E(a, e)} />
          </label>
        )}
      </div>
    </div>
  );
  let j = b.nom.trim().length > 1 && b.photos.length + b.realisations.length >= 1;
  return (
    <Ecran>
      <Entete titre="Ma boutique" retour="/pro/" />
      <div className="flex flex-col gap-3 p-4 rounded-2xl bg-surface border border-ligne">
        <Champ
          label="Nom affiché"
          value={b.nom}
          onChange={(e) =>
            Z({
              nom: e.target.value,
            })
          }
        />
        <span className="text-[13px] font-semibold text-doux">Métier</span>
        <div className="grid grid-cols-2 gap-2">
          {CATEGORIES.map((e) => {
            let { id: id2, nom: nom2, Icone: Icone2 } = e;
            return (
              <button
                aria-pressed={b.categorie === id2}
                onClick={() =>
                  Z({
                    categorie: id2,
                  })
                }
                className={`appui h-11 rounded-xl border flex items-center gap-2 px-3 font-bold text-sm ${b.categorie === id2 ? 'bg-encre text-fond border-encre' : 'bg-fond border-ligne'}`}
                key={id2}
              >
                <Icone2 size={18} weight="bold" />
                {nom2}
              </button>
            );
          })}
        </div>
        <Champ
          label="Quartier"
          value={b.quartier}
          onChange={(e) =>
            Z({
              quartier: e.target.value,
            })
          }
          placeholder="Kipé"
        />
        <Champ
          label="Numéro Orange Money (pour être payé)"
          type="tel"
          inputMode="tel"
          value={b.om}
          onChange={(e) =>
            Z({
              om: e.target.value,
            })
          }
          placeholder="6XX XX XX XX"
        />
      </div>
      <div className="flex flex-col gap-5 p-4 rounded-2xl bg-surface border border-ligne">
        {M('photos', 'Photos du lieu', 'La 1re sert de photo de profil.')}
        {M('realisations', 'Réalisations', 'Tes plus beaux travaux, pris par toi.')}
      </div>
      {etat3 && (
        <p role="alert" className="text-sm text-alerte font-semibold">
          {etat3}
        </p>
      )}
      {etat4 && (
        <p role="status" className="p-3 rounded-xl bg-lime/25 border border-lime text-sm font-bold flex items-center gap-2 sheet-in">
          <CheckCircleIcon size={18} weight="fill" />
          Boutique mise à jour.
        </p>
      )}
      <Bouton
        className="mt-auto"
        disabled={!j || etat2 || !etat1}
        onClick={async () => {
          setEtat2(true);
          setEtat3('');
          let e = await modifierInfosPro(a.id, b);
          setEtat2(false);
          if (e) {
            setEtat3(e);
          } else {
            vibrer([10, 40, 10]);
            setEtat1(null);
            setEtat4(true);
          }
        }}
      >
        {etat2 ? 'Enregistrement…' : 'Enregistrer'}
      </Bouton>
    </Ecran>
  );
}
export default Page;
