import { Legal } from '@/components/legal';

export const metadata = { title: 'Remboursements · Près d’ici' };

export default function Page() {
  return <Legal titre="Remboursements" maj="25 décembre 2026" blocs={[
  [
    "Quand ça s’applique",
    "Ces règles s’appliquent dès l’ouverture du paiement Orange Money dans l’app. Aucun paiement n’est encore possible."
  ],
  [
    "Tout payé ou acompte",
    "Que tu aies tout payé ou seulement l’acompte de 50 %, le remboursement porte sur ce que tu as déjà payé."
  ],
  [
    "Annulation par le client",
    "Gratuite jusqu’à 24 h avant le RDV : 100 % remboursé sur ton solde. Moins de 24 h avant : comptée comme une absence."
  ],
  [
    "Absence du client",
    "1re fois : 100 % remboursé sur le solde. À partir de la 2e : 90 % remboursé, 10 % gardés (dont une part pour le pro)."
  ],
  [
    "Refus ou silence du pro",
    "Tu ne paies qu’après l’accord du pro. S’il refuse ou ne répond pas, tu n’as rien payé."
  ],
  [
    "Annulation par le pro",
    "Si le pro annule un RDV confirmé, tu es remboursé à 100 % sur ton solde."
  ],
  [
    "QR pas scanné",
    "Le client et le pro sont prévenus, puis l’équipe vérifie en 48 h maximum et décide du paiement ou du remboursement."
  ],
  [
    "Où va l’argent remboursé",
    "Sur ton solde dans l’app. Il sert à payer tes prochains RDV."
  ],
  [
    "Contact",
    "Email : tunkaracelso@gmail.com · WhatsApp : +224 627 54 34 86 · Conakry"
  ]
]} />;
}
