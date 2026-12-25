import { Etiquette } from '@/components/ui';

const STATUTS: Record<string, { t: string; ton: string }> = {
  en_attente: { t: 'En attente du pro', ton: 'attente' },
  a_payer: { t: 'À payer', ton: 'attente' },
  confirme: { t: 'Confirmé', ton: 'lime' },
  refuse: { t: 'Refusé', ton: 'neutre' },
  annule: { t: 'Annulé', ton: 'neutre' },
  expire: { t: 'Pas payé à temps', ton: 'neutre' },
  annule_auto: { t: 'Sans réponse', ton: 'neutre' },
  a_verifier: { t: 'En vérification', ton: 'attente' },
  absent: { t: 'Absence', ton: 'alerte' },
  termine: { t: 'Terminé', ton: 'ok' },
};

export function StatutRdv({ s }: { s: string }) {
  const x = STATUTS[s] ?? { t: s, ton: 'neutre' };
  return <Etiquette ton={x.ton}>{x.t}</Etiquette>;
}
