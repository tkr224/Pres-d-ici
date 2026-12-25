// @ts-nocheck
import { createClient } from '@supabase/supabase-js';
import { useSyncExternalStore } from 'react';
let sb = createClient('https://sktyhveinraluxvwyhgi.supabase.co', 'sb_publishable_46KxYiZgyhOSp-9qvhq75Q_6eVU1q58', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
let PRIX_FORMULE = {
  gratuit: 0,
  pro: 39000,
  salon: 99000,
};
let NOM_FORMULE = {
  gratuit: 'Solo',
  pro: 'Plus',
  salon: 'Équipe',
};
let MAX_PHOTOS = {
  gratuit: 9,
  pro: 9,
  salon: 30,
};
let AVANTAGES = {
  gratuit: [
    {
      t: 'Ta fiche, tes services, tes horaires',
    },
    {
      t: 'Stories 24 h',
    },
    {
      t: '3 stories à la une',
    },
    {
      t: 'Stats sur 7 jours',
    },
    {
      t: '9 photos de réalisations',
    },
  ],
  pro: [
    {
      t: 'Tout Solo',
    },
    {
      t: 'Stories à la une illimitées',
    },
    {
      t: 'Stats sur 30 jours',
    },
    {
      t: 'Coup de pouce dans les suggestions',
    },
    {
      t: 'Équipe jusqu’à 3 personnes',
    },
  ],
  salon: [
    {
      t: 'Tout Plus',
    },
    {
      t: 'Badge « Équipe » sur ta fiche',
    },
    {
      t: '1 boost de 7 jours offert chaque mois',
    },
    {
      t: '30 photos de réalisations',
    },
    {
      t: 'Équipe jusqu’à 6 personnes',
    },
  ],
};
let PRIX_BOOST = 20000;
let JOURS_MAX = 30;
let JOURS_OFFERTS = 60;
let p = (e) => (e ? new Date(e).getTime() : undefined);
let m = (e) => ({
  id: e.id,
  prenom: e.prenom,
  nom: e.nom,
  username: e.username,
  email: e.email,
  tel: e.tel || '',
  quartier: e.quartier || '',
  photo: e.photo || undefined,
  role: e.role,
  proId: e.pro_id || undefined,
  onboarded: e.onboarded,
  proPromoVu: e.pro_promo_vu,
  interests: e.interests || [],
  solde: e.solde,
  absences: e.absences,
  favoris: e.favoris || [],
  createdAt: p(e.created_at),
  suspendu: e.suspendu,
  theme: e.theme || 'clair',
  notifs: e.notifs,
  position: e.position,
  usernameChangeLe: p(e.username_change_le),
  prosMasques: e.pros_masques || [],
  parrainId: e.parrain_id || undefined,
});
let f = (e) => ({
  id: e.id,
  proId: e.pro_id,
  ownerId: e.owner_id,
  media: e.media,
  type: e.type,
  legende: e.legende || '',
  aLaUne: e.a_la_une,
  masquee: e.masquee,
  at: p(e.created_at),
  expire: p(e.expire_le),
  musique: e.musique || null,
});
let g = (e) => {
  return {
    id: e.id,
    clientId: e.client_id,
    proId: e.pro_id,
    serviceId: e.service_id,
    debut: p(e.debut),
    duree: e.duree,
    lieu: e.lieu,
    adresse: e.adresse,
    prix: e.prix,
    frais: e.frais,
    deplacement: e.deplacement,
    total: e.total,
    statut: e.statut,
    code: undefined, // rempli plus bas : seul le client le reçoit
    serviceNom: e.service_nom || undefined,
    membreId: e.membre_id || undefined,
    payerAvant: p(e.payer_avant),
    paye: e.paye ?? 0,
    codeUtilise: e.code_utilise,
    createdAt: p(e.created_at),
    reponseClient: e.reponse_client,
    reponsePro: e.reponse_pro,
    avisFait: e.avis_fait,
    verse: e.verse,
    rembourse: e.rembourse,
    acompte: e.acompte ?? undefined,
    note: e.note ?? undefined,
    modePaiement: e.mode_paiement ?? 'total',
  };
};
let h = {
  pret: false,
  synchro: false, // vrai quand le serveur a répondu (ou qu'on a renoncé)
  sessionId: null,
  users: [],
  pros: [],
  rdvs: [],
  avis: [],
  signalements: [],
  notifs: [],
  mouvements: [],
  cookies: null,
  ici: null,
  stories: [],
  vues: [],
  reactions: [],
  suivis: [],
  equipe: [],
  conges: [],
  versements: [],
  horsLigne: false,
};
let v = {
  ...h,
};
let b = new Set();
function w() {
  h = {
    ...h,
  };
  b.forEach((e) => e());
}
function majEtat(e) {
  e(h);
  w();
}
function etatActuel() {
  return h;
}
function useEtat() {
  return useSyncExternalStore(
    (e) => {
      b.add(e);
      return () => b.delete(e);
    },
    () => h,
    () => v,
  );
}
function useMoi() {
  let t = useEtat();
  return t.users.find((e) => e.id === t.sessionId) ?? null;
}
function choisirCookies(e) {
  try {
    localStorage.setItem('presdici:cookies', e);
  } catch (e) {}
  majEtat((t) => {
    t.cookies = e;
  });
}
let S = false;
function demarrer() {
  if (!S) {
    S = true;
    h.cookies = (() => {
      try {
        return localStorage.getItem('presdici:cookies') || null;
      } catch (e) {
        return null;
      }
    })();
    try {
      let e = JSON.parse(localStorage.getItem('presdici:cache') || 'null');
      if (e) {
        h.pros = e.pros || [];
        h.avis = e.avis || [];
        h.stories = e.stories || [];
        h.equipe = e.equipe || [];
        if (e.moi) {
          h.users = [e.moi];
          h.sessionId = e.moi.id;
          h.suivis = e.suivis || [];
          h.vues = e.vues || [];
          h.rdvs = e.rdvs || [];
          h.pret = true;
        }
      }
    } catch (e) {}
    window.addEventListener('online', () => {
      majEtat((e) => {
        e.horsLigne = false;
      });
      M();
    });
    window.addEventListener('offline', () =>
      majEtat((e) => {
        e.horsLigne = true;
      }),
    );
    h.horsLigne = !navigator.onLine;
    w();
    setTimeout(() => {
      if (!h.pret) {
        majEtat((e) => {
          e.pret = true;
        });
      }
    }, 8000);
    sb.auth
      .getSession()
      .then((e) => {
        var t;
        let { data: data2 } = e;
        return M(((t = data2.session) == null ? undefined : t.user.id) ?? null);
      })
      .catch(() => M(null));
    sb.auth.onAuthStateChange((e, t) => {
      if (t) {
        (function (e) {
          let t = e2();
          let i = t.findIndex((t) => t.id === e.user.id);
          let r = h.users.find((t) => t.id === e.user.id);
          let n = {
            ...(i >= 0 ? t[i] : {}),
            id: e.user.id,
            email: e.user.email || '',
            at: e.access_token,
            rt: e.refresh_token,
            ...(r
              ? {
                  prenom: r.prenom,
                  nom: r.nom,
                  username: r.username,
                  photo: r.photo,
                }
              : {}),
          };
          if (i >= 0) {
            t[i] = n;
          } else {
            t.unshift(n);
          }
          e4(t);
        })(t);
      }
      if (e === 'SIGNED_OUT') {
        N = false;
      }
      if (t && (e === 'SIGNED_IN' || e === 'INITIAL_SESSION')) {
        if (!N) {
          N = true;
          setTimeout(() => {
            sb.functions
              .invoke('notifier', {
                body: {
                  ua: navigator.userAgent,
                },
              })
              .catch(() => {});
          }, 0);
        }
        E(t.user.id);
      }
      if (e === 'SIGNED_OUT') {
        E(null);
      }
      if (e === 'PASSWORD_RECOVERY' && !location.pathname.startsWith('/nouveau-mot-de-passe')) {
        location.assign('/nouveau-mot-de-passe/');
      }
      if (e === 'SIGNED_IN' || e === 'SIGNED_OUT' || e === 'USER_UPDATED') {
        M((t == null ? undefined : t.user.id) ?? null);
      }
    });
  }
}
let N = false;
let C = null;
let ecouteursNotif = new Set();
function E(e) {
  if (C) {
    sb.removeChannel(C);
    C = null;
  }
  if (e) {
    C = sb
      .channel('notifs-' + e)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifs',
          filter: `user_id=eq.${e}`,
        },
        (e) => {
          let t = e.new;
          let i = {
            id: t.id,
            userId: t.user_id,
            icone: t.icone,
            titre: t.titre,
            texte: t.texte,
            lien: t.lien,
            lu: t.lu,
            at: p(t.at),
          };
          if (!h.notifs.some((e) => e.id === i.id)) {
            majEtat((e) => {
              e.notifs = [i, ...e.notifs];
            });
            ecouteursNotif.forEach((e) => e(i));
            // l'écran suit : un RDV vient de changer
            if (/^\/(rdv|pro|solde|avis|admin)/.test(i.lien || '')) {
              M();
            }
          }
        },
      )
      .subscribe();
  }
}
async function M() {
  var e;
  let t = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : h.sessionId;
  try {
    await P(t);
  } catch (e) {
    majEtat((e) => {
      e.pret = true;
      e.synchro = true;
      e.horsLigne = !navigator.onLine;
    });
  }
  if (t && ((e = h.users.find((e) => e.id === t)) == null ? undefined : e.suspendu)) {
    await sb.auth.signOut();
    try {
      await P(null);
    } catch (e) {}
  }
}
// une seule réponse en erreur : on garde l'écran d'avant au lieu de le vider
let verifier = (l) => l.forEach((x) => { if (x.error) { throw x.error; } });
async function P(e) {
  let t = await sb.from('pros').select('*');
  if (t.error) {
    throw t.error;
  }
  let i = await sb.from('stories').select('*').order('created_at', {
    ascending: true,
  });
  let r = [];
  let s = [];
  let a = [];
  let o = [];
  let l = [];
  let u = [];
  let d = [];
  let c = [];
  let v = [];
  let conges = [];
  let versements = [];
  let equipe = await sb.from('equipe').select('*').order('created_at').order('id');
  verifier([i, equipe]);
  let tests = new Set();
  if (e) {
    let rep = await Promise.all([
      sb.from('profiles').select('*'),
      sb.from('rdvs').select('*'),
      sb.from('signalements').select('*').order('at', {
        ascending: false,
      }),
      sb
        .from('notifs')
        .select('*')
        .eq('user_id', e)
        .order('at', {
          ascending: false,
        })
        .limit(60),
      sb.from('mouvements').select('*').order('at', {
        ascending: false,
      }),
      sb.from('pro_prives').select('*'),
      sb.from('rdv_codes').select('*'),
      sb.rpc('contacts_rdv'),
      sb.from('conges').select('*').order('debut'),
      sb.from('versements').select('*').order('created_at', { ascending: false }),
      sb.from('paiements').select('rdv_id').eq('moyen', 'test'),
    ]);
    verifier(rep);
    let [t, i, f, h, b, w, codes, tels, cg, vs, pt] = rep;
    tests = new Set(pt.data.map((x) => x.rdv_id));
    o = (t.data || []).map(m);
    l = (i.data || []).map(g).map((x) => ({
      ...x,
      code: (codes.data || []).find((c) => c.rdv_id === x.id)?.code,
      test: tests.has(x.id),
      telPro: (tels.data || []).find((c) => c.rdv_id === x.id)?.tel || undefined,
    }));
    conges = (cg.data || []).map((x) => ({ id: x.id, proId: x.pro_id, membreId: x.membre_id || null, debut: p(x.debut), fin: p(x.fin), motif: x.motif }));
    versements = (vs.data || []).map((x) => ({ id: x.id, proId: x.pro_id, rdvId: x.rdv_id, montant: x.montant, statut: x.statut, reference: x.reference, at: p(x.created_at), verseLe: p(x.verse_le) }));
    v = w.data || [];
    u = (f.data || []).map((e) => ({
      id: e.id,
      storyId: e.story_id || undefined,
      rdvId: e.rdv_id,
      deId: e.de_id,
      cible: e.cible,
      cibleId: e.cible_id,
      motifs: e.motifs,
      texte: e.texte,
      statut: e.statut,
      decision: e.decision,
      at: p(e.at),
    }));
    d = (h.data || []).map((e) => ({
      id: e.id,
      userId: e.user_id,
      icone: e.icone,
      titre: e.titre,
      texte: e.texte,
      lien: e.lien,
      lu: e.lu,
      at: p(e.at),
    }));
    c = (b.data || []).map((e) => ({
      id: e.id,
      userId: e.user_id,
      type: e.type,
      montant: e.montant,
      label: e.label,
      at: p(e.at),
    }));
    if (!o.some((t) => t.id === e)) {
      e = null;
    }
    if (e) {
      let [t, i, o] = await Promise.all([
        sb.from('story_vues').select('story_id').eq('user_id', e),
        sb.from('story_reactions').select('story_id').eq('user_id', e),
        sb.from('suivis').select('pro_id').eq('user_id', e),
      ]);
      r = (t.data || []).map((e) => e.story_id);
      s = (i.data || []).map((e) => e.story_id);
      a = (o.data || []).map((e) => e.pro_id);
    }
  }
  let b = await sb.from('avis').select('*');
  verifier([b]);
  majEtat((n) => {
    n.sessionId = e;
    n.users = o;
    n.rdvs = l;
    n.signalements = u;
    n.notifs = d;
    n.mouvements = c;
    n.pros = (t.data || []).map((e) => {
      let t;
      t = v.find((t) => t.pro_id === e.id);
      return {
        id: e.id,
        ownerId: e.owner_id,
        nom: e.nom,
        categorie: e.categorie,
        quartier: e.quartier || '',
        adresse: e.adresse || undefined,
        lat: e.lat,
        lng: e.lng,
        photos: e.photos || [],
        realisations: e.realisations || [],
        services: e.services || [],
        salon: e.salon,
        domicile: e.domicile,
        fraisDeplacement: e.frais_deplacement,
        horaires: e.horaires,
        pause: e.pause,
        joursOff: e.jours_off || [],
        verifie: e.verifie,
        pieceFournie: e.piece_fournie,
        statut: e.statut,
        plan: e.plan,
        planJusqua: p(e.plan_jusqua),
        fondateur: e.fondateur,
        miseEnAvantJusqua: p(e.mise_en_avant_jusqua),
        boostOffertLe: p(e.boost_offert_le),
        om: t == null ? undefined : t.om,
        tel: t == null ? undefined : t.tel,
        bio: e.bio || '',
        reactivite: e.reactivite,
        createdAt: p(e.created_at),
        banniere: e.banniere || undefined,
        liens: e.liens || {},
        bloques: e.bloques || [],
      };
    });
    n.avis = (b.data || []).map((e) => ({
      id: e.id,
      rdvId: e.rdv_id,
      proId: e.pro_id,
      clientId: e.client_id,
      prenom: e.prenom,
      note: e.note,
      tags: e.tags,
      texte: e.texte,
      at: p(e.at),
    }));
    n.stories = (i.data || []).map(f);
    n.vues = r;
    n.reactions = s;
    n.suivis = a;
    n.conges = conges;
    n.versements = versements;
    n.equipe = (equipe.data || []).map((x) => ({ id: x.id, proId: x.pro_id, nom: x.nom, metier: x.metier, photo: x.photo || undefined, services: x.services || [], horaires: x.horaires, actif: x.actif }));
    n.horsLigne = false;
    n.pret = true;
    n.synchro = true;
  });
  try {
    localStorage.setItem(
      'presdici:cache',
      JSON.stringify({
        pros: h.pros.map((e) => ({
          ...e,
          om: undefined,
          tel: undefined,
        })),
        avis: h.avis,
        stories: h.stories.filter((e) => !e.masquee),
        moi: h.users.find((e) => e.id === h.sessionId) || null,
        suivis: h.suivis,
        vues: h.vues,
        equipe: h.equipe,
        rdvs: h.rdvs.filter((x) => x.clientId === h.sessionId).slice(-30), // le QR marche sans internet
      }),
    );
  } catch (e) {}
}
let gnf = (e) => new Intl.NumberFormat('fr-FR').format(Math.round(e)).replace(/ | /g, ' ') + ' GNF';
let heure = (e) =>
  new Date(e).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Conakry',
  });
