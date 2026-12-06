# KCAL // 0 (anciennement Olympe) : directions artistiques « Doom » et « Raven »

> 14 novembre 2026, revu le 3 décembre · Branche `claude/da-couleurs` · Directions : `apps/mobile/src/theme/directions/` · Palettes : `apps/mobile/src/theme/palettes/` · Planches : `docs/couleurs/`

Ce sont deux directions artistiques complètes, en plus de « Gravure » : polices, échelle typographique, formes, ornement, en-tête et images. Les fonctions ne changent pas : mêmes écrans, mêmes données, mêmes textes. On choisit dans **Profil → Apparence** ; Gravure reste l'apparence par défaut.

Elles reprennent une ambiance et des teintes, rien d'autre : aucun logo, personnage, police ni élément graphique des jeux.

- **Doom** montre des démons, mais pas ceux du jeu, qui sont ses personnages : ce sont les démons ailés et musclés gravés par Gustave Doré (domaine public), dessinés en clair sur la nuit avec un halo rouge, dans l'esprit de l'image de référence fournie (un démon ailé de face, clair sur fond sombre).
- **Raven** joue sur la traduction du nom : le corbeau. Les en-têtes sont des silhouettes de corbeaux devant la lune, dessinées en vectoriel pour l'app.

**[Certain]** Les deux sont sombres. Les contrastes sont mesurés et dépassent 4,5:1 pour tout texte courant, mais un fond sombre reste moins lisible en pleine lumière qu'un papier clair.

## Ce qui change d'une direction à l'autre

| | Gravure | Doom | Raven |
|---|---|---|---|
| **Idée** | Un livre de mythologie gravé | Des démons ailés et musclés qui sortent de la nuit, dans une salle des machines | Le corbeau : silhouettes devant la lune, plumes |
| **Couleurs** (3) | papier · encre · rouge sang | acier · vert armure · rouge | plume (noir violacé) · lueur (blanc froid) · améthyste |
| **Titres** | Grenze Gotisch (lettre gothique) | Teko 600/700, capitales étroites et hautes | IM Fell English, italique d'imprimerie ancienne |
| **Texte courant** | Barlow | Chakra Petch (dessin anguleux) | Spectral (romain de lecture) |
| **Libellés** | Barlow Condensed, capitales | Teko 500, capitales | Cinzel, capitales lapidaires |
| **Puce de section** | Quadrilobe | Crâne cornu | Plume |
| **Cartes** | Angles presque vifs (5 px), filet fin | Plaque : angles vifs (2 px), tranche gauche épaisse (4 px) | Arrondies (14 px) |
| **Boutons, puces** | Rectangles à 5 px | Rectangles à 2 px, bord de 2 px | Pilules |
| **En-tête** | Gravure qui s'efface, titre qui mord dessus | Démon à droite sur une braise rouge, titre géant en capitales à gauche | Scène de corbeaux, titre centré en italique, filet orné d'une plume |
| **Images** | Gravures mythologiques « encre seule » | Démons ailés de Doré, en clair sur la nuit, halo rouge | Scènes vectorielles dessinées pour l'app |
| **Filet des sections** | 1 px | 2 px | 1 px |

## Doom

### Couleurs

| Couleur | Nuances | Rôle |
|---|---|---|
| **Acier** (dominante) | `#161A19` fond · `#202524` cartes · `#2B312F` pressé · `#3A423F` filet · `#7F8A85` terne · `#AEB8B3` voilé · `#EEF1EE` poli | Fond, cartes, bordures et texte |
| **Vert armure** | `#8CAF52` · ombre `#26301E` | Bouton principal, repas avec la compagne |
| **Rouge** | `#FF4A5E` · clair `#FF8593` · ombre `#3A1419` | Rehaut : sélection, jour, alertes, courbe |

**[Certain]** Pas d'orange : le rouge est tiré vers le carmin, le vert vers l'olive.

### Images : un démon ailé par écran

