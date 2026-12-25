// @ts-nocheck
'use client';
import { useRouter } from 'next/navigation';
import { useEtat, demarrer } from '@/lib/store';
import { useEffect } from 'react';
import { Photo, Logo, Bouton, BoutonGoogle } from '@/components/ui';
function Page() {
  let e = useRouter();
  let s = useEtat();
  useEffect(() => {
    demarrer();
  }, []);
  useEffect(() => {
    if (s.pret && s.sessionId) {
      e.replace('/');
    }
  }, [s.pret, s.sessionId, e]);
  return (
    <main className="mx-auto max-w-[440px] min-h-dvh relative flex flex-col fade-in">
      <Photo k="silhouette" className="absolute inset-x-0 top-0 h-[62dvh] w-full" />
      <div className="absolute top-5 left-4 flex items-center gap-2 bg-surface text-encre px-3 py-2 rounded-xl">
        <Logo taille={22} />
        <span className="titre font-bold">Près d’ici</span>
      </div>
      <section className="mt-auto relative bg-fond rounded-t-3xl px-5 pt-7 pb-8 flex flex-col gap-3 page-in">
        <h1 className="text-[28px] leading-[1.1] font-bold">Trouve et réserve des services près de chez toi.</h1>
        <p className="text-doux text-[15px] mb-1">Coiffure, tresses, ongles, maquillage… Tout ton quartier, au même endroit.</p>
        <Bouton href="/inscription/">Créer un compte</Bouton>
        <Bouton v="contour" href="/connexion/">
          Se connecter
        </Bouton>
        <BoutonGoogle />
      </section>
    </main>
  );
}
export default Page;