let dateCourte = (e) =>
  new Date(e).toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'Africa/Conakry',
  });
let dateLongue = (e) =>
  new Date(e).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'Africa/Conakry',
  });
let notePro = (e, t) => {
  let i = e.avis.filter((e) => e.proId === t);
  if (i.length) {
    return {
      note: Math.round((i.reduce((e, t) => e + t.note, 0) / i.length) * 10) / 10,
      nb: i.length,
    };
  } else {
    return {
      note: 0,
      nb: 0,
    };
  }
};
function distance(e, t) {
  if (t.lat == null || t.lng == null) {
    return null;
  }
  let i = ((t.lat - e.lat) * Math.PI) / 180;
  let r = ((t.lng - e.lng) * Math.PI) / 180;
  return (
    Math.asin(
      Math.sqrt(Math.sin(i / 2) ** 2 + Math.cos((e.lat * Math.PI) / 180) * Math.cos((t.lat * Math.PI) / 180) * Math.sin(r / 2) ** 2),
    ) * 12742
  );
}
let CENTRE = {
  lat: 9.5952,
  lng: -13.6283,
};
let texteDistance = (e) => (e == null ? '' : e < 1 ? `${Math.round((e * 1000) / 50) * 50} m` : `${e.toFixed(1).replace('.', ',')} km`);
let enMinutes = (e) => {
  let [etat1, setEtat1] = e.split(':').map(Number);
  return etat1 * 60 + setEtat1;
};
let enHeure = (e) => `${String(Math.floor(e / 60)).padStart(2, '0')}:${String(e % 60).padStart(2, '0')}`;
let uid = function (e = '') {
  return e + Math.random().toString(36).slice(2, 9);
};
let horairesParDefaut = () =>
  [0, 1, 2, 3, 4, 5, 6].map((e) => ({
    ouvert: e !== 0,
    debut: '09:00',
    fin: '20:00',
  }));
