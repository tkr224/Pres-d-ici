// @ts-nocheck
'use client';
import { useGarde, Ecran, Photo, nomCategorie } from '@/components/ui';
import {
  useEtat,
  statsPro,
  clientsRdv,
  notePro,
  storiesActives,
  planEffectif,
  estBooste,
  horairesParDefaut,
  NOM_FORMULE,
  dateCourte,
  boostOffert,
  vibrer,
  gnf,
  PRIX_BOOST,
  heure,
  repondreRdv,
  annulerRdv,
} from '@/lib/store';
import { useState, useEffect } from 'react';
import {
  ArrowLeftIcon,
  StorefrontIcon,
  TagIcon,
  ClockIcon,
  PencilSimpleIcon,
  PlusCircleIcon,
  UsersIcon,
  UsersThreeIcon,
  WalletIcon,
  ScanIcon,
  CaretRightIcon,
  SealCheckIcon,
  EyeIcon,
  RocketIcon,
  LockKeyIcon,
  XIcon,
  CalendarBlankIcon,
  PhoneIcon,
} from '@phosphor-icons/react';
import { Bulle } from '@/components/astuces';
import { Formules } from '@/components/formules';
import { attribuerRdv, equipeActive } from '@/lib/rdv';
import Link from 'next/link';
function Page() {
  let e = useGarde('pro');
  let t = useEtat();
  let s = t.pros.find((t) => t.id === (e == null ? undefined : e.proId));
  let [etat1, setEtat1] = useState('demandes');
  let [etat2, setEtat2] = useState(null);
  let [etat3, setEtat3] = useState(true);
  let [etat4, setEtat4] = useState(7);
  let [etat5, setEtat5] = useState('');
  let [etat6, setEtat6] = useState({});
  let [etat7, setEtat7] = useState('');
  let [filtre, setFiltre] = useState('');
  useEffect(() => {
    if ((s == null ? undefined : s.statut) === 'valide') {
      statsPro(s.id, etat4).then(setEtat2);
    }
  }, [s == null ? undefined : s.id, s == null ? undefined : s.statut, etat4]);
  useEffect(() => {
    if ((s == null ? undefined : s.statut) === 'valide') {
      clientsRdv().then(setEtat6);
    }
  }, [s == null ? undefined : s.id, s == null ? undefined : s.statut, t.rdvs.map((e) => e.id + e.statut).join()]);
  useEffect(() => {
    try {
      setEtat3(!localStorage.getItem('presdici:pro-info'));
      if (location.search.includes('agenda')) {
        setEtat1('agenda');
      }
    } catch (e) {}
  }, []);
  if (!s) {
    return <Ecran>{null}</Ecran>;
  }
  if (s.statut !== 'valide') {
    return (
      <Ecran>
        <Link href="/profil/" className="w-11 h-11 rounded-full bg-surface border border-ligne flex items-center justify-center">
          <ArrowLeftIcon size={20} weight="bold" />
        </Link>
        <p className="text-sm text-doux">
          {s.statut === 'en_attente'
            ? 'Ton profil est en cours de vérification par l’équipe.'
            : 'Ton profil pro n’est pas actif. Contacte l’équipe.'}
        </p>
      </Ecran>
    );
  }
  let F = t.rdvs.filter((e) => e.proId === s.id);
  let M = F.filter((e) => e.statut === 'en_attente' && e.debut > Date.now()).sort((e, t) => e.debut - t.debut);
  let J = (e) => {
    return e.serviceNom || s.services.find((t) => t.id === e.serviceId)?.nom || 'Service';
  };
  let W = new Date();
  W.setHours(0, 0, 0, 0);
  let B = F.filter((e) => (e.statut === 'confirme' || (e.statut === 'a_payer' && e.payerAvant > Date.now())) && e.debut >= W.getTime()).sort((e, t) => e.debut - t.debut);
  let agenda = B.filter((e) => !filtre || e.membreId === filtre);
  let G = B.filter((e) => e.debut < W.getTime() + 86400000);
  let { note: note2 } = notePro(t, s.id);
  let U = storiesActives(t, s.id).length;
  let X = s.fondateur && s.planJusqua && s.planJusqua > Date.now();
  let Y = planEffectif(s);
  let K = estBooste(s);
  let H = [
    {
      ok: s.photos.length + s.realisations.length >= 3,
      t: 'Ajoute au moins 3 photos',
      h: '/pro-infos/',
    },
    {
      ok: !!s.banniere,
      t: 'Ajoute une bannière',
      h: '/pro-fiche/',
    },
    {
      ok: (s.bio || '').length > 20,
      t: 'Écris ta bio',
      h: '/pro-fiche/',
    },
    {
      ok: JSON.stringify(s.horaires) !== JSON.stringify(horairesParDefaut()),
      t: 'Règle tes horaires',
      h: '/pro-horaires/',
    },
    {
      ok: s.lat != null,
      t: 'Place-toi sur la carte',
      h: '/pro-fiche/',
    },
    {
      ok: !!s.liens.instagram || !!s.liens.tiktok || !!s.liens.whatsapp,
      t: 'Ajoute tes liens',
      h: '/pro-fiche/',
    },
    {
      ok: U > 0,
      t: 'Poste une story',
      h: '/pro-stories/',
    },
    {
      ok: s.pieceFournie || s.verifie,
      t: 'Fais vérifier ton identité',
      h: '/pro-fiche/',
    },
  ];
  let $ = Math.round((H.filter((e) => e.ok).length / H.length) * 100);
  let Z = H.find((e) => !e.ok);
  let monEquipe = equipeActive(t.equipe, s);
  // donner un RDV à quelqu'un d'autre : le serveur vérifie que la personne est libre
  let choisirQui = (e) =>
    monEquipe.length > 0 && (
      <label className="flex items-center gap-2 text-xs font-bold mt-1">
        Avec
        <select
          value={monEquipe.some((m) => m.id === e.membreId) ? e.membreId : ''}
          onChange={async (x) => setEtat7((await attribuerRdv(e.id, x.target.value)) || '')}
          className="h-11 min-w-0 flex-1 px-2 rounded-lg bg-fond border border-trait text-sm font-bold"
        >
          <option value="" disabled>
            Choisis qui
          </option>
          {monEquipe.map((m) => (
            <option value={m.id} key={m.id}>
              {m.nom}
            </option>
          ))}
        </select>
      </label>
    );
  let mesVersements = t.versements.filter((v) => v.proId === s.id);
  let aVerser = t.versements.filter((v) => v.proId === s.id && v.statut === 'a_verser').reduce((n, v) => n + v.montant, 0);
  let ee = [
    {
      I: StorefrontIcon,
      t: 'Infos et photos',
      s: 'Nom, métier, quartier, Orange Money, photos',
      h: '/pro-infos/',
    },
    {
      I: TagIcon,
      t: 'Services et prix',
      s: `${s.services.length} service${s.services.length > 1 ? 's' : ''} · salon ou domicile`,
      h: '/pro-services/',
    },
    {
      I: ClockIcon,
      t: 'Horaires',
      s: 'Jours, heures, pause, congés',
      h: '/pro-horaires/',
    },
    {
      I: UsersThreeIcon,
      t: 'Mon équipe',
      s: monEquipe.length ? `${monEquipe.length} personne${monEquipe.length > 1 ? 's' : ''} · chacun son agenda` : 'Plusieurs RDV à la même heure',
      h: '/pro-equipe/',
    },
    {
      I: PencilSimpleIcon,
      t: 'Fiche publique',
      s: 'Bannière, bio, liens, position, identité',
      h: '/pro-fiche/',
    },
  ];
  let et = [
    {
      I: PlusCircleIcon,
      t: 'Gérer mes stories',
      s: U ? `${U} en ligne · vues, cœurs, à la une` : 'Poste avec le bouton + en bas à droite',
      h: '/pro-stories/',
    },
    {
      I: UsersIcon,
      t: 'Abonnés',
      s: etat2 ? `${etat2.abonnes} abonné${etat2.abonnes > 1 ? 's' : ''}` : 'Qui te suit',
      h: '/pro-abonnes/',
    },
    {
      I: ScanIcon,
      t: 'Scanner un QR',
      s: 'À chaque rendez-vous, pour être payé',
      h: '/pro-scan/',
    },
  ];
  let _Component = (e) => {
    let { titre: titre2, l: l2 } = e;
    return (
      <div className="flex flex-col gap-1.5">
        <span className="text-[12px] font-extrabold uppercase tracking-wider text-doux px-1">{titre2}</span>
        <div className="bg-surface border border-ligne rounded-2xl overflow-hidden">
          {l2.map((e) => {
            let { I: I2, t: t2, s: s2, h: h2 } = e;
            return (
              <Link
                href={h2}
                className="appui flex items-center gap-3 px-3.5 py-3 border-b border-ligne last:border-0 hover:bg-fond transition-colors"
                key={t2}
              >
                <span className="w-10 h-10 rounded-xl bg-fond border border-ligne flex items-center justify-center shrink-0">
                  <I2 size={20} weight="bold" />
                </span>
                <span className="flex-1 min-w-0">
                  <b className="block text-[15px]">{t2}</b>
                  <span className="block text-xs text-doux truncate">{s2}</span>
                </span>
                <CaretRightIcon size={16} weight="bold" className="text-doux" />
              </Link>
            );
          })}
        </div>
      </div>
    );
  };
  return (
    <Ecran large="large">
      <div className="relative rounded-3xl overflow-hidden bg-nuit text-[#F4F4F5]">
        {(s.banniere || s.photos[0]) && (
          <Photo k={s.banniere || s.photos[0]} className="absolute inset-0 w-full h-full opacity-35" alt="" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#111114] via-[#111114]/70 to-transparent" />
        <div className="relative p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Link
              href="/profil/"
              aria-label="Retour"
              className="w-10 h-10 rounded-full bg-white/15 backdrop-blur flex items-center justify-center"
            >
              <ArrowLeftIcon size={18} weight="bold" />
            </Link>
            <span className="px-2.5 py-1.5 rounded-md bg-lime text-[#111114] text-[11px] font-extrabold uppercase">
              {NOM_FORMULE[Y]}
              {X ? ' · offert' : ''}
            </span>
          </div>
          <div className="flex items-center gap-3 mt-6">
            {s.photos[0] ? (
              <Photo k={s.photos[0]} className="w-16 h-16 rounded-2xl border-2 border-white/20" alt={s.nom} />
            ) : (
              <span className="w-16 h-16 rounded-2xl bg-white/10" />
            )}
            <span className="flex-1 min-w-0">
              <b className="titre text-xl flex items-center gap-1.5">
                <span className="truncate">{s.nom}</span>
                {s.verifie && <SealCheckIcon size={18} weight="fill" className="text-lime shrink-0" />}
              </b>
              <span className="text-[13px] text-[#A1A1AA]">
                {nomCategorie(s.categorie)} · {s.quartier || 'Quartier ?'} · {note2 ? `${String(note2).replace('.', ',')} ★` : 'Nouveau'}
              </span>
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Bulle
              id="pro-modifier"
              texte="Change ici ton nom, tes photos, ton métier et ton numéro Orange Money."
              alignement="gauche"
              className="block"
            >
              <Link
                href="/pro-infos/"
                className="appui w-full h-11 rounded-xl bg-lime text-[#111114] text-sm font-bold flex items-center justify-center gap-2"
              >
                <PencilSimpleIcon size={17} weight="bold" />
                Modifier
              </Link>
            </Bulle>
            <Link
              href={`/fiche/?id=${s.id}`}
              className="appui h-11 rounded-xl bg-white/15 backdrop-blur text-sm font-bold flex items-center justify-center gap-2"
            >
              <EyeIcon size={17} weight="bold" />
              Voir ma fiche
            </Link>
          </div>
        </div>
      </div>
      <div className="bg-surface border border-ligne rounded-2xl p-3">
        <div className="flex items-center justify-between px-1 mb-2">
          <b className="text-sm">{etat4 === 7 ? 'Cette semaine' : 'Ce mois'}</b>
          <span className="flex p-0.5 rounded-lg bg-fond border border-ligne">
            {[7, 30].map((e) => (
              <button
                disabled={e === 30 && Y === 'gratuit'}
                onClick={() => setEtat4(e)}
                className={`h-7 px-2.5 rounded-md text-[11px] font-bold ${etat4 === e ? 'bg-encre text-fond' : 'text-doux'} disabled:opacity-40`}
                key={e}
              >
                {e} j{e === 30 && Y === 'gratuit' ? ' · Plus' : ''}
              </button>
            ))}
          </span>
        </div>
        <div className="grid grid-cols-4 divide-x divide-ligne">
          {[
            {
              n: etat2 == null ? undefined : etat2.vues,
              t: 'Visites',
            },
            {
              n: etat2 == null ? undefined : etat2.clics,
              t: 'Clics Réserver',
            },
            {
              n: etat2 == null ? undefined : etat2.nouveaux,
              t: 'Abonnés +',
            },
            {
              n: etat2 == null ? undefined : etat2.vues_stories,
              t: 'Vues stories',
            },
          ].map((e) => {
            return (
              <div className="text-center px-1" key={e.t}>
                <b className="titre block text-2xl">{e.n ?? '·'}</b>
                <span className="text-[11px] text-doux leading-tight block">{e.t}</span>
              </div>
            );
          })}
        </div>
      </div>
      {Z && (
        <Link href={Z.h} className="appui flex items-center gap-3 p-3.5 rounded-2xl border border-lime bg-lime/15">
          <span className="relative w-11 h-11 shrink-0">
            <svg viewBox="0 0 36 36" className="w-11 h-11 -rotate-90">
              <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="4" />
              <circle
                cx="18"
                cy="18"
                r="15"
                fill="none"
                stroke="#9BC53D"
                strokeWidth="4"
                strokeDasharray={`${$ * 0.942} 100`}
                strokeLinecap="round"
              />
            </svg>
            <b className="absolute inset-0 flex items-center justify-center text-[11px]">{$}%</b>
          </span>
          <span className="flex-1 min-w-0">
            <b className="block text-sm">Profil complet à {$} %</b>
            <span className="text-xs text-doux">Prochaine étape : {Z.t}</span>
          </span>
          <CaretRightIcon size={16} weight="bold" />
        </Link>
      )}
      <div className="lg:grid lg:grid-cols-2 lg:gap-6 flex flex-col gap-4">
        <div className="flex flex-col gap-4">
          <_Component titre="Ma boutique" l={ee} />
          <_Component titre="Mes clients" l={et} />
          <div className="flex flex-col gap-1.5">
            <span className="text-[12px] font-extrabold uppercase tracking-wider text-doux px-1">Booster ma fiche</span>
            <div className={`p-4 rounded-2xl border flex flex-col gap-2.5 ${K ? 'bg-lime/20 border-lime' : 'bg-surface border-ligne'}`}>
              <span className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-lime text-[#111114] flex items-center justify-center shrink-0">
                  <RocketIcon size={20} weight="bold" />
                </span>
                <span className="flex-1">
                  <b className="block text-[15px]">
                    {K ? `Boosté jusqu’au ${dateCourte(s.miseEnAvantJusqua)}` : 'Passe devant pendant 7 jours'}
                  </b>
                  <span className="text-xs text-doux">
                    En tête des suggestions avec l’étiquette « Sponsorisé », et en haut de la liste des pros.
                  </span>
                </span>
              </span>
              {Y === 'salon' && (
                <button
                  onClick={async () => {
                    setEtat5('…');
                    let e = await boostOffert(s.id);
                    vibrer();
                    setEtat5(e || 'Boost activé pour 7 jours !');
                  }}
                  className="appui h-11 rounded-xl bg-encre text-fond text-sm font-bold"
                >
                  Utiliser mon boost offert du mois
                </button>
              )}
              <span className="h-11 rounded-xl border border-ligne flex items-center justify-center text-sm font-bold text-doux">
                {gnf(PRIX_BOOST)} · paiement bientôt
              </span>
              {etat5 && <p className="text-xs font-semibold text-center">{etat5}</p>}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2.5">
          {etat3 && (
            <div className="flex gap-2.5 p-3 rounded-xl bg-surface border border-ligne">
              <LockKeyIcon size={18} weight="bold" className="shrink-0 mt-0.5" />
              <span className="flex-1 text-[13px] text-doux">
                Les réservations s’ouvrent bientôt avec Orange Money. Les clients voient déjà ta fiche.
              </span>
              <button
                aria-label="Masquer"
                onClick={() => {
                  setEtat3(false);
                  try {
                    localStorage.setItem('presdici:pro-info', '1');
                  } catch (e) {}
                }}
                className="text-doux"
              >
                <XIcon size={14} weight="bold" />
              </button>
            </div>
          )}
          {mesVersements.length > 0 && (
            <details className="rounded-2xl bg-nuit text-[#F4F4F5] sur-nuit">
              <summary className="flex items-center gap-3 p-3.5 cursor-pointer list-none">
                <WalletIcon size={22} weight="fill" className="text-lime shrink-0" />
                <span className="flex-1">
                  <b className="block text-[15px]">{aVerser ? gnf(aVerser) : 'Tout est payé'}</b>
                  <span className="text-xs text-[#A1A1AA]">{aVerser ? 'Bientôt envoyés sur ton Orange Money' : 'Rien en attente'}</span>
                </span>
                <span className="text-xs font-bold underline underline-offset-2">Détail</span>
              </summary>
              <ul className="px-3.5 pb-3 text-[13px]">
                {mesVersements.slice(0, 20).map((v) => (
                  <li className="flex justify-between gap-3 py-2 border-t border-white/10" key={v.id}>
                    <span>
                      {dateCourte(v.at)}
                      <span className="block text-xs text-[#A1A1AA]">{v.statut === 'verse' ? `Envoyé le ${dateCourte(v.verseLe)} · ${v.reference}` : 'En attente'}</span>
                    </span>
                    <b>{gnf(v.montant)}</b>
                  </li>
                ))}
              </ul>
            </details>
          )}
          <div className="flex items-baseline justify-between px-1">
            <span className="text-[12px] font-extrabold uppercase tracking-wider text-doux">Rendez-vous</span>
            <span className="text-xs text-doux">{G.length} aujourd’hui</span>
          </div>
          <div className="flex p-1 bg-surface border border-ligne rounded-xl">
            {['demandes', 'agenda'].map((e) => (
              <button
                aria-pressed={etat1 === e}
                onClick={() => setEtat1(e)}
                className={`flex-1 h-9 rounded-lg text-sm font-bold capitalize transition-colors ${etat1 === e ? 'bg-encre text-fond' : 'text-doux'}`}
                key={e}
              >
                {e}
                {e === 'demandes' && M.length > 0 && ` (${M.length})`}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2 page-in" key={etat1}>
            {etat7 && (
              <p role="alert" className="text-sm font-semibold text-alerte">
                {etat7}
              </p>
            )}
            {etat1 === 'demandes' &&
              (M.length ? (
                M.map((e) => {
                  var t;
                  var s;
                  var i;
                  var l;
                  var n;
                  return (
                    <div className="p-3.5 bg-surface border border-ligne rounded-2xl flex flex-col gap-3" key={e.id}>
                      <div className="flex items-center gap-3">
                        {((t = etat6[e.id]) == null ? undefined : t.photo) ? (
                          <img src={etat6[e.id].photo} alt="" className="w-11 h-11 rounded-full object-cover" />
                        ) : (
                          <span className="w-11 h-11 rounded-full bg-lime text-[#111114] font-bold flex items-center justify-center">
                            {(((s = etat6[e.id]) == null ? undefined : s.prenom) || '?')[0]}
                          </span>
                        )}
                        <span className="flex-1 min-w-0">
                          <b className="block text-[15px] truncate">
                            {((i = etat6[e.id]) == null ? undefined : i.prenom) || 'Client'} · {J(e)}
                          </b>
                          <span className="text-xs text-doux flex items-center gap-1.5">
                            <CalendarBlankIcon size={13} weight="bold" />
                            {dateCourte(e.debut)} · {heure(e.debut)} ·{' '}
                            {e.lieu === 'domicile' ? `chez lui : ${e.adresse?.split(' · ')[0]}` : 'au salon'}
                          </span>
                        </span>
                        <b className="text-sm whitespace-nowrap">{gnf(e.prix + e.deplacement)}</b>
                      </div>
                      {e.note && <p className="text-[13px] p-2.5 rounded-xl bg-fond border border-ligne">« {e.note} »</p>}
                      {((n = e.adresse) == null ? undefined : n.includes('maps.google')) && (
                        <a href={e.adresse.split(' · ').pop()} target="_blank" rel="noreferrer" className="text-xs font-bold underline">
                          Voir sa position sur la carte
                        </a>
                      )}
                      {choisirQui(e)}
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={async () => {
                            setEtat7('');
                            let t = await repondreRdv(e.id, false);
                            vibrer();
                            if (t) {
                              setEtat7(t);
                            }
                          }}
                          className="appui h-11 rounded-xl border border-ligne text-sm font-bold"
                        >
                          Refuser
                        </button>
                        <button
                          onClick={async () => {
                            setEtat7('');
                            let t = await repondreRdv(e.id, true);
                            vibrer([10, 40, 10]);
                            if (t) {
                              setEtat7(t);
                            }
                          }}
                          className="appui h-11 rounded-xl bg-lime text-[#111114] text-sm font-bold"
                        >
                          Accepter
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-8 flex flex-col items-center gap-2 text-center">
                  <CalendarBlankIcon size={28} weight="bold" className="text-doux" />
                  <p className="text-sm text-doux">
                    Aucune demande pour l’instant.
                    <br />
                    Poste une story pour te faire voir.
                  </p>
                </div>
              ))}
            {etat1 === 'agenda' && monEquipe.length > 1 && (
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar" role="group" aria-label="Agenda de">
                {[{ id: '', nom: 'Toute l’équipe' }, ...monEquipe].map((m) => (
                  <button key={m.id} aria-pressed={filtre === m.id} onClick={() => setFiltre(m.id)} className={`shrink-0 h-11 px-3.5 rounded-xl border text-sm font-bold ${filtre === m.id ? 'bg-encre text-fond border-encre' : 'bg-surface border-ligne'}`}>
                    {m.nom}
                  </button>
                ))}
              </div>
            )}
            {etat1 === 'agenda' &&
              (agenda.length ? (
                agenda.map((e) => {
                  var t;
                  var s;
                  return (
                    <div className="flex gap-3 items-center p-3 bg-surface border border-ligne rounded-xl" key={e.id}>
                      <span className="w-14 text-center">
                        <b className="block text-sm">{heure(e.debut)}</b>
                        <span className="text-[11px] text-doux">{dateCourte(e.debut)}</span>
                      </span>
                      <span className="flex-1 min-w-0">
                        <b className="block text-sm truncate">
                          {((t = etat6[e.id]) == null ? undefined : t.prenom) || 'Client'} · {J(e)}
                        </b>
                        <span className="text-xs text-doux truncate block">
                          {e.statut === 'a_payer' ? 'Pas encore payé, 30 min max · ' : ''}
                          {e.lieu === 'domicile' ? `À domicile : ${e.adresse}` : 'Au salon'}
                        </span>
                        {choisirQui(e)}
                      </span>
                      {((s = etat6[e.id]) == null ? undefined : s.tel) ? (
                        <a
                          href={`tel:${etat6[e.id].tel}`}
                          aria-label="Appeler le client"
                          className="w-10 h-10 rounded-lg border border-ligne flex items-center justify-center"
                        >
                          <PhoneIcon size={17} weight="bold" />
                        </a>
                      ) : null}
{e.statut === 'confirme' && (
<Link
                        href="/pro-scan/"
                        aria-label="Scanner son QR"
                        className="w-10 h-10 rounded-lg bg-lime text-[#111114] flex items-center justify-center"
                      >
                        <ScanIcon size={17} weight="bold" />
                      </Link>)}
                      <button
                        aria-label="Annuler ce RDV"
                        onClick={async () => {
                          if (!confirm('Annuler ce RDV ? Le client sera prévenu.')) {
                            return;
                          }
                          let t = await annulerRdv(e.id);
                          if (t) {
                            setEtat7(t);
                          }
                        }}
                        className="w-10 h-10 rounded-lg border border-ligne flex items-center justify-center text-alerte"
                      >
                        <XIcon size={16} weight="bold" />
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className="py-8 flex flex-col items-center gap-2 text-center">
                  <ClockIcon size={28} weight="bold" className="text-doux" />
                  <p className="text-sm text-doux">Rien de prévu.</p>
                </div>
              ))}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="flex items-baseline justify-between px-1">
          <span className="text-[12px] font-extrabold uppercase tracking-wider text-doux">Les formules</span>
          <span className="text-[11px] text-doux">Paiement bientôt avec Orange Money</span>
        </span>
        <Formules actuel={Y} offertJusqua={X ? dateCourte(s.planJusqua) : undefined} />
      </div>
    </Ecran>
  );
}
export default Page;
