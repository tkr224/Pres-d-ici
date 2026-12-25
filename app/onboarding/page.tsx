'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeftIcon, ArrowRightIcon, BellRingingIcon, BriefcaseIcon, CheckIcon, CreditCardIcon, HandTapIcon, MapPinIcon, QrCodeIcon, WalletIcon, CalendarXIcon, UserMinusIcon, ShieldCheckIcon, ThumbsUpIcon } from '@phosphor-icons/react';
import { Bouton, CATEGORIES, Case, Interrupteur, Photo } from '@/components/ui';
import { localiser, modifierMoi, useEtat, useMoi, vibrer } from '@/lib/store';

const REGLES = [
  { I: QrCodeIcon, t: 'Je montre mon QR au pro en arrivant', s: 'C’est ce qui paie le pro. S’il est absent, je suis remboursé à 100 %.' },
  { I: CalendarXIcon, t: 'Annulation gratuite jusqu’à 24 h avant', s: 'Passé ce délai, c’est compté comme une absence.' },
  { I: UserMinusIcon, t: 'Si je rate mon RDV', s: '1re fois : remboursé à 100 % sur mon solde. Ensuite : 90 %.' },
  { I: WalletIcon, t: 'Un remboursement va sur mon solde', s: 'Je l’utilise pour un autre RDV. Il ne se retire pas en argent.' },
  { I: ShieldCheckIcon, t: 'Je ne paie jamais en dehors de l’app', s: 'Sinon je n’ai aucune protection.' },
];
const PARCOURS = [
  { I: HandTapIcon, t: 'Tu demandes', s: 'Un service, un jour, une heure' },
  { I: ThumbsUpIcon, t: 'Le pro accepte', s: 'Avant ça, tu ne paies rien' },
  { I: CreditCardIcon, t: 'Tu paies dans l’app', s: 'L’argent reste bloqué, le pro ne le touche pas' },
  { I: QrCodeIcon, t: 'Il scanne ton QR au RDV', s: 'C’est seulement là qu’il est payé' },
];
const PHOTO: Record<string, string> = { coiffure: 'coupe', tresses: 'tresses2', ongles: 'ongles1', visage: 'soins', maquillage: 'maquillage', spa: 'massage1', henne: 'henne' };
const NB = 6;

/** Le logo de l'app, avec quatre vraies photos dans ses quatre blocs. */
function Quartier() {
  return (
    <div className="ob-quartier relative aspect-square w-full max-w-[340px] mx-auto" aria-hidden="true">
      <div className="absolute inset-0 grid grid-cols-2 gap-3">
        {['tresses1', 'coupe', 'ongles1', 'salon1'].map((k) => <span className="ob-bloc block rounded-[32%] overflow-hidden bg-nuit" key={k}><Photo k={k} className="w-full h-full" alt="" /></span>)}
      </div>
      <span className="ob-point absolute left-1/2 top-1/2 w-[84px] h-[84px] rounded-full bg-lime text-[#111114] border-[12px] border-fond flex items-center justify-center"><MapPinIcon size={28} weight="fill" /></span>
    </div>
  );
}

