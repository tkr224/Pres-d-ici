// @ts-nocheck
'use client';
import { useRouter } from 'next/navigation';
import { useEtat, demarrer } from '@/lib/store';
import { useEffect } from 'react';
import { Logo } from '@/components/ui';
function Page() {
  let e = useRouter();
  let s = useEtat();
  useEffect(() => {
    demarrer();
  }, []);
  useEffect(() => {
    if (!s.pret) {
      return;
    }
    let n = s.users.find((e) => e.id === s.sessionId);
    e.replace(n ? (n.onboarded ? (n.role === 'admin' ? '/admin/' : '/accueil/') : '/onboarding/') : '/bienvenue/');
  }, [s.pret, s.sessionId, s.users, e]);
  return (
    <main className="min-h-dvh flex items-center justify-center fade-in">
      <Logo taille={64} />
    </main>
  );
}
export default Page;
