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
À la mise à jour, un choix d'apparence fait avant les propositions (Arcade, Eternal) est ignoré une fois : l'app ouvre Forge écarlate (clé `apparence_charte`) ; Réglages permet d'y revenir. L'icône de l'app est la rune-logo (voir plus bas).

## Logo et personnage (22/12/2026, suite)

Demande : « inspire-toi des runes et de la couleur rouge intense, électrique, et des formes de l'épée […] crée un personnage
qui incarnerait l'image de l'application […] et une rune au rouge électrique en termes de logo ». Références envoyées : art
de Doom Eternal (Maraudeur, marque du Slayer, runes du jeu, épée Crucible) : **ambiance seulement**, aucun de ces dessins
n'est repris.

- **Rune-logo** (`assets/logos/rune-kcal.svg`, tracée par `scripts/gen-rune.js`) : le nom de l'app en monogramme runique.
  Hampe et bras du **K**, deux entailles **//** en garde, anneau ouvert **0** en pommeau : la rune se lit aussi comme une épée.
  Traits au pinceau, rouge électrique `#FF1E2D` à cœur blanc-chaud `#FFE6E0`, arcs électriques. Ni barre en T ni crochet en J
  (pour ne pas rappeler la marque du Slayer). Icône, icône adaptative et à thème Android, écran de lancement et favicon :
  `node scripts/render-icons.js`. Dans l'app : en-tête d'Aujourd'hui de Forge écarlate (`assets/logos/rune-kcal.png`).
- **Le Calcineur** (`assets/mascotte/calcineur.svg`, rendus `calcineur.png` et `calcineur-buste.png`) : le personnage de l'app,
  « il réduit les calories en cendres, jusqu'à zéro ». Chevalier en armure lourde gris-bleu, heaume ailé à fentes d'yeux
  rouges (ni cornes, ni crâne, ni visière en T), grande épée droite plantée devant lui, lame au rouge électrique gravée
  ᚲ ᚲ ᚨ ᛚ (« KCAL » en futhark), sceau de l'app sur le plastron, cercle de 24 runes du futhark derrière lui. Dans l'app :
  écran d'attente et carte « KCAL // 0 » de Réglages.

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
