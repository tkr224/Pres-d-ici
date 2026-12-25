// @ts-nocheck
'use client';
import { Ecran, Entete } from '@/components/ui';
function Legal(e) {
  let { titre: titre2, maj: maj2, blocs: blocs2 } = e;
  return (
    <Ecran>
      <Entete titre="" />
      <h1 className="text-[28px] font-bold leading-tight">{titre2}</h1>
      <p className="text-xs text-doux">Mis à jour le {maj2}. Brouillon à faire relire par un juriste avant le lancement.</p>
      {blocs2.map((e) => {
        let [l, s] = e;
        return (
          <section className="flex flex-col gap-1.5" key={l}>
            <h2 className="text-lg font-bold">{l}</h2>
            {Array.isArray(s) ? (
              <ul className="list-disc pl-5 text-[15px] leading-relaxed flex flex-col gap-1">
                {s.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            ) : (
              <p className="text-[15px] leading-relaxed">{s}</p>
            )}
          </section>
        );
      })}
    </Ecran>
  );
}
export { Legal };
