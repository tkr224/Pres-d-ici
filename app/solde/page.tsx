// @ts-nocheck
'use client';
import { useGarde, Ecran, Entete } from '@/components/ui';
import { useEtat, gnf, dateCourte } from '@/lib/store';
import { WalletIcon, InfoIcon, ArrowDownIcon, ArrowUpIcon } from '@phosphor-icons/react';
function Page() {
  let a = useGarde();
  let t = useEtat().mouvements.filter((e) => e.userId === (a == null ? undefined : a.id));
  return (
    <Ecran>
      <Entete titre="Mon solde" />
      <div className="p-5 rounded-2xl bg-nuit text-[#F4F4F5] flex flex-col gap-1.5">
        <span className="text-sm text-[#A1A1AA] flex items-center gap-1.5">
          <WalletIcon size={16} weight="bold" />
          Disponible
        </span>
        <span className="titre text-[36px] font-bold">{gnf((a == null ? undefined : a.solde) ?? 0)}</span>
        <span className="text-xs text-[#A1A1AA]">Utilisable pour tes prochains RDV</span>
      </div>
      <div className="flex gap-2.5 p-3.5 bg-surface border border-ligne rounded-xl">
        <InfoIcon size={20} weight="bold" className="shrink-0" />
        <span className="text-[13px] text-doux">
          Ton solde vient des remboursements. Il sert à payer un RDV dans l’app et ne se retire pas.
        </span>
      </div>
      <h2 className="text-lg font-bold">Historique</h2>
      <div>
        {t.length ? (
          t.map((e) => (
            <div className="flex items-center gap-3 py-3 border-b border-ligne" key={e.id}>
              <span className="w-10 h-10 rounded-xl bg-surface border border-ligne flex items-center justify-center">
                {e.montant >= 0 ? <ArrowDownIcon size={18} weight="bold" /> : <ArrowUpIcon size={18} weight="bold" />}
              </span>
              <span className="flex-1 min-w-0">
                <b className="block text-sm truncate">{e.label}</b>
                <span className="text-xs text-doux">{dateCourte(e.at)}</span>
              </span>
              <b className="text-sm whitespace-nowrap">
                {e.montant >= 0 ? '+ ' : '− '}
                {gnf(Math.abs(e.montant))}
              </b>
            </div>
          ))
        ) : (
          <p className="text-sm text-doux py-6 text-center">Aucun mouvement.</p>
        )}
      </div>
    </Ecran>
  );
}
export default Page;