Gravures de Gustave Doré pour *L'Enfer* de Dante (1861) et *Le Paradis perdu* de Milton (1866), Wikimedia Commons, domaine public.

| Écran | Démon | Pourquoi |
|---|---|---|
| Olympe (aujourd'hui) | Lucifer assis, de face, ailes dressées (*L'Enfer*, chant XXXIV) | Le plus proche de l'image de référence : massif, musclé, ailé, de face |
| Entraînement | Calcabrina et Alichino, deux diables qui se battent en plein vol (*L'Enfer*, chant XXII) | Le combat |
| Forger | Satan debout sur son rocher, ailes ouvertes (*Le Paradis perdu*) | La posture de force |
| Cuisine | Alichino qui plonge sur le lac de poix bouillante (*L'Enfer*, chant XXII) | Dante compare ces diables à des marmitons qui enfoncent la viande dans la marmite |
| Profil | Satan, la main au front (*Le Paradis perdu*) | Le portrait |
| Écran d'attente | Lucifer, roi de l'Enfer, pris dans la glace (*L'Enfer*, chant XXXIV) | Celui qui attend |

**Traitement** (`apps/mobile/scripts/prepare-demons.py`). La gravure est rendue en positif : l'opacité suit sa clarté, si bien que les lumières du démon (chair, ailes) ressortent en clair et que ses ombres laissent voir le fond. Sous un seuil réglé démon par démon, tout s'éteint, et une ellipse efface le décor : il ne reste que la figure. Un second calque pose un halo rouge autour d'elle, et une braise rouge monte du bas de l'en-tête.

## Raven

### Couleurs

| Couleur | Nuances | Rôle |
|---|---|---|
| **Plume** (dominante) | `#100D16` fond · `#1A1622` cartes · `#252030` pressé · `#342D42` filet · `#8A8299` terne | Fond, cartes, bordures |
| **Lueur** | `#F1EEF8` · voilée `#B7B0C6` | Texte, images, bouton principal, compagne |
| **Améthyste** | `#B28CFF` · claire `#CDB4FF` · ombre `#2E2245` | Rehaut : sélection, jour, alertes, courbe |

### Images : des corbeaux devant la lune

Six scènes dessinées en vectoriel (`apps/mobile/src/components/RavenScene.tsx`) : corbeaux en silhouette dans la couleur de la nuit, lune dans la lueur, halo, œil et baies dans l'améthyste. Elles suivent donc la palette et restent nettes à toute taille, sans aucun fichier image.

| Écran | Scène |
|---|---|
| Olympe (aujourd'hui) | Un corbeau perché sur une branche nue, deux autres au loin |
| Entraînement | Un corbeau qui prend son envol, rémiges écartées, plumes qui tombent |
| Forger | Un corbeau perché sur une enclume |
| Cuisine | Un corbeau qui guette une grappe de baies |
| Profil | Le portrait d'un corbeau, de profil, l'œil allumé |
| Écran d'attente | Une nuée de corbeaux traversant la lune |

Dans l'interface : une plume en guise de puce de section, et un filet orné d'une plume sous le titre de chaque onglet.

## Contrastes mesurés

Calcul WCAG 2.1 sur les valeurs des fichiers de palette.

| Paire (rôles) | Usage | Doom | Raven |
|---|---|---|---|
| `text` / `bg` | Texte courant | 15,4 | 16,8 |
| `text` / `card` | Texte en carte | 13,7 | 15,5 |
| `muted` / `card` | Texte secondaire, onglets inactifs | 7,6 | 8,5 |
| `accent` / `bg` | Sur-titres, créneaux | 5,3 | 7,4 |
| `accent` / `card` | Créneaux en carte | **4,7** | 6,8 |
| `accentDeep` / `accentSoft` | Badges, puces cochées | 7,0 | 8,1 |
| `onInk` / `ink` | Bouton principal | 7,0 | 16,8 |

## Ce que chaque direction fait bien, et mal

### Doom
- **Bien.** Elle a une vraie personnalité, celle d'une app de salle de sport : chiffres géants en Teko (pesée, statistiques), plaques d'acier, bouton vert franc. Les démons ailés de Doré, clairs sur la nuit, donnent l'ambiance infernale sans rien emprunter au jeu. Le vert donne à la compagne une couleur à elle.
- **Mal.**
  - Teko est une police d'affichage : très bien pour les titres et les chiffres, mais ses capitales étroites se lisent moins vite que Barlow dans les libellés. C'est pour cela que le texte courant est en Chakra Petch, pas en Teko.
  - Le rouge et le vert se disputent l'attention, et c'est la paire que confondent les daltoniens rouge-vert. La compagne se reconnaît aussi à l'aplat plein, donc rien ne devient illisible.
  - Le rouge sur une carte, à 4,7:1, passe de peu.
  - Les gravures de Doré sont des scènes entières : l'isolement du démon se fait par un seuil et une ellipse, pas par un vrai détourage. Un peu de décor (rochers, glace) reste visible autour de certaines figures.

### Raven
- **Bien.** La plus élégante et la plus calme. Spectral est la meilleure police de lecture des trois directions : longues étapes de recette confortables. Les corbeaux devant la lune se lisent d'un coup d'œil, même en petit, et suivent la palette sans fichier image.
- **Mal.**
  - Les titres en italique ancien (IM Fell) ont du caractère mais un dessin irrégulier : réservés aux titres, jamais au texte.
  - Les capitales de Cinzel sont larges : j'ai réduit leur taille et leur espacement pour que « COLLATION » tienne dans sa colonne.
  - En alerte, le violet ne crie pas : seule l'icône du bandeau signale l'urgence.
  - Les scènes sont des silhouettes en aplat, volontairement simples : on gagne en netteté, on perd la richesse d'une gravure.

## Recommandation

1. **Gravure (rouge sang) reste ma recommandation pour l'usage quotidien.** **[Probable]** C'est la plus lisible en pleine lumière, en cuisine et en rayon, et la seule dont les images sont rendues comme elles ont été dessinées.
2. **Raven est la meilleure des deux nouvelles DA.** **[Probable]** C'est la plus confortable à lire (Spectral) et la plus reposante le soir ; ses corbeaux en silhouette sont les images les plus nettes de l'app. Si vous voulez une app sombre, c'est celle-là.
3. **Doom est la plus spectaculaire, mais la plus fatigante.** **[Probable]** Elle convient à l'onglet Entraînement plus qu'à une recette lue pendant 30 minutes. Si elle vous plaît, je garderais sa typographie et ses plaques, mais j'éteindrais le vert du bouton principal au profit de l'acier poli : on reviendrait à une seule couleur saturée.

Le seul moyen de trancher : installer l'APK et passer d'une apparence à l'autre dans Profil, le soir puis en cuisine.

## Planches

`docs/couleurs/entetes-doom.jpg` et `entetes-raven.jpg` montrent les cinq en-têtes de chaque DA ; `planche-doom.jpg` et `planche-raven.jpg`, huit écrans ; `comparatif-da-*.jpg`, Gravure, Doom et Raven côte à côte.

## Limites

- **[Certain]** Rendu vérifié sur l'export web (412 × 915) seulement. Sur Android, les polices et les arrondis peuvent différer légèrement. À confirmer sur l'APK.
- **[Certain]** Changer d'apparence remonte toute l'interface et ramène sur le premier onglet. Les données ne sont pas touchées.
- **[Certain]** L'écran de démarrage natif, le fond de l'icône et le clavier restent clairs (`app.json`).
- **[Certain]** Deux styles hors primitives gardent les rayons de Gravure : la barre de progression de l'objectif (`GoalPath.tsx`) et les flèches de semaine (`cuisine.tsx`). La différence se voit à peine ; je n'ai pas modifié ces fichiers, sur lesquels l'autre session travaille.
- Les polices des trois directions sont chargées au démarrage, ce qui ajoute environ 2 Mo à l’app (13 fichiers de police).
