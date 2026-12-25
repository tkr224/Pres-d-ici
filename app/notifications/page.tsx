// @ts-nocheck
'use client';
import {
  LightbulbIcon,
  CheckCircleIcon,
  ClockIcon,
  ArrowDownIcon,
  StarIcon,
  QuestionIcon,
  XIcon,
  HourglassIcon,
  MoneyIcon,
  FlagIcon,
  InfoIcon,
  CalendarBlankIcon,
  HandWavingIcon,
  FilmStripIcon,
  GiftIcon,
  BellIcon,
} from '@phosphor-icons/react';
import { useGarde, Ecran, Entete } from '@/components/ui';
import { useEtat, marquerLues } from '@/lib/store';
import Link from 'next/link';
let y = {
  bulb: LightbulbIcon,
  check: CheckCircleIcon,
  clock: ClockIcon,
  down: ArrowDownIcon,
  star: StarIcon,
  question: QuestionIcon,
  x: XIcon,
  hourglass: HourglassIcon,
  money: MoneyIcon,
  flag: FlagIcon,
  info: InfoIcon,
  calendar: CalendarBlankIcon,
  hand: HandWavingIcon,
  story: FilmStripIcon,
  gift: GiftIcon,
};
function Page() {
  let e = useGarde();
  let t = useEtat().notifs.filter((t) => t.userId === (e == null ? undefined : e.id));
  return (
    <Ecran>
      <Entete
        titre="Notifications"
        droite={
          <button onClick={() => marquerLues()} className="text-xs font-bold text-doux whitespace-nowrap">
            Tout lu
          </button>
        }
      />
      {t.length ? (
        <div className="cascade">
          {t.map((e) => {
            let _Component = y[e.icone] ?? BellIcon;
            let l = (
              <div className="appui flex gap-3 py-3.5 border-b border-ligne">
                <span
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${e.lu ? 'bg-surface border border-ligne' : 'bg-lime text-[#111114]'}`}
                >
                  <_Component size={20} weight="bold" />
                </span>
                <span className="flex-1">
                  <span className="flex justify-between gap-2">
                    <b className="text-sm">{e.titre}</b>
                    <span className="text-[11px] text-doux whitespace-nowrap">
                      {((e) => {
                        let t = Math.round((Date.now() - e) / 60000);
                        if (t < 60) {
                          return `${Math.max(1, t)} min`;
                        } else if (t < 1440) {
                          return `${Math.round(t / 60)} h`;
                        } else {
                          return `${Math.round(t / 1440)} j`;
                        }
                      })(e.at)}
                    </span>
                  </span>
                  <span className="block text-[13px] text-doux mt-0.5 leading-snug">{e.texte}</span>
                </span>
              </div>
            );
            if (e.lien) {
              return (
                <Link href={e.lien} onClick={() => marquerLues([e.id])} key={e.id}>
                  {l}
                </Link>
              );
            } else {
              return <div key={e.id}>{l}</div>;
            }
          })}
        </div>
      ) : (
        <p className="text-sm text-doux text-center py-10">Rien de neuf.</p>
      )}
    </Ecran>
  );
}
export default Page;
