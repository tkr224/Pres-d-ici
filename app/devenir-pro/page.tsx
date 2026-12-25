// @ts-nocheck
'use client';
import { useGarde, Ecran, Entete, Bouton, Photo, Champ, CATEGORIES, ChampNombre, Case } from '@/components/ui';
import { useRouter } from 'next/navigation';
import { useEtat, demanderPro, uid, localiser } from '@/lib/store';
import { useState } from 'react';
import { HORAIRES_RAPIDES, ChoixHoraires } from '@/components/horaires';
import {
  HourglassIcon,
  CheckIcon,
  CameraIcon,
  TrashIcon,
  PlusIcon,
  MapPinIcon,
  ShieldCheckIcon,
  XIcon,
  IdentificationCardIcon,
  GiftIcon,
  ArrowRightIcon,
} from '@phosphor-icons/react';
import { Formules } from '@/components/formules';
function N(e) {
  return new Promise((s) => {
    let t = new Image();
    t.onload = () => {
      let e = document.createElement('canvas');
      let l = Math.min(1, 480 / t.width);
      e.width = t.width * l;
      e.height = t.height * l;
      e.getContext('2d').drawImage(t, 0, 0, e.width, e.height);
      s(e.toDataURL('image/jpeg', 0.7));
    };
    t.src = URL.createObjectURL(e);
  });
}
function Page() {
  let e = useGarde();
  useRouter();
  let s = useEtat().pros.find((s) => s.id === (e == null ? undefined : e.proId));
  let [etat1, setEtat1] = useState(0);
  let [etat2, setEtat2] = useState('');
  let [etat3, setEtat3] = useState('coiffure');
  let [etat4, setEtat4] = useState('');
  let [etat5, setEtat5] = useState([
    {
      id: 's1',
      nom: '',
      duree: 60,
      prix: 50000,
    },
  ]);
  let [etat6, setEtat6] = useState(true);
  let [etat7, setEtat7] = useState(false);
  let [etat8, setEtat8] = useState(20000);
  let [etat9, setEtat9] = useState([]);
  let [etat10, setEtat10] = useState([]);
  let [etat11, setEtat11] = useState((e == null ? undefined : e.tel) || '');
  let [etat12, setEtat12] = useState(null);
  let [etat13, setEtat13] = useState(HORAIRES_RAPIDES[0].h());
  let [etat14, setEtat14] = useState(false);
  let [etat15, setEtat15] = useState(null);
  let [etat16, setEtat16] = useState('');
  let [etat17, setEtat17] = useState(false);
  let [etat18, setEtat18] = useState('');
  if (s && s.statut !== 'refuse') {
    return (
      <Ecran>
        <Entete titre="Devenir pro" retour="/profil/" />
        <div className="flex flex-col items-center text-center gap-3 py-12">
          <span className="w-16 h-16 rounded-2xl bg-lime text-[#111114] flex items-center justify-center">
            <HourglassIcon size={30} weight="bold" />
          </span>
          <h1 className="text-2xl font-bold">{s.statut === 'valide' ? 'Ton profil pro est actif' : 'Demande en cours'}</h1>
          <p className="text-sm text-doux max-w-[280px]">
            {s.statut === 'valide'
              ? 'Gère tes demandes et ton agenda dans ton espace pro.'
              : 'L’équipe vérifie tes photos et tes infos. Tu seras prévenu dans les notifications.'}
          </p>
          <Bouton href={s.statut === 'valide' ? '/pro/' : '/accueil/'}>
            {s.statut === 'valide' ? 'Mon espace pro' : 'Retour à l’accueil'}
          </Bouton>
        </div>
      </Ecran>
    );
  }
  let el = async (e, s) => {
    let t = Array.from(e.target.files || []).slice(0, 6);
    let l = await Promise.all(t.map(N));
    s((e) => [...e, ...l].slice(0, 9));
  };
  let ea = (e, s, t) => (
    <div className="grid grid-cols-3 gap-2">
      {e.map((e, t) => (
        <button onClick={() => s((e) => e.filter((e, s) => s !== t))} aria-label="Retirer la photo" className="relative" key={t}>
          <Photo k={e} className="w-full h-24 rounded-xl" alt="Photo ajoutée" />
          <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-lime text-[#111114] flex items-center justify-center">
            <CheckIcon size={12} weight="bold" />
          </span>
        </button>
      ))}
      <label className="h-24 rounded-xl border-2 border-dashed border-ligne flex flex-col items-center justify-center gap-1 text-xs font-bold text-doux cursor-pointer">
        <CameraIcon size={22} weight="bold" />
        {t}
        <input type="file" accept="image/*" multiple={true} className="sr-only" onChange={(e) => el(e, s)} />
      </label>
    </div>
  );
  let er = [
    etat2.trim().length > 1,
    etat5.every((e) => e.nom.trim() && e.prix > 0 && e.duree >= 5) && (etat6 || etat7),
    etat13.some((e) => e.ouvert && e.debut < e.fin),
    etat9.length + etat10.length >= 3,
    etat11.replace(/\D/g, '').length >= 9 && etat14,
  ][etat1];
  let en = async () => {
    setEtat17(true);
    setEtat18('');
    let t = await demanderPro({
      nom: etat2.trim(),
      categorie: etat3,
      bio: etat4.trim(),
      services: etat5,
      salon: etat6,
      domicile: etat7,
      fraisDeplacement: etat7 ? etat8 : 0,
      photos: etat9.length ? etat9 : etat10.slice(0, 1),
      realisations: etat10.length ? etat10 : etat9,
      om: etat11,
      pieceFournie: !!etat12,
      piece: etat12,
      horaires: etat13,
      lat: (etat15 == null ? undefined : etat15.lat) ?? null,
      lng: (etat15 == null ? undefined : etat15.lng) ?? null,
    });
    setEtat17(false);
    if (t) {
      setEtat18(t);
    }
  };
  return (
    <Ecran>
      <Entete titre="Devenir pro" droite={<span className="text-[13px] font-bold text-doux">{etat1 + 1}/5</span>} />
      <div className="flex gap-1.5">
        {[0, 1, 2, 3, 4].map((e) => (
          <span className={`flex-1 h-1.5 rounded-full transition-colors duration-500 ${e <= etat1 ? 'bg-encre' : 'bg-ligne'}`} key={e} />
        ))}
      </div>
      <div className="flex flex-col gap-3 page-in" key={etat1}>
        {etat1 === 0 && (
          <>
            <h1 className="text-2xl font-bold">Ton activité</h1>
            <Champ
              label="Nom affiché (toi ou ton salon)"
              value={etat2}
              onChange={(e) => setEtat2(e.target.value)}
              placeholder="Barber 224"
            />
            <span className="text-[13px] font-semibold text-doux">Ton métier</span>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((e) => {
                let { id: id2, nom: nom2, Icone: Icone2 } = e;
                return (
                  <button
                    aria-pressed={etat3 === id2}
                    onClick={() => setEtat3(id2)}
                    className={`h-12 rounded-xl border flex items-center gap-2.5 px-3 font-bold text-sm ${etat3 === id2 ? 'bg-encre text-fond border-encre' : 'bg-surface border-ligne'}`}
                    key={id2}
                  >
                    <Icone2 size={19} weight="bold" />
                    {nom2}
                  </button>
                );
              })}
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-doux">En deux phrases</span>
              <textarea
                value={etat4}
                onChange={(e) => setEtat4(e.target.value)}
                className="h-20 p-3 rounded-xl border border-ligne bg-surface resize-none"
                placeholder="Ce que tu fais de mieux"
              />
            </label>
          </>
        )}
        {etat1 === 1 && (
          <>
            <h1 className="text-2xl font-bold">Tes services et tes prix</h1>
            {etat5.map((e, s) => (
              <div className="p-3 bg-surface border border-ligne rounded-xl flex flex-col gap-2" key={e.id}>
                <div className="flex gap-2 items-end">
                  <div className="flex-1">
                    <Champ
                      label="Service"
                      value={e.nom}
                      onChange={(e) =>
                        setEtat5(
                          etat5.map((t, l) =>
                            l === s
                              ? {
                                  ...t,
                                  nom: e.target.value,
                                }
                              : t,
                          ),
                        )
                      }
                      placeholder="Coupe + dégradé"
                    />
                  </div>
                  {etat5.length > 1 && (
                    <button
                      aria-label="Supprimer ce service"
                      onClick={() => setEtat5(etat5.filter((e, t) => t !== s))}
                      className="w-12 h-12 rounded-xl border border-ligne flex items-center justify-center"
                    >
                      <TrashIcon size={18} weight="bold" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <ChampNombre
                    label="Durée"
                    suffixe="min"
                    valeur={e.duree}
                    change={(e) =>
                      setEtat5(
                        etat5.map((t, l) =>
                          l === s
                            ? {
                                ...t,
                                duree: e,
                              }
                            : t,
                        ),
                      )
                    }
                  />
                  <ChampNombre
                    label="Prix"
                    suffixe="GNF"
                    valeur={e.prix}
                    change={(e) =>
                      setEtat5(
                        etat5.map((t, l) =>
                          l === s
                            ? {
                                ...t,
                                prix: e,
                              }
                            : t,
                        ),
                      )
                    }
                  />
                </div>
              </div>
            ))}
            <Bouton
              v="contour"
              onClick={() =>
                setEtat5([
                  ...etat5,
                  {
                    id: uid('s'),
                    nom: '',
                    duree: 60,
                    prix: 50000,
                  },
                ])
              }
              icone={<PlusIcon size={18} weight="bold" />}
            >
              Ajouter un service
            </Bouton>
            <Case checked={etat6} onChange={setEtat6}>
              Je reçois au salon
            </Case>
            <Case checked={etat7} onChange={setEtat7}>
              Je me déplace à domicile
            </Case>
          </>
        )}
        {etat1 === 2 && (
          <>
            <h1 className="text-2xl font-bold">Tes horaires</h1>
            <p className="text-sm text-doux">Les clients réservent seulement dans ces heures. Tu pourras changer plus tard.</p>
            <ChoixHoraires valeur={etat13} change={setEtat13} />
          </>
        )}
        {etat1 === 3 && (
          <>
            <h1 className="text-2xl font-bold">Montre ton travail</h1>
            <p className="text-sm text-doux">Les clients choisissent avec les photos. 3 minimum au total, prises par toi.</p>
            <span className="text-[13px] font-bold">Ton lieu</span>
            {ea(etat9, setEtat9, 'Ajouter')}
            <span className="text-[13px] font-bold">Tes réalisations</span>
            {ea(etat10, setEtat10, 'Ajouter')}
            <span className="text-[13px] font-bold">Où te trouver sur la carte</span>
            <Bouton
              v="contour"
              onClick={async () => {
                setEtat16('Recherche…');
                let e = await localiser();
                if (e) {
                  setEtat15(e);
                  setEtat16('Position enregistrée. Fais-le depuis ton salon pour être bien placé.');
                } else {
                  setEtat16('Position refusée. Tu pourras l’ajouter plus tard.');
                }
              }}
              icone={<MapPinIcon size={18} weight="bold" />}
            >
              {etat15 ? 'Position enregistrée' : 'Utiliser ma position actuelle'}
            </Bouton>
            {etat16 && <p className="text-xs text-doux">{etat16}</p>}
          </>
        )}
        {etat1 === 4 && (
          <>
            <h1 className="text-2xl font-bold">Pour être payé</h1>
            <Champ
              label="Numéro Orange Money"
              type="tel"
              inputMode="tel"
              value={etat11}
              onChange={(e) => setEtat11(e.target.value)}
              placeholder="6XX XX XX XX"
            />
            <div className="p-4 rounded-2xl bg-surface border border-ligne flex flex-col gap-3">
              <span className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-xl bg-lime text-[#111114] flex items-center justify-center">
                  <ShieldCheckIcon size={22} weight="bold" />
                </span>
                <span className="flex-1">
                  <b className="block">Badge « Vérifié »</b>
                  <span className="text-xs text-doux">Les clients font plus confiance aux pros vérifiés</span>
                </span>
                <span className="text-[11px] font-bold text-doux">Facultatif</span>
              </span>
              <p className="text-[13px] text-doux">
                Prends en photo ta carte d’identité ou ton passeport. Seule l’équipe la voit, jamais les clients.
              </p>
              {etat12 ? (
                <div className="flex items-center gap-3 p-2 rounded-xl bg-fond border border-ligne">
                  <img src={URL.createObjectURL(etat12)} alt="Ta pièce" className="w-16 h-11 rounded-lg object-cover" />
                  <span className="flex-1 text-sm font-semibold">Pièce ajoutée</span>
                  <button
                    aria-label="Retirer"
                    onClick={() => setEtat12(null)}
                    className="w-9 h-9 rounded-lg border border-ligne flex items-center justify-center"
                  >
                    <XIcon size={16} weight="bold" />
                  </button>
                </div>
              ) : (
                <label className="appui h-12 rounded-xl border-2 border-dashed border-ligne flex items-center justify-center gap-2 text-sm font-bold cursor-pointer">
                  <IdentificationCardIcon size={20} weight="bold" />
                  Photographier ma pièce
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="sr-only"
                    onChange={(e) => {
                      var s;
                      return setEtat12(((s = e.target.files) == null ? undefined : s[0]) || null);
                    }}
                  />
                </label>
              )}
              {!etat12 && <p className="text-xs text-doux">Tu peux aussi le faire plus tard dans « Ma fiche ».</p>}
            </div>
            <p className="text-[13px] font-bold mt-1">Les formules</p>
            <div className="p-3 rounded-xl bg-lime/25 border border-lime text-[13px] font-semibold flex items-center gap-2">
              <GiftIcon size={18} weight="bold" />
              Premiers inscrits : 2 mois Plus offerts
            </div>
            <Formules />
            <p className="text-xs text-doux">Tu commences en Solo, gratuit. Le paiement des formules arrive bientôt avec Orange Money.</p>
            <Case checked={etat14} onChange={setEtat14} sous="Pas de paiement hors de l’app, je scanne le QR à chaque RDV">
              J’accepte les règles des pros
            </Case>
          </>
        )}
      </div>
      {etat18 && (
        <p role="alert" className="text-sm text-alerte font-semibold">
          {etat18}
        </p>
      )}
      <Bouton
        className="mt-auto"
        v="encre"
        disabled={!er || etat17}
        onClick={() =>
          etat1 < 4
            ? (setEtat1(etat1 + 1),
              window.scrollTo({
                top: 0,
              }))
            : en()
        }
        icone={etat1 < 4 ? <ArrowRightIcon size={18} weight="bold" /> : undefined}
      >
        {etat1 < 4 ? 'Suivant' : etat17 ? 'Envoi…' : 'Envoyer ma demande'}
      </Bouton>
    </Ecran>
  );
}
export default Page;
