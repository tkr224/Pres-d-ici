// @ts-nocheck
'use client';
import { useState, useEffect } from 'react';
import { useGarde, Ecran, Entete, Squelette, Bouton } from '@/components/ui';
import { mesAppareils, supprimerAppareil, deconnecterAutres, vibrer } from '@/lib/store';
import { ShieldCheckIcon, DeviceMobileIcon, SignOutIcon, DesktopIcon } from '@phosphor-icons/react';
function Page() {
  let e = useGarde();
  let [etat1, setEtat1] = useState(null);
  let [etat2, setEtat2] = useState('');
  let [etat3, setEtat3] = useState(false);
  let A = () => mesAppareils().then(setEtat1);
  useEffect(() => {
    if (e) {
      A();
    }
  }, [e == null ? undefined : e.id]);
  if (!e) {
    return <Ecran>{null}</Ecran>;
  }
  let p =
    typeof navigator != 'undefined'
      ? (() => {
          let e = navigator.userAgent;
          let a = /Edg\//.test(e)
            ? 'Edge'
            : /OPR\//.test(e)
              ? 'Opera'
              : /SamsungBrowser/.test(e)
                ? 'Samsung Internet'
                : /Chrome\//.test(e)
                  ? 'Chrome'
                  : /Firefox\//.test(e)
                    ? 'Firefox'
                    : /Safari\//.test(e)
                      ? 'Safari'
                      : 'un navigateur';
          let t = /Android/.test(e)
            ? 'Android'
            : /iPhone|iPad/.test(e)
              ? 'iPhone'
              : /Windows/.test(e)
                ? 'Windows'
                : /Mac OS X/.test(e)
                  ? 'Mac'
                  : /Linux/.test(e)
                    ? 'Linux'
                    : 'un appareil';
          return `${a} sur ${t}`;
        })()
      : '';
  return (
    <Ecran>
      <Entete titre="Mes appareils" retour="/profil/" />
      <div className="p-4 rounded-2xl bg-nuit text-[#F4F4F5] flex gap-3">
        <ShieldCheckIcon size={24} weight="bold" color="#C8F04A" className="shrink-0" />
        <p className="text-sm leading-snug">
          Si un appareil inconnu se connecte, tu reçois un email. Tu ne reconnais pas un appareil ? Déconnecte tout et change ton mot de
          passe.
        </p>
      </div>
      <div className="flex flex-col gap-2 cascade">
        {etat1 === null
          ? [0, 1].map((e) => <Squelette className="h-[68px]" key={e} />)
          : etat1.map((e) => {
              let a = e.libelle === p;
              let _Component = /Android|iPhone/.test(e.libelle) ? DeviceMobileIcon : DesktopIcon;
              return (
                <div className="p-3.5 rounded-2xl bg-surface border border-ligne flex items-center gap-3" key={e.id}>
                  <span className="w-10 h-10 rounded-xl bg-fond flex items-center justify-center">
                    <_Component size={20} weight="bold" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <b className="block text-sm truncate">{e.libelle}</b>
                    <span className="text-xs text-doux">
                      {a
                        ? 'Cet appareil'
                        : `Vu ${((e) => {
                            let a = Math.round((Date.now() - e) / 60000);
                            if (a < 2) {
                              return 'à l’instant';
                            } else if (a < 60) {
                              return `il y a ${a} min`;
                            } else if (a < 1440) {
                              return `il y a ${Math.round(a / 60)} h`;
                            } else {
                              return new Date(e).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'short',
                              });
                            }
                          })(e.dernier)}`}{' '}
                      · ajouté le{' '}
                      {new Date(e.premier).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                  </span>
                  {a ? (
                    <span className="px-2 py-1 rounded-md bg-lime text-[#111114] text-[10px] font-extrabold">ICI</span>
                  ) : (
                    <button
                      onClick={async () => {
                        await supprimerAppareil(e.id);
                        A();
                      }}
                      className="appui text-xs font-bold text-doux px-2 py-1"
                    >
                      Oublier
                    </button>
                  )}
                </div>
              );
            })}
        {etat1 && !etat1.length && <p className="text-sm text-doux text-center py-6">Aucun appareil enregistré pour l’instant.</p>}
      </div>
      {etat2 && (
        <p role="status" className="text-sm text-ok font-semibold text-center sheet-in">
          {etat2}
        </p>
      )}
      <Bouton
        v="contour"
        icone={<SignOutIcon size={19} weight="bold" />}
        disabled={etat3}
        onClick={async () => {
          setEtat3(true);
          let e = await deconnecterAutres();
          setEtat3(false);
          vibrer([10, 40, 10]);
          setEtat2(e ?? 'Tous les autres appareils sont déconnectés.');
        }}
      >
        Déconnecter les autres appareils
      </Bouton>
    </Ecran>
  );
}
export default Page;
