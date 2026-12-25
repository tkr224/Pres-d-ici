import { Legal } from '@/components/legal';

export const metadata = { title: "Cookies · Près d’ici" };

export default function Page() {
  return <Legal titre="Politique de cookies" maj="16 décembre 2026" blocs={[
  [
    "Ce qu’on utilise",
    "Près d’ici garde seulement le stockage nécessaire au fonctionnement : ta connexion, tes comptes enregistrés, tes réglages (mode sombre, style de carte, notifications), les astuces déjà vues et ton choix sur ce bandeau."
  ],
  [
    "Ce qu’on n’utilise pas",
    [
      "Pas de cookies publicitaires",
      "Pas de pistage entre sites",
      "Pas de revente de données"
    ]
  ],
  [
    "La carte et la musique",
    "Les fonds de carte viennent de Mapbox et OpenStreetMap, et les extraits de musique de Deezer. Ils reçoivent ton adresse IP pour afficher la carte ou jouer le son, comme tout site."
  ],
  [
    "Changer ton choix",
    "Efface les données du site dans ton navigateur : le bandeau reviendra."
  ],
  [
    "Contact",
    "Email : tunkaracelso@gmail.com · WhatsApp : +224 627 54 34 86 · Conakry"
  ]
]} />;
}
