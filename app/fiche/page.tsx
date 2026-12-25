// @ts-nocheck
'use client';
import {
  SparkleIcon,
  SealCheckIcon,
  ArrowLeftIcon,
  ShareNetworkIcon,
  DotsThreeIcon,
  BellRingingIcon,
  UserPlusIcon,
  InstagramLogoIcon,
  TiktokLogoIcon,
  WhatsappLogoIcon,
  StorefrontIcon,
  HouseLineIcon,
  ClockIcon,
  CheckIcon,
  PlusIcon,
  MapPinIcon,
  FlagIcon,
  CopyIcon,
  EyeSlashIcon,
  PhoneIcon,
} from '@phosphor-icons/react';
import {
  evenementPro,
  gnf,
  useEtat,
  useMoi,
  noterProVu,
  nbAbonnes,
  vibrer,
  storiesActives,
  storiesALaUne,
  suivre,
  texteDistance,
  distance,
  suggestions,
  masquerPro,
} from '@/lib/store';
import { Avatar, Squelette, Photo, nomCategorie, useGarde, Bouton, Feuille } from '@/components/ui';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';
import { BoutonFavori, NoteEtoile } from '@/components/cartes-pro';
import { RondStory, LecteurStories } from '@/components/stories';
import { Bulle } from '@/components/astuces';
import { Visionneuse } from '@/components/visionneuse';
import { dureeTexte, equipeActive } from '@/lib/rdv';
import Link from 'next/link';
function D(e) {
  let { titre: titre2, items: items2, sousTitre: sousTitre2 } = e;
  if (!items2.length) {
    return null;
  }
  let r = (e) => (e.services.length ? Math.min(...e.services.map((e) => e.prix)) : 0);
  return (
    <div className="flex flex-col gap-2">
      <div>
        <h2 className="text-lg font-bold flex items-center gap-2">
          <SparkleIcon size={18} weight="fill" className="text-lime" />
          {titre2}
        </h2>
        {sousTitre2 && <span className="text-xs text-doux">{sousTitre2}</span>}
      </div>
      <div className="flex gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1 cascade">
        {items2.map((e) => {
          let { pro: pro2, raison: raison2, sponsor: sponsor2 } = e;
          return (
            <Link
              href={`/fiche/?id=${pro2.id}`}
              onClick={() => sponsor2 && evenementPro(pro2.id, 'vue_fiche')}
              className="appui shrink-0 w-[150px] rounded-2xl overflow-hidden bg-surface border border-ligne"
              key={pro2.id}
            >
              <span className="relative block">
                {pro2.photos[0] ? (
                  <Photo k={pro2.photos[0]} className="w-full h-[110px]" alt={pro2.nom} />
                ) : (
                  <span className="block w-full h-[110px] bg-nuit" />
                )}
                <span
                  className={`absolute left-2 top-2 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${sponsor2 ? 'bg-lime text-[#111114]' : 'bg-surface/95 text-encre'}`}
                >
                  {raison2}
                </span>
              </span>
              <span className="block p-2.5">
                <b className="text-[13px] flex items-center gap-1">
                  <span className="truncate">{pro2.nom}</span>
                  {pro2.verifie && <SealCheckIcon size={13} weight="fill" className="shrink-0" />}
                </b>
                <span className="block text-[11px] text-doux truncate">
                  {nomCategorie(pro2.categorie)}
                  {r(pro2) ? ` · dès ${gnf(r(pro2))}` : ''}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
let T = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
function _Component() {
  var e;
  useGarde();
  let l = useRouter();
  let i = useSearchParams();
  let R = useEtat();
  let q = R.pros.find((e) => e.id === i.get('id'));
  let [etat1, setEtat1] = useState((q == null || (e = q.services[0]) == null ? undefined : e.id) ?? '');
  let [etat2, setEtat2] = useState('services');
  let M = useMoi();
  let [etat3, setEtat3] = useState(null);
  let [etat4, setEtat4] = useState(false);
  let [etat5, setEtat5] = useState(false);
  let [etat6, setEtat6] = useState(false);
  let [etat7, setEtat7] = useState(null);
  let [etat8, setEtat8] = useState(null);
  let [etat9, setEtat9] = useState(0);
  useEffect(() => {
    if (q) {
      noterProVu(q.id);
      if (q.ownerId !== (M == null ? undefined : M.id)) {
        evenementPro(q.id, 'vue_fiche');
      }
      nbAbonnes(q.id).then(setEtat3);
    }
  }, [q == null ? undefined : q.id]);
  if (!q && !R.synchro) {
    return (
      <main className="mx-auto max-w-[440px] lg:max-w-[1080px] p-5 flex flex-col gap-4">
        <Squelette className="h-[260px]" />
        <Squelette className="h-24" />
        <Squelette className="h-40" />
      </main>
    );
  }
  if (!q) {
    return (
      <main className="p-6">
        Pro introuvable.{' '}
        <Link href="/accueil/" className="underline">
          Retour
        </Link>
      </main>
    );
  }
  let el = R.avis.filter((e) => e.proId === q.id);
  let ea = q.services.find((e) => e.id === etat1) ?? q.services[0];
  let monEquipe = equipeActive(R.equipe, q);
  return (
    <main className="mx-auto max-w-[440px] lg:max-w-[1080px] lg:px-8 lg:pt-8 min-h-dvh relative pb-28 lg:pb-12 fade-in">
      <div className="relative h-[280px] lg:h-[380px] lg:rounded-3xl lg:overflow-hidden">
        {q.banniere || q.photos[0] ? (
          <button
            aria-label="Voir les photos"
            className="block w-full h-full"
            onClick={() =>
              setEtat7({
                images: [...(q.banniere ? [q.banniere] : []), ...q.photos],
                i: 0,
              })
            }
          >
            <Photo k={q.banniere || q.photos[0]} className="w-full h-full" alt={`${q.nom}`} />
          </button>
        ) : (
          <div className="w-full h-full bg-nuit" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-4 inset-x-4 flex justify-between">
          <button
            aria-label="Retour"
            onClick={() => l.back()}
            className="w-11 h-11 rounded-full bg-surface flex items-center justify-center"
          >
            <ArrowLeftIcon size={20} weight="bold" />
          </button>
          <span className="flex gap-2">
            <button
              aria-label="Partager"
              onClick={() => {
                vibrer();
                setEtat5(true);
              }}
              className="appui w-11 h-11 rounded-full bg-surface flex items-center justify-center"
            >
              <ShareNetworkIcon size={19} weight="bold" />
            </button>
            <BoutonFavori proId={q.id} className="!w-11 !h-11" />
            <button
              aria-label="Plus d’options"
              onClick={() => setEtat4(true)}
              className="appui w-11 h-11 rounded-full bg-surface flex items-center justify-center"
            >
              <DotsThreeIcon size={22} weight="bold" />
            </button>
          </span>
        </div>
      </div>
      <div className="lg:flex lg:gap-8 lg:items-start lg:mt-6">
        <section className="relative -mt-8 lg:mt-0 lg:flex-1 lg:min-w-0 lg:px-0 bg-fond rounded-t-3xl px-5 pt-5 flex flex-col gap-3.5 page-in">
          {(() => {
            let e = storiesActives(R, q.id);
            let s = storiesALaUne(R, q.id);
            let l = R.suivis.includes(q.id);
            let i = (M == null ? undefined : M.id) === q.ownerId;
            return (
              <>
                <div className="flex items-center gap-3 -mt-12">
                  <button
                    onClick={() =>
                      e.length
                        ? setEtat8({
                            g: [
                              {
                                pro: q,
                                stories: e,
                              },
                            ],
                            i: 0,
                          })
                        : q.photos.length &&
                          setEtat7({
                            images: q.photos,
                            i: 0,
                          })
                    }
                    aria-label={e.length ? `Voir les stories de ${q.nom}` : q.nom}
                    className="appui shrink-0"
                  >
                    {e.length ? (
                      <RondStory pro={q} vu={e.every((e) => R.vues.includes(e.id))} taille={76} label="" />
                    ) : (
                      <span className="block w-[84px] h-[84px] rounded-full overflow-hidden border-4 border-fond bg-nuit">
                        {q.photos[0] && <Photo k={q.photos[0]} className="w-full h-full" alt={q.nom} />}
                      </span>
                    )}
                  </button>
                  <span className="flex-1" />
                  {!i && (
                    <Bulle
                      id="suivre"
                      texte="Suis ce pro pour voir ses nouvelles stories en premier."
                      alignement="droite"
                      className="mt-10 block"
                    >
                      <button
                        onClick={() => {
                          vibrer(l ? 8 : [8, 30, 8]);
                          suivre(q.id, !l);
                          setEtat3((e) => (e ?? 0) + (l ? -1 : 1));
                          setEtat9((e) => e + 1);
                        }}
                        aria-pressed={l}
                        className={`appui h-10 px-4 rounded-full text-sm font-bold flex items-center gap-1.5 ${etat9 ? 'rebond' : ''} ${l ? 'bg-surface border border-ligne' : 'bg-encre text-fond'}`}
                        key={etat9}
                      >
                        {l ? (
                          <>
                            <BellRingingIcon size={16} weight="bold" />
                            Suivi
                          </>
                        ) : (
                          <>
                            <UserPlusIcon size={16} weight="bold" />
                            Suivre
                          </>
                        )}
                      </button>
                    </Bulle>
                  )}
                </div>
                {s.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5">
                    <span className="sr-only">À la une</span>
                    {s.map((e, l) => (
                      <button
                        onClick={() =>
                          setEtat8({
                            g: [
                              {
                                pro: q,
                                stories: s,
                              },
                            ],
                            i: 0,
                          })
                        }
                        className="appui shrink-0 flex flex-col items-center gap-1 w-[66px]"
                        aria-label={`À la une : ${e.legende || 'réalisation'}`}
                        key={e.id}
                      >
                        <span className="w-[60px] h-[60px] rounded-full p-[2px] border border-ligne">
                          <span className="block w-full h-full rounded-full overflow-hidden bg-nuit">
                            {e.type === 'video' ? (
                              <video
                                src={e.media}
                                muted={true}
                                playsInline={true}
                                preload="metadata"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <img src={e.media} alt="" className="w-full h-full object-cover" />
                            )}
                          </span>
                        </span>
                        <span className="text-[10px] font-bold truncate w-full text-center">
                          {e.legende ? e.legende.split(' ').slice(0, 2).join(' ') : `À la une ${l + 1}`}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            );
          })()}
          <div className="flex justify-between items-start gap-3">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-1.5">
                {q.nom}
                {q.verifie && <SealCheckIcon size={20} weight="fill" aria-label="Vérifié" />}
              </h1>
              <p className="text-sm text-doux">
                {nomCategorie(q.categorie)}
                {q.quartier && ` · ${q.quartier}`}
                {R.ici && ` · ${texteDistance(distance(R.ici, q))}`}
              </p>
              {etat3 !== null && (
                <p className="text-xs font-bold mt-0.5">
                  {etat3} abonné{etat3 > 1 ? 's' : ''}
                </p>
              )}
            </div>
            <NoteEtoile proId={q.id} />
          </div>
          {(q.liens.instagram || q.liens.tiktok || q.liens.whatsapp) && (
            <div className="flex gap-2">
              {q.liens.instagram && (
                <a
                  href={`https://instagram.com/${q.liens.instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="appui w-10 h-10 rounded-xl bg-surface border border-ligne flex items-center justify-center"
                >
                  <InstagramLogoIcon size={20} weight="bold" />
                </a>
              )}
              {q.liens.tiktok && (
                <a
                  href={`https://tiktok.com/@${q.liens.tiktok}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="appui w-10 h-10 rounded-xl bg-surface border border-ligne flex items-center justify-center"
                >
                  <TiktokLogoIcon size={20} weight="bold" />
                </a>
              )}
              {q.liens.whatsapp && (
                <a
                  href={`https://wa.me/${q.liens.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="appui h-10 px-3 rounded-xl bg-surface border border-ligne flex items-center gap-1.5 text-xs font-bold"
                >
                  <WhatsappLogoIcon size={20} weight="bold" />
                  WhatsApp
                </a>
              )}
            </div>
          )}
          <div className="flex gap-2 flex-wrap">
            {q.salon && (
              <span className="h-8 px-3 rounded-lg bg-surface border border-ligne text-xs font-bold flex items-center gap-1.5">
                <StorefrontIcon size={15} weight="bold" />
                Au salon
              </span>
            )}
            {q.domicile && (
              <span className="h-8 px-3 rounded-lg bg-surface border border-ligne text-xs font-bold flex items-center gap-1.5">
                <HouseLineIcon size={15} weight="bold" />À domicile
              </span>
            )}
            <span className="h-8 px-3 rounded-lg bg-surface border border-ligne text-xs font-bold flex items-center gap-1.5">
              <ClockIcon size={15} weight="bold" />
              {q.horaires[new Date().getDay()].ouvert
                ? `${q.horaires[new Date().getDay()].debut} à ${q.horaires[new Date().getDay()].fin}`
                : 'Fermé aujourd’hui'}
            </span>
          </div>
          {monEquipe.length > 1 && (
            <div className="flex flex-col gap-2">
              <b className="text-sm">L’équipe</b>
              <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-5 px-5">
                {monEquipe.map((m) => (
                  <span className="shrink-0 w-[68px] flex flex-col items-center gap-1.5 text-center" key={m.id}>
                    <Avatar photo={m.photo} nom={m.nom} taille={56} />
                    <span className="w-full leading-tight">
                      <b className="block text-xs truncate">{m.nom}</b>
                      <span className="block text-[11px] text-doux truncate">{m.metier}</span>
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}
          {q.realisations.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="flex items-baseline justify-between">
                <b className="text-sm">Réalisations</b>
                <button
                  onClick={() =>
                    setEtat7({
                      images: q.realisations,
                      i: 0,
                    })
                  }
                  className="text-xs font-bold underline underline-offset-2"
                >
                  Tout voir ({q.realisations.length})
                </button>
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {q.realisations.slice(0, 4).map((e, s) => (
                  <button
                    onClick={() =>
                      setEtat7({
                        images: q.realisations,
                        i: s,
                      })
                    }
                    className="appui relative block"
                    key={s}
                  >
                    <Photo k={e} className="w-full h-[72px] lg:h-[120px] rounded-xl" alt={`Réalisation de ${q.nom}`} />
                    {s === 3 && q.realisations.length > 4 && (
                      <span className="absolute inset-0 rounded-xl bg-black/55 text-white font-bold flex items-center justify-center">
                        +{q.realisations.length - 4}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
          {q.photos.length > 1 && (
            <div className="flex flex-col gap-1.5">
              <b className="text-sm">Le lieu</b>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                {q.photos.map((e, s) => (
                  <button
                    onClick={() =>
                      setEtat7({
                        images: q.photos,
                        i: s,
                      })
                    }
                    className="appui shrink-0"
                    key={s}
                  >
                    <Photo k={e} className="w-28 h-20 rounded-xl" alt={`Lieu de ${q.nom}`} />
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="flex p-1 bg-surface border border-ligne rounded-xl" role="tablist">
            {['services', 'avis', 'infos'].map((e) => (
              <button
                role="tab"
                aria-selected={etat2 === e}
                onClick={() => setEtat2(e)}
                className={`flex-1 h-9 rounded-lg text-sm font-bold capitalize ${etat2 === e ? 'bg-encre text-fond' : 'text-doux'}`}
                key={e}
              >
                {e === 'avis' ? `Avis (${el.length})` : e}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2 page-in" key={etat2}>
            {etat2 === 'services' &&
              q.services.map((e) => {
                let s = e.id === ea?.id;
                return (
                  <button
                    onClick={() => setEtat1(e.id)}
                    aria-pressed={s}
                    className={`flex items-center gap-3 p-3.5 bg-surface rounded-xl border text-left ${s ? 'border-encre' : 'border-ligne'}`}
                    key={e.id}
                  >
                    <span className="flex-1">
                      <b className="block text-sm">{e.nom}</b>
                      <span className="text-xs text-doux flex items-center gap-1">
                        <ClockIcon size={13} weight="bold" />
                        {dureeTexte(e.duree)}
                      </span>
                    </span>
                    <b className="text-sm">{gnf(e.prix)}</b>
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center ${s ? 'bg-lime text-[#111114]' : 'bg-fond'}`}>
                      {s ? <CheckIcon size={15} weight="bold" /> : <PlusIcon size={15} weight="bold" />}
                    </span>
                  </button>
                );
              })}
            {etat2 === 'avis' &&
              (el.length ? (
                el.map((e) => {
                  let l = {
                    prenom: e.prenom,
                  };
                  return (
                    <div className="p-3.5 bg-surface border border-ligne rounded-xl" key={e.id}>
                      <div className="flex justify-between text-sm">
                        <b>{(l == null ? undefined : l.prenom) ?? 'Client'}</b>
                        <span className="text-xs font-bold">
                          {'★'.repeat(e.note)}
                          <span className="text-ligne">{'★'.repeat(5 - e.note)}</span>
                        </span>
                      </div>
                      {e.tags.length > 0 && <p className="text-xs text-doux mt-1">{e.tags.join(' · ')}</p>}
                      {e.texte && <p className="text-sm mt-1.5">{e.texte}</p>}
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-doux py-4 text-center">Pas encore d’avis. Seuls les RDV validés par QR peuvent en laisser.</p>
              ))}
            {etat2 === 'infos' && (
              <div className="flex flex-col gap-2">
                {(q.adresse || q.lat != null) && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-surface border border-ligne">
                    <MapPinIcon size={20} weight="bold" className="shrink-0" />
                    <span className="flex-1 text-sm">{q.adresse || q.quartier || 'Voir sur la carte'}</span>
                    {q.lat != null && (
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${q.lat},${q.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="h-9 px-3 rounded-lg bg-lime text-[#111114] text-xs font-extrabold flex items-center"
                      >
                        Y aller
                      </a>
                    )}
                  </div>
                )}
                {q.bio && <p className="text-sm">{q.bio}</p>}
                <div className="bg-surface border border-ligne rounded-xl p-3.5 text-sm">
                  {q.horaires
                    .map((e, s) => ({
                      h: e,
                      i: s,
                    }))
                    .slice(1)
                    .concat({
                      h: q.horaires[0],
                      i: 0,
                    })
                    .map((e) => {
                      let { h: h2, i: i2 } = e;
                      return (
                        <div className="flex justify-between py-1" key={i2}>
                          <span className="font-semibold">{T[i2]}</span>
                          <span className="text-doux">{h2.ouvert ? `${h2.debut} à ${h2.fin}` : 'Fermé'}</span>
                        </div>
                      );
                    })}
                  {q.pause && (
                    <p className="text-xs text-doux mt-1">
                      Pause de {q.pause.debut} à {q.pause.fin}
                    </p>
                  )}
                </div>
                <Link href={`/signaler/?pro=${q.id}`} className="text-sm font-semibold text-doux flex items-center gap-1.5 py-2">
                  <FlagIcon size={16} weight="bold" />
                  Signaler ce pro
                </Link>
              </div>
            )}
          </div>
          <div className="mt-4">
            <D
              titre="Tu pourrais aussi aimer"
              items={suggestions(
                R,
                M ?? undefined,
                R.pros.filter((e) => e.statut === 'valide' && e.id !== q.id && !(M == null ? undefined : M.prosMasques.includes(e.id))),
                [q.id],
              ).slice(0, 8)}
            />
          </div>
        </section>
        <aside className="hidden lg:flex w-[340px] shrink-0 sticky top-8 flex-col gap-3 p-5 rounded-2xl bg-surface border border-ligne">
          <b className="text-lg">Réserver chez {q.nom}</b>
          <div className="flex flex-col gap-1.5">
            {q.services.map((e) => (
              <button
                aria-pressed={ea?.id === e.id}
                onClick={() => setEtat1(e.id)}
                className={`appui flex items-center gap-2 p-3 rounded-xl border text-left text-sm ${ea?.id === e.id ? 'border-encre bg-fond' : 'border-ligne'}`}
                key={e.id}
              >
                <span className="flex-1 font-semibold">
                  {e.nom}
                  <span className="block text-xs text-doux font-normal">{dureeTexte(e.duree)}</span>
                </span>
                <b>{gnf(e.prix)}</b>
              </button>
            ))}
          </div>
          <Bouton onClick={() => evenementPro(q.id, 'clic_reserver')} href={`/reserver/?pro=${q.id}&s=${ea?.id ?? ''}`} disabled={!ea}>
            Réserver · {ea ? gnf(ea.prix) : ''}
          </Bouton>
          <p className="text-xs text-doux text-center">Paiement sécurisé dans l’app. Annulation gratuite jusqu’à 24 h avant.</p>
        </aside>
      </div>
      {etat8 && <LecteurStories groupes={etat8.g} depart={etat8.i} fermer={() => setEtat8(null)} />}
      <Feuille ouvert={etat5} fermer={() => setEtat5(false)} titre={`Partager ${q.nom}`}>
        <div className="flex flex-col gap-2">
          <Bouton
            icone={<WhatsappLogoIcon size={20} weight="bold" />}
            href={`https://wa.me/?text=${encodeURIComponent(`${q.nom} sur Près d’ici : ${typeof location != 'undefined' ? location.origin : ''}/fiche/?id=${q.id}`)}`}
          >
            Envoyer sur WhatsApp
          </Bouton>
          <Bouton
            v="contour"
            icone={etat6 ? <CheckIcon size={19} weight="bold" /> : <CopyIcon size={19} weight="bold" />}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(`${location.origin}/fiche/?id=${q.id}`);
                setEtat6(true);
                vibrer();
                setTimeout(() => setEtat6(false), 1600);
              } catch (e) {}
            }}
          >
            {etat6 ? 'Lien copié' : 'Copier le lien'}
          </Bouton>
          {typeof navigator != 'undefined' && 'share' in navigator && (
            <Bouton
              v="contour"
              icone={<ShareNetworkIcon size={19} weight="bold" />}
              onClick={() =>
                navigator
                  .share({
                    title: q.nom,
                    url: `${location.origin}/fiche/?id=${q.id}`,
                  })
                  .catch(() => {})
              }
            >
              Autres applis
            </Bouton>
          )}
        </div>
      </Feuille>
      <Feuille ouvert={etat4} fermer={() => setEtat4(false)} titre="Options">
        <div className="flex flex-col gap-2">
          <Bouton
            v="contour"
            icone={<EyeSlashIcon size={19} weight="bold" />}
            onClick={async () => {
              await masquerPro(q.id, true);
              vibrer();
              setEtat4(false);
              l.push('/accueil/');
            }}
          >
            Masquer ce pro
          </Bouton>
          <Bouton v="contour" icone={<FlagIcon size={19} weight="bold" />} href={`/signaler/?pro=${q.id}`}>
            Signaler ce pro
          </Bouton>
          <p className="text-xs text-doux">
            Un pro masqué n’apparaît plus dans tes listes ni tes stories. Tu peux l’afficher à nouveau depuis ton profil.
          </p>
        </div>
      </Feuille>
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-ligne">
        <div className="mx-auto max-w-[440px] px-5 pt-3 pb-6 flex gap-2.5 items-center">
          <span
            title="L’appel s’ouvre une fois le RDV confirmé"
            aria-label="Appel disponible après confirmation d’un RDV"
            className="w-[52px] h-[52px] rounded-xl border border-ligne flex items-center justify-center text-doux opacity-50"
          >
            <PhoneIcon size={22} weight="bold" />
          </span>
          <Bouton
            className="flex-1"
            onClick={() => evenementPro(q.id, 'clic_reserver')}
            href={`/reserver/?pro=${q.id}&s=${ea?.id ?? ''}`}
            disabled={!ea}
          >
            Réserver · {ea ? gnf(ea.prix) : ''}
          </Bouton>
        </div>
      </div>
      {etat7 && <Visionneuse images={etat7.images} depart={etat7.i} titre={q.nom} fermer={() => setEtat7(null)} />}
    </main>
  );
}
function Page() {
  return (
    <Suspense>
      <_Component />
    </Suspense>
  );
}
export default Page;
