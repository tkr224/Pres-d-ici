// @ts-nocheck
'use client';
import { useEtat, useInstallation, storiesActives, horairesParDefaut, vibrer, sb } from '@/lib/store';
import { useState, useEffect, useSyncExternalStore } from 'react';
import {
  CameraIcon,
  StorefrontIcon,
  ImageIcon,
  PencilSimpleIcon,
  MapPinIcon,
  SparkleIcon,
  TagIcon,
  LinkSimpleIcon,
  ShieldCheckIcon,
  BellIcon,
  DownloadSimpleIcon,
  HeartIcon,
  MapTrifoldIcon,
  GiftIcon,
  UserPlusIcon,
  XIcon,
  LightbulbIcon,
} from '@phosphor-icons/react';
import Link from 'next/link';
let I = (e) => {
  try {
    return localStorage.getItem('presdici:' + e);
  } catch (e) {
    return '1';
  }
};
let A = function (e, t = '1') {
  try {
    localStorage.setItem('presdici:' + e, t);
  } catch (e) {}
};
function CartesAFaire(e) {
  var t;
  let { moi: moi2 } = e;
  let i = useEtat();
  let k = useInstallation();
  let [, z] = useState(0);
  let [etat1, setEtat1] = useState(false);
  useEffect(() => setEtat1(true), []);
  useEffect(() => {
    if (i.pret) {
      L(i, moi2);
    }
  }, [i.pret]);
  if (!etat1) {
    return null;
  }
  let C = i.pros.find((e) => e.id === moi2.proId);
  let D = typeof Notification != 'undefined' && Notification.permission === 'default';
  let P = [
    C &&
      C.statut === 'valide' &&
      !storiesActives(i, C.id).length && {
        id: 'story-jour',
        I: CameraIcon,
        t: 'Poste une story aujourd’hui',
        s: 'Les pros qui postent sont vus plus souvent.',
        h: '/pro-stories/',
        b: 'Poster',
      },
    C &&
      C.statut === 'valide' &&
      JSON.stringify(C.horaires) === JSON.stringify(horairesParDefaut()) && {
        id: 'horaires',
        I: StorefrontIcon,
        t: 'Règle tes vrais horaires',
        s: 'Les clients réservent seulement dans ces heures.',
        h: '/pro-horaires/',
        b: 'Régler',
      },
    C &&
      C.statut === 'valide' &&
      !C.banniere && {
        id: 'banniere',
        I: ImageIcon,
        t: 'Ajoute une bannière',
        s: 'La grande photo en haut de ta fiche, c’est ta vitrine.',
        h: '/pro-fiche/',
        b: 'Ajouter',
      },
    C &&
      C.statut === 'valide' &&
      (C.bio || '').length < 20 && {
        id: 'bio',
        I: PencilSimpleIcon,
        t: 'Écris ta bio',
        s: 'Deux phrases sur ton style et ton expérience.',
        h: '/pro-fiche/',
        b: 'Écrire',
      },
    C &&
      C.statut === 'valide' &&
      C.lat == null && {
        id: 'position',
        I: MapPinIcon,
        t: 'Place-toi sur la carte',
        s: 'Sans position, les clients proches ne te voient pas.',
        h: '/pro-fiche/',
        b: 'Placer',
      },
    C &&
      C.statut === 'valide' &&
      C.realisations.length < 3 && {
        id: 'reals',
        I: SparkleIcon,
        t: 'Montre au moins 3 réalisations',
        s: 'Les clients choisissent avec les yeux.',
        h: '/pro-infos/',
        b: 'Ajouter',
      },
    C &&
      C.statut === 'valide' &&
      C.services.length < 2 && {
        id: 'services',
        I: TagIcon,
        t: 'Ajoute un 2e service',
        s: 'Plus de choix = plus de demandes.',
        h: '/pro-services/',
        b: 'Ajouter',
      },
    C &&
      C.statut === 'valide' &&
      !C.liens.whatsapp &&
      !C.liens.instagram &&
      !C.liens.tiktok && {
        id: 'liens',
        I: LinkSimpleIcon,
        t: 'Ajoute ton Insta ou TikTok',
        s: 'Les clients aiment voir plus de ton travail.',
        h: '/pro-fiche/',
        b: 'Ajouter',
      },
    C &&
      C.statut === 'valide' &&
      !C.pieceFournie &&
      !C.verifie && {
        id: 'identite',
        I: ShieldCheckIcon,
        t: 'Obtiens le badge vérifié',
        s: 'Envoie ta pièce : seule l’équipe la voit.',
        h: '/pro-fiche/',
        b: 'Envoyer',
      },
    !((t = moi2.interests) == null ? undefined : t.length) && {
      id: 'gouts',
      I: SparkleIcon,
      t: 'Dis-nous ce que tu aimes',
      s: 'Tresses, barbier, ongles… on te montre les bons pros.',
      h: '/profil/infos/',
      b: 'Choisir',
    },
    !moi2.photo && {
      id: 'photo',
      I: CameraIcon,
      t: 'Ajoute ta photo de profil',
      s: 'Les pros reconnaissent mieux leurs clients.',
      h: '/profil/',
      b: 'Ajouter',
    },
    !moi2.quartier && {
      id: 'quartier',
      I: MapPinIcon,
      t: 'Indique ton quartier',
      s: 'Pour voir les pros autour de toi.',
      h: '/profil/infos/',
      b: 'Indiquer',
    },
    D && {
      id: 'notifs',
      I: BellIcon,
      t: 'Active les notifications',
      s: 'Pour savoir quand un pro confirme ou poste une story.',
      act: () => Notification.requestPermission().finally(() => z((e) => e + 1)),
      b: 'Activer',
    },
    !k.installee &&
      (k.dispo || k.ios) && {
        id: 'installer',
        I: DownloadSimpleIcon,
        t: 'Installe l’app',
        s: 'Elle s’ouvre plus vite, comme une vraie app.',
        act: () => k.installer(),
        b: 'Installer',
      },
    !moi2.favoris.length && {
      id: 'favori',
      I: HeartIcon,
      t: 'Garde tes pros préférés',
      s: 'Touche le cœur sur un pro pour le retrouver vite.',
      h: '/recherche/',
      b: 'Chercher',
    },
    !I('bulle:carte-vue') && {
      id: 'carte',
      I: MapTrifoldIcon,
      t: 'Explore la carte',
      s: 'Tous les pros autour de toi, d’un coup d’œil.',
      h: '/carte/',
      b: 'Voir',
    },
    !moi2.proId &&
      Date.now() - moi2.createdAt > 86400000 && {
        id: 'devenir-pro',
        I: StorefrontIcon,
        t: 'Tu as un talent ?',
        s: 'Coiffure, tresses, ongles : deviens pro et trouve des clients.',
        h: '/devenir-pro/',
        b: 'Devenir pro',
      },
    Date.now() - moi2.createdAt > 172800000 && {
      id: 'parrainage',
      I: GiftIcon,
      t: 'Invite tes amis',
      s: 'Partage ton lien perso, c’est plus sympa à plusieurs.',
      h: '/parrainage/',
      b: 'Inviter',
    },
    !i.suivis.length && {
      id: 'suivre',
      I: UserPlusIcon,
      t: 'Suis un pro',
      s: 'Tu verras ses nouvelles stories en premier.',
      h: '/recherche/',
      b: 'Trouver',
    },
  ]
    .filter(Boolean)
    .filter((e) => {
      let t = I('afaire:' + e.id);
      return !t || Date.now() - Number(t) > 259200000;
    });
  if (!P.length) {
    return null;
  }
  let T = P[0];
  let R = () => {
    A('afaire:' + T.id, String(Date.now()));
    vibrer(8);
    z((e) => e + 1);
  };
  return (
    <div className="relative flex items-center gap-3 p-3.5 rounded-2xl bg-surface border border-ligne sheet-in" key={T.id}>
      <span className="w-11 h-11 rounded-xl bg-lime text-[#111114] flex items-center justify-center shrink-0">
        <T.I size={21} weight="bold" />
      </span>
      <span className="flex-1 min-w-0">
        <b className="block text-sm">{T.t}</b>
        <span className="block text-xs text-doux">{T.s}</span>
        {P.length > 1 && (
          <span className="block text-[10px] font-bold text-doux mt-0.5">
            {P.length - 1} autre{P.length > 2 ? 's' : ''} conseil{P.length > 2 ? 's' : ''} ensuite
          </span>
        )}
      </span>
      {T.h ? (
        <Link href={T.h} className="appui h-9 px-3 rounded-lg bg-encre text-fond text-xs font-bold shrink-0 flex items-center">
          {T.b}
        </Link>
      ) : (
        <button
          onClick={async () => {
            await T.act();
            R();
          }}
          className="appui h-9 px-3 rounded-lg bg-encre text-fond text-xs font-bold shrink-0"
        >
          {T.b}
        </button>
      )}
      <button
        aria-label="Plus tard"
        onClick={R}
        className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-surface border border-ligne flex items-center justify-center text-doux"
      >
        <XIcon size={12} weight="bold" />
      </button>
    </div>
  );
}
let S = new Set();
let q = new Set();
let C = () => q.forEach((e) => e());
function Bulle(e) {
  let {
    id: id2,
    texte: texte2,
    children: children2,
    cote: cote2 = 'bas',
    alignement: alignement2 = 'centre',
    className: className2 = '',
    fleche: fleche2,
  } = e;
  let [etat1, setEtat1] = useState(true);
  useEffect(() => {
    if (!I('bulle:' + id2)) {
      setEtat1(false);
      S.add(id2);
      C();
    }
    return () => {
      S.delete(id2);
      C();
    };
  }, [id2]);
  let x = useSyncExternalStore(
    (e) => {
      q.add(e);
      return () => q.delete(e);
    },
    () => [...S][0],
    () => undefined,
  );
  let p = () => {
    A('bulle:' + id2);
    setEtat1(true);
    S.delete(id2);
    C();
  };
  let h = !etat1 && x === id2;
  return (
    <span className={`relative ${className2}`} onClickCapture={() => h && p()}>
      {children2}
      {h && (
        <span
          role="tooltip"
          className={`absolute z-[60] ${alignement2 === 'gauche' ? 'left-0' : alignement2 === 'droite' ? 'right-0' : 'left-1/2 -translate-x-1/2'} ${cote2 === 'bas' ? 'top-full mt-2.5' : 'bottom-full mb-2.5'} w-[220px] p-3 rounded-xl bg-encre text-fond text-[13px] font-semibold shadow-xl sheet-in`}
        >
          <span
            className={`absolute ${fleche2 ?? (alignement2 === 'gauche' ? 'left-5' : alignement2 === 'droite' ? 'right-5' : 'left-1/2 -translate-x-1/2')} ${cote2 === 'bas' ? '-top-1.5' : '-bottom-1.5'} w-3 h-3 rotate-45 bg-encre`}
          />
          <span className="relative flex gap-2">
            <LightbulbIcon size={16} weight="fill" className="text-lime shrink-0 mt-0.5" />
            <span className="flex-1">{texte2}</span>
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              p();
            }}
            className="relative mt-2 text-[11px] font-extrabold text-lime"
          >
            Compris
          </button>
        </span>
      )}
    </span>
  );
}
let P = [
  'Maintiens le doigt sur une story pour la mettre en pause.',
  'Glisse une story vers le bas pour la fermer.',
  'Le bouton « Me localiser » sur la carte te remet au centre.',
  'Les pros avec le badge vérifié ont montré leur pièce d’identité à l’équipe.',
  'Tu peux changer de compte sans mot de passe depuis ton profil.',
  'Annule gratuitement jusqu’à 24 h avant ton RDV.',
  'Le code sous ton QR marche aussi si le pro ne peut pas scanner.',
  'Les étiquettes « dès » montrent le prix le plus bas du pro.',
  'Glisse les photos à gauche et à droite dans le visionneur, double-tape pour zoomer.',
  'Après ton RDV, laisse un avis : ça aide les autres à choisir.',
  'Choisis « À domicile » pour voir les pros qui se déplacent chez toi.',
  'Active le mode sombre dans ton profil pour le soir.',
  'Double-tape une story pour mettre un cœur au pro.',
  'Le filtre « Ouvert maintenant » montre seulement les pros dispo.',
  'Touche une photo de réalisation pour la voir en grand.',
  'Suis un pro pour voir ses stories en premier.',
  'Partage un pro à un ami sur WhatsApp depuis sa fiche.',
  'Tu peux masquer un pro qui ne t’intéresse pas, depuis sa fiche.',
  'La carte montre tous les pros autour de toi : touche une pastille.',
  'Invite tes amis depuis ton profil avec ton lien perso.',
];
let T = [
  'Le bouton + en bas à droite poste une story en 2 gestes.',
  'Réponds vite aux demandes : les clients aiment les pros réactifs.',
  'Ouvre « Voir ma fiche » pour te voir comme un client.',
  'Change de service ou de prix à tout moment dans « Services et prix ».',
  'Les choix rapides d’horaires te font gagner du temps.',
  'Regarde tes stats de la semaine pour voir ce qui marche.',
  'Une photo de profil nette avec bonne lumière fait plus de clics.',
  'Mets tes meilleures réalisations en premier dans « Ma boutique ».',
  'Au RDV, scanne le QR du client pour valider le passage.',
  'Ajoute une étiquette prix sur ta story : les clients savent tout de suite combien ça coûte.',
  'Épingle tes plus belles stories « À la une » pour les garder sur ta fiche.',
  'Une bannière et une bio bien écrites donnent envie de réserver.',
  'Ajoute ta position depuis ton salon pour apparaître au bon endroit sur la carte.',
  'Mets un son sur ta story : elle retient plus l’attention.',
  'Fais vérifier ton identité pour avoir le badge et rassurer les clients.',
];
function AstuceDuJour(e) {
  let { moi: moi2 } = e;
  let [etat1, setEtat1] = useState(null);
  useEffect(() => {
    let e = new Date().toDateString();
    let [s, r, l] = (I('astuce-jour') || '').split('|');
    let n = s === e ? Number(r || 0) : 0;
    if (n >= 2 || (s === e && Date.now() - Number(l || 0) < 10800000) || !I('bulle:carte')) {
      return;
    }
    let a = moi2.role === 'pro' ? [...T, ...P] : P;
    let o = Number(I('astuce-n') || 0);
    let c = setTimeout(() => {
      setEtat1(a[o % a.length]);
      A('astuce-jour', `${e}|${n + 1}|${Date.now()}`);
      A('astuce-n', String(o + 1));
    }, 4000);
    return () => clearTimeout(c);
  }, [moi2.role]);
  if (etat1) {
    return (
      <div
        role="status"
        className="fixed z-[45] left-1/2 -translate-x-1/2 bottom-28 lg:bottom-6 lg:left-auto lg:right-6 lg:translate-x-0 w-[calc(100%-32px)] max-w-[380px] p-3.5 rounded-2xl bg-nuit text-[#F4F4F5] flex gap-3 items-start shadow-xl sheet-in"
      >
        <span className="w-9 h-9 rounded-xl bg-lime text-[#111114] flex items-center justify-center shrink-0">
          <LightbulbIcon size={18} weight="fill" />
        </span>
        <span className="flex-1">
          <b className="block text-[11px] uppercase tracking-wider text-lime">Le savais-tu ?</b>
          <span className="text-[13px]">{etat1}</span>
        </span>
        <button aria-label="Fermer" onClick={() => setEtat1(null)} className="text-[#A1A1AA]">
          <XIcon size={15} weight="bold" />
        </button>
      </div>
    );
  } else {
    return null;
  }
}
async function L(e, t) {
  try {
    if (sessionStorage.getItem('presdici:rappel')) {
      return;
    }
    sessionStorage.setItem('presdici:rappel', '1');
  } catch (e) {
    return;
  }
  let s = e.pros.find((e) => e.id === t.proId);
  let r = [];
  if (s && s.statut === 'valide') {
    let t = Math.max(0, ...e.stories.filter((e) => e.proId === s.id).map((e) => e.at));
    if (Date.now() - t > 172800000) {
      r.push([
        'story',
        'Tes clients t’attendent',
        'Ça fait un moment sans story. Poste ton dernier travail, ça prend 30 secondes.',
        '/pro-stories/',
        2,
      ]);
    }
    if (!s.banniere || (s.bio || '').length < 20) {
      r.push([
        'profil-pro',
        'Ta fiche peut briller plus',
        'Ajoute une bannière et une bio : les fiches complètes reçoivent plus de visites.',
        '/pro-fiche/',
        5,
      ]);
    }
  }
  if (!t.photo) {
    r.push(['photo', 'Ajoute ta photo', 'Un profil avec photo inspire plus confiance aux pros.', '/profil/', 7]);
  }
  if (!t.favoris.length && Date.now() - t.createdAt > 86400000) {
    r.push(['favori', 'Trouve ton pro', 'Tresses, barbier, ongles… garde tes pros préférés en favoris.', '/recherche/', 7]);
  }
  for (let [e, s, i, l, n] of r) {
    let { data: data2 } = await sb.rpc('rappel', {
      p_cle: e,
      p_titre: s,
      p_texte: i,
      p_lien: l,
      p_jours: n,
    });
    if (data2) {
      break;
    }
  }
}
export { AstuceDuJour };
export { CartesAFaire };
export { Bulle };
