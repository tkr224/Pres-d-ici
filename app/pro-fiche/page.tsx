// @ts-nocheck
'use client';
import dynamic from 'next/dynamic';
import { useGarde, Ecran, Entete, Photo, Bouton } from '@/components/ui';
import { useEtat, localiser, modifierPro, envoyerPiece, modifierFiche, vibrer } from '@/lib/store';
import { useState, useRef, useEffect } from 'react';
import {
  EyeIcon,
  TrashIcon,
  ImageIcon,
  InstagramLogoIcon,
  TiktokLogoIcon,
  WhatsappLogoIcon,
  MapPinIcon,
  SealCheckIcon,
  ShieldCheckIcon,
  IdentificationCardIcon,
} from '@phosphor-icons/react';
let _Component2 = dynamic(() => import('@/components/mini-carte'), {
  loadableGenerated: {
    webpack: () => [65407],
  },
  ssr: false,
  loading: () => <div className="h-[260px] bg-fond animate-pulse" />,
});
async function j(e) {
  let t = await createImageBitmap(e);
  let s = Math.max(1200 / t.width, 600 / t.height);
  let a = document.createElement('canvas');
  a.width = 1200;
  a.height = 600;
  a.getContext('2d').drawImage(t, (1200 - t.width * s) / 2, (600 - t.height * s) / 2, t.width * s, t.height * s);
  return a.toDataURL('image/jpeg', 0.84);
}
let v = (e) =>
  e
    .trim()
    .replace(/^@/, '')
    .replace(/^https?:\/\/(www\.)?(instagram|tiktok)\.com\/@?/i, '')
    .replace(/\/.*$/, '');
