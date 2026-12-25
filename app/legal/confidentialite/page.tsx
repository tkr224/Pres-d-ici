import { Legal } from '@/components/legal';

export const metadata = { title: "Confidentialité · Près d’ici" };

export default function Page() {
  return <Legal titre="Politique de confidentialité" maj="25 décembre 2026" blocs={[
  [
    "Qui est responsable",
    "Celso Tounkara, éditeur de Près d’ici, à Conakry."
  ],
  [
    "En bref",
    "Près d’ici collecte seulement ce qu’il faut pour réserver, payer et protéger les deux côtés. Rien n’est vendu à des annonceurs."
  ],
  [
    "Ce qu’on collecte",
    [
      "Prénom, nom, nom d’utilisateur, photo : profil et réservations (visibles par le pro du RDV et l’équipe)",
      "Email et mot de passe : connexion (mot de passe chiffré)",
      "Téléphone : appel entre client et pro après confirmation",
      "Quartier, adresse et position : pros proches, carte et RDV à domicile",
      "Appareils de connexion : t’alerter si un appareil inconnu se connecte",
      "Paiements et solde : payer, rembourser, régler les litiges",
      "Numéro Orange Money du pro : lui verser son argent",
      "Pièce d’identité du pro, si donnée : badge « Vérifié », vue seulement par l’équipe",
      "Visites des fiches et clics « Réserver » : statistiques du pro, sans montrer qui",
      "Avis, stories et signalements : qualité et sécurité"
    ]
  ],
  [
    "Prestataires",
    [
      "Supabase : hébergement, base de données et connexion",
      "Vercel : hébergement du site",
      "Google : connexion avec Google, si tu la choisis",
      "Brevo : envoi des emails",
      "Mapbox : fonds de carte",
      "Deezer : extraits de musique des stories",
      "Orange Money : paiement, quand il ouvrira"
    ]
  ],
  [
    "Combien de temps",
    "Ton profil est gardé tant que ton compte existe. Les stories disparaissent après 24 h, sauf celles épinglées « À la une ». Les paiements sont gardés 5 ans pour la comptabilité, même après suppression du compte."
  ],
  [
    "Tes droits",
    "Tu peux voir, corriger ou supprimer tes données depuis ton profil. La suppression du compte efface le profil. Pour toute demande, écris-nous."
  ],
  [
    "Autorisations",
    "Position et notifications sont demandées à l’arrivée. L’appareil photo et la galerie seulement quand tu ajoutes une photo ou une story."
  ],
  [
    "Contact",
    "Email : tunkaracelso@gmail.com · WhatsApp : +224 627 54 34 86 · Conakry"
  ]
]} />;
}
