// @ts-nocheck
'use client';
import { useState } from 'react';
import { Etiquette, Squelette, useGarde, Photo, Ecran, Vide, Bouton } from '@/components/ui';
import { useEtat, dateCourte, heure } from '@/lib/store';
import { StatutRdv } from '@/components/statut';
import { CaretRightIcon, PhoneIcon, CalendarBlankIcon, MagnifyingGlassIcon, QrCodeIcon } from '@phosphor-icons/react';
import { statutDe } from '@/lib/rdv';
import Link from 'next/link';
function Page() {
  let e = useGarde();
  let a = useEtat();
  let [etat1, setEtat1] = useState('avenir');
  let m = a.rdvs.filter((a) => a.clientId === (e == null ? undefined : e.id));
  let d = m
    .filter((e) => (['en_attente', 'confirme', 'a_verifier'].includes(e.statut) || (e.statut === 'a_payer' && e.payerAvant > Date.now())) && (e.statut === 'a_verifier' || e.debut + e.duree * 60000 > Date.now()))
    .sort((e, a) => (a.statut === 'a_payer') - (e.statut === 'a_payer') || e.debut - a.debut);
  let Z = m.filter((e) => !d.includes(e)).sort((e, a) => a.debut - e.debut);
  let p = d.find((e) => e.statut === 'confirme');
  // le pro peut avoir fermé son compte : la liste ne doit pas planter
  let H = (e) => a.pros.find((a) => a.id === e.proId) || { nom: 'Pro', photos: [], services: [] };
  let S = (e) => e.serviceNom || H(e).services.find((s) => s.id === e.serviceId)?.nom || 'Service';
  let x = (e) => {
    let a = H(e);
    return (
      <Link href={`/rdv/?id=${e.id}`} className="flex gap-3 items-center p-3 bg-surface border border-ligne rounded-2xl" key={e.id}>
        <Photo k={a.photos[0] || 'silhouette'} className="w-[60px] h-[60px] rounded-xl" alt={a.nom} />
        <span className="flex-1 min-w-0">
          <b className="block truncate">{a.nom}</b>
          <span className="block text-xs text-doux mt-0.5 mb-1.5 truncate">
            {S(e)} · {dateCourte(e.debut)} · {heure(e.debut)}
          </span>
          {statutDe(e) === 'a_payer' ? <Etiquette ton="attente">À payer avant {heure(e.payerAvant)}</Etiquette> : <StatutRdv s={statutDe(e)} />}
        </span>
        <CaretRightIcon size={18} weight="bold" className="text-doux" />
      </Link>
    );
  };
  return (
    <Ecran nav={true}>
      <h1 className="text-[28px] font-bold">Mes RDV</h1>
      <div className="flex p-1 bg-surface border border-ligne rounded-xl">
        {['avenir', 'passes'].map((e) => (
          <button
            aria-pressed={etat1 === e}
            onClick={() => setEtat1(e)}
            className={`flex-1 h-10 rounded-lg text-sm font-bold ${etat1 === e ? 'bg-encre text-fond' : 'text-doux'}`}
            key={e}
          >
            {e === 'avenir' ? `À venir · ${d.length}` : 'Passés'}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-2.5 page-in" key={etat1}>
        {etat1 === 'avenir' &&
          p &&
          (() => {
            let a = H(p);
            return (
              <div className="p-4 rounded-2xl bg-nuit text-[#F4F4F5] flex flex-col gap-3">
                <span className="text-xs font-extrabold text-lime">
                  PROCHAIN · {dateCourte(p.debut).toUpperCase()} · {heure(p.debut)}
                </span>
                <div className="flex gap-3 items-center">
                  <Photo k={a.photos[0] || 'silhouette'} className="w-14 h-14 rounded-xl" alt={a.nom} />
                  <span>
                    <b className="block text-base">{a.nom}</b>
                    <span className="text-xs text-[#A1A1AA]">
                      {S(p)} · {p.lieu === 'salon' ? 'au salon' : 'chez toi'}
                    </span>
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={`/rdv/?id=${p.id}`}
                    className="h-11 rounded-xl bg-lime text-[#111114] flex items-center justify-center gap-2 text-sm font-extrabold"
                  >
                    <QrCodeIcon size={18} weight="bold" />
                    Mon QR
                  </Link>
                  {p.telPro ? (
                    <a href={`tel:${p.telPro}`} className="h-11 rounded-xl bg-[#24242A] flex items-center justify-center gap-2 text-sm font-bold">
                      <PhoneIcon size={18} weight="bold" />
                      Appeler
                    </a>
                  ) : (
                    <Link href={`/rdv/?id=${p.id}`} className="h-11 rounded-xl bg-[#24242A] flex items-center justify-center text-sm font-bold">
                      Détails
                    </Link>
                  )}
                </div>
              </div>
            );
          })()}
        {etat1 === 'avenir' && d.filter((e) => e !== p).map(x)}
        {etat1 === 'avenir' && !d.length && !a.synchro && <Squelette className="h-24" />}
        {etat1 === 'avenir' && !d.length && a.synchro && (
          <Vide
            icone={<CalendarBlankIcon size={34} weight="bold" />}
            titre="Aucun RDV à venir"
            texte="La réservation ouvre avec le paiement Orange Money, bientôt. En attendant, découvre les pros près de chez toi."
            action={
              <Bouton v="encre" href="/accueil/" icone={<MagnifyingGlassIcon size={18} weight="bold" />}>
                Trouver un pro
              </Bouton>
            }
          />
        )}
        {etat1 === 'passes' &&
          Z.map((e) => (
            <div className="flex flex-col gap-1.5" key={e.id}>
              {x(e)}
              <div className="flex gap-3 px-1 text-xs font-bold">
                {e.statut === 'termine' && !e.avisFait && (
                  <Link href={`/avis/?rdv=${e.id}`} className="underline">
                    Laisser un avis
                  </Link>
                )}
                <Link href={`/signaler/?rdv=${e.id}`} className="text-doux">
                  Signaler
                </Link>
              </div>
            </div>
          ))}
        {etat1 === 'passes' && !Z.length && <p className="text-sm text-doux text-center py-8">Rien pour l’instant.</p>}
      </div>
    </Ecran>
  );
}
export default Page;