function Page() {
  let t = useGarde('pro');
  let s = useEtat().pros.find((e) => e.id === (t == null ? undefined : t.proId));
  let [etat1, setEtat1] = useState(undefined);
  let [etat2, setEtat2] = useState('');
  let [etat3, setEtat3] = useState({
    instagram: '',
    tiktok: '',
    whatsapp: '',
  });
  let [etat4, setEtat4] = useState(false);
  let [etat5, setEtat5] = useState('');
  let [etat6, setEtat6] = useState(false);
  let q = useRef(null);
  useEffect(() => {
    if (s) {
      setEtat2(s.bio);
      setEtat3({
        instagram: s.liens.instagram || '',
        tiktok: s.liens.tiktok || '',
        whatsapp: s.liens.whatsapp || '',
      });
    }
  }, [s == null ? undefined : s.id]);
  let [etat7, setEtat7] = useState('');
  let [etat8, setEtat8] = useState('');
  let [etat9, setEtat9] = useState(null);
  let [etat10, setEtat10] = useState(null);
  if (!s) {
    return <Ecran>{null}</Ecran>;
  }
  let W = etat1 === undefined ? s.banniere : etat1;
  let $ = (e, _Component, s) => (
    <label className="h-12 flex items-center gap-2.5 px-3.5 rounded-xl bg-surface border border-ligne focus-within:border-encre transition-colors">
      <_Component size={20} weight="bold" />
      <input
        value={etat3[e]}
        onChange={(t) => {
          setEtat4(false);
          setEtat3({
            ...etat3,
            [e]: t.target.value,
          });
        }}
        placeholder={s}
        inputMode={e === 'whatsapp' ? 'tel' : 'text'}
        autoCapitalize="none"
        className="flex-1 min-w-0 bg-transparent text-[15px] outline-none"
      />
    </label>
  );
  return (
    <Ecran>
      <Entete
        titre="Ma fiche"
        retour="/pro/"
        droite={
          <a
            href={`/fiche/?id=${s.id}`}
            aria-label="Voir ma fiche"
            className="appui w-11 h-11 rounded-full bg-surface border border-ligne flex items-center justify-center"
          >
            <EyeIcon size={19} weight="bold" />
          </a>
        }
      />
      <input
        ref={q}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={async (e) => {
          var t;
          let s = (t = e.target.files) == null ? undefined : t[0];
          if (s) {
            setEtat4(false);
            setEtat1(await j(s));
          }
        }}
      />
      <div className="relative rounded-2xl overflow-hidden aspect-[2/1] bg-nuit">
        {W ? (
          <Photo k={W} className="w-full h-full" alt="Bannière" />
        ) : s.photos[0] ? (
          <Photo k={s.photos[0]} className="w-full h-full opacity-60" alt="" />
        ) : null}
        <div className="absolute inset-0 flex items-end justify-end gap-2 p-3">
          {W && (
            <button
              onClick={() => setEtat1(null)}
              className="appui h-9 px-3 rounded-lg bg-surface text-xs font-bold flex items-center gap-1.5"
            >
              <TrashIcon size={14} weight="bold" />
              Retirer
            </button>
          )}
          <button
            onClick={() => {
              var e;
              if ((e = q.current) == null) {
                return undefined;
              } else {
                return e.click();
              }
            }}
            className="appui h-9 px-3 rounded-lg bg-lime text-[#111114] text-xs font-bold flex items-center gap-1.5"
          >
            <ImageIcon size={14} weight="bold" />
            {W ? 'Changer la bannière' : 'Ajouter une bannière'}
          </button>
        </div>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-doux">Présentation ({etat2.length}/400)</span>
        <textarea
          value={etat2}
          onChange={(e) => {
            setEtat4(false);
            setEtat2(e.target.value.slice(0, 400));
          }}
          rows={4}
          placeholder="Ce que tu fais de mieux, ton expérience, ton style…"
          className="p-3.5 rounded-xl bg-surface border border-ligne text-[15px] focus:border-encre resize-none"
        />
      </label>
      <h2 className="text-sm font-extrabold uppercase tracking-wider text-doux">Tes réseaux</h2>
      {$('instagram', InstagramLogoIcon, 'ton_compte_instagram')}
      {$('tiktok', TiktokLogoIcon, 'ton_compte_tiktok')}
      {$('whatsapp', WhatsappLogoIcon, 'Numéro WhatsApp pro (ex. 224 6XX XX XX XX)')}
      <p className="text-xs text-doux -mt-1">
        Ils s’affichent sur ta fiche. Ton numéro WhatsApp devient public : mets celui de ton activité.
      </p>
      {etat5 && (
        <p role="alert" className="text-sm text-alerte font-semibold">
          {etat5}
        </p>
      )}
      {etat4 && (
        <p role="status" className="text-sm text-ok font-semibold sheet-in">
          Ta fiche est à jour.
        </p>
      )}
      <div className="p-4 rounded-2xl bg-surface border border-ligne flex flex-col gap-3">
        <span className="flex items-center gap-2">
          <MapPinIcon size={20} weight="bold" />
          <b className="flex-1">Où se trouve ta boutique ?</b>
          {s.lat != null && <span className="text-xs font-bold text-ok">Sur la carte ✓</span>}
        </span>
        <span className="text-xs text-doux -mt-1">Touche la carte ou glisse le repère jusqu’à ta porte.</span>
        <div className="rounded-xl overflow-hidden border border-ligne">
          <_Component2
            valeur={
              etat9 ??
              (s.lat != null
                ? {
                    lat: s.lat,
                    lng: s.lng,
                  }
                : null)
            }
            change={(e) => {
              setEtat9(e);
              setEtat8('');
            }}
          />
        </div>
        <button
          onClick={async () => {
            setEtat8('Recherche…');
            let e = await localiser();
            if (!e) {
              return setEtat8('Position refusée.');
            }
            setEtat9(e);
            setEtat8('Position trouvée, vérifie le repère.');
          }}
          className="appui h-10 rounded-xl border border-ligne text-sm font-bold flex items-center justify-center gap-2"
        >
          <MapPinIcon size={16} weight="bold" />
          Je suis dans ma boutique : ma position exacte
        </button>
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold text-doux">Adresse écrite (vue par les clients)</span>
          <input
            value={etat10 ?? s.adresse ?? ''}
            onChange={(e) => {
              setEtat10(e.target.value);
              setEtat8('');
            }}
            maxLength={160}
            placeholder="Kipé, en face de la pharmacie, 1er étage"
            className="h-12 px-3.5 rounded-xl bg-fond border border-ligne text-[15px]"
          />
        </label>
        {etat8 && <p className="text-xs font-semibold">{etat8}</p>}
        <Bouton
          disabled={!etat9 && etat10 === null}
          onClick={async () => {
            let e = await modifierPro(s.id, {
              ...(etat9
                ? {
                    lat: etat9.lat,
                    lng: etat9.lng,
                  }
                : {}),
              ...(etat10 !== null
                ? {
                    adresse: etat10.trim(),
                  }
                : {}),
            });
            setEtat8(e || 'Adresse enregistrée ✓');
            if (!e) {
              setEtat9(null);
              setEtat10(null);
            }
          }}
        >
          Enregistrer l’adresse
        </Bouton>
      </div>
      <div className="p-4 rounded-2xl bg-surface border border-ligne flex flex-col gap-3">
        <span className="flex items-center gap-2.5">
          <span className="w-10 h-10 rounded-xl bg-lime text-[#111114] flex items-center justify-center">
            {s.verifie ? <SealCheckIcon size={22} weight="fill" /> : <ShieldCheckIcon size={22} weight="bold" />}
          </span>
          <span className="flex-1">
            <b className="block">{s.verifie ? 'Identité vérifiée' : s.pieceFournie ? 'Pièce envoyée' : 'Vérifier mon identité'}</b>
            <span className="text-xs text-doux">
              {s.verifie
                ? 'Le badge s’affiche sur ta fiche'
                : s.pieceFournie
                  ? 'L’équipe la regarde, tu auras le badge bientôt'
                  : 'Photo de ta pièce, vue seulement par l’équipe'}
            </span>
          </span>
        </span>
        {!s.verifie && (
          <label className="appui h-12 rounded-xl border-2 border-dashed border-ligne flex items-center justify-center gap-2 text-sm font-bold cursor-pointer">
            <IdentificationCardIcon size={20} weight="bold" />
            {etat7 || (s.pieceFournie ? 'Envoyer une autre photo' : 'Photographier ma pièce')}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={async (e) => {
                var t;
                let a = (t = e.target.files) == null ? undefined : t[0];
                if (a) {
                  setEtat7('Envoi…');
                  setEtat7((await envoyerPiece(s.id, a)) || 'Pièce envoyée ✓');
                }
              }}
            />
          </label>
        )}
      </div>
      <Bouton
        disabled={etat6}
        onClick={async () => {
          setEtat6(true);
          setEtat5('');
          let e = await modifierFiche(s.id, {
            banniere: etat1,
            bio: etat2,
            liens: {
              instagram: v(etat3.instagram) || undefined,
              tiktok: v(etat3.tiktok) || undefined,
              whatsapp: etat3.whatsapp.replace(/[^\d]/g, '') || undefined,
            },
          });
          setEtat6(false);
          if (e) {
            setEtat5(e);
          } else {
            vibrer([10, 40, 10]);
            setEtat1(undefined);
            setEtat4(true);
          }
        }}
      >
        {etat6 ? 'Enregistrement…' : 'Enregistrer'}
      </Bouton>
    </Ecran>
  );
}
export default Page;
