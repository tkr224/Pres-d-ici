// Équipe, congés, disponibilités et paiement des rendez-vous.
import { sb, recharger, lisible, envoyerPhoto, enMinutes, planEffectif } from '@/lib/store';

export type Horaire = { ouvert: boolean; debut: string; fin: string };
export type Membre = { id: string; proId: string; nom: string; metier: string; photo?: string; services: string[]; horaires: Horaire[] | null; actif: boolean };
export type Occupation = { membre: string | null; debut: number; fin: number };
type Pro = { id: string; horaires: Horaire[]; pause?: { debut: string; fin: string } | null; joursOff: string[]; plan: string; planJusqua?: number };

export const MAX_EQUIPE: Record<string, number> = { gratuit: 0, pro: 3, salon: 6 };
export const FRAIS = 5000;

/** Les personnes qui prennent des RDV, dans la limite de la formule (même règle que le serveur). */
export const equipeActive = (equipe: Membre[], pro: Pro): Membre[] =>
  equipe.filter((m) => m.proId === pro.id && m.actif).slice(0, MAX_EQUIPE[(planEffectif as any)(pro)] ?? 0);

export const faitLeService = (m: Membre, serviceId: string) => !m.services.length || m.services.includes(serviceId);

export async function occupations(proId: string, de: number, a: number): Promise<Occupation[]> {
  const { data, error } = await sb.rpc('occupations', { pid: proId, p_de: new Date(de).toISOString(), p_a: new Date(a).toISOString() });
  if (error) throw error;
  return (data || []).map((x: any) => ({ membre: x.membre_id, debut: +new Date(x.debut), fin: +new Date(x.fin) }));
}

// Conakry est à l'heure UTC toute l'année : un « jour » est un minuit UTC, même si le téléphone est réglé ailleurs.
export const cle = (j: Date) => j.toISOString().slice(0, 10);
export const aujourdhui = () => new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00Z');

export const jourOuvert = (pro: Pro, j: Date) => pro.horaires[j.getUTCDay()].ouvert && !pro.joursOff.includes(cle(j));

function libre(pro: Pro, m: Membre | null, occ: Occupation[], jour: Date, minute: number, duree: number) {
  const h = pro.horaires[jour.getUTCDay()];
  if (!jourOuvert(pro, jour) || minute < enMinutes(h.debut) || minute + duree > enMinutes(h.fin)) return false;
  if (pro.pause && minute < enMinutes(pro.pause.fin) && minute + duree > enMinutes(pro.pause.debut)) return false;
  if (m?.horaires) {
    const hm = m.horaires[jour.getUTCDay()];
    if (!hm.ouvert || minute < enMinutes(hm.debut) || minute + duree > enMinutes(hm.fin)) return false;
  }
  const debut = +jour + minute * 60000;
  if (debut < Date.now() + 30 * 60000) return false;
  const fin = debut + duree * 60000;
  // sans membre précis, tout ce qui est pris bloque ; avec un membre, seulement ses RDV et ceux de toute la boutique
  return !occ.some((o) => (!m || !o.membre || o.membre === m.id) && o.debut < fin && o.fin > debut);
}

/** Toutes les demi-heures du jour, avec « libre » ou non. `membres` vide = pro seul. */
export function creneaux(pro: Pro, membres: Membre[], occ: Occupation[], jour: Date, duree: number) {
  const h = pro.horaires[jour.getUTCDay()];
  if (!jourOuvert(pro, jour)) return [];
  const r: { minute: number; libre: boolean }[] = [];
  for (let t = Math.ceil(enMinutes(h.debut) / 30) * 30; t + duree <= enMinutes(h.fin); t += 30)
    r.push({ minute: t, libre: membres.length ? membres.some((m) => libre(pro, m, occ, jour, t, duree)) : libre(pro, null, occ, jour, t, duree) });
  return r;
}

export const acompteDe = (prix: number) => Math.min(prix + FRAIS, Math.ceil((prix * 0.5) / 1000) * 1000 + FRAIS);

/** Ce que le client doit payer maintenant pour ce RDV. */
export const aPayer = (r: any): number =>
  r.statut === 'a_payer' ? (r.modePaiement === 'acompte' ? (r.acompte ?? r.total) : r.total) - r.paye : r.statut === 'confirme' ? r.total - r.paye : 0;

const appel = async (nom: string, args: object): Promise<string | null> => {
  const { data, error } = await sb.rpc(nom, args);
  await recharger();
  return error ? lisible(error.message) : data;
};
export const dureeTexte = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`);
/** Statut à montrer : une heure pas payée à temps est déjà libérée, même si le serveur n'a pas encore rangé. */
export const statutDe = (r: any): string => (r.statut === 'a_payer' && r.payerAvant <= Date.now() ? 'expire' : r.statut);
export const attribuerRdv = (id: string, membreId: string) => appel('attribuer_rdv', { rid: id, p_membre: membreId });
export const payerSolde = (id: string) => appel('payer_solde', { rid: id });
export const payerTest = (id: string) => appel('payer_test', { rid: id });
export const trancherRdv = (id: string, decision: 'venu' | 'client_absent' | 'pro_absent') => appel('trancher_rdv', { rid: id, decision });
export const marquerVerse = (id: string, reference: string) => appel('marquer_verse', { vid: id, p_reference: reference });

// ── Équipe ──
const nettoyer = (m: string) => m.replace(/^Erreur : /, '');
export async function enregistrerMembre(proId: string, uid: string, m: Partial<Membre>): Promise<string | null> {
  try {
    const ligne = { nom: m.nom!.trim(), metier: (m.metier || '').trim(), photo: m.photo ? await envoyerPhoto(m.photo, uid) : null, services: m.services || [], horaires: m.horaires ?? null, actif: m.actif ?? true };
    const { error } = m.id ? await sb.from('equipe').update(ligne).eq('id', m.id) : await sb.from('equipe').insert({ ...ligne, pro_id: proId });
    if (error) return nettoyer(lisible(error.message));
    await recharger();
    return null;
  } catch {
    return 'Envoi impossible. Vérifie ta connexion et réessaie.';
  }
}
export async function supprimerMembre(id: string): Promise<string | null> {
  const { error } = await sb.from('equipe').delete().eq('id', id);
  await recharger();
  return error ? nettoyer(lisible(error.message)) : null;
}

// ── Congés ──
export async function ajouterConge(proId: string, debut: Date, fin: Date, motif: string, membreId: string | null): Promise<{ erreur?: string; rdvs?: number }> {
  const { data, error } = await sb.rpc('ajouter_conge', { pid: proId, p_debut: debut.toISOString(), p_fin: fin.toISOString(), p_motif: motif, p_membre: membreId });
  await recharger();
  return error ? { erreur: lisible(error.message) } : data;
}
export async function supprimerConge(id: string): Promise<string | null> {
  const { error } = await sb.from('conges').delete().eq('id', id);
  await recharger();
  return error ? lisible(error.message) : null;
}
export async function changerReglage(cle: string, valeur: boolean): Promise<string | null> {
  const { error } = await sb.from('reglages').upsert({ cle, valeur });
  return error ? lisible(error.message) : null;
}