export default function Page() {
  const router = useRouter();
  const moi: any = useMoi();
  const etat: any = useEtat();
  const [etape, setEtape] = useState(0);
  const [gouts, setGouts] = useState<string[]>([]);
  const [lues, setLues] = useState<boolean[]>(REGLES.map(() => false));
  const [conditions, setConditions] = useState(false);
  const [position, setPosition] = useState(false);
  const [notifs, setNotifs] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  const corps = useRef<HTMLDivElement>(null);
  const premier = useRef(true);
  // nouvelle étape : le lecteur d'écran et le clavier repartent du titre
  useEffect(() => { if (premier.current) { premier.current = false; return; } const h = corps.current?.querySelector('h1'); if (h) { h.tabIndex = -1; h.style.outline = 'none'; h.focus({ preventScroll: true }); } }, [etape]);
  useEffect(() => { if (etat.pret && !moi) router.replace('/bienvenue/'); }, [etat.pret, moi, router]);

  const cochees = lues.filter(Boolean).length + Number(conditions);
  const tout = cochees === REGLES.length + 1;
  const aller = (n: number) => { vibrer(8); setEtape(n); window.scrollTo(0, 0); };
  const finir = async (pro: boolean) => {
    setEnvoi(true);
    const e = await modifierMoi((u: any) => { u.onboarded = true; u.proPromoVu = true; u.interests = gouts; u.position = position; u.notifs = notifs; });
    if (e) { setEnvoi(false); setErreur('Pas enregistré. Vérifie ta connexion et réessaie.'); return; }
    router.replace(pro ? '/devenir-pro/' : '/accueil/');
  };
  const titre = 'text-[30px] leading-[1.1] font-bold';

  return (
    <main className="mx-auto w-full max-w-[440px] min-h-dvh px-5 pt-4 pb-6 flex flex-col">
      <header className="flex items-center gap-3 h-11">
        <button aria-label="Étape précédente" onClick={() => aller(etape - 1)} className={`w-11 h-11 -ml-2 flex items-center justify-center ${etape ? '' : 'invisible'}`}><ArrowLeftIcon size={20} weight="bold" /></button>
        <div className="flex-1 flex gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={NB} aria-valuenow={etape + 1} aria-label="Avancement">
          {Array.from({ length: NB }, (_, i) => <span key={i} className="flex-1 h-1.5 rounded-full bg-ligne overflow-hidden"><span className="block h-full bg-encre rounded-full origin-left transition-transform duration-500 ease-out" style={{ transform: `scaleX(${i <= etape ? 1 : 0})` }} /></span>)}
        </div>
        <button onClick={() => aller(3)} className={`h-11 px-1 text-sm font-semibold text-doux ${etape === 2 ? '' : 'invisible'}`}>Passer</button>
      </header>

      <div key={etape} ref={corps} className="flex-1 flex flex-col gap-4 pt-5 page-in">
        {etape === 0 && (
          <>
            <div className="flex-1 flex items-center"><Quartier /></div>
            <h1 className={titre}>{moi?.prenom ? `${moi.prenom}, ton` : 'Ton'} style se trouve près d’ici.</h1>
            <p className="text-doux">Coiffure, tresses, ongles, maquillage : les pros de ton quartier, leurs prix et leurs heures libres.</p>
          </>
        )}
        {etape === 1 && (
          <>
            <h1 className={titre}>Ton argent est protégé, du début à la fin.</h1>
            <ol className="ob-parcours flex-1 flex flex-col justify-center">
              {PARCOURS.map(({ I, t, s }, i) => (
                <li className="ob-etape relative flex gap-4 pb-7 last:pb-0" key={t}>
                  {i < PARCOURS.length - 1 && <span className="absolute left-[23px] top-12 bottom-0 w-0.5 bg-encre" aria-hidden="true" />}
                  <span className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${i === 2 ? 'bg-lime text-[#111114]' : 'bg-encre text-fond'}`}><I size={24} weight="bold" /></span>
                  <span className="pt-0.5"><b className="block text-[17px]">{t}</b><span className="text-sm text-doux">{s}</span></span>
                </li>
              ))}
            </ol>
          </>
        )}
        {etape === 2 && (
          <>
            <h1 className={titre}>Qu’est-ce qui te plaît ?</h1>
            <p className="text-doux">Ces pros passent en premier sur ton accueil.</p>
            <div className="grid grid-cols-2 gap-2.5">
              {(CATEGORIES as any[]).map(({ id, nom }, i) => {
                const on = gouts.includes(id);
                return (
                  <button key={id} aria-pressed={on} onClick={() => { vibrer(8); setGouts(on ? gouts.filter((x) => x !== id) : [...gouts, id]); }} className={`appui relative h-[104px] rounded-2xl overflow-hidden text-left ${i === 6 ? 'col-span-2' : ''} ${on ? 'ring-[3px] ring-encre ring-offset-2 ring-offset-fond' : ''}`}>
                    <Photo k={PHOTO[id]} className="absolute inset-0 w-full h-full" alt="" />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/10" />
                    <b className="absolute left-3 bottom-2.5 text-white text-[15px]">{nom}</b>
                    {on && <span className="absolute right-2.5 top-2.5 w-7 h-7 rounded-full bg-lime text-[#111114] flex items-center justify-center"><CheckIcon size={15} weight="bold" /></span>}
                  </button>
                );
              })}
            </div>
          </>
        )}
        {etape === 3 && (
          <>
            <h1 className={titre}>Les règles, vite lues.</h1>
            <p className="text-doux">Coche chaque règle pour continuer.</p>
            <div className="flex flex-col gap-2.5">
              {REGLES.map(({ t, s }, i) => <Case key={t} checked={lues[i]} onChange={(v: boolean) => { vibrer(8); setLues(lues.map((x, k) => (k === i ? v : x))); }} sous={s}>{t}</Case>)}
              <Case checked={conditions} onChange={setConditions} sous={undefined}>J’accepte les <a href="/legal/cgu/" target="_blank" className="underline">conditions</a> et la <a href="/legal/confidentialite/" target="_blank" className="underline">confidentialité</a></Case>
            </div>
          </>
        )}
        {etape === 4 && (
          <>
            <h1 className={titre}>Deux autorisations, si tu veux.</h1>
            <p className="text-doux">L’app marche aussi sans. Tu peux changer d’avis dans ton profil.</p>
            {[
              { I: MapPinIcon, t: 'Ta position', s: 'Pour te montrer les pros les plus proches', on: position, set: (v: boolean) => { setPosition(v); if (v) (localiser() as Promise<any>).then((p) => !p && setPosition(false)); } },
              { I: BellRingingIcon, t: 'Les notifications', s: 'Quand le pro accepte, tu as 30 min pour payer', on: notifs, set: (v: boolean) => { setNotifs(v); if (v && 'Notification' in window) Notification.requestPermission().then((x) => x !== 'granted' && setNotifs(false)).catch(() => setNotifs(false)); } },
            ].map(({ I, t, s, on, set }) => (
              <button role="switch" aria-checked={on} onClick={() => { vibrer(8); set(!on); }} className="flex gap-3.5 items-center p-4 bg-surface border border-ligne rounded-2xl text-left" key={t}>
                <span className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors duration-300 ${on ? 'bg-lime text-[#111114]' : 'bg-fond'}`}><I size={24} weight="bold" /></span>
                <span className="flex-1"><b className="block text-[15px]">{t}</b><span className="text-xs text-doux">{s}</span></span>
                <Interrupteur on={on} />
              </button>
            ))}
          </>
        )}
        {etape === 5 && (
          <>
            <div className="relative h-[36dvh] min-h-[200px] rounded-3xl overflow-hidden">
              <Photo k="salon2" className="w-full h-full" alt="" />
              <span className="absolute left-3 bottom-3 px-3 py-2 rounded-lg bg-lime text-[#111114] text-[13px] font-extrabold">Premiers inscrits : 2 mois Plus offerts</span>
            </div>
            <h1 className={titre}>Et toi, tu proposes un service ?</h1>
            <p className="text-doux">Ouvre ta boutique dans l’app : des clients près de chez toi, ton agenda, et 100 % de ton prix pour toi.</p>
          </>
        )}
      </div>

      <footer className="pt-6 flex flex-col gap-2 sticky bottom-0 pb-1 bg-gradient-to-t from-fond from-75% to-transparent">
        {etape < 3 && <Bouton v="encre" onClick={() => aller(etape + 1)} icone={<ArrowRightIcon size={18} weight="bold" />}>{etape === 2 && !gouts.length ? 'Tout m’intéresse' : 'Suivant'}</Bouton>}
        {etape === 3 && <Bouton v={tout ? 'lime' : 'encre'} disabled={!tout} onClick={() => aller(4)}>{tout ? 'C’est compris' : `${cochees} sur ${REGLES.length + 1} cochées`}</Bouton>}
        {etape === 4 && <Bouton v="encre" onClick={() => aller(5)}>Continuer</Bouton>}
        {etape === 5 && (
          <>
            {erreur && <p role="alert" className="text-sm font-semibold text-alerte text-center">{erreur}</p>}
            <Bouton disabled={envoi} onClick={() => finir(false)}>Voir les pros près de moi</Bouton>
            <Bouton v="contour" disabled={envoi} onClick={() => finir(true)} icone={<BriefcaseIcon size={18} weight="bold" />}>Ouvrir ma boutique</Bouton>
          </>
        )}
      </footer>
    </main>
  );
}
