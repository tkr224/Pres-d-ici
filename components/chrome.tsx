// @ts-nocheck
'use client';
import {
  HouseIcon,
  MapTrifoldIcon,
  CalendarBlankIcon,
  HeartIcon,
  UserIcon,
  WifiSlashIcon,
  DownloadSimpleIcon,
  XIcon,
  BellIcon,
  MagnifyingGlassIcon,
  BriefcaseIcon,
  ShieldCheckIcon,
  CameraIcon,
  VideoCameraIcon,
  ImageIcon,
  PlusIcon,
} from '@phosphor-icons/react';
import { usePathname, useRouter } from 'next/navigation';
import { vibrer, useEtat, choisirCookies, useMoi, demarrer, useInstallation, ecouteursNotif } from '@/lib/store';
import { useEffect, useState } from 'react';
import { Logo } from '@/components/ui';
import { deposer } from '@/lib/attente';
import { Bulle } from '@/components/astuces';
import Link from 'next/link';
let P = [
  {
    href: '/accueil/',
    nom: 'Accueil',
    Icone: HouseIcon,
  },
  {
    href: '/carte/',
    nom: 'Carte',
    Icone: MapTrifoldIcon,
  },
  {
    href: '/mes-rdv/',
    nom: 'Mes RDV',
    Icone: CalendarBlankIcon,
  },
  {
    href: '/favoris/',
    nom: 'Favoris',
    Icone: HeartIcon,
  },
  {
    href: '/profil/',
    nom: 'Profil',
    Icone: UserIcon,
  },
];
function BarreDuBas() {
  let e = usePathname() || '/';
  let t = P.findIndex((t) => e.startsWith(t.href.slice(0, -1)));
  if (t < 0) {
    return null;
  } else {
    return (
      <nav
        aria-label="Navigation principale"
        className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[408px] h-[68px] p-2 bg-surface border border-ligne rounded-full flex items-center z-40"
      >
        <span
          aria-hidden="true"
          className="absolute top-3 h-11 w-14 rounded-full bg-pilule transition-[left] duration-[450ms] ease-[cubic-bezier(.4,0,.2,1)]"
          style={{
            left: `calc(8px + ${t} * (100% - 16px) / ${P.length} + ((100% - 16px) / ${P.length} - 56px) / 2)`,
          }}
        />
        {P.map((e, s) => (
          <Link
            href={e.href}
            onClick={() => s !== t && vibrer(8)}
            aria-label={e.nom}
            aria-current={s === t ? 'page' : undefined}
            className="relative z-10 flex-1 h-[52px] flex items-center justify-center active:scale-90 transition-transform duration-150"
            key={e.href}
          >
            <span className="relative w-6 h-6">
              <e.Icone
                size={24}
                weight="fill"
                className="absolute inset-0 text-encre transition-opacity duration-300"
                style={{
                  opacity: +(s === t),
                }}
              />
              <e.Icone
                size={24}
                weight="bold"
                className="absolute inset-0 text-[#8A8A94] transition-opacity duration-300"
                style={{
                  opacity: +(s !== t),
                }}
              />
            </span>
          </Link>
        ))}
      </nav>
    );
  }
}
function Cookies() {
  let e = useEtat();
  let t = usePathname() || '';
  if (!e.pret || e.cookies || t.startsWith('/legal')) {
    return null;
  }
  let s = P.some((e) => t.startsWith(e.href.slice(0, -1)));
  return (
    <div
      role="dialog"
      aria-label="Cookies"
      className={`fixed ${s ? 'bottom-28' : 'bottom-4'} left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[408px] z-50 bg-surface border border-ligne rounded-2xl p-4 sheet-in shadow-[0_8px_30px_rgba(0,0,0,0.08)]`}
    >
      <p className="text-sm leading-snug">
        On garde seulement ce qu’il faut pour que l’app marche (ta connexion, tes choix). Pas de pub, pas de pistage.{' '}
        <Link href="/legal/cookies/" className="font-bold underline">
          En savoir plus
        </Link>
      </p>
      <div className="grid grid-cols-2 gap-2 mt-3">
        <button onClick={() => choisirCookies('refuse')} className="h-11 rounded-xl border border-ligne font-bold text-sm">
          Le strict minimum
        </button>
        <button onClick={() => choisirCookies('ok')} className="h-11 rounded-xl bg-encre text-fond font-bold text-sm">
          D’accord
        </button>
      </div>
    </div>
  );
}
function Theme() {
  let e = useMoi();
  useEffect(() => {
    var t;
    if (!e) {
      return;
    }
    let s = e.theme === 'sombre';
    try {
      localStorage.setItem('presdici:theme', s ? 'sombre' : 'clair');
    } catch (e) {}
    document.documentElement.classList.toggle('dark', s);
    if ((t = document.querySelector('meta[name="theme-color"]')) != null) {
      t.setAttribute('content', s ? '#0B0B0E' : '#F6F6F3');
    }
  }, [e == null ? undefined : e.theme]);
  useEffect(() => {
    demarrer();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);
  return null;
}
function HorsLigne() {
  if (useEtat().horsLigne) {
    return (
      <div
        role="status"
        className="fixed top-3 left-1/2 -translate-x-1/2 z-[60] px-3.5 h-9 rounded-full bg-encre text-fond text-xs font-bold flex items-center gap-2 sheet-in"
      >
        <WifiSlashIcon size={15} weight="bold" />
        Hors ligne · on affiche ce qui est enregistré
      </div>
    );
  } else {
    return null;
  }
}
function T() {
  let e = usePathname() || '';
  let { dispo: dispo2, installee: installee2, ios: ios2, installer: installer2 } = useInstallation();
  let [etat1, setEtat1] = useState(true);
  let [etat2, setEtat2] = useState(false);
  useEffect(() => {
    try {
      let e = localStorage.getItem('presdici:install-ferme');
      setEtat1(!!e && Date.now() - Number(e) < 604800000);
    } catch (e) {
      setEtat1(false);
    }
  }, []);
  let d = () => {
    setEtat1(true);
    setEtat2(false);
    try {
      localStorage.setItem('presdici:install-ferme', String(Date.now()));
    } catch (e) {}
  };
  let p = async () => {
    vibrer();
    if (dispo2) {
      if (await installer2()) {
        d();
      }
    } else {
      setEtat2(true);
    }
  };
  return {
    p: e,
    montrer: (dispo2 || ios2) && !installee2 && !etat1,
    fermer: d,
    agir: p,
    aide: etat2,
    ios: ios2,
  };
}
function InviteInstall() {
  let { p: p2, montrer: montrer2, fermer: fermer2, agir: agir2, aide: aide2, ios: ios2 } = T();
  if (montrer2 && p2.startsWith('/accueil')) {
    return (
      <div className="lg:hidden fixed bottom-28 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[408px] z-40 bg-nuit text-[#F4F4F5] rounded-2xl p-3.5 flex flex-col gap-2 sheet-in shadow-[0_10px_30px_rgba(0,0,0,0.18)]">
        <span className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-lime text-[#111114] flex items-center justify-center shrink-0">
            <DownloadSimpleIcon size={20} weight="bold" />
          </span>
          <span className="flex-1 text-sm leading-tight">
            <b className="block">Installe Près d’ici</b>
            <span className="text-[#A1A1AA] text-xs">Plus rapide, sur ton écran d’accueil</span>
          </span>
          <button onClick={agir2} className="appui h-9 px-3 rounded-lg bg-lime text-[#111114] text-sm font-bold">
            Installer
          </button>
          <button aria-label="Fermer" onClick={fermer2} className="w-8 h-8 flex items-center justify-center text-[#A1A1AA]">
            <XIcon size={16} weight="bold" />
          </button>
        </span>
        {aide2 && (
          <p className="text-xs text-[#D4D4D8] sheet-in">
            {ios2
              ? 'Touche le bouton Partager de Safari, puis « Sur l’écran d’accueil ».'
              : 'Ouvre le menu du navigateur (⋮), puis « Installer l’application ».'}
          </p>
        )}
      </div>
    );
  } else {
    return null;
  }
}
function _Component() {
  let { montrer: montrer2, fermer: fermer2, agir: agir2 } = T();
  if (montrer2) {
    return (
      <div className="p-3 rounded-xl bg-nuit text-[#F4F4F5] flex flex-col gap-2 sheet-in">
        <span className="flex items-start gap-2">
          <DownloadSimpleIcon size={18} weight="bold" className="text-lime mt-0.5" />
          <span className="flex-1 text-[13px] leading-tight">
            <b className="block">Installer sur ce PC</b>
            <span className="text-[#A1A1AA] text-xs">Ouvre l’app dans sa propre fenêtre</span>
          </span>
          <button aria-label="Fermer" onClick={fermer2} className="text-[#A1A1AA]">
            <XIcon size={14} weight="bold" />
          </button>
        </span>
        <button onClick={agir2} className="appui h-9 rounded-lg bg-lime text-[#111114] text-sm font-bold">
          Installer
        </button>
      </div>
    );
  } else {
    return null;
  }
}
function ToastNotif() {
  let e = useRouter();
  let [etat1, setEtat1] = useState(null);
  useEffect(() => {
    let t;
    let r = (r) => {
      vibrer([10, 30, 10]);
      setEtat1(r);
      clearTimeout(t);
      t = setTimeout(() => setEtat1(null), 6000);
      try {
        if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
          new Notification(r.titre, {
            body: r.texte,
            icon: '/icons/icon-192.png',
            tag: r.id,
          }).onclick = () => {
            window.focus();
            if (r.lien) {
              e.push(r.lien);
            }
          };
        }
      } catch (e) {}
    };
    ecouteursNotif.add(r);
    return () => {
      ecouteursNotif.delete(r);
      clearTimeout(t);
    };
  }, [e]);
  if (etat1) {
    return (
      <button
        onClick={() => {
          setEtat1(null);
          e.push(etat1.lien || '/notifications/');
        }}
        className="fixed z-[70] top-3 left-1/2 -translate-x-1/2 lg:left-auto lg:translate-x-0 lg:right-6 lg:top-6 w-[calc(100%-24px)] max-w-[380px] p-3.5 rounded-2xl bg-surface border border-ligne shadow-[0_12px_40px_rgba(0,0,0,0.18)] flex items-start gap-3 text-left sheet-in"
      >
        <span className="w-9 h-9 rounded-xl bg-lime text-[#111114] flex items-center justify-center shrink-0">
          <BellIcon size={18} weight="bold" />
        </span>
        <span className="flex-1 min-w-0">
          <b className="block text-sm">{etat1.titre}</b>
          <span className="block text-[13px] text-doux line-clamp-2">{etat1.texte}</span>
        </span>
      </button>
    );
  } else {
    return null;
  }
}
let L = ['/admin', '/bienvenue', '/connexion', '/inscription', '/onboarding', '/nouveau-mot-de-passe', '/legal'];
function BarreLaterale() {
  var e;
  let s = usePathname() || '/';
  let i = useMoi();
  let h = useEtat();
  let x = !!i && s !== '/' && !L.some((e) => s.startsWith(e));
  useEffect(() => {
    document.body.classList.toggle('avec-laterale', x);
  }, [x]);
  if (!x) {
    return null;
  }
  let m = ((e = h.notifs) == null ? undefined : e.filter((e) => e.userId === i.id && !e.lu).length) ?? 0;
  let w = [
    {
      href: '/accueil/',
      nom: 'Accueil',
      I: HouseIcon,
    },
    {
      href: '/recherche/',
      nom: 'Rechercher',
      I: MagnifyingGlassIcon,
    },
    {
      href: '/carte/',
      nom: 'Carte',
      I: MapTrifoldIcon,
    },
    {
      href: '/mes-rdv/',
      nom: 'Mes RDV',
      I: CalendarBlankIcon,
    },
    {
      href: '/favoris/',
      nom: 'Favoris',
      I: HeartIcon,
    },
    {
      href: '/notifications/',
      nom: 'Notifications',
      I: BellIcon,
      badge: m,
    },
    {
      href: '/profil/',
      nom: 'Profil',
      I: UserIcon,
    },
    ...(i.role === 'pro'
      ? [
          {
            href: '/pro/',
            nom: 'Espace pro',
            I: BriefcaseIcon,
          },
        ]
      : []),
    ...(i.role === 'admin'
      ? [
          {
            href: '/admin/',
            nom: 'Admin',
            I: ShieldCheckIcon,
          },
        ]
      : []),
  ];
  return (
    <nav
      aria-label="Navigation principale"
      className="hidden lg:flex fixed left-0 top-0 h-dvh w-[248px] z-40 flex-col gap-1 p-4 border-r border-ligne bg-fond"
    >
      <Link href="/accueil/" className="flex items-center gap-2.5 px-3 h-14 mb-3">
        <Logo taille={26} />
        <b className="titre text-lg">Près d’ici</b>
      </Link>
      {w.map((e) => {
        let { href: href2, nom: nom2, I: I2, badge: badge2 } = e;
        let o = s.startsWith(href2.slice(0, -1));
        return (
          <Link
            href={href2}
            aria-current={o ? 'page' : undefined}
            className={`appui h-11 px-3 rounded-xl flex items-center gap-3 text-[15px] font-semibold transition-colors ${o ? 'bg-pilule text-encre' : 'text-doux hover:bg-surface hover:text-encre'}`}
            key={href2}
          >
            <I2 size={21} weight={o ? 'fill' : 'bold'} />
            <span className="flex-1">{nom2}</span>
            {badge2 > 0 && (
              <span className="min-w-5 h-5 px-1.5 rounded-full bg-lime text-[#111114] text-[11px] font-extrabold flex items-center justify-center">
                {badge2}
              </span>
            )}
          </Link>
        );
      })}
      <div className="mt-auto flex flex-col gap-2">
        <_Component />
        <Link href="/profil/" className="flex items-center gap-3 p-2.5 rounded-xl border border-ligne bg-surface">
          {i.photo ? (
            <img src={i.photo} alt="" className="w-9 h-9 rounded-full object-cover" />
          ) : (
            <span className="w-9 h-9 rounded-full bg-lime text-[#111114] font-bold flex items-center justify-center">
              {(i.prenom || '?')[0]}
            </span>
          )}
          <span className="min-w-0">
            <b className="block text-sm truncate">
              {i.prenom} {i.nom}
            </b>
            <span className="block text-xs text-doux truncate">@{i.username}</span>
          </span>
        </Link>
      </div>
    </nav>
  );
}
let W = [
  '/pro-stories',
  '/carte',
  '/bienvenue',
  '/connexion',
  '/inscription',
  '/onboarding',
  '/admin',
  '/devenir-pro',
  '/pro-equipe',
  '/pro-horaires',
  '/pro-scan',
  '/rdv',
  '/reserver',
  '/nouveau-mot-de-passe',
];
function BoutonStory() {
  let e = usePathname() || '/';
  let t = useMoi();
  let s = useEtat();
  let i = useRouter();
  let [etat1, setEtat1] = useState(false);
  let c = s.pros.find((e) => e.id === (t == null ? undefined : t.proId));
  if (!t || !c || c.statut !== 'valide' || e === '/' || W.some((t) => e.startsWith(t))) {
    return null;
  }
  let u = (e) => {
    var t;
    let s = (t = e.target.files) == null ? undefined : t[0];
    if (s) {
      deposer(s);
      setEtat1(false);
      i.push('/pro-stories/');
    }
  };
  let d =
    'appui h-12 pl-3 pr-4 rounded-full bg-surface border border-ligne shadow-lg flex items-center gap-2.5 text-sm font-bold cursor-pointer sheet-in';
  return (
    <div className="fixed z-40 right-4 bottom-[104px] lg:bottom-8 lg:right-8 flex flex-col items-end gap-2">
      {etat1 && (
        <>
          <label className={d}>
            <span className="w-8 h-8 rounded-full bg-lime text-[#111114] flex items-center justify-center">
              <CameraIcon size={17} weight="bold" />
            </span>
            Photo
            <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={u} />
          </label>
          <label className={d}>
            <span className="w-8 h-8 rounded-full bg-lime text-[#111114] flex items-center justify-center">
              <VideoCameraIcon size={17} weight="bold" />
            </span>
            Vidéo 15 s<input type="file" accept="video/*" capture="environment" className="sr-only" onChange={u} />
          </label>
          <label className={d}>
            <span className="w-8 h-8 rounded-full bg-lime text-[#111114] flex items-center justify-center">
              <ImageIcon size={17} weight="bold" />
            </span>
            Galerie
            <input type="file" accept="image/*,video/*" className="sr-only" onChange={u} />
          </label>
        </>
      )}
      <Bulle
        id="plus-story"
        texte="Poste une story ici en 2 gestes : photo, vidéo ou galerie."
        cote="haut"
        alignement="droite"
        fleche="right-5"
      >
        <button
          aria-label={etat1 ? 'Fermer' : 'Nouvelle story'}
          aria-expanded={etat1}
          onClick={() => {
            vibrer(10);
            setEtat1(!etat1);
          }}
          className="appui w-14 h-14 rounded-full bg-lime text-[#111114] shadow-[0_8px_24px_rgba(0,0,0,0.22)] flex items-center justify-center"
        >
          <PlusIcon size={26} weight="bold" className={`transition-transform duration-300 ${etat1 ? 'rotate-45' : ''}`} />
        </button>
      </Bulle>
    </div>
  );
}
export { BarreDuBas };
export { BarreLaterale };
export { BoutonStory };
export { Cookies };
export { HorsLigne };
export { InviteInstall };
export { Theme };
export { ToastNotif };