function localiser() {
  return new Promise((e) => {
    if (!navigator.geolocation) {
      return e(null);
    }
    navigator.geolocation.getCurrentPosition(
      (t) => {
        let i = {
          lat: t.coords.latitude,
          lng: t.coords.longitude,
        };
        majEtat((e) => {
          e.ici = i;
        });
        e(i);
      },
      () => e(null),
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 30000,
      },
    );
  });
}
let Y = (e) =>
  /Invalid login/i.test(e)
    ? 'Identifiant ou mot de passe incorrect.'
    : /Email not confirmed/i.test(e)
      ? 'Confirme d’abord ton email : clique sur le lien reçu.'
      : /already registered/i.test(e)
        ? 'Cet email a déjà un compte.'
        : /rate limit/i.test(e)
          ? 'Trop d’essais. Réessaie dans quelques minutes.'
          : /Password should/i.test(e)
            ? 'Mot de passe trop faible : 8 caractères minimum.'
            : /different from the old/i.test(e)
              ? 'Choisis un mot de passe différent de l’ancien.'
              : /session.*missing|Auth session/i.test(e)
                ? 'Lien expiré. Redemande un lien depuis « Mot de passe oublié ».'
                : 'Erreur : ' + e;
async function connexionGoogle() {
  let { error: error2 } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin + '/',
    },
  });
  if (error2) {
    return 'Connexion Google impossible pour le moment.';
  } else {
    return null;
  }
}
async function connexion(e, t) {
  let i = e.trim();
  if (!i.includes('@')) {
    let { data: data2 } = await sb.rpc('email_de', {
      u: i,
    });
    if (!data2) {
      return 'Identifiant ou mot de passe incorrect.';
    }
    i = data2;
  }
  let { data: data3, error: error2 } = await sb.auth.signInWithPassword({
    email: i,
    password: t,
  });
  if (error2) {
    return Y(error2.message);
  }
  await M(data3.user.id);
  let a = h.users.find((e) => e.id === data3.user.id);
  if (a == null ? undefined : a.suspendu) {
    await sb.auth.signOut();
    await M(null);
    return 'Ce compte est suspendu. Contacte l’équipe.';
  } else {
    return null;
  }
}
async function inscription(e) {
  let { data: data2 } = await sb.rpc('username_libre', {
    u: e.username.trim(),
  });
  if (data2 === false) {
    return {
      erreur: 'Ce nom d’utilisateur est pris.',
    };
  }
  let { password: password2, email: email2, ...s } = e;
  let { data: data3, error: error2 } = await sb.auth.signUp({
    email: email2.trim(),
    password: password2,
    options: {
      data: {
        ...s,
        username: e.username.trim(),
      },
      emailRedirectTo: location.origin + '/onboarding/',
    },
  });
  if (error2) {
    return {
      erreur: Y(error2.message),
    };
  } else if (data3.session) {
    await M(data3.user.id);
    return {};
  } else {
    return {
      confirmer: true,
    };
  }
}
async function motDePasseOublie(e) {
  let { error: error2 } = await sb.auth.resetPasswordForEmail(e.trim(), {
    redirectTo: location.origin + '/nouveau-mot-de-passe/',
  });
  if (error2) {
    return Y(error2.message);
  } else {
    return null;
  }
}
async function changerMotDePasseOublie(e) {
  let { data: data2 } = await sb.auth.getSession();
  if (!data2.session) {
    return 'Lien expiré. Redemande un lien depuis « Mot de passe oublié ».';
  }
  let { error: error2 } = await sb.auth.updateUser({
    password: e,
  });
  if (error2) {
    return Y(error2.message);
  } else {
    return null;
  }
}
async function deconnexion() {
  let e = h.sessionId;
  if (e) {
    e3(e);
  }
  await sb.auth.signOut({
    scope: 'local',
  });
  try {
    localStorage.removeItem('presdici:cache');
  } catch (e) {}
  h.rdvs = [];
  await M(null);
}
async function supprimerCompte() {
  let { error: error2 } = await sb.rpc('supprimer_mon_compte');
  if (error2) {
    return Y(error2.message);
  } else {
    await sb.auth.signOut();
    await M(null);
    return null;
  }
}
let ei = {
  prenom: 'prenom',
  nom: 'nom',
  tel: 'tel',
  quartier: 'quartier',
  photo: 'photo',
  onboarded: 'onboarded',
  proPromoVu: 'pro_promo_vu',
  interests: 'interests',
  favoris: 'favoris',
  theme: 'theme',
  notifs: 'notifs',
  position: 'position',
  prosMasques: 'pros_masques',
};
async function modifierMoi(e) {
  let i = h.users.find((e) => e.id === h.sessionId);
  if (!i) {
    return;
  }
  let r = {
    ...i,
  };
  e(i);
  w();
  let s = {};
  for (let e of Object.keys(ei)) {
    if (JSON.stringify(i[e]) !== JSON.stringify(r[e])) {
      s[ei[e]] = i[e] ?? null;
    }
  }
  if (Object.keys(s).length) {
    let { error: error2 } = await sb.from('profiles').update(s).eq('id', i.id);
    if (error2) {
      Object.assign(i, r);
      w();
      return Y(error2.message);
    }
  }
  return null;
}
async function en(e, t) {
  if (!e.startsWith('data:')) {
    return e;
  }
  let i = await (await fetch(e)).blob();
  let r = `${t}/${uid()}.jpg`;
  let { error: error2 } = await sb.storage.from('photos').upload(r, i, {
    contentType: 'image/jpeg',
  });
  if (error2) {
    throw error2;
  }
  return sb.storage.from('photos').getPublicUrl(r).data.publicUrl;
}
async function demanderPro(e) {
  let t = h.users.find((e) => e.id === h.sessionId);
  if (!t) {
    return 'Connecte-toi d’abord.';
  }
  try {
    let i = await Promise.all(e.photos.map((e) => en(e, t.id)));
    let r = await Promise.all(e.realisations.map((e) => en(e, t.id)));
    let { data: data2, error: error2 } = await sb
      .from('pros')
      .insert({
        owner_id: t.id,
        nom: e.nom,
        categorie: e.categorie,
        quartier: t.quartier,
        lat: e.lat,
        lng: e.lng,
        photos: i,
        realisations: r,
        services: e.services,
        salon: e.salon,
        domicile: e.domicile,
        frais_deplacement: e.domicile ? e.fraisDeplacement : 0,
        horaires: e.horaires || horairesParDefaut(),
        bio: e.bio,
      })
      .select('id')
      .single();
    if (error2) {
      return Y(error2.message);
    }
    let o = e.piece ? await eZ(t.id, e.piece) : null;
    await sb.from('pro_prives').insert({
      pro_id: data2.id,
      om: e.om,
      tel: t.tel,
      piece: o,
    });
    await M();
    return null;
  } catch (e) {
    return 'Envoi des photos impossible : ' + ((e == null ? undefined : e.message) || e);
  }
}
async function modifierPro(e, t) {
  let { error: error2 } = await sb.from('pros').update(t).eq('id', e);
  await M();
  if (error2) {
    return Y(error2.message);
  } else {
    return null;
  }
}
async function validerPro(e, t) {
  var i;
  var r;
  return modifierPro(e, {
    statut: t ? 'valide' : 'refuse',
    verifie: !!t && (r = (i = h.pros.find((t) => t.id === e)) == null ? undefined : i.pieceFournie) != null && r,
  });
}
async function signaler(e) {
  let { error: error2 } = await sb.from('signalements').insert({
    rdv_id: e.rdvId ?? null,
    de_id: h.sessionId,
    cible: e.cible,
    cible_id: e.cibleId,
    motifs: e.motifs,
    texte: e.texte,
  });
  await M();
  if (error2) {
    return Y(error2.message);
  } else {
    return null;
  }
}
async function marquerLues(e) {
  majEtat((t) =>
    t.notifs.forEach((t) => {
      if (!e || e.includes(t.id)) {
        t.lu = true;
      }
    }),
  );
  let t = sb
    .from('notifs')
    .update({
      lu: true,
    })
    .eq('user_id', h.sessionId);
  if (e) {
    t = t.in('id', e);
  }
  await t;
}
async function traiterSignalement(e, t, i) {
  await sb
    .from('signalements')
    .update({
      statut: 'traite',
      decision: t,
    })
    .eq('id', e);
  if (t === 'Suspension') {
    if (i.cible === 'pro') {
      await sb
        .from('pros')
        .update({
          statut: 'suspendu',
        })
        .eq('id', i.cibleId);
    } else {
      await sb
        .from('profiles')
        .update({
          suspendu: true,
        })
        .eq('id', i.cibleId);
    }
  }
  await M();
}
async function suspendreUtilisateur(e, t) {
  await sb
    .from('profiles')
    .update({
      suspendu: t,
    })
    .eq('id', e);
  await M();
}
function vibrer(e = 12) {
  try {
    var t;
    var i;
    if ((t = (i = navigator).vibrate) != null) {
      t.call(i, e);
    }
  } catch (e) {}
}
let em = [
  '12345678',
  '123456789',
  '1234567890',
  'password',
  'motdepasse',
  'azertyui',
  'azerty123',
  'qwertyui',
  '00000000',
  '11111111',
  '12341234',
  'abcd1234',
  'password1',
  'iloveyou',
  'conakry1',
  'guinee224',
  'bonjour1',
];
function forceMotDePasse(e, t = []) {
  let i = [];
  if (e.length < 8) {
    i.push('8 caractères minimum');
  }
  if (!/[a-zA-Z]/.test(e)) {
    i.push('au moins une lettre');
  }
  if (!/\d/.test(e)) {
    i.push('au moins un chiffre');
  }
  let r = e.toLowerCase();
  if (em.includes(r) || /^(.)\1+$/.test(e) || t.some((e) => e && e.length >= 3 && r.includes(e.toLowerCase()))) {
    i.push('pas trop facile à deviner (ni ton nom, ni 12345678)');
  }
  let n = 0;
  if (e.length >= 8) {
    n++;
  }
  if (e.length >= 12) {
    n++;
  }
  if (/[a-z]/.test(e) && /[A-Z]/.test(e)) {
    n++;
  }
  if (/\d/.test(e) && /[^a-zA-Z0-9]/.test(e)) {
    n++;
  }
  if (i.length) {
    n = Math.min(n, 1);
  }
  let s = Math.max(0, Math.min(4, n));
  return {
    score: s,
    label: ['Trop faible', 'Faible', 'Correct', 'Fort', 'Très fort'][s],
    ok: i.length === 0,
    manque: i,
  };
}
async function changerMotDePasse(e, t) {
  let i = h.users.find((e) => e.id === h.sessionId);
  if (!i) {
    return 'Connecte-toi d’abord.';
  }
  let { error: error2 } = await sb.auth.signInWithPassword({
    email: i.email,
    password: e,
  });
  if (error2) {
    return 'Ton mot de passe actuel est incorrect.';
  }
  if (e === t) {
    return 'Choisis un mot de passe différent de l’actuel.';
  }
  let { error: error3 } = await sb.auth.updateUser({
    password: t,
  });
  if (error3) {
    return Y(error3.message);
  } else {
    return null;
  }
}
async function changerUsername(e) {
  let { data: data2, error: error2 } = await sb.rpc('changer_username', {
    u: e,
  });
  if (error2) {
    return Y(error2.message);
  } else {
    return data2 || (await M(), null);
  }
}
async function changerEmail(e) {
  let { error: error2 } = await sb.auth.updateUser(
    {
      email: e.trim(),
    },
    {
      emailRedirectTo: location.origin + '/profil/',
    },
  );
  if (error2) {
    return Y(error2.message);
  } else {
    return null;
  }
}
async function changerPhoto(e) {
  let t = h.users.find((e) => e.id === h.sessionId);
  if (!t) {
    return 'Connecte-toi d’abord.';
  }
  try {
    let i = e ? await en(e, t.id) : null;
    await modifierMoi((e) => {
      e.photo = i ?? undefined;
    });
    return null;
  } catch (e) {
    return 'Envoi impossible : ' + ((e == null ? undefined : e.message) || e);
  }
}
async function mesAppareils() {
  let { data: data2 } = await sb.from('appareils').select('*').order('dernier_vu', {
    ascending: false,
  });
  return (data2 || []).map((e) => ({
    id: e.id,
    libelle: e.libelle,
    premier: p(e.premier_vu),
    dernier: p(e.dernier_vu),
  }));
}
async function deconnecterAutres() {
  let { error: error2 } = await sb.auth.signOut({
    scope: 'others',
  });
  if (error2) {
    return Y(error2.message);
  } else {
    return null;
  }
}
async function supprimerAppareil(e) {
  await sb.from('appareils').delete().eq('id', e);
}
async function masquerPro(e, t) {
  await modifierMoi((i) => {
    i.prosMasques = t ? [...new Set([...i.prosMasques, e])] : i.prosMasques.filter((t) => t !== e);
  });
}
async function mesFilleuls() {
  let { data: data2 } = await sb.rpc('mes_filleuls');
  return data2 || 0;
}
async function nbAbonnes(e) {
  let { data: data2 } = await sb.rpc('nb_abonnes', {
    p: e,
  });
  return data2 || 0;
}
async function suivre(e, t) {
  majEtat((i) => {
    i.suivis = t ? [...new Set([...i.suivis, e])] : i.suivis.filter((t) => t !== e);
  });
  if (
    (t
      ? await sb.from('suivis').insert({
          pro_id: e,
        })
      : await sb.from('suivis').delete().eq('pro_id', e).eq('user_id', h.sessionId)
    ).error &&
    t
  ) {
    majEtat((t) => {
      t.suivis = t.suivis.filter((t) => t !== e);
    });
  }
}
let storiesActives = (e, t) => e.stories.filter((e) => e.proId === t && !e.masquee && e.expire > Date.now());
let storiesALaUne = (e, t) => e.stories.filter((e) => e.proId === t && !e.masquee && e.aLaUne);
async function posterStory(e, t, i, r) {
  let s = h.users.find((e) => e.id === h.sessionId);
  if (!s) {
    return 'Connecte-toi d’abord.';
  }
  let a = t.type.startsWith('video/');
  if (a && t.size > 26214400) {
    return 'Vidéo trop lourde (25 Mo max).';
  }
  try {
    let o = t;
    let l = a ? t.name.split('.').pop() || 'mp4' : 'jpg';
    if (!a) {
      o = await ek(t, 1440);
      l = 'jpg';
    }
    let u = `${s.id}/stories/${uid()}.${l}`;
    let { error: error2 } = await sb.storage.from('photos').upload(u, o, {
      contentType: a ? t.type || 'video/mp4' : 'image/jpeg',
    });
    if (error2) {
      throw error2;
    }
    let c = sb.storage.from('photos').getPublicUrl(u).data.publicUrl;
    let p = await sb.from('stories').insert({
      pro_id: e,
      media: c,
      type: a ? 'video' : 'photo',
      legende: i.trim().slice(0, 140),
      musique: r || null,
    });
    if (p.error) {
      return Y(p.error.message);
    }
    await M();
    return null;
  } catch (e) {
    return 'Envoi impossible : ' + ((e == null ? undefined : e.message) || e);
  }
}
async function ek(e, t = 1440) {
  let i = await createImageBitmap(e);
  let r = Math.min(1, t / Math.max(i.width, i.height));
  let n = document.createElement('canvas');
  n.width = Math.round(i.width * r);
  n.height = Math.round(i.height * r);
  n.getContext('2d').drawImage(i, 0, 0, n.width, n.height);
  return new Promise((e) => n.toBlob((t) => e(t), 'image/jpeg', 0.82));
}
async function modifierStory(e, t) {
  let { error: error2 } = await sb.from('stories').update(t).eq('id', e);
  await M();
  if (error2) {
    return Y(error2.message);
  } else {
    return null;
  }
}
async function supprimerStory(e) {
  let { error: error2 } = await sb.from('stories').delete().eq('id', e);
  await M();
  if (error2) {
    return Y(error2.message);
  } else {
    return null;
  }
}
async function marquerVue(e) {
  if (!!h.sessionId && !h.vues.includes(e)) {
    majEtat((t) => {
      t.vues = [...t.vues, e];
    });
    await sb.from('story_vues').insert({
      story_id: e,
    });
  }
}
async function basculerCoeur(e) {
  let t = h.reactions.includes(e);
  majEtat((i) => {
    i.reactions = t ? i.reactions.filter((t) => t !== e) : [...i.reactions, e];
  });
  if (t) {
    await sb.from('story_reactions').delete().eq('story_id', e).eq('user_id', h.sessionId);
  } else {
    await sb.from('story_reactions').insert({
      story_id: e,
    });
  }
}
async function statsStories(e) {
  if (!e.length) {
    return {};
  }
  let [t, i] = await Promise.all([
    sb.from('story_vues').select('story_id').in('story_id', e),
    sb.from('story_reactions').select('story_id').in('story_id', e),
  ]);
  let r = {};
  e.forEach((e) => {
    r[e] = {
      vues: 0,
      coeurs: 0,
    };
  });
  (t.data || []).forEach((e) => {
    r[e.story_id].vues++;
  });
  (i.data || []).forEach((e) => {
    r[e.story_id].coeurs++;
  });
  return r;
}
async function signalerStory(e, t) {
  let { error: error2 } = await sb.from('signalements').insert({
    de_id: h.sessionId,
    cible: 'pro',
    cible_id: e.proId,
    motifs: [t],
    texte: 'Story signalée',
    story_id: e.id,
  });
  if (error2) {
    return Y(error2.message);
  } else {
    return null;
  }
}
async function abonnes(e) {
  let { data: data2 } = await sb.from('suivis').select('user_id, at').eq('pro_id', e).order('at', {
    ascending: false,
  });
  let i = (data2 || []).map((e) => e.user_id);
  let { data: data3 } = i.length
    ? await sb.rpc('profils_publics', {
        ids: i,
      })
    : {
        data: [],
      };
  return (data2 || []).map((e) => ({
    id: e.user_id,
    at: p(e.at),
    ...((data3 || []).find((t) => t.id === e.user_id) || {
      prenom: 'Utilisateur',
      username: '',
      photo: null,
    }),
  }));
}
async function bloquerClient(e, t, i) {
  let r = h.pros.find((t) => t.id === e);
  if (!r) {
    return;
  }
  let s = i ? [...new Set([...r.bloques, t])] : r.bloques.filter((e) => e !== t);
  let a = await modifierPro(e, {
    bloques: s,
  });
  if (i && !a) {
    await sb.from('suivis').delete().eq('pro_id', e).eq('user_id', t);
  }
  return a;
}
let eF = (e) => {
  try {
    return JSON.parse(localStorage.getItem(e) || '[]');
  } catch (e) {
    return [];
  }
};
let eA = (e, t) => {
  try {
    localStorage.setItem(e, JSON.stringify(t));
  } catch (e) {}
};
let recherchesRecentes = () => eF('presdici:recherches');
function noterRecherche(e) {
  let t = e.trim();
  if (!(t.length < 2)) {
    eA('presdici:recherches', [t, ...recherchesRecentes().filter((e) => e.toLowerCase() !== t.toLowerCase())].slice(0, 8));
  }
}
function viderRecherches() {
  eA('presdici:recherches', []);
}
let prosVus = () => eF('presdici:vus');
function noterProVu(e) {
  eA('presdici:vus', [e, ...prosVus().filter((t) => t !== e)].slice(0, 10));
}
let eV = null;
let eH = new Set();
function useInstallation() {
  let i = useSyncExternalStore(
    (e) => {
      eH.add(e);
      return () => eH.delete(e);
    },
    () => !!eV,
    () => false,
  );
  return {
    dispo: i,
    installee: typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || !!navigator.standalone),
    ios: typeof navigator != 'undefined' && /iPhone|iPad/.test(navigator.userAgent),
    installer: async () => {
      if (!eV) {
        return false;
      }
      eV.prompt();
      let e = await eV.userChoice;
      eV = null;
      eH.forEach((e) => e());
      return (e == null ? undefined : e.outcome) === 'accepted';
    },
  };
}
async function modifierFiche(e, t) {
  let i = h.users.find((e) => e.id === h.sessionId);
  if (!i) {
    return 'Connecte-toi d’abord.';
  }
  try {
    let r = {
      bio: t.bio.trim().slice(0, 400),
      liens: t.liens,
    };
    if (t.banniere !== undefined) {
      r.banniere = t.banniere ? await en(t.banniere, i.id) : null;
    }
    return await modifierPro(e, r);
  } catch (e) {
    return 'Envoi impossible : ' + ((e == null ? undefined : e.message) || e);
  }
}
async function eZ(e, t) {
  let i = await ek(t, 1600);
  let r = `${e}/piece-${uid()}.jpg`;
  let { error: error2 } = await sb.storage.from('identites').upload(r, i, {
    contentType: 'image/jpeg',
  });
  if (error2) {
    throw error2;
  }
  return r;
}
async function envoyerPiece(e, t) {
  let i = h.users.find((e) => e.id === h.sessionId);
  if (!i) {
    return 'Connecte-toi d’abord.';
  }
  try {
    let r = await eZ(i.id, t);
    let s = await sb
      .from('pro_prives')
      .update({
        piece: r,
      })
      .eq('pro_id', e);
    if (s.error) {
      return Y(s.error.message);
    }
    await M();
    return null;
  } catch (e) {
    return 'Envoi impossible : ' + ((e == null ? undefined : e.message) || e);
  }
}
async function lienPiece(e) {
  var t;
  var i;
  let { data: data2 } = await sb.from('pro_prives').select('piece').eq('pro_id', e).maybeSingle();
  if (
    (data2 == null ? undefined : data2.piece) &&
    (i = (t = (await sb.storage.from('identites').createSignedUrl(data2.piece, 600)).data) == null ? undefined : t.signedUrl) != null
  ) {
    return i;
  } else {
    return null;
  }
}
if (typeof window !== 'undefined') {
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  eV = e;
  eH.forEach((e) => e());
});
window.addEventListener('appinstalled', () => {
  eV = null;
  eH.forEach((e) => e());
});
}
let eX = new Set();
function evenementPro(e, t) {
  if (!h.sessionId) {
    return;
  }
  let i = t + e;
  if (t !== 'vue_fiche' || !eX.has(i)) {
    eX.add(i);
    sb.from('pro_events')
      .insert({
        pro_id: e,
        type: t,
      })
      .then(() => {});
  }
}
async function statsPro(e, t = 7) {
  let { data: data2 } = await sb.rpc('stats_pro', {
    pid: e,
    jours: t,
  });
  return data2 ?? null;
}
async function modifierInfosPro(e, t) {
  let i = h.users.find((e) => e.id === h.sessionId);
  if (!i) {
    return 'Connecte-toi d’abord.';
  }
  try {
    let r = (e) => Promise.all(e.map((e) => (e.startsWith('data:') ? en(e, i.id) : e)));
    let [s, a] = await Promise.all([r(t.photos), r(t.realisations)]);
    let { error: error2 } = await sb
      .from('pros')
      .update({
        nom: t.nom.trim(),
        categorie: t.categorie,
        quartier: t.quartier.trim(),
        photos: s,
        realisations: a,
      })
      .eq('id', e);
    if (error2) {
      return Y(error2.message);
    }
    if (t.om) {
      await sb
        .from('pro_prives')
        .update({
          om: t.om.replace(/\s/g, ''),
        })
        .eq('pro_id', e);
    }
    await M();
    return null;
  } catch (e) {
    return 'Envoi des photos impossible : ' + ((e == null ? undefined : e.message) || e);
  }
}
let e2 = () => {
  try {
    return JSON.parse(localStorage.getItem('presdici:comptes') || '[]');
  } catch (e) {
    return [];
  }
};
let e4 = (e) => {
  try {
    localStorage.setItem('presdici:comptes', JSON.stringify(e.slice(0, 5)));
  } catch (e) {}
};
function e3(e) {
  e4(e2().filter((t) => t.id !== e));
}
function comptesEnregistres() {
  let e = h.users.find((e) => e.id === h.sessionId);
  if (e) {
    let t = e2();
    let i = t.find((t) => t.id === e.id);
    if (i) {
      Object.assign(i, {
        prenom: e.prenom,
        nom: e.nom,
        username: e.username,
        photo: e.photo,
      });
      e4(t);
    }
  }
  return e2();
}
async function changerDeCompte(e) {
  let t = e2().find((t) => t.id === e);
  if (!t) {
    return 'Compte introuvable.';
  }
  let { error: error2 } = await sb.auth.setSession({
    access_token: t.at,
    refresh_token: t.rt,
  });
  if (error2) {
    e3(e);
    return 'Session expirée pour ce compte : reconnecte-toi.';
  }
  try {
    localStorage.removeItem('presdici:cache');
  } catch (e) {}
  location.assign('/accueil/');
  return null;
}
async function ajouterCompte() {
  comptesEnregistres();
  await sb.auth.signOut({
    scope: 'local',
  });
  try {
    localStorage.removeItem('presdici:cache');
  } catch (e) {}
  location.assign('/connexion/');
}
function oublierCompte(e) {
  e3(e);
}
function e7(e) {
  return new Promise((t, i) => {
    let r = 'dz' + Math.random().toString(36).slice(2);
    let n = document.createElement('script');
    let s = () => {
      delete window[r];
      n.remove();
    };
    window[r] = (e) => {
      s();
      t(e);
    };
    n.onerror = () => {
      s();
      i(Error('réseau'));
    };
    n.src = `${e}${e.includes('?') ? '&' : '?'}output=jsonp&callback=${r}`;
    document.body.appendChild(n);
    setTimeout(() => {
      if (window[r]) {
        s();
        i(Error('délai'));
      }
    }, 10000);
  });
}
async function chercherSons(e) {
  return ((await e7(`https://api.deezer.com/search?q=${encodeURIComponent(e)}&limit=15`)).data || [])
    .filter((e) => e.preview)
    .map((e) => {
      var t;
      var i;
      return {
        id: e.id,
        titre: e.title_short || e.title,
        artiste: ((t = e.artist) == null ? undefined : t.name) || '',
        cover: ((i = e.album) == null ? undefined : i.cover_medium) || '',
        preview: e.preview,
      };
    });
}
async function extraitDeezer(e) {
  try {
    return (await e7(`https://api.deezer.com/track/${e}`)).preview || null;
  } catch (e) {
    return null;
  }
}
let planEffectif = (e) => (e.plan !== 'gratuit' && e.planJusqua && e.planJusqua < Date.now() ? 'gratuit' : e.plan);
let estBooste = (e) => !!e.miseEnAvantJusqua && !!(e.miseEnAvantJusqua > Date.now());
async function boostOffert(e) {
  let { data: data2, error: error2 } = await sb.rpc('boost_offert', {
    pid: e,
  });
  await M();
  if (error2) {
    return Y(error2.message);
  } else {
    return data2;
  }
}
function suggestions(e, t, i, r = []) {
  let n = new Set(i.filter((e) => (t == null ? undefined : t.favoris.includes(e.id)) || r.includes(e.id)).map((e) => e.categorie));
  let s = new Set([...((t == null ? undefined : t.interests) || []), ...n]);
  return i
    .filter((e) => !(t == null ? undefined : t.favoris.includes(e.id)))
    .map((i) => {
      let r = 0;
      let n = '';
      let a = e.ici && i.lat != null ? distance(e.ici, i) : null;
      if (estBooste(i)) {
        r += 50;
        n = 'Sponsorisé';
      }
      if (s.has(i.categorie)) {
        var o;
        r += 20;
        n ||= (t == null || (o = t.interests) == null ? undefined : o.includes(i.categorie)) ? 'Selon tes goûts' : 'Comme tes favoris';
      }
      if (a != null) {
        r += Math.max(0, 15 - a * 3);
        if (a < 1.5) {
          n ||= 'Tout près de toi';
        }
      }
      if (e.suivis.includes(i.id)) {
        r += 5;
      }
      if (storiesActives(e, i.id).length) {
        r += 6;
        n ||= 'Story du jour';
      }
      let l = planEffectif(i);
      r += l === 'salon' ? 6 : (l === 'pro') * 4;
      if (Date.now() - i.createdAt < 1209600000) {
        r += 3;
        n ||= 'Nouveau';
      }
      if (i.verifie) {
        r += 2;
      }
      return {
        pro: i,
        raison: n || ta(i.categorie),
        sponsor: estBooste(i),
        n: r,
      };
    })
    .sort((e, t) => t.n - e.n)
    .slice(0, 10)
    .map((e) => {
      let { n: n2, ...i } = e;
      return i;
    });
}
let ta = (e) => e.charAt(0).toUpperCase() + e.slice(1);
async function sonsDuMoment() {
  return ((await e7('https://api.deezer.com/chart/0/tracks?limit=20')).data || [])
    .filter((e) => e.preview)
    .map((e) => {
      var t;
      var i;
      return {
        id: e.id,
        titre: e.title_short || e.title,
        artiste: ((t = e.artist) == null ? undefined : t.name) || '',
        cover: ((i = e.album) == null ? undefined : i.cover_medium) || '',
        preview: e.preview,
      };
    });
}
async function reglages() {
  let { data, error } = await sb.from('reglages').select('*');
  if (error) {
    throw error;
  }
  let v = (c) => (data || []).find((x) => x.cle === c)?.valeur === true;
  return { reservation: v('reservation_ouverte'), paiement: v('paiement_actif') };
}
async function reservationOuverte() {
  let r = await reglages();
  return r.reservation && r.paiement;
}
async function ouvrirReservations(e) {
  let { error: error2 } = await sb.from('reglages').upsert({
    cle: 'reservation_ouverte',
    valeur: e,
  });
  if (error2) {
    return Y(error2.message);
  } else {
    return null;
  }
}
async function reserver(e) {
  let { data: data2, error: error2 } = await sb.rpc('reserver', {
    pid: e.proId,
    sid: e.serviceId,
    p_debut: new Date(e.debut).toISOString(),
    p_lieu: e.lieu,
    p_adresse: e.adresse,
    p_note: e.note || null,
    p_mode: e.mode || 'total',
    p_membre: e.membreId || null,
  });
  if (error2) {
    return {
      erreur: Y(error2.message),
    };
  } else {
    await M();
    return data2;
  }
}
let tc = async (e, t) => {
  let { data: data2, error: error2 } = await sb.rpc(e, t);
  await M();
  if (error2) {
    return Y(error2.message);
  } else {
    return data2;
  }
};
let repondreRdv = (e, t) =>
  tc('repondre_rdv', {
    rid: e,
    accepter: t,
  });
