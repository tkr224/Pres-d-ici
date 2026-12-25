# Près d'ici

App pour trouver et réserver un pro beauté près de chez soi. En ligne : https://pres-dici.vercel.app

Next.js (site statique) + Tailwind, base Supabase, carte Mapbox. Chaque envoi sur `main` met le site en ligne via Vercel.

```bash
npm install
npm run dev     # en local
npm run build   # résultat dans out/
```

La carte a besoin de `NEXT_PUBLIC_MAPBOX_TOKEN` (jeton public Mapbox, `pk.…`) : dans `.env.local` en local, et dans les variables du projet sur Vercel.

## Où est quoi
- `app/` : les pages. `components/` : les morceaux d'écran. `lib/store.ts` : données et compte. `lib/rdv.ts` : équipe, congés, disponibilités, paiement.
- `supabase/migrations/` : toute la base, dans l'ordre. Les règles d'argent et de sécurité sont là, jamais dans le téléphone.

Ce code a été reconstruit le 25 décembre 2026 depuis le site en ligne, car l'original n'était pas sur GitHub. Les anciens fichiers marchent à l'identique, mais certains noms de variables sont courts (`e`, `t`, `etat1`).

## Vie d'un rendez-vous
`en_attente` → le pro accepte → `a_payer` (30 min) → `confirme` → QR scanné → `termine` + une ligne dans `versements`.
Sorties : `refuse`, `annule_auto` (pas de réponse), `expire` (pas payé), `annule`, `a_verifier` (QR pas scanné sous 24 h, l'admin tranche), `absent`.

## Brancher un prestataire de paiement
1. Écrire une Edge Function qui garde la clé du prestataire côté serveur.
2. Le client veut payer : appeler `initier_paiement(rdv, utilisateur, 'nom')` avec la clé service. Elle renvoie `id` et `montant`. Créer le paiement chez le prestataire avec cet `id`.
3. Le prestataire confirme (webhook, signature vérifiée) : appeler `confirmer_paiement(id, reference, montant, true)`. Deux confirmations ne comptent qu'une fois ; un paiement en retard va sur le solde du client.
4. Ajouter le bouton dans `app/rdv/page.tsx`, à la place de « Orange Money arrive bientôt ».
5. Mettre `paiement_actif` à `true` dans la table `reglages`. L'admin peut alors ouvrir les réservations.

## Tests
Les tests jouent les vraies fonctions SQL sur une base Postgres locale : charger `tests/supabase-local.sql`, puis les migrations dans l'ordre (sans `pg_cron`), puis `BASE_TEST=postgres://… npm test`.
