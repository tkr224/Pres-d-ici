import type { Metadata, Viewport } from 'next';
import './polices.css';
import '@fontsource/figtree/400.css';
import '@fontsource/figtree/600.css';
import '@fontsource/figtree/700.css';
import '@fontsource/figtree/800.css';
import './globals.css';
import { Intro } from '@/components/intro';
import { Theme, BarreDuBas, BarreLaterale, Cookies, HorsLigne, InviteInstall, ToastNotif, BoutonStory } from '@/components/chrome';

const COURT = 'Trouve et réserve des services près de chez toi. Coiffure, tresses, ongles, maquillage…';

export const metadata: Metadata = {
  metadataBase: new URL('https://pres-dici.vercel.app'),
  title: 'Près d’ici · Réserve des services près de chez toi',
  description: 'Trouve et réserve des services près de chez toi : coiffure, tresses, ongles, maquillage…',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Près d’ici', statusBarStyle: 'default' },
  openGraph: { title: 'Près d’ici', description: COURT, locale: 'fr_FR', type: 'website', images: [{ url: '/og.png', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title: 'Près d’ici', description: COURT, images: ['/og.png'] },
  icons: { icon: '/icons/favicon.svg', apple: '/icons/apple-touch-icon.png' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#F6F6F3' };

// Avant l'affichage : évite l'éclair blanc en mode sombre et la double intro
const AVANT = `try{if(sessionStorage.getItem('presdici:intro'))document.documentElement.classList.add('intro-vue');if(localStorage.getItem('presdici:theme')==='sombre')document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: AVANT }} />
      </head>
      <body>
        <Intro />
        <Theme />
        {children}
        <BarreDuBas />
        <BarreLaterale />
        <Cookies />
        <HorsLigne />
        <InviteInstall />
        <ToastNotif />
        <BoutonStory />
      </body>
    </html>
  );
}
