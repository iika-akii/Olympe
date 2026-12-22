# Refonte du 22/12/2026 : règle de design et deux propositions de charte

Demande de l'utilisateur : « utilise règle design pour améliorer le rendu de l'application et refaire toute la charte graphique […]
un mix entre la symbologie de Doom Eternal, la couleur et la définition brute de l'épée rouge et de toute la technologie,
avec le style de Berserk […] tête de fer pour le logo […] deux propals ».

**Limite tenue** : on reprend une ambiance, jamais un dessin existant. Ni marque du Slayer, ni épée Crucible, ni casque du Slayer,
ni Marque du sacrifice, ni casque du Berserker, ni écriture de jeu. Les deux heaumes sont dessinés pour l'app ; la rune gravée
sur celui de Marque de fer vient du vieux futhark (domaine public).

## Les deux propositions (au choix dans Réglages)

| | Forge écarlate (`forge`) | Marque de fer (`marque`) |
|---|---|---|
| Idée | Technologie brute, lame d'énergie rouge à cœur blanc-chaud | Dark fantasy à l'encre, fer martelé, fil d'énergie rouge |
| Polices | Teko, Barlow, Share Tech Mono | Pirata One (titres), Cinzel (libellés), Spectral (texte, chiffres) |
| Logo | Heaume facetté et riveté, visière en T qui luit | Heaume en tonneau cabossé, hachures, rune Tiwaz au front |
| Détail | [forge.md](forge.md) | [marque.md](marque.md) |

Planches : `docs/couleurs/propal-1-forge-ecarlate.jpg`, `docs/couleurs/propal-2-marque-de-fer.jpg`.
Code : `theme/palettes/<kit>.ts`, `theme/directions/<kit>.ts`, `components/kits/<kit>.tsx` (Hero, Logo, Card, Button, Chip,
SectionTitle, Banner remplacent les primitives de `ui.tsx` quand la direction a un `kit`), logo en `assets/logos/<kit>.svg`.
L'icône de l'app reste la rune orange tant qu'aucun heaume n'est choisi.

## Règle de design : l'essentiel d'abord, le détail au choix

- Trois types de détails, éteints au départ, réglés à un seul endroit (écran **Réglages**, avec « L'essentiel » et
  « Tout afficher »), mémorisés dans la base (clé `details`) : **Explications**, **Chiffres**, **Listes**. Un bouton « Détails »
  ouvre ceux d'une vue sur place.
- Aujourd'hui : la pesée et la séance du jour. Séance : seul l'exercice en cours est déplié. Séance type : un exercice à la fois.
  Entraînement : trois vues (Séances, Historique, Exercices). Poids et Bilan : l'essentiel, le reste au choix.
- Jamais caché : minuteur, annuler la dernière série, terminer, supprimer (avec confirmation), séance coupée (coude),
  rappel du dimanche, carte des muscles (séance et bilan).

Mesures (navigateur 412 × 915, détails éteints ; « net » = sans barre d'onglets ni éléments de liste) :

| Vue | Avant : mots / commandes / hauteur | Après : net mots / commandes, hauteur | Budget |
|---|---|---|---|
| Aujourd'hui | 114 / 11 / 1222 px | 22 / 7, 851 px | 40 / 8 |
| Entraînement (Séances) | 245 / 53 / 3954 px | 20 / 7, 1086 px | 40 / 8 |
| Poids | 105 / 13 / 1378 px | 26 / 7, 851 px | 40 / 8 |
| Bilan | 109 / 6 / 1327 px | 35 / 3, 960 px | 40 / 8 |
| Séance | 314 / 61 / 3765 px | 70 / 12, 1506 px | 80 / 12 |
| Séance type | 236 / 194 / 4110 px | 17 / 6 (liste), 23 / 12 (un exercice ouvert) | 80 / 12 |
| Exercice | 53 / 5 / 851 px | 39 / 6 | 80 / 12 |

Planche avant / après : `docs/couleurs/regle-design-avant-apres.jpg`.

Limites connues : en séance, le minuteur et « Annuler » ajoutent 3 commandes après une série (jamais cachés) ; les boutons − et +
des cases de saisie font 40 × 46 px visibles (zone tactile élargie à 52 × 58 px) ; vérifié dans le navigateur seulement.
