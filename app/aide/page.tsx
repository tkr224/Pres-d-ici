import { Legal } from '@/components/legal';

export const metadata = { title: "Aide · Près d’ici" };

export default function Page() {
  return <Legal titre="Aide" maj="25 décembre 2026" blocs={[
  [
    "Trouver un pro",
    "Cherche par nom, quartier ou service, filtre par prix, distance ou « Ouvert maintenant ». La carte montre tous les pros autour de toi."
  ],
  [
    "Réserver",
    "Choisis un service, un jour et un créneau libre, et la personne si c’est une équipe. Le pro accepte ou refuse. S’il accepte, tu as 30 minutes pour payer tout ou un acompte de 50 %, sinon l’heure se libère. La réservation ouvre au public avec le paiement Orange Money, bientôt."
  ],
  [
    "Le jour du RDV",
    "Tu reçois un rappel la veille et 1 h avant. Au salon, « Y aller » t’ouvre l’itinéraire. Montre ton QR au pro : il le scanne, ou tape le code à 6 chiffres. Ton QR marche sans internet."
  ],
  [
    "Annuler",
    "Gratuit jusqu’à 24 h avant, depuis la page du RDV."
  ],
  [
    "Appeler le pro",
    "L’appel s’ouvre une fois le RDV confirmé."
  ],
  [
    "Après le RDV",
    "Laisse un avis avec des étoiles : ça aide les autres à choisir."
  ],
  [
    "Stories",
    "Touche un rond en haut de l’accueil. Double-tape pour un cœur, maintiens pour mettre en pause, glisse vers le bas pour fermer."
  ],
  [
    "Devenir pro",
    "Depuis ton profil : ton activité, tes services et prix, tes horaires, tes photos et ton numéro Orange Money. L’équipe valide ta fiche, puis tu apparais dans l’app."
  ],
  [
    "Un problème",
    "Signale-le depuis le RDV ou la fiche du pro. L’équipe répond en 48 h maximum."
  ],
  [
    "Nous contacter",
    "Email : tunkaracelso@gmail.com · WhatsApp : +224 627 54 34 86 · Conakry"
  ],
  [
    "À venir",
    [
      "Paiement Orange Money et ouverture des réservations",
      "SMS quand un pro ne répond pas"
    ]
  ]
]} />;
}
