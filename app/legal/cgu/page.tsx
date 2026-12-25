import { Legal } from '@/components/legal';

export const metadata = { title: "Conditions d’utilisation · Près d’ici" };

export default function Page() {
  return <Legal titre="Conditions d’utilisation" maj="25 décembre 2026" blocs={[
  [
    "1. Qui sommes-nous",
    "Près d’ici est une application éditée par Celso Tounkara, à titre personnel, à Conakry. Contact : tunkaracelso@gmail.com, WhatsApp +224 627 54 34 86. Elle met en relation des clients et des professionnels de la beauté."
  ],
  [
    "2. Notre rôle",
    "Près d’ici n’est pas le prestataire. Le service est réalisé par le professionnel, sous sa responsabilité. Près d’ici gère la réservation, le paiement et le suivi."
  ],
  [
    "3. Compte",
    "Il faut avoir au moins 13 ans et créer un compte. Les informations données doivent être vraies. Chacun est responsable de son mot de passe. Plusieurs comptes peuvent être ajoutés sur un même appareil."
  ],
  [
    "4. Réservation et paiement",
    "Le client choisit un créneau dans les horaires du pro. Le client ne paie rien à la demande. Quand le pro accepte, il a 30 minutes pour payer, sinon le créneau se libère. Il paie soit tout, soit un acompte de 50 % du service ; le reste se paie dans l’app au RDV. Les frais de service sont de 5 000 GNF par réservation. Il n’y a pas de frais de déplacement. L’argent est conservé par Près d’ici jusqu’au scan du QR, puis versé au pro. Le paiement ouvre avec Orange Money : en attendant, les réservations sont fermées au public."
  ],
  [
    "5. Confirmation par le pro",
    "Chaque demande doit être acceptée par le pro. S’il refuse ou ne répond pas avant l’heure du RDV, la demande s’annule et le client n’a rien payé."
  ],
  [
    "6. Annulation et absence",
    "Annulation gratuite jusqu’à 24 h avant. Après, ou en cas d’absence : remboursement sur le solde à 100 % la première fois, puis à 90 %."
  ],
  [
    "7. Solde",
    "Le solde ne se retire pas. Il sert seulement à payer des rendez-vous dans l’app."
  ],
  [
    "8. Professionnels",
    "Le pro est validé par l’équipe. Il garde 100 % de son prix. Formules : Solo (gratuit), Plus (39 000 GNF par mois) et Équipe (99 000 GNF par mois). Il peut aussi booster sa fiche (20 000 GNF pour 7 jours), affichée « Sponsorisé ». Les premiers inscrits ont 2 mois Plus offerts."
  ],
  [
    "9. Contenus publiés",
    "Le pro est responsable de ses photos, stories, textes et sons. Ils doivent montrer son vrai travail et respecter les droits des autres. Les musiques des stories sont des extraits fournis par Deezer."
  ],
  [
    "10. Comportements interdits",
    [
      "Payer ou faire payer en dehors de l’app",
      "Faux avis, fausses photos",
      "Insultes, menaces, contenu choquant ou sexuel",
      "Sanctions possibles : avertissement, masquage du contenu, suspension, exclusion"
    ]
  ],
  [
    "11. Litiges",
    "Si le QR n’est pas scanné, l’équipe vérifie en 48 h maximum et décide du paiement ou du remboursement. Écris-nous à tunkaracelso@gmail.com."
  ],
  [
    "12. Suppression du compte",
    "Possible à tout moment depuis le profil."
  ],
  [
    "13. Changements",
    "Les conditions peuvent changer. Les utilisateurs sont prévenus dans l’app."
  ],
  [
    "14. Droit applicable",
    "Ces conditions sont régies par le droit de la République de Guinée. En cas de désaccord, on cherche d’abord une solution amiable ; à défaut, les tribunaux compétents de Conakry sont saisis."
  ]
]} />;
}
