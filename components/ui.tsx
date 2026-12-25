// @ts-nocheck
'use client';
import {
  ScissorsIcon,
  SpiralIcon,
  HandIcon,
  SmileyIcon,
  PaintBrushIcon,
  FlowerLotusIcon,
  FlowerTulipIcon,
  CheckIcon,
  ArrowLeftIcon,
  XIcon,
} from '@phosphor-icons/react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { demarrer, useMoi, useEtat, etatActuel, connexionGoogle } from '@/lib/store';
import Link from 'next/link';
let CATEGORIES = [
  {
    id: 'coiffure',
    nom: 'Coiffure',
    Icone: ScissorsIcon,
  },
  {
    id: 'tresses',
    nom: 'Tresses',
    Icone: SpiralIcon,
  },
  {
    id: 'ongles',
    nom: 'Ongles',
    Icone: HandIcon,
  },
  {
    id: 'visage',
    nom: 'Visage',
    Icone: SmileyIcon,
  },
  {
    id: 'maquillage',
    nom: 'Makeup',
    Icone: PaintBrushIcon,
  },
  {
    id: 'spa',
    nom: 'Spa',
    Icone: FlowerLotusIcon,
  },
  {
    id: 'henne',
    nom: 'Henné',
    Icone: FlowerTulipIcon,
  },
];
let nomCategorie = (e) => {
  var t;
  return ((t = CATEGORIES.find((t) => t.id === e)) == null ? undefined : t.nom) ?? e;
};
let y = {
  silhouette: 'Portrait de profil sur fond vert',
  marche: 'Rue animée avec des passants',
  salon1: 'Intérieur d’un salon de coiffure',
  salon2: 'Postes de coiffure dans un salon',
  tresses1: 'Femme avec des tresses collées',
  tresses2: 'Tresses longues vues de dos',
  tresses3: 'Homme avec des tresses',
  ongles1: 'Ongles vernis en gros plan',
  ongles2: 'Pose d’ongles en cours',
  henne: 'Mains décorées au henné',
  massage1: 'Massage relaxant',
  massage2: 'Table de massage dans un spa',
  maquillage: 'Maquillage en cours',
  coupe: 'Homme après une coupe dégradée',
  amies: 'Deux amies souriantes',
  soins: 'Soin du visage',
};
function Photo(e) {
  let { k: k2, className: className2 = '', alt: alt2 } = e;
  return (
    <img
      src={k2.startsWith('data:') || k2.startsWith('http') ? k2 : `/img/${k2}.jpg`}
      alt={alt2 ?? y[k2] ?? 'Photo'}
      loading="lazy"
      className={`block object-cover ${className2}`}
    />
  );
}
let I = {
  lime: 'bg-lime text-[#111114] hover:brightness-95',
  encre: 'bg-encre text-fond hover:opacity-90',
  contour: 'bg-surface text-encre border border-ligne hover:bg-fond',
  danger: 'bg-surface text-alerte border border-ligne',
  texte: 'text-doux underline-offset-4 hover:underline',
};
function Bouton(e) {
  let {
    children: children2,
    v: v2 = 'lime',
    href: href2,
    onClick: onClick2,
    disabled: disabled2,
    className: className2 = '',
    type: type2 = 'button',
    icone: icone2,
  } = e;
  let c = `appui h-13 min-h-[52px] px-5 rounded-xl font-bold text-[15px] inline-flex items-center justify-center gap-2 ${disabled2 ? 'bg-ligne text-doux cursor-not-allowed' : I[v2]} ${className2}`;
  if (href2 && !disabled2) {
    return (
      <Link href={href2} onClick={onClick2} className={c}>
        {icone2}
        {children2}
      </Link>
    );
  } else {
    return (
      <button type={type2} onClick={onClick2} disabled={disabled2} className={c}>
        {icone2}
        {children2}
      </button>
    );
  }
}
function Champ(e) {
  let { label: label2, ...i } = e;
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-semibold text-doux">{label2}</span>
      <input
        {...i}
        className="h-12 px-3.5 rounded-xl bg-surface border border-trait text-[15px] text-encre placeholder:text-doux focus:border-encre"
      />
    </label>
  );
}
function Case(e) {
  let { checked: checked2, onChange: onChange2, children: children2, sous: sous2 } = e;
  return (
    <label className="flex gap-3 items-start p-3.5 bg-surface border border-ligne rounded-xl cursor-pointer">
      <input type="checkbox" checked={checked2} onChange={(e) => onChange2(e.target.checked)} className="sr-only peer" />
      <span
        className={`mt-0.5 w-6 h-6 rounded-md flex items-center justify-center shrink-0 transition ${checked2 ? 'bg-lime' : 'border-2 border-trait'} peer-focus-visible:outline peer-focus-visible:outline-2`}
      >
        {checked2 && <CheckIcon size={15} weight="bold" color="#111114" />}
      </span>
      <span className="text-[14px] font-semibold leading-snug">
        {children2}
        {sous2 && <span className="block text-xs font-normal text-doux mt-0.5">{sous2}</span>}
      </span>
    </label>
  );
}
function Entete(e) {
  let { titre: titre2, droite: droite2, retour: retour2 } = e;
  let s = useRouter();
  return (
    <div className="flex items-center justify-between h-12">
      <button
        aria-label="Retour"
        onClick={() => (retour2 ? s.push(retour2) : s.back())}
        className="appui w-11 h-11 rounded-full bg-surface border border-ligne flex items-center justify-center"
      >
        <ArrowLeftIcon size={20} weight="bold" />
      </button>
      <span className="titre text-[17px] font-bold">{titre2}</span>
      <span className="w-11 flex justify-end">{droite2}</span>
    </div>
  );
}
let C = {
  normal: 'lg:max-w-[720px]',
  large: 'lg:max-w-[1040px]',
  plein: 'lg:max-w-[1320px]',
};
function Ecran(e) {
  let { children: children2, nav: nav2 = false, className: className2 = '', large: large2 = 'normal' } = e;
  useEffect(() => {
    demarrer();
  }, []);
  return (
    <main
      className={`mx-auto w-full max-w-[440px] ${C[large2]} min-h-dvh px-4 lg:px-8 pt-5 lg:pt-8 ${nav2 ? 'pb-32 lg:pb-10' : 'pb-8'} flex flex-col gap-4 page-in ${className2}`}
    >
      {children2}
    </main>
  );
}
function Etiquette(e) {
  let { children: children2, ton: ton2 = 'neutre' } = e;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-extrabold ${
        {
          neutre: 'bg-fond text-doux border border-ligne',
          ok: 'bg-fond text-ok border border-ligne',
          attente: 'bg-fond text-attente border border-ligne',
          alerte: 'bg-fond text-alerte border border-ligne',
          lime: 'bg-lime text-[#111114]',
        }[ton2]
      }`}
    >
      {children2}
    </span>
  );
}
function Vide(e) {
  let { icone: icone2, titre: titre2, texte: texte2, action: action2 } = e;
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-16">
      <span className="w-20 h-20 rounded-2xl bg-surface border border-ligne flex items-center justify-center">{icone2}</span>
      <h2 className="text-xl font-bold mt-2">{titre2}</h2>
      <p className="text-sm text-doux max-w-[260px]">{texte2}</p>
      {action2}
    </div>
  );
}
function useGarde(e) {
  let t = useMoi();
  let i = useEtat();
  let r = useRouter();
  useEffect(() => {
    let t = etatActuel();
    if (!t.pret) {
      return;
    }
    let i = t.users.find((e) => e.id === t.sessionId);
    if (i) {
      if (i.onboarded) {
        if (e === 'admin' && i.role !== 'admin') {
          r.replace('/accueil/');
        }
        if (e === 'pro' && !i.proId) {
          r.replace('/devenir-pro/');
        }
        return;
      } else {
        r.replace('/onboarding/');
        return;
      }
    } else {
      r.replace('/bienvenue/');
      return;
    }
  }, [i.pret, i.sessionId, t == null ? undefined : t.onboarded, e, r]);
  return t;
}
function Logo(e) {
  let { taille: taille2 = 28 } = e;
  return (
    <svg width={taille2} height={taille2} viewBox="0 0 100 100" aria-hidden="true">
      <mask id="logo-trou">
        <rect width="100" height="100" fill="#fff" />
        <circle cx="50" cy="50" r="15" fill="#000" />
      </mask>
      <g mask="url(#logo-trou)" fill="currentColor">
        {[
          [12, 12],
          [54, 12],
          [12, 54],
          [54, 54],
        ].map((e) => {
          let [t, i] = e;
          return <rect x={t} y={i} width="34" height="34" rx="11" key={`${t}${i}`} />;
        })}
      </g>
      <circle cx="50" cy="50" r="7.5" fill="#C8F04A" />
    </svg>
  );
}
function BoutonGoogle() {
  let [etat1, setEtat1] = useState(null);
  let [etat2, setEtat2] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        disabled={etat2}
        onClick={async () => {
          setEtat2(true);
          setEtat1(null);
          let e = await connexionGoogle();
          if (e) {
            setEtat1(e);
            setEtat2(false);
          }
        }}
        className="h-12 w-full rounded-xl border border-ligne bg-surface text-encre font-semibold flex items-center justify-center gap-2.5 disabled:opacity-60 [-webkit-tap-highlight-color:transparent]"
      >
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path
            fill="#FFC107"
            d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
          />
          <path
            fill="#FF3D00"
            d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
          />
          <path
            fill="#4CAF50"
            d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
          />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        {etat2 ? 'Ouverture de Google…' : 'Continuer avec Google'}
      </button>
      {etat1 && (
        <p role="alert" className="text-sm text-alerte font-semibold text-center">
          {etat1}
        </p>
      )}
    </div>
  );
}
function Avatar(e) {
  let { photo: photo2, nom: nom2, taille: taille2 = 44, className: className2 = '' } = e;
  let a = {
    width: taille2,
    height: taille2,
  };
  if (photo2) {
    return <img src={photo2} alt={`Photo de ${nom2}`} style={a} className={`rounded-full object-cover bg-surface ${className2}`} />;
  } else {
    return (
      <span
        style={{
          ...a,
          fontSize: taille2 * 0.42,
        }}
        className={`rounded-full bg-lime text-[#111114] titre font-bold flex items-center justify-center ${className2}`}
      >
        {(nom2 || '?')[0].toUpperCase()}
      </span>
    );
  }
}
function Squelette(e) {
  let { className: className2 = '' } = e;
  return <div aria-hidden="true" className={`squelette rounded-2xl ${className2}`} />;
}
function Interrupteur(e) {
  let { on: on2 } = e;
  return (
    <span
      aria-hidden="true"
      className={`relative w-11 h-[26px] rounded-full transition-colors duration-300 ${on2 ? 'bg-lime' : 'bg-trait'}`}
    >
      <span
        className={`absolute top-[3px] w-5 h-5 rounded-full transition-all duration-300 ease-[cubic-bezier(.34,1.4,.5,1)] ${on2 ? 'left-[21px] bg-[#111114]' : 'left-[3px] bg-surface'}`}
      />
    </span>
  );
}
function Feuille(e) {
  let { ouvert, fermer, titre, children } = e;
  let d = useRef(null);
  // showModal garde le clavier dans la feuille ; à la fermeture, on revient au bouton d'avant
  useEffect(() => {
    if (!ouvert) {
      return;
    }
    let avant = document.activeElement;
    d.current?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      avant?.focus?.({ preventScroll: true });
    };
  }, [ouvert]);
  if (!ouvert) {
    return null;
  }
  return (
    <dialog
      ref={d}
      aria-label={titre || 'Options'}
      onCancel={(e) => {
        e.preventDefault();
        fermer();
      }}
      className="fixed inset-0 m-0 w-full h-full max-w-none max-h-none bg-transparent text-encre flex items-end justify-center backdrop:bg-transparent"
    >
      <div aria-hidden="true" onClick={fermer} className="voile absolute inset-0 bg-black/45" />
      <div className="feuille relative w-full max-w-[440px] max-h-[88dvh] overflow-y-auto bg-fond rounded-t-3xl px-5 pt-3 pb-8">
        <span className="block w-10 h-1.5 rounded-full bg-ligne mx-auto mb-3" />
        {titre && (
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold">{titre}</h2>
            <button aria-label="Fermer" onClick={fermer} className="appui w-11 h-11 rounded-full bg-surface border border-ligne flex items-center justify-center">
              <XIcon size={16} weight="bold" />
            </button>
          </div>
        )}
        {children}
      </div>
    </dialog>
  );
}
function ChampNombre(e) {
  let { label: label2, valeur: valeur2, change: change2, placeholder: placeholder2, suffixe: suffixe2 } = e;
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-semibold text-doux">{label2}</span>
      <span className="relative">
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={valeur2 ? valeur2.toLocaleString('fr-FR').replace(/ | /g, ' ') : ''}
          placeholder={placeholder2 ?? '0'}
          onChange={(e) => change2(Number(e.target.value.replace(/\D/g, '').slice(0, 9)) || 0)}
          className="w-full h-12 px-3.5 rounded-xl bg-surface border border-trait text-[15px] text-encre placeholder:text-doux focus:border-encre"
        />
        {suffixe2 && (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-doux pointer-events-none">{suffixe2}</span>
        )}
      </span>
    </label>
  );
}
export { Photo };
export { Vide };
export { Etiquette };
export { Entete };
export { Squelette };
export { BoutonGoogle };
export { nomCategorie };
export { Feuille };
export { Ecran };
export { Champ };
export { useGarde };
export { Interrupteur };
export { CATEGORIES };
export { Case };
export { Avatar };
export { Logo };
export { ChampNombre };
export { Bouton };
