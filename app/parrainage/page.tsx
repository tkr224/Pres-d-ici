// @ts-nocheck
'use client';
import { useGarde, Ecran, Entete, Bouton } from '@/components/ui';
import { useState, useEffect } from 'react';
import { mesFilleuls, vibrer } from '@/lib/store';
import { GiftIcon, UsersIcon, CheckIcon, CopyIcon, WhatsappLogoIcon, ShareNetworkIcon } from '@phosphor-icons/react';
function Page() {
  let e = useGarde();
  let [etat1, setEtat1] = useState(null);
  let [etat2, setEtat2] = useState(false);
  useEffect(() => {
    if (e) {
      mesFilleuls().then(setEtat1);
    }
  }, [e == null ? undefined : e.id]);
  if (!e) {
    return <Ecran>{null}</Ecran>;
  }
  let p = `${location.origin}/inscription/?parrain=${encodeURIComponent(e.username)}`;
  let b = `Je trouve mes pros beauté près de chez moi sur Près d’ici. Rejoins-moi : ${p}`;
  return (
    <Ecran>
      <Entete titre="Inviter des amis" retour="/profil/" />
      <div className="p-6 rounded-3xl bg-nuit text-[#F4F4F5] flex flex-col items-center text-center gap-2">
        <span className="w-16 h-16 rounded-2xl bg-lime text-[#111114] flex items-center justify-center rebond">
          <GiftIcon size={32} weight="bold" />
        </span>
        <h1 className="text-2xl font-bold mt-1">Fais découvrir Près d’ici</h1>
        <p className="text-sm text-[#A1A1AA]">Partage ton lien perso. On voit combien d’amis tu as fait venir.</p>
        <span className="mt-2 inline-flex items-center gap-2 h-9 px-3.5 rounded-full bg-[#2A2A30] text-sm font-bold">
          <UsersIcon size={16} weight="bold" />
          {etat1 === null ? '…' : `${etat1} ami${etat1 > 1 ? 's' : ''} inscrit${etat1 > 1 ? 's' : ''}`}
        </span>
      </div>
      <div className="p-3 rounded-2xl bg-surface border border-ligne flex items-center gap-2">
        <span className="flex-1 min-w-0 text-sm truncate font-semibold">{p.replace(/^https?:\/\//, '')}</span>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(p);
              vibrer();
              setEtat2(true);
              setTimeout(() => setEtat2(false), 1800);
            } catch (e) {}
          }}
          className="appui h-10 px-3 rounded-xl bg-encre text-fond text-sm font-bold flex items-center gap-1.5"
        >
          {etat2 ? <CheckIcon size={16} weight="bold" /> : <CopyIcon size={16} weight="bold" />}
          {etat2 ? 'Copié' : 'Copier'}
        </button>
      </div>
      <Bouton icone={<WhatsappLogoIcon size={20} weight="bold" />} href={`https://wa.me/?text=${encodeURIComponent(b)}`}>
        Envoyer sur WhatsApp
      </Bouton>
      <Bouton
        v="contour"
        icone={<ShareNetworkIcon size={19} weight="bold" />}
        onClick={() => {
          var e;
          var t;
          if ((e = (t = navigator).share) == null) {
            return undefined;
          } else {
            return e
              .call(t, {
                title: 'Près d’ici',
                text: b,
                url: p,
              })
              .catch(() => {});
          }
        }}
      >
        Partager autrement
      </Bouton>
    </Ecran>
  );
}
export default Page;
