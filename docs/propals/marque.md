# Proposition « Marque de fer »

Proposition de charte du 22/12/2026. Apparence `marque` (essai navigateur : `?look=marque`).

## Idée
Dark fantasy à l'encre et fer brut, avec un fil d'énergie rouge pour la touche technologique.
Noir d'encre, fer martelé, texte couleur os, un seul accent vif (rouge sang séché) pour l'action principale et l'état actif.
Le reste est calme : la lecture passe avant la matière.

## Palette (`theme/palettes/marque.ts`)
Contrastes WCAG 2.1 mesurés.

| Rôle | Couleur | Sur le fond `#0C0A09` | Sur une carte `#161311` |
|---|---|---|---|
| Texte (os) | `#E3D8C2` | 14,0 | 13,1 |
| Texte secondaire | `#AA9F8C` | 7,6 | 7,1 |
| Icônes, bordures fortes | `#7F7569` | 4,4 | 4,1 |
| Accent (rouge) | `#D8614A` | 5,4 | 5,1 |
| Aplat d'action (sang séché) | `#B23A27` | 3,3 | 3,1 |
| Avertissement (laiton) | `#C9944F` | 7,4 | 6,9 |
| Danger | `#EE857A` | 7,8 | 7,3 |
| Réussite (mousse) | `#99AD72` | 8,1 | 7,6 |
| Information (acier) | `#A6B1B4` | 9,0 | 8,4 |
| Repos terminé (lichen) | `#C4D690` | 12,6 | 11,8 |

Texte sur aplat : os clair `#F4ECDC` sur sang séché 5,1 ; coche os clair sur accent 3,1 (icône) ;
rouge clair `#EFAE98` sur fond rouge sombre `#2F140F` 9,1.
Le filet ordinaire `#36302A` (1,4) est décoratif : aucune information ne repose sur lui seul.

## Polices (`theme/directions/marque.ts`)
- **Pirata One** : grands titres (en-têtes d'onglet, nom de séance, barre de titre). Jamais en texte courant.
- **Cinzel** 700 : libellés, sections, boutons, puces, en capitales.
- **Spectral** : texte (15), noms d'exercices (gras, 20), chiffres (`tabular-nums`, `lining-nums`), barre d'onglets
  (les capitales Cinzel ne tiennent pas dans un quart de 375 px).

## Composants (`components/kits/marque.tsx`)
- **Hero** : titre gothique, heaume (Aujourd'hui) ou rune de l'onglet, lavis de hachures, arête martelée traversée par le fil rouge.
- **Card** : plaque aux bords taillés irréguliers, quelques hachures dans l'angle ; une catégorie = filet et lame à gauche.
- **Button** : barre de fer aux bouts en biais, hachures aux extrémités (boutons larges) ; appui : le métal s'assombrit et descend d'un point.
- **Chip** : petite plaque de 48 px ; cochée : fond rouge sombre, filet rouge et trait de plume sous le libellé (pas la couleur seule).
- **SectionTitle** : deux entailles de burin et une arête effilée.
- **Banner** : fond teinté, lame à gauche, icône de la couleur, message en os.

Aucune animation. Aucune couleur ni police en dur. Décor masqué aux lecteurs d'écran.

## Logo (`assets/logos/marque.svg`, composant `Logo`)
Heaume en pain de sucre, de face : bosse et fêlure à gauche, bandeau riveté, visière en une seule fente
horizontale où passe un fil rouge, trous d'aération d'un seul côté, coup de taille sur la joue, col déchiqueté,
rune **tiwaz** (ᛏ, vieux futhark, le guerrier) gravée au front. Encre : contour tremblé, hachures en fuseaux.
Fond transparent, 1024 × 1024.

## Ce qui n'est pas repris, et pourquoi
Seule une ambiance est reprise (encre, fer, braise), jamais un dessin : ni symbole ni casque du Slayer, ni épée Crucible,
ni écriture de Doom, ni Marque du sacrifice, ni casque du Berserker (pas de museau ni de dents). Ces dessins
appartiennent à leurs auteurs, et le projet interdit tout élément graphique tiré d'un jeu (CLAUDE.md).
