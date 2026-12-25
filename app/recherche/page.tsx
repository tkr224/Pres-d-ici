// @ts-nocheck
'use client';
import { useGarde, Interrupteur, Ecran, CATEGORIES, Feuille, Bouton } from '@/components/ui';
import { useEtat, recherchesRecentes, distance, notePro, noterRecherche, vibrer, viderRecherches, gnf, localiser } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { useState, useRef, useEffect, useMemo } from 'react';
import { prixMin, estOuvert, CartePro } from '@/components/cartes-pro';
import {
  ArrowLeftIcon,
  MagnifyingGlassIcon,
  XIcon,
  SlidersHorizontalIcon,
  TrashIcon,
  ClockCounterClockwiseIcon,
} from '@phosphor-icons/react';
let p = [0, 50000, 100000, 200000];
let f = [0, 1, 3, 5, 10];
let g = (e) => e.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function Page() {
  let e = useGarde();
  let a = useEtat();
  let t = useRouter();
  let [etat1, setEtat1] = useState('');
  let [etat2, setEtat2] = useState([]);
  let [etat3, setEtat3] = useState(false);
  let [etat4, setEtat4] = useState([]);
  let [etat5, setEtat5] = useState('tous');
  let [etat6, setEtat6] = useState(0);
  let [etat7, setEtat7] = useState(0);
  let [etat8, setEtat8] = useState(false);
  let [etat9, setEtat9] = useState(false);
  let [etat10, setEtat10] = useState(false);
  let [etat11, setEtat11] = useState('proches');
  let O = useRef(null);
  useEffect(() => {
    setEtat2(recherchesRecentes());
    if (new URLSearchParams(location.search).get('filtres')) {
      setEtat3(true);
    } else {
      setTimeout(() => {
        var e;
        if ((e = O.current) == null) {
          return undefined;
        } else {
          return e.focus();
        }
      }, 250);
    }
  }, []);
  let T = etat4.length + +(etat5 !== 'tous') + +!!etat6 + +!!etat7 + +!!etat8 + +!!etat9 + +!!etat10;
  let _ = useMemo(() => {
    let t = g(etat1.trim());
    return a.pros
      .filter((a) => a.statut === 'valide' && !(e == null ? undefined : e.prosMasques.includes(a.id)))
      .filter((e) => !t || [e.nom, e.categorie, e.quartier, e.bio, ...e.services.map((e) => e.nom)].some((e) => g(e || '').includes(t)))
      .filter((e) => !etat4.length || etat4.includes(e.categorie))
      .filter((e) => etat5 === 'tous' || (etat5 === 'salon' ? e.salon : e.domicile))
      .filter((e) => !etat6 || (prixMin(e) > 0 && prixMin(e) <= etat6))
      .filter((e) => {
        return !etat7 || !a.ici || (distance(a.ici, e) ?? 999) <= etat7;
      })
      .filter((e) => !etat8 || estOuvert(e))
      .filter((e) => !etat9 || notePro(a, e.id).note >= 4)
      .filter((e) => !etat10 || e.verifie)
      .sort((e, t) => {
        if (etat11 === 'notes') {
          return notePro(a, t.id).note - notePro(a, e.id).note;
        } else if (etat11 === 'prix') {
          return (prixMin(e) || 9000000000) - (prixMin(t) || 9000000000);
        } else if (a.ici) {
          return (distance(a.ici, e) ?? 99) - (distance(a.ici, t) ?? 99);
        } else {
          return t.createdAt - e.createdAt;
        }
      });
  }, [a, e == null ? undefined : e.prosMasques, etat1, etat4, etat5, etat6, etat7, etat8, etat9, etat10, etat11]);
  let I = function () {
    var e;
    let a = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : etat1;
    noterRecherche(a);
    setEtat2(recherchesRecentes());
    if ((e = O.current) != null) {
      e.blur();
    }
  };
  let P = () => {
    setEtat4([]);
    setEtat5('tous');
    setEtat6(0);
    setEtat7(0);
    setEtat8(false);
    setEtat9(false);
    setEtat10(false);
  };
  let J = (e, a, t) => (
    <button
      aria-pressed={e}
      onClick={() => {
        vibrer(8);
        t();
      }}
      className={`appui h-9 px-3.5 rounded-full text-sm font-bold border transition-colors duration-200 ${e ? 'bg-encre text-fond border-encre' : 'bg-surface border-ligne'}`}
      key={a}
    >
      {a}
    </button>
  );
  let X = (e, a, t) => (
    <button
      onClick={() => {
        vibrer(8);
        t();
      }}
      className="appui w-full flex items-center justify-between py-3 border-b border-ligne last:border-0 text-[15px] font-semibold"
    >
      {e}
      <Interrupteur on={a} />
    </button>
  );
  return (
    <Ecran nav={true} large="large">
      <div className="flex gap-2 items-center">
        <button
          aria-label="Retour"
          onClick={() => t.back()}
          className="appui w-11 h-11 shrink-0 rounded-full bg-surface border border-ligne flex items-center justify-center"
        >
          <ArrowLeftIcon size={20} weight="bold" />
        </button>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            I();
          }}
          className="flex-1 h-12 flex items-center gap-2 px-4 bg-surface border border-ligne rounded-full focus-within:border-encre transition-colors"
        >
          <MagnifyingGlassIcon size={19} weight="bold" className="text-doux" />
          <input
            ref={O}
            value={etat1}
            onChange={(e) => setEtat1(e.target.value)}
            onBlur={() => etat1.trim() && I()}
            enterKeyHint="search"
            placeholder="Tresses, barbier, ongles…"
            aria-label="Rechercher"
            className="flex-1 min-w-0 bg-transparent text-[15px] outline-none"
          />
          {etat1 && (
            <button
              type="button"
              aria-label="Effacer"
              onClick={() => {
                var e;
                setEtat1('');
                if ((e = O.current) != null) {
                  e.focus();
                }
              }}
              className="text-doux"
            >
              <XIcon size={17} weight="bold" />
            </button>
          )}
        </form>
        <button
          aria-label={`Filtres${T ? `, ${T} actifs` : ''}`}
          onClick={() => setEtat3(true)}
          className="appui relative w-12 h-12 shrink-0 rounded-full bg-encre text-fond flex items-center justify-center"
        >
          <SlidersHorizontalIcon size={20} weight="bold" />
          {T > 0 && (
            <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-lime text-[#111114] text-[11px] font-extrabold flex items-center justify-center">
              {T}
            </span>
          )}
        </button>
      </div>
      {!etat1 && etat2.length > 0 && (
        <div className="flex flex-col gap-2 fade-in">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-doux">Récemment</h2>
            <button
              onClick={() => {
                viderRecherches();
                setEtat2([]);
              }}
              className="text-xs font-bold text-doux flex items-center gap-1"
            >
              <TrashIcon size={13} weight="bold" />
              Effacer
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {etat2.map((e) => (
              <button
                onClick={() => {
                  setEtat1(e);
                  I(e);
                }}
                className="appui h-9 px-3 rounded-full bg-surface border border-ligne text-sm font-semibold flex items-center gap-1.5"
                key={e}
              >
                <ClockCounterClockwiseIcon size={14} weight="bold" className="text-doux" />
                {e}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
        {J(etat8, 'Ouvert maintenant', () => setEtat8(!etat8))}
        {J(etat9, '4★ et plus', () => setEtat9(!etat9))}
        {J(etat5 === 'domicile', 'À domicile', () => setEtat5(etat5 === 'domicile' ? 'tous' : 'domicile'))}
        {J(etat10, 'Vérifiés', () => setEtat10(!etat10))}
        {CATEGORIES.map((e) =>
          J(etat4.includes(e.id), e.nom, () => setEtat4(etat4.includes(e.id) ? etat4.filter((a) => a !== e.id) : [...etat4, e.id])),
        )}
      </div>
      <div className="flex justify-between items-center">
        <span className="text-sm font-bold">
          {_.length} résultat{_.length > 1 ? 's' : ''}
        </span>
        <select
          value={etat11}
          onChange={(e) => setEtat11(e.target.value)}
          aria-label="Trier"
          className="h-9 px-3 rounded-lg bg-surface border border-ligne text-sm font-bold"
        >
          <option value="proches">Les plus proches</option>
          <option value="notes">Les mieux notés</option>
          <option value="prix">Les moins chers</option>
        </select>
      </div>
      {_.length ? (
        <div
          className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 cascade"
          onClick={() => etat1.trim() && I()}
          key={`${etat1}${T}${etat11}`}
        >
          {_.map((e) => (
            <CartePro p={e} key={e.id} />
          ))}
        </div>
      ) : (
        <div className="text-center py-10 fade-in">
          <b className="block">Rien trouvé</b>
          <p className="text-sm text-doux mt-1">Essaie un autre mot ou retire des filtres.</p>
          {T > 0 && (
            <button onClick={P} className="mt-3 text-sm font-bold underline">
              Retirer les filtres
            </button>
          )}
        </div>
      )}
      <Feuille ouvert={etat3} fermer={() => setEtat3(false)} titre="Filtres">
        <div className="flex flex-col gap-5">
          <section>
            <h3 className="text-sm font-bold mb-2">Où</h3>
            <div className="flex gap-2">
              {['tous', 'salon', 'domicile'].map((e) =>
                J(etat5 === e, e === 'tous' ? 'Partout' : e === 'salon' ? 'Au salon' : 'À domicile', () => setEtat5(e)),
              )}
            </div>
          </section>
          <section>
            <h3 className="text-sm font-bold mb-2">Catégories</h3>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((e) =>
                J(etat4.includes(e.id), e.nom, () => setEtat4(etat4.includes(e.id) ? etat4.filter((a) => a !== e.id) : [...etat4, e.id])),
              )}
            </div>
          </section>
          <section>
            <h3 className="text-sm font-bold mb-2">Prix de départ</h3>
            <div className="flex flex-wrap gap-2">{p.map((e) => J(etat6 === e, e ? `≤ ${gnf(e)}` : 'Tous', () => setEtat6(e)))}</div>
          </section>
          <section>
            <h3 className="text-sm font-bold mb-2">Distance</h3>
            {a.ici ? (
              <div className="flex flex-wrap gap-2">{f.map((e) => J(etat7 === e, e ? `${e} km` : 'Toutes', () => setEtat7(e)))}</div>
            ) : (
              <button onClick={() => localiser()} className="appui h-10 px-4 rounded-xl bg-surface border border-ligne text-sm font-bold">
                Activer ma position
              </button>
            )}
          </section>
          <section className="bg-surface border border-ligne rounded-2xl px-3.5">
            {X('Ouvert maintenant', etat8, () => setEtat8(!etat8))}
            {X('4 étoiles et plus', etat9, () => setEtat9(!etat9))}
            {X('Pros vérifiés seulement', etat10, () => setEtat10(!etat10))}
          </section>
          <div className="grid grid-cols-2 gap-2">
            <Bouton v="contour" onClick={P}>
              Tout retirer
            </Bouton>
            <Bouton onClick={() => setEtat3(false)}>
              Voir {_.length} pro{_.length > 1 ? 's' : ''}
            </Bouton>
          </div>
        </div>
      </Feuille>
    </Ecran>
  );
}
export default Page;