let annulerRdv = (e) =>
  tc('annuler_rdv', {
    rid: e,
  });
let laisserAvis = (e, t, i, r) =>
  tc('laisser_avis', {
    rid: e,
    p_note: t,
    p_tags: i,
    p_texte: r,
  });
async function validerCode(e) {
  let { data: data2, error: error2 } = await sb.rpc('valider_code', {
    p_code: e,
  });
  await M();
  if (error2) {
    return {
      erreur: Y(error2.message),
    };
  } else {
    return data2;
  }
}
async function clientsRdv() {
  let { data: data2 } = await sb.rpc('clients_rdv');
  let t = {};
  (data2 || []).forEach((e) => {
    t[e.rdv_id] = e;
  });
  return t;
}
export { envoyerPiece };
export { reserver };
export { MAX_PHOTOS };
export { traiterSignalement };
export { sonsDuMoment };
export { reservationOuverte };
export { recherchesRecentes };
export { prosVus };
export { PRIX_FORMULE };
export { ajouterCompte };
export { changerMotDePasseOublie };
export { distance };
export { etatActuel };
export { statsStories };
export { nbAbonnes };
export { posterStory };
export { suggestions };
export { enMinutes };
export { signalerStory };
export { motDePasseOublie };
export { lienPiece };
export { noterProVu };
export { demarrer };
export { ouvrirReservations };
export { modifierStory };
export { signaler };
export { localiser };
export { repondreRdv };
export { comptesEnregistres };
export { modifierInfosPro };
export { uid };
export { validerCode };
export { evenementPro };
export { deconnexion };
export { mesAppareils };
export { viderRecherches };
export { marquerLues };
export { oublierCompte };
export { planEffectif };
export { enHeure };
export { majEtat };
export { extraitDeezer };
export { changerPhoto };
export { mesFilleuls };
export { suspendreUtilisateur };
export { annulerRdv };
export { statsPro };
export { clientsRdv };
export { basculerCoeur };
export { changerMotDePasse };
export { storiesALaUne };
export { CENTRE };
export { dateCourte };
export { heure };
export { bloquerClient };
export { connexion };
export { marquerVue };
export { demanderPro };
export { dateLongue };
export { changerUsername };
export { useMoi };
export { laisserAvis };
export { inscription };
export { notePro };
export { boostOffert };
export { supprimerAppareil };
export { storiesActives };
export { supprimerStory };
export { JOURS_MAX };
export { JOURS_OFFERTS };
export { changerDeCompte };
export { horairesParDefaut };
export { modifierFiche };
export { useEtat };
export { choisirCookies };
export { abonnes };
export { deconnecterAutres };
export { forceMotDePasse };
export { modifierMoi };
export { texteDistance };
export { NOM_FORMULE };
export { AVANTAGES };
export { validerPro };
export { chercherSons };
export { modifierPro };
export { suivre };
export { sb };
export { supprimerCompte };
export { connexionGoogle };
export { noterRecherche };
export { gnf };
export { changerEmail };
export { PRIX_BOOST };
export { estBooste };
export { ecouteursNotif };
export { useInstallation };
export { masquerPro };
export { vibrer };
export { reglages, M as recharger, Y as lisible, en as envoyerPhoto };
