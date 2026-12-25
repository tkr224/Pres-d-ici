// @ts-nocheck
'use client';
import {
  CaretRightIcon,
  CameraIcon,
  HeartIcon,
  StorefrontIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
  BriefcaseIcon,
  UserCircleIcon,
  AtIcon,
  EnvelopeSimpleIcon,
  LockKeyIcon,
  DeviceMobileIcon,
  WalletIcon,
  BellIcon,
  MoonIcon,
  EyeSlashIcon,
  GiftIcon,
  DownloadSimpleIcon,
  QuestionIcon,
  FileTextIcon,
  ReceiptIcon,
  CookieIcon,
  UsersThreeIcon,
  SignOutIcon,
  TrashIcon,
  ImageIcon,
  CheckCircleIcon,
  XIcon,
  UserPlusIcon,
} from '@phosphor-icons/react';
import { useGarde, Ecran, Avatar, Interrupteur, Feuille, Bouton } from '@/components/ui';
import { useRouter } from 'next/navigation';
import {
  useEtat,
  useInstallation,
  vibrer,
  gnf,
  modifierMoi,
  comptesEnregistres,
  deconnexion,
  changerPhoto,
  changerDeCompte,
  oublierCompte,
  ajouterCompte,
  supprimerCompte,
} from '@/lib/store';
import { useState, useRef } from 'react';
import Link from 'next/link';
function X(e) {
  let { I: I2, t, sous: sous2, href: href2, onClick: onClick2, droite: droite2, danger: danger2 } = e;
  let d = (
    <>
      <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${danger2 ? 'bg-fond text-alerte' : 'bg-fond'}`}>
        <I2 size={19} weight="bold" />
      </span>
      <span className="flex-1 min-w-0 text-left">
        <span className="block text-[15px] font-semibold truncate">{t}</span>
        {sous2 && <span className="block text-xs text-doux truncate">{sous2}</span>}
      </span>
      {droite2}
      {!danger2 && !droite2 && <CaretRightIcon size={16} weight="bold" className="text-doux" />}
    </>
  );
  let x = `appui flex items-center gap-3 px-3.5 py-3 border-b border-ligne last:border-0 w-full active:bg-fond ${danger2 ? 'text-alerte' : ''}`;
  if (href2) {
    return (
      <Link href={href2} className={x}>
        {d}
      </Link>
    );
  } else {
    return (
      <button onClick={onClick2} className={x}>
        {d}
      </button>
    );
  }
}
let _ = (e) => {
  let { titre: titre2, children: children2 } = e;
  return (
    <section>
      {titre2 && <h2 className="text-xs font-extrabold uppercase tracking-wider text-doux px-1 mb-2">{titre2}</h2>}
      <div className="bg-surface border border-ligne rounded-2xl overflow-hidden">{children2}</div>
    </section>
  );
};
async function D(e, s = 512) {
  let t = await createImageBitmap(e);
  let r = Math.min(t.width, t.height);
  let l = document.createElement('canvas');
  l.width = l.height = s;
  l.getContext('2d').drawImage(t, (t.width - r) / 2, (t.height - r) / 2, r, r, 0, 0, s, s);
  return l.toDataURL('image/jpeg', 0.86);
}
function Page() {
  let e = useGarde();
  let s = useRouter();
  let t = useEtat();
  let l = useInstallation();
  let [etat1, setEtat1] = useState(null);
  let [etat2, setEtat2] = useState('');
  let [etat3, setEtat3] = useState(false);
  let [etat4, setEtat4] = useState(false);
  let [etat5, setEtat5] = useState(null);
  let [etat6, setEtat6] = useState(false);
  let [etat7, setEtat7] = useState('');
  let [etat8, setEtat8] = useState(false);
  let er = useRef(null);
  let el = useRef(null);
  if (!e) {
    return <Ecran nav={true}>{null}</Ecran>;
  }
  let ei = t.pros.find((s) => s.id === e.proId);
  let en = async (e) => {
    if (e) {
      setEtat7('');
      try {
        setEtat5(await D(e));
      } catch (e) {
        setEtat7('Image illisible. Essaie une autre.');
      }
    }
  };
  let ea = () => {
    setEtat4(false);
    setEtat5(null);
    setEtat7('');
  };
  return (
    <Ecran nav={true}>
      <div className="flex flex-col items-center text-center gap-2 pt-2">
        <button
          onClick={() => {
            vibrer();
            setEtat4(true);
          }}
          aria-label="Changer ma photo de profil"
          className="appui relative"
        >
          <Avatar photo={e.photo} nom={e.prenom} taille={96} className="ring-4 ring-surface" />
          <span className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-encre text-fond flex items-center justify-center ring-4 ring-fond">
            <CameraIcon size={15} weight="bold" />
          </span>
        </button>
        <h1 className="text-2xl font-bold mt-1">
          {e.prenom} {e.nom}
        </h1>
        <p className="text-sm text-doux -mt-1">
          @{e.username}
          {e.quartier && ` · ${e.quartier}`}
        </p>
        <div className="flex gap-2 mt-1">
          <Link
            href="/favoris/"
            className="appui h-9 px-3.5 rounded-full bg-surface border border-ligne text-xs font-bold flex items-center gap-1.5"
          >
            <HeartIcon size={14} weight="bold" />
            {e.favoris.length} favoris
          </Link>
          <Link
            href="/profil/suivis/"
            className="appui h-9 px-3.5 rounded-full bg-surface border border-ligne text-xs font-bold flex items-center gap-1.5"
          >
            <StorefrontIcon size={14} weight="bold" />
            {t.suivis.length} suivis
          </Link>
        </div>
      </div>
      {e.role === 'admin' && (
        <Link href="/admin/" className="appui flex items-center gap-3 p-4 rounded-2xl bg-nuit text-[#F4F4F5]">
          <ShieldCheckIcon size={22} weight="bold" color="#C8F04A" />
          <span className="flex-1 font-bold">Espace admin</span>
          <ArrowRightIcon size={18} weight="bold" />
        </Link>
      )}
      {ei ? (
        <Link
          href={ei.statut === 'valide' ? '/pro/' : '/devenir-pro/'}
          className="appui flex items-center gap-3 p-4 rounded-2xl bg-nuit text-[#F4F4F5]"
        >
          <BriefcaseIcon size={22} weight="bold" color="#C8F04A" />
          <span className="flex-1">
            <b className="block">Mon espace pro</b>
            <span className="text-xs text-[#A1A1AA]">{ei.statut === 'valide' ? ei.nom : 'En cours de vérification'}</span>
          </span>
          <ArrowRightIcon size={18} weight="bold" />
        </Link>
      ) : (
        e.role !== 'admin' && (
          <Link href="/devenir-pro/" className="appui flex items-center gap-3 p-4 rounded-2xl bg-lime text-[#111114]">
            <BriefcaseIcon size={22} weight="bold" />
            <span className="flex-1">
              <b className="block">Deviens pro</b>
              <span className="text-xs">2 mois Pro offerts aux premiers</span>
            </span>
            <ArrowRightIcon size={18} weight="bold" />
          </Link>
        )
      )}
      <_ titre="Mon compte">
        <X
          I={UserCircleIcon}
          t="Infos personnelles"
          sous={[e.tel, e.quartier].filter(Boolean).join(' · ') || 'Nom, téléphone, quartier'}
          href="/profil/infos/"
        />
        <X I={AtIcon} t="Nom d’utilisateur" sous={`@${e.username}`} href="/profil/username/" />
        <X I={EnvelopeSimpleIcon} t="Email" sous={e.email} href="/profil/email/" />
        <X I={LockKeyIcon} t="Mot de passe" sous="Changer ton mot de passe" href="/profil/mot-de-passe/" />
      </_>
      <_ titre="Sécurité">
        <X I={DeviceMobileIcon} t="Mes appareils" sous="Où ton compte est connecté" href="/profil/appareils/" />
      </_>
      <_ titre="Préférences">
        <X I={WalletIcon} t="Mon solde" href="/solde/" droite={<span className="text-sm font-bold text-doux">{gnf(e.solde)}</span>} />
        <X
          I={BellIcon}
          t="Notifications"
          onClick={() => {
            vibrer();
            if (!e.notifs && 'Notification' in window) {
              Notification.requestPermission().catch(() => {});
            }
            modifierMoi((e) => {
              e.notifs = !e.notifs;
            });
          }}
          droite={<Interrupteur on={!!e.notifs} />}
        />
        <X
          I={MoonIcon}
          t="Mode sombre"
          onClick={() => {
            vibrer();
            modifierMoi((e) => {
              e.theme = e.theme === 'sombre' ? 'clair' : 'sombre';
            });
          }}
          droite={<Interrupteur on={e.theme === 'sombre'} />}
        />
        <X
          I={EyeSlashIcon}
          t="Pros masqués"
          sous={e.prosMasques.length ? `${e.prosMasques.length} masqué${e.prosMasques.length > 1 ? 's' : ''}` : 'Aucun'}
          href="/profil/masques/"
        />
      </_>
      <_ titre="Partager">
        <X I={GiftIcon} t="Inviter des amis" sous="Ton lien perso de parrainage" href="/parrainage/" />
        {!l.installee && (l.dispo || l.ios) && (
          <X
            I={DownloadSimpleIcon}
            t="Installer l’app"
            sous="Sur ton écran d’accueil"
            onClick={async () => {
              vibrer();
              if (l.dispo) {
                await l.installer();
              } else {
                setEtat8(true);
              }
            }}
          />
        )}
      </_>
      <_ titre="Aide et infos">
        <X I={QuestionIcon} t="Aide" href="/aide/" />
        <X I={EyeSlashIcon} t="Confidentialité" href="/legal/confidentialite/" />
        <X I={FileTextIcon} t="Conditions d’utilisation" href="/legal/cgu/" />
        <X I={ReceiptIcon} t="Remboursements" href="/legal/remboursement/" />
        <X I={CookieIcon} t="Cookies" href="/legal/cookies/" />
      </_>
      <_>
        <X
          I={UsersThreeIcon}
          t="Changer de compte"
          sous="Passe d’un compte à l’autre sans mot de passe"
          onClick={() => {
            vibrer();
            setEtat2('');
            setEtat1(comptesEnregistres());
          }}
        />
        <X
          I={SignOutIcon}
          t="Se déconnecter"
          onClick={async () => {
            await deconnexion();
            s.replace('/bienvenue/');
          }}
        />
        <X I={TrashIcon} t="Supprimer mon compte" danger={true} onClick={() => setEtat3(true)} />
      </_>
      <p className="text-center text-xs text-doux">
        Près d’ici · membre depuis{' '}
        {new Date(e.createdAt).toLocaleDateString('fr-FR', {
          month: 'long',
          year: 'numeric',
        })}
      </p>
      <Feuille ouvert={etat4} fermer={ea} titre="Photo de profil">
        <input
          ref={er}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            var s;
            return en((s = e.target.files) == null ? undefined : s[0]);
          }}
        />
        <input
          ref={el}
          type="file"
          accept="image/*"
          capture="user"
          className="sr-only"
          onChange={(e) => {
            var s;
            return en((s = e.target.files) == null ? undefined : s[0]);
          }}
        />
        {etat5 ? (
          <div className="flex flex-col items-center gap-4 sheet-in">
            <img src={etat5} alt="Aperçu de ta nouvelle photo" className="w-44 h-44 rounded-full object-cover ring-4 ring-surface" />
            {etat7 && <p className="text-sm text-alerte font-semibold">{etat7}</p>}
            <div className="grid grid-cols-2 gap-2 w-full">
              <Bouton v="contour" onClick={() => setEtat5(null)}>
                Changer
              </Bouton>
              <Bouton
                disabled={etat6}
                onClick={async () => {
                  setEtat6(true);
                  let e = await changerPhoto(etat5);
                  setEtat6(false);
                  if (e) {
                    setEtat7(e);
                  } else {
                    vibrer([10, 40, 10]);
                    ea();
                  }
                }}
              >
                {etat6 ? 'Envoi…' : 'Utiliser'}
              </Bouton>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Bouton
              v="contour"
              icone={<CameraIcon size={19} weight="bold" />}
              onClick={() => {
                var e;
                if ((e = el.current) == null) {
                  return undefined;
                } else {
                  return e.click();
                }
              }}
            >
              Prendre une photo
            </Bouton>
            <Bouton
              v="contour"
              icone={<ImageIcon size={19} weight="bold" />}
              onClick={() => {
                var e;
                if ((e = er.current) == null) {
                  return undefined;
                } else {
                  return e.click();
                }
              }}
            >
              Choisir dans la galerie
            </Bouton>
            {e.photo && (
              <Bouton
                v="danger"
                icone={<TrashIcon size={19} weight="bold" />}
                onClick={async () => {
                  await changerPhoto(null);
                  ea();
                }}
              >
                Retirer ma photo
              </Bouton>
            )}
            {etat7 && <p className="text-sm text-alerte font-semibold">{etat7}</p>}
          </div>
        )}
      </Feuille>
      <Feuille ouvert={etat8} fermer={() => setEtat8(false)} titre="Installer sur iPhone">
        <ol className="flex flex-col gap-2 text-[15px] list-decimal pl-5">
          <li>
            Touche le bouton <b>Partager</b> en bas de Safari.
          </li>
          <li>
            Choisis <b>Sur l’écran d’accueil</b>.
          </li>
          <li>
            Touche <b>Ajouter</b>.
          </li>
        </ol>
      </Feuille>
      <Feuille ouvert={!!etat1} fermer={() => setEtat1(null)} titre="Changer de compte">
        <div className="flex flex-col gap-2">
          {(etat1 || []).map((s) => {
            let t = s.id === e.id;
            return (
              <div
                className={`flex items-center gap-3 p-2.5 rounded-xl border ${t ? 'border-encre bg-surface' : 'border-ligne'}`}
                key={s.id}
              >
                <button
                  disabled={t}
                  onClick={async () => {
                    setEtat2('Changement…');
                    let e = await changerDeCompte(s.id);
                    if (e) {
                      setEtat2(e);
                      setEtat1(comptesEnregistres());
                    }
                  }}
                  className="flex-1 min-w-0 flex items-center gap-3 text-left"
                >
                  {s.photo ? (
                    <img src={s.photo} alt="" className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <span className="w-10 h-10 rounded-full bg-lime text-[#111114] font-bold flex items-center justify-center">
                      {(s.prenom || s.email || '?')[0].toUpperCase()}
                    </span>
                  )}
                  <span className="min-w-0">
                    <b className="block text-sm truncate">{s.prenom ? `${s.prenom} ${s.nom || ''}` : s.email}</b>
                    <span className="block text-xs text-doux truncate">{s.username ? `@${s.username}` : s.email}</span>
                  </span>
                </button>
                {t ? (
                  <CheckCircleIcon size={22} weight="fill" className="text-ok" />
                ) : (
                  <button
                    aria-label="Retirer ce compte de l’appareil"
                    onClick={() => {
                      oublierCompte(s.id);
                      setEtat1(comptesEnregistres());
                    }}
                    className="w-9 h-9 rounded-lg border border-ligne flex items-center justify-center text-doux"
                  >
                    <XIcon size={14} weight="bold" />
                  </button>
                )}
              </div>
            );
          })}
          <button
            onClick={() => ajouterCompte()}
            className="appui h-12 rounded-xl border-2 border-dashed border-ligne flex items-center justify-center gap-2 text-sm font-bold"
          >
            <UserPlusIcon size={18} weight="bold" />
            Ajouter un compte
          </button>
          {etat2 && <p className="text-sm text-doux text-center">{etat2}</p>}
          <p className="text-xs text-doux">Jusqu’à 5 comptes sur cet appareil. « Se déconnecter » retire le compte de la liste.</p>
        </div>
      </Feuille>
      <Feuille ouvert={etat3} fermer={() => setEtat3(false)} titre="Supprimer ton compte ?">
        <p className="text-sm">Ton compte, ton profil, tes favoris et ton profil pro seront effacés. C’est définitif.</p>
        <div className="grid grid-cols-2 gap-2 mt-4">
          <Bouton v="contour" onClick={() => setEtat3(false)}>
            Garder
          </Bouton>
          <Bouton
            v="danger"
            onClick={async () => {
              if (!(await supprimerCompte())) {
                s.replace('/bienvenue/');
              }
            }}
          >
            Supprimer
          </Bouton>
        </div>
      </Feuille>
    </Ecran>
  );
}
export default Page;
