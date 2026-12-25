// @ts-nocheck
import { UserIcon, UsersIcon, UsersThreeIcon, ClockIcon, CheckIcon, CrownIcon } from '@phosphor-icons/react';
import { NOM_FORMULE, PRIX_FORMULE, gnf, AVANTAGES } from '@/lib/store';
let u = {
  gratuit: UserIcon,
  pro: UsersIcon,
  salon: UsersThreeIcon,
};
function Formules(e) {
  let { actuel: actuel2, offertJusqua: offertJusqua2 } = e;
  return (
    <div className="flex gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4 snap-x lg:grid lg:grid-cols-3 lg:mx-0 lg:px-0">
      {['gratuit', 'pro', 'salon'].map((e) => {
        let _Component = u[e];
        let l = actuel2 === e;
        let n = e === 'pro';
        return (
          <div
            className={`snap-start shrink-0 w-[250px] lg:w-auto p-4 rounded-2xl border flex flex-col gap-3 ${n ? 'bg-nuit text-[#F4F4F5] border-nuit' : 'bg-surface border-ligne'} ${l ? 'ring-2 ring-lime' : ''}`}
            key={e}
          >
            <div className="flex items-center justify-between">
              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${n ? 'bg-lime text-[#111114]' : 'bg-fond border border-ligne'}`}
              >
                <_Component size={20} weight="bold" />
              </span>
              {l ? (
                <span className="px-2 py-1 rounded-md bg-lime text-[#111114] text-[10px] font-extrabold uppercase">Ta formule</span>
              ) : n ? (
                <span className="px-2 py-1 rounded-md bg-white/10 text-[10px] font-extrabold uppercase">Conseillée</span>
              ) : null}
            </div>
            <div>
              <b className="titre text-xl block">{NOM_FORMULE[e]}</b>
              <span className="text-sm font-bold">
                {PRIX_FORMULE[e] ? (
                  <>
                    {gnf(PRIX_FORMULE[e])}
                    <span className={`font-normal ${n ? 'text-[#A1A1AA]' : 'text-doux'}`}> / mois</span>
                  </>
                ) : (
                  'Gratuit'
                )}
              </span>
            </div>
            <ul className="flex flex-col gap-1.5">
              {AVANTAGES[e].map((e) => (
                <li className={`flex items-start gap-2 text-[13px] ${e.bientot ? (n ? 'text-[#A1A1AA]' : 'text-doux') : ''}`} key={e.t}>
                  {e.bientot ? (
                    <ClockIcon size={15} weight="bold" className="shrink-0 mt-0.5" />
                  ) : (
                    <CheckIcon size={15} weight="bold" className={`shrink-0 mt-0.5 ${n ? 'text-lime' : ''}`} />
                  )}
                  <span>
                    {e.t}
                    {e.bientot && ' · bientôt'}
                  </span>
                </li>
              ))}
            </ul>
            {l && offertJusqua2 && (
              <span className="text-xs font-semibold flex items-center gap-1.5">
                <CrownIcon size={14} weight="fill" className="text-lime" />
                Offert jusqu’au {offertJusqua2}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
export { Formules };
