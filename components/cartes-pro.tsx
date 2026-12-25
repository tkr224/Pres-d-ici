// @ts-nocheck
'use client';
import { useEtat, notePro, useMoi, vibrer, modifierMoi, texteDistance, distance, storiesActives, planEffectif, gnf } from '@/lib/store';
import { StarIcon, HeartIcon, SealCheckIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { Photo, nomCategorie } from '@/components/ui';
import Link from 'next/link';
function NoteEtoile(e) {
  let { proId: proId2 } = e;
  let t = useEtat();
  let { note: note2, nb: nb2 } = notePro(t, proId2);
  if (nb2) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold">
        <StarIcon size={13} weight="fill" />
        {String(note2).replace('.', ',')}
        <span className="text-doux font-medium">({nb2})</span>
      </span>
    );
  } else {
    return <span className="text-xs font-bold text-doux">Nouveau</span>;
  }
}
function BoutonFavori(e) {
  let { proId: proId2, className: className2 = '' } = e;
  let r = useMoi();
  let s = !!(r == null ? undefined : r.favoris.includes(proId2));
  let [etat1, setEtat1] = useState(0);
  return (
    <button
      aria-label={s ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      aria-pressed={s}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        vibrer(s ? 8 : [8, 30, 8]);
        setEtat1(etat1 + 1);
        modifierMoi((e) => {
          e.favoris = s ? e.favoris.filter((e) => e !== proId2) : [...e.favoris, proId2];
        });
      }}
      className={`appui w-9 h-9 rounded-full bg-surface flex items-center justify-center ${className2}`}
    >
      <HeartIcon size={17} weight={s ? 'fill' : 'bold'} className={`text-encre ${etat1 ? 'rebond' : ''}`} key={etat1} />
    </button>
  );
}
let prixMin = (e) => (e.services.length ? Math.min(...e.services.map((e) => e.prix)) : 0);
let estOuvert = (e) => {
  let a = new Date();
  let t = e.horaires[a.getDay()];
  let l = a.getHours() * 60 + a.getMinutes();
  let [etat1, setEtat1] = [t.debut, t.fin].map((e) => e.slice(0, 2) * 60 + +e.slice(3));
  return t.ouvert && l >= etat1 && l < setEtat1 - 30;
};
function CartePro(e) {
  let { p: p2 } = e;
  let t = (function (e) {
    let a = useEtat();
    if (a.ici) {
      return texteDistance(distance(a.ici, e));
    } else {
      return '';
    }
  })(p2);
  let r = p2.miseEnAvantJusqua && p2.miseEnAvantJusqua > Date.now();
  let n = useEtat();
  let i = storiesActives(n, p2.id).some((e) => !n.vues.includes(e.id));
  return (
    <Link
      href={`/fiche/?id=${p2.id}`}
      className="appui group bg-surface border border-ligne rounded-2xl overflow-hidden block hover:border-encre/30"
    >
      <div className="relative overflow-hidden">
        {p2.photos[0] ? (
          <Photo
            k={p2.photos[0]}
            className="w-full h-[118px] transition-transform duration-500 group-hover:scale-105"
            alt={`${p2.nom}, ${nomCategorie(p2.categorie)}`}
          />
        ) : (
          <div className="w-full h-[118px] bg-nuit" />
        )}
        {i && <span className="absolute bottom-2 left-2 w-3 h-3 rounded-full bg-lime ring-2 ring-surface" aria-label="Nouvelle story" />}
        {r ? (
          <span className="absolute top-2 left-2 px-2 py-1 rounded-md bg-lime text-[#111114] text-[10px] font-extrabold">SPONSORISÉ</span>
        ) : estOuvert(p2) ? (
          <span className="absolute top-2 left-2 px-2 py-1 rounded-md bg-surface text-[10px] font-extrabold">OUVERT</span>
        ) : null}
        <BoutonFavori proId={p2.id} className="absolute top-2 right-2" />
      </div>
      <div className="p-3 flex flex-col gap-0.5">
        <span className="text-sm font-bold flex items-center gap-1 truncate">
          {p2.nom}
          {p2.verifie && <SealCheckIcon size={14} weight="fill" aria-label="Vérifié" />}
          {planEffectif(p2) === 'salon' && (
            <span className="ml-1 px-1.5 py-0.5 rounded bg-encre text-lime text-[9px] font-extrabold uppercase">Équipe</span>
          )}
        </span>
        <span className="text-xs text-doux">
          {nomCategorie(p2.categorie)}
          {t && ` · ${t}`}
          {!t && p2.quartier && ` · ${p2.quartier}`}
        </span>
        <span className="mt-1.5 flex items-center justify-between gap-2">
          <span className="text-[11px] [&_*]:text-[11px]">
            <NoteEtoile proId={p2.id} />
          </span>
        </span>
        {prixMin(p2) > 0 && (
          <span className="mt-1 self-start max-w-full px-2 py-1 rounded-md bg-fond border border-ligne text-[11px] font-bold whitespace-nowrap truncate">
            <span className="text-doux font-semibold">dès </span>
            {gnf(prixMin(p2))}
          </span>
        )}
      </div>
    </Link>
  );
}
export { estOuvert };
export { NoteEtoile };
export { prixMin };
export { CartePro };
export { BoutonFavori };
