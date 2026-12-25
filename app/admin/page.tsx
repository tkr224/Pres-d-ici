// @ts-nocheck
'use client';
import {
  ChartLineUpIcon,
  SealCheckIcon,
  HourglassIcon,
  FlagIcon,
  FilmStripIcon,
  WalletIcon,
  UsersThreeIcon,
  HouseIcon,
  SignOutIcon,
  PlayIcon,
} from '@phosphor-icons/react';
import { useGarde, Logo, Photo, nomCategorie } from '@/components/ui';
import {
  useEtat,
  reglages,
  gnf,
  deconnexion,
  ouvrirReservations,
  lienPiece,
  validerPro,
  modifierPro,
  dateCourte,
  heure,
  modifierStory,
  traiterSignalement,
  supprimerStory,
  suspendreUtilisateur,
} from '@/lib/store';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { StatutRdv } from '@/components/statut';
import { marquerVerse, trancherRdv } from '@/lib/rdv';
import Link from 'next/link';
let v = [
  {
    id: 'vue',
    t: 'Vue d’ensemble',
    I: ChartLineUpIcon,
  },
  {
    id: 'pros',
    t: 'Pros à valider',
    I: SealCheckIcon,
  },
  {
    id: 'rdv',
    t: 'RDV à vérifier',
    I: HourglassIcon,
  },
  {
    id: 'sig',
    t: 'Signalements',
    I: FlagIcon,
  },
  {
    id: 'stories',
    t: 'Stories',
    I: FilmStripIcon,
  },
  {
    id: 'pay',
    t: 'Paiements',
    I: WalletIcon,
  },
  {
    id: 'users',
    t: 'Utilisateurs',
    I: UsersThreeIcon,
  },
];
function Page() {
  let e = useGarde('admin');
  let s = useEtat();
  let t = useRouter();
  let [etat1, setEtat1] = useState('vue');
  let [etat2, setEtat2] = useState(null);
  let [paiement, setPaiement] = useState(false);
  useEffect(() => {
    reglages().then((x) => {
      setEtat2(x.reservation);
      setPaiement(x.paiement);
    }).catch(() => {});
  }, []);
  if ((e == null ? undefined : e.role) !== 'admin') {
    return null;
  }
  let o = (e) => {
    var t;
    return ((t = s.pros.find((s) => s.id === e)) == null ? undefined : t.nom) ?? e;
  };
  let x = (e) => {
    let t = s.users.find((s) => s.id === e);
    if (t) {
      return `${t.prenom} ${t.nom}`;
    } else {
      return e;
    }
  };
  let m = s.pros.filter((e) => e.statut === 'en_attente');
  let u = s.rdvs.filter((e) => e.statut === 'a_verifier');
  let w = s.signalements.filter((e) => e.statut === 'ouvert');
  let A = s.rdvs.filter((e) => !e.test && ['confirme', 'a_verifier'].includes(e.statut)).reduce((e, s) => e + s.paye, 0);
  let dus = s.versements.filter((e) => e.statut === 'a_verser');
  let y = s.rdvs.filter((e) => !e.test && e.statut === 'termine').reduce((e, s) => e + s.frais, 0);
  let k = [
    {
      l: 'Pros à valider',
      v: m.length,
      lime: true,
    },
    {
      l: 'RDV à vérifier',
      v: u.length,
    },
    {
      l: 'Signalements ouverts',
      v: w.length,
    },
    {
      l: 'Argent bloqué',
      v: gnf(A),
    },
    {
      l: 'Frais de service',
      v: gnf(y),
    },
    {
      l: 'À verser aux pros',
      v: gnf(dus.reduce((e, s) => e + s.montant, 0)),
    },
    {
      l: 'Utilisateurs',
      v: s.users.length,
    },
  ];
  let F = (e, s) => (
    <section className="bg-surface border border-ligne rounded-2xl p-5 min-w-0" key={s}>
      {e}
    </section>
  );
  let _ = 'text-left text-xs font-bold text-doux px-3 py-2.5 border-b border-ligne';
  let q = 'px-3 py-3 text-sm border-b border-ligne align-middle';
  let I = function (e, s, t = false) {
    return (
      <button
        onClick={s}
        className={`h-9 px-3 rounded-lg text-xs font-extrabold whitespace-nowrap ${t ? 'bg-lime text-[#111114]' : 'border border-ligne'}`}
      >
        {e}
      </button>
    );
  };
  let trancher = async (e, decision, question) => {
    if (!confirm(question)) {
      return;
    }
    let x = await trancherRdv(e.id, decision);
    if (x) {
      alert(x);
    }
  };
  let verser = async (e) => {
    let ref = prompt(`As-tu envoyé ${gnf(e.montant)} à ${o(e.proId)} ? Colle la référence Orange Money :`);
    if (ref === null) {
      return;
    }
    let x = await marquerVerse(e.id, ref);
    if (x) {
      alert(x);
    }
  };
  return (
    <div className="min-h-dvh flex flex-wrap fade-in">
      <aside className="flex-[1_1_220px] max-w-full md:max-w-[240px] bg-nuit text-[#F4F4F5] p-4 flex flex-col gap-1">
        <div className="flex items-center gap-2.5 px-2 pb-4 text-[#F4F4F5]">
          <span className="text-[#F4F4F5]">
            <Logo taille={26} />
          </span>
          <b className="titre text-lg">
            Près d’ici <span className="text-xs text-[#A1A1AA] font-normal">admin</span>
          </b>
        </div>
        <nav className="flex md:flex-col gap-1 overflow-x-auto no-scrollbar">
          {v.map((e) => {
            let { id: id2, t, I: I2 } = e;
            return (
              <button
                onClick={() => setEtat1(id2)}
                aria-current={etat1 === id2 ? 'page' : undefined}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap ${etat1 === id2 ? 'bg-[#2A2A30] text-[#F4F4F5]' : 'text-[#A1A1AA]'}`}
                key={id2}
              >
                <I2 size={18} weight="bold" color={etat1 === id2 ? '#C8F04A' : undefined} />
                {t}
              </button>
            );
          })}
        </nav>
        <div className="md:mt-auto flex md:flex-col gap-1 pt-2">
          <Link href="/accueil/" className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-[#A1A1AA]">
            <HouseIcon size={18} weight="bold" />
            Voir l’app
          </Link>
          <button
            onClick={async () => {
              await deconnexion();
              t.replace('/bienvenue/');
            }}
            className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-[#A1A1AA]"
          >
            <SignOutIcon size={18} weight="bold" />
            Déconnexion
          </button>
        </div>
      </aside>
      <main className="flex-[999_1_560px] min-w-0 p-5 md:p-8 flex flex-col gap-5 page-in" key={etat1}>
        <h1 className="text-3xl font-bold">{v.find((e) => e.id === etat1).t}</h1>
        {etat1 === 'vue' && (
          <>
            {F(
              <div className="flex items-center gap-4">
                <span className="flex-1">
                  <h2 className="text-lg font-bold">Réservations ouvertes au public</h2>
                  <p className="text-sm text-doux">
                    {paiement ? 'Tout le monde peut réserver et payer.' : 'Fermées : seuls les admins peuvent réserver (mode test). L’interrupteur se débloque quand Orange Money est branché.'}
                  </p>
                </span>
                <button
                  role="switch"
                  aria-checked={!!etat2}
                  aria-label="Réservations ouvertes au public"
                  disabled={etat2 === null || (!paiement && !etat2)}
                  onClick={async () => {
                    let e = !etat2;
                    if (e && !confirm('Ouvrir les réservations à tout le monde ?')) {
                      return;
                    }
                    setEtat2(e);
                    let s = await ouvrirReservations(e);
                    if (s) {
                      alert(s);
                      setEtat2(!e);
                    }
                  }}
                  className={`relative w-14 h-8 rounded-full transition-colors disabled:opacity-50 ${etat2 ? 'bg-lime' : 'bg-ligne'}`}
                >
                  <span className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow transition-all ${etat2 ? 'left-7' : 'left-1'}`} />
                </button>
              </div>,
              'resa',
            )}
            <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3">
              {k.map((e) => (
                <div className={`p-4 rounded-2xl ${e.lime ? 'bg-lime text-[#111114]' : 'bg-surface border border-ligne'}`} key={e.l}>
                  <span className={`text-[13px] font-semibold ${e.lime ? '' : 'text-doux'}`}>{e.l}</span>
                  <b className="titre block text-2xl mt-1.5">{e.v}</b>
                </div>
              ))}
            </div>
            {F(
              <>
                <h2 className="text-lg font-bold mb-1">Quand un pro ne répond pas</h2>
                <p className="text-sm text-doux">
                  Le client ne paie rien tant que le pro n’a pas accepté. Sans réponse avant l’heure du RDV, la demande s’annule toute seule. L’alerte par SMS viendra plus tard.
                </p>
              </>,
            )}
          </>
        )}
        {etat1 === 'pros' &&
          F(
            m.length ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className={_}>Pro</th>
                      <th className={_}>Métier</th>
                      <th className={_}>Quartier</th>
                      <th className={_}>Photos</th>
                      <th className={_}>Pièce d’identité</th>
                      <th className={_}>Orange Money</th>
                      <th className={_} />
                    </tr>
                  </thead>
                  <tbody>
                    {m.map((e) => {
                      return (
                        <tr key={e.id}>
                          <td className={q}>
                            <span className="flex items-center gap-2.5">
                              {e.photos[0] ? <Photo k={e.photos[0]} className="w-9 h-9 rounded-full" alt={e.nom} /> : null}
                              <b>{e.nom}</b>
                            </span>
                          </td>
                          <td className={q}>{nomCategorie(e.categorie)}</td>
                          <td className={q}>{e.quartier}</td>
                          <td className={q}>{e.photos.length + e.realisations.length}</td>
                          <td className={q}>
                            {e.pieceFournie ? (
                              <button
                                onClick={async () => {
                                  let s = await lienPiece(e.id);
                                  if (s) {
                                    window.open(s, '_blank');
                                  }
                                }}
                                className="h-9 px-3 rounded-lg text-xs font-extrabold bg-lime text-[#111114]"
                              >
                                Voir la pièce
                              </button>
                            ) : (
                              'Non'
                            )}
                          </td>
                          <td className={q}>{e.om ?? ''}</td>
                          <td className={q}>
                            <span className="flex gap-1.5">
                              <Link
                                href={`/fiche/?id=${e.id}`}
                                className="h-9 px-3 rounded-lg text-xs font-extrabold border border-ligne flex items-center"
                              >
                                Voir
                              </Link>
                              {I('Valider', () => validerPro(e.id, true), true)}
                              {I('Refuser', () => validerPro(e.id, false))}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-doux">Aucun pro en attente.</p>
            ),
          )}
        {s.pros.filter((e) => e.statut === 'valide' && e.pieceFournie && !e.verifie).length > 0 && (
          <div className="flex flex-col gap-2 mt-4">
            <b className="text-sm">Pièces d’identité à vérifier</b>
            {s.pros
              .filter((e) => e.statut === 'valide' && e.pieceFournie && !e.verifie)
              .map((e) => (
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-surface border border-ligne" key={e.id}>
                  <b className="flex-1 text-sm">{e.nom}</b>
                  <button
                    onClick={async () => {
                      let s = await lienPiece(e.id);
                      if (s) {
                        window.open(s, '_blank');
                      }
                    }}
                    className="h-9 px-3 rounded-lg text-xs font-extrabold border border-ligne"
                  >
                    Voir la pièce
                  </button>
                  <button
                    onClick={() =>
                      modifierPro(e.id, {
                        verifie: true,
                      })
                    }
                    className="h-9 px-3 rounded-lg text-xs font-extrabold bg-lime text-[#111114]"
                  >
                    Vérifié
                  </button>
                </div>
              ))}
          </div>
        )}
        {etat1 === 'rdv' &&
          F(
            u.length ? (
              u.map((e) => {
                return (
                  <div className="flex flex-wrap items-center gap-3 py-3.5 border-b border-ligne last:border-0" key={e.id}>
                    <span className="flex-1 min-w-[200px]">
                      <b className="block text-sm">
                        {x(e.clientId)} ↔ {o(e.proId)}
                      </b>
                      <span className="text-xs text-doux">
                        {e.serviceNom || 'Service'} · {dateCourte(e.debut)} à {heure(e.debut)} · payé {gnf(e.paye)} sur {gnf(e.total)} · QR pas scanné
                      </span>
                    </span>
                    <span className="flex flex-wrap gap-1.5">
                      {I('Le RDV a eu lieu', () => trancher(e, 'venu', `Payer ${gnf(e.prix)} au pro ?`), true)}
                      {I('Client absent', () => trancher(e, 'client_absent', 'Noter l’absence du client et le rembourser sur son solde ?'))}
                      {I('Pro absent', () => trancher(e, 'pro_absent', `Rembourser ${gnf(e.paye)} au client ?`))}
                    </span>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-doux">Rien à vérifier. Un RDV arrive ici quand son QR n’a pas été scanné 24 h après.</p>
            ),
          )}
        {etat1 === 'sig' &&
          F(
            s.signalements.length ? (
              s.signalements.map((e) => (
                <div className="py-3.5 border-b border-ligne last:border-0 flex flex-col gap-2" key={e.id}>
                  <div className="flex flex-wrap justify-between gap-2">
                    <b className="text-sm">
                      {x(e.deId)} signale {e.cible === 'pro' ? o(e.cibleId) : x(e.cibleId)}
                    </b>
                    <span className="text-xs text-doux">
                      {dateCourte(e.at)} · {e.statut === 'ouvert' ? 'ouvert' : `traité : ${e.decision}`}
                    </span>
                  </div>
                  <p className="text-xs font-bold">{e.motifs.join(' · ')}</p>
                  <p className="text-sm text-doux">{e.texte}</p>
                  {e.storyId &&
                    (() => {
                      let t = s.stories.find((s) => s.id === e.storyId);
                      if (t) {
                        return (
                          <span className="flex items-center gap-3">
                            <a
                              href={t.media}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-14 h-20 rounded-lg overflow-hidden bg-nuit block"
                            >
                              {t.type === 'video' ? (
                                <video src={t.media} muted={true} preload="metadata" className="w-full h-full object-cover" />
                              ) : (
                                <img src={t.media} alt="" className="w-full h-full object-cover" />
                              )}
                            </a>
                            {I(
                              t.masquee ? 'Story masquée · Afficher' : 'Masquer la story',
                              () =>
                                modifierStory(t.id, {
                                  masquee: !t.masquee,
                                }),
                              !t.masquee,
                            )}
                          </span>
                        );
                      } else {
                        return <span className="text-xs text-doux">Story supprimée</span>;
                      }
                    })()}
                  {e.statut === 'ouvert' && (
                    <span className="flex gap-1.5 flex-wrap">
                      {['Rien à signaler', 'Avertissement', 'Suspension'].map((s) =>
                        I(s, () => traiterSignalement(e.id, s, e), s === 'Avertissement'),
                      )}
                    </span>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-doux">Aucun signalement.</p>
            ),
          )}
        {etat1 === 'stories' &&
          F(
            s.stories.length ? (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
                {[...s.stories]
                  .sort((e, s) => s.at - e.at)
                  .map((e) => {
                    let t = s.signalements.filter((s) => s.storyId === e.id).length;
                    return (
                      <div
                        className={`rounded-xl border overflow-hidden flex flex-col ${e.masquee ? 'border-alerte opacity-60' : 'border-ligne'}`}
                        key={e.id}
                      >
                        <a href={e.media} target="_blank" rel="noopener noreferrer" className="relative aspect-[9/14] bg-nuit block">
                          {e.type === 'video' ? (
                            <>
                              <video
                                src={e.media}
                                muted={true}
                                playsInline={true}
                                preload="metadata"
                                className="w-full h-full object-cover"
                              />
                              <PlayIcon size={26} weight="fill" className="absolute inset-0 m-auto text-white" />
                            </>
                          ) : (
                            <img src={e.media} alt="" className="w-full h-full object-cover" />
                          )}
                          {t > 0 && (
                            <span className="absolute top-2 left-2 px-2 py-1 rounded-md bg-alerte text-white text-[10px] font-extrabold">
                              {t} signalement{t > 1 ? 's' : ''}
                            </span>
                          )}
                        </a>
                        <div className="p-2.5 flex flex-col gap-1.5">
                          <b className="text-xs truncate">{o(e.proId)}</b>
                          <span className="text-[11px] text-doux line-clamp-2">{e.legende || 'Sans légende'}</span>
                          <span className="text-[11px] text-doux">
                            {dateCourte(e.at)} ·{' '}
                            {e.masquee ? 'masquée' : e.expire > Date.now() ? 'en ligne' : e.aLaUne ? 'à la une' : 'expirée'}
                          </span>
                          <span className="flex gap-1.5">
                            {I(
                              e.masquee ? 'Afficher' : 'Masquer',
                              () =>
                                modifierStory(e.id, {
                                  masquee: !e.masquee,
                                }),
                              !e.masquee,
                            )}
                            {I('Supprimer', () => supprimerStory(e.id))}
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <p className="text-sm text-doux">Aucune story pour l’instant.</p>
            ),
          )}
        {etat1 === 'pay' &&
          F(
            <>
              <h2 className="text-lg font-bold mb-1">À verser aux pros</h2>
              {dus.length ? (
                dus.map((e) => (
                  <div className="flex flex-wrap items-center gap-3 py-3 border-b border-ligne last:border-0" key={e.id}>
                    <span className="flex-1 min-w-[180px]">
                      <b className="block text-sm">{o(e.proId)}</b>
                      <span className="text-xs text-doux">Orange Money : {s.pros.find((x) => x.id === e.proId)?.om || 'pas donné'} · {dateCourte(e.at)}</span>
                    </span>
                    <b className="text-sm">{gnf(e.montant)}</b>
                    {I('J’ai envoyé l’argent', () => verser(e), true)}
                  </div>
                ))
              ) : (
                <p className="text-sm text-doux">Rien à verser. Un pro arrive ici quand il a scanné le QR du client.</p>
              )}
            </>,
            'verser',
          )}
        {etat1 === 'pay' &&
          F(
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className={_}>Date</th>
                    <th className={_}>Client</th>
                    <th className={_}>Pro</th>
                    <th className={_}>Total</th>
                    <th className={_}>Frais</th>
                    <th className={_}>Statut</th>
                    <th className={_}>Versé</th>
                  </tr>
                </thead>
                <tbody>
                  {[...s.rdvs]
                    .sort((e, s) => s.createdAt - e.createdAt)
                    .map((e) => (
                      <tr key={e.id}>
                        <td className={q}>{dateCourte(e.createdAt)}</td>
                        <td className={q}>{x(e.clientId)}</td>
                        <td className={q}>{o(e.proId)}</td>
                        <td className={q}>{gnf(e.total)}</td>
                        <td className={q}>{gnf(e.frais)}</td>
                        <td className={q}>
                          <StatutRdv s={e.statut} />
                        </td>
                        <td className={q}>{e.test ? 'Test' : e.verse ? 'Oui' : e.rembourse ? `Remb. ${gnf(e.rembourse)}` : e.statut === 'termine' ? 'À verser' : e.paye ? 'Bloqué' : 'Rien payé'}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>,
          )}
        {etat1 === 'users' &&
          F(
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className={_}>Nom</th>
                    <th className={_}>Rôle</th>
                    <th className={_}>Quartier</th>
                    <th className={_}>Absences</th>
                    <th className={_}>Solde</th>
                    <th className={_} />
                  </tr>
                </thead>
                <tbody>
                  {s.users.map((e) => (
                    <tr key={e.id}>
                      <td className={q}>
                        <b>
                          {e.prenom} {e.nom}
                        </b>
                        <span className="block text-xs text-doux">@{e.username}</span>
                      </td>
                      <td className={q}>{e.role}</td>
                      <td className={q}>{e.quartier}</td>
                      <td className={q}>{e.absences}</td>
                      <td className={q}>{gnf(e.solde)}</td>
                      <td className={q}>
                        {e.role !== 'admin' && I(e.suspendu ? 'Réactiver' : 'Suspendre', () => suspendreUtilisateur(e.id, !e.suspendu))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>,
          )}
      </main>
    </div>
  );
}
export default Page;
