# KCAL // 0 V1 : 2e interface « Arcade »

> 6 décembre 2026 · Source : guide « Design System & Consignes UI » fourni par l'utilisateur (PDF, 7 pages), préréglage **Default (Arcade)**
> Palette : `apps/mobile/src/theme/palettes/arcade.ts` · Direction : `apps/mobile/src/theme/directions/arcade.ts` · Primitives : `apps/mobile/src/components/ui.tsx`, `Chamfer.tsx`, `fx.tsx`, `Hero.tsx`

## Statut

Essai, au choix avec Eternal en bas de l'écran **Aujourd'hui**. Arcade s'ouvre par défaut à la mise à jour ; le choix est gardé dans la base (clé `apparence`). Aucun logo, symbole, personnage ni police de jeu : seulement les règles d'ergonomie et de couleur du guide, et les runes gravées pour KCAL // 0.

## Couleurs : rôles du guide → rôles de l'app

Règle 80 / 15 / 5 : surfaces sombres neutres, texte et filets, néons réservés aux états (sélection, jauges, alertes).

| Guide | Valeur | Rôle dans KCAL // 0 |
|---|---|---|
| Abyssal Void | `#0A0D10` | Fond |
| Obsidian Slate | `#12171D` | Cartes, panneaux, minuteur |
| Sentinel Olive-Dark | `#1A2018` | Boutons secondaires au repos, pistes des barres |
| Steel Gunmetal | `#2C353F` | Filets, grille de l'en-tête, crans vides |
| Pure Stark White / Titanium | `#FFFFFF` / `#E0E4E8` | Texte (Titanium pour tout le texte courant) |
| Muted Ash | `#8A96A3` | Libellés secondaires, touches |
| Argent Cyan | `#00E5FF` | Information : liseré des cartes par défaut, conseils, courbes de poids et de force, symbole d'en-tête, repos en cours |
| Praetor Neon Green | `#39FF14` | Validation : série faite, exercice terminé, conseil « monte », poids qui baisse, record |
| Sentinel Amber-Gold | `#FF8F00` → `#FF6F00` | Sélection et action principale : bouton en dégradé à 135°, puce choisie, exercice en cours, séance du jour |
| Flame Belch Orange | `#FF6D00` | Avertissement modéré : volume sous le repère |
| Slayer Crimson | `#FF1744` (fond `#880C0E`) | Danger : conseil « reviens au palier précédent », séance coupée (coude), suppression |
| Dash Lime | `#C6FF00` | Recharge terminée : fin du repos |
| Chainsaw Magenta | `#D500F9` | Non utilisé (pas d'action d'urgence dans l'app) |

Contrastes mesurés (WCAG 2.1, seuil 4,5:1 pour le texte, 3:1 pour les composants) :

| Paire | Rapport |
|---|---|
| Texte Titanium / carte | 14,1:1 |
| Texte Titanium / fond | 15,2:1 |
| Muted Ash / carte | 6,0:1 |
| Icônes inactives `#6B7682` / carte | 3,9:1 |
| Bordures fortes `#5C6773` / carte | 3,1:1 |
| Ambre / carte | 7,9:1 |
| Fond sur bouton ambre (début / fin du dégradé) | 8,5:1 / 6,9:1 |
| Cyan / carte | 11,7:1 |
| Vert / carte | 13,3:1 |
| Orange / carte | 6,4:1 |
| Cramoisi / carte · / fond | 4,7:1 · 5,1:1 |
| Lime / carte | 15,2:1 |
| Texte sur les fonds teintés des bandeaux (cyan, vert, cramoisi, ambre, orange) | 11,9 à 14,4:1 |
| Texte sur bouton secondaire olive | 13,0:1 |

## Typographie

| Guide | Police | Usage |
|---|---|---|
| Titres, en-têtes, compteurs (Rajdhani, Chakra Petch, Orbitron ou Barlow Condensed ; 600-700 ; capitales ; 0,08 à 0,12 em) | **Rajdhani** 600 / 700 | Titres, libellés, boutons, puces, onglets |
| Corps de texte (Inter ou Roboto) | **Inter** 400 / 500 / 600 | Texte courant, conseils |
| Données chiffrées (JetBrains Mono ou chiffres tabulaires) | **JetBrains Mono** 500 / 700 | Poids, charges, reps, minuteur, objectifs |

## Composants : guide → implémentation

| Guide | Dans KCAL // 0 |
|---|---|
| Aucun arrondi, chanfreins à 45° | Rayon 0 partout ; panneaux coupés à 16 px en haut à droite et en bas à gauche (`Chamfer`, coins `tr-bl`), comme l'exemple CSS du guide |
| Boutons trapézoïdaux : repos olive + filet ambre atténué ; focus en dégradé 135° `#FF8F00` → `#FF6F00`, texte sombre ; clic : +2 px à droite et lueur de 4 px | `Button` : deux coins du haut coupés ; action principale en dégradé ; secondaire olive à filet ambre à 55 % ; pressé : décalage de 2 px et lueur sur les bords |
| Barres segmentées : parallélogrammes inclinés, remplissage sans transition, compteur à chasse fixe | `Segments` (séances de la semaine, séries de la séance, repos) ; `Gauge` passe en segments en Arcade (volume par muscle : un cran par série effective, repère sur 24) |
| Touches (keycaps) 20-24 px, filet Muted Ash, fond translucide | `Keycap` : jour des séances types (LUN, MAR…), lettre de superset (A) |
| Cartes Codex : fond Obsidian, liseré gauche de 4 px à la couleur de la catégorie, en-tête en capitales espacées | `Card` : liseré cyan par défaut, ambre (sélection), vert (terminé), cramoisi (alerte) ; libellés en capitales à 0,1 em |
| Bandeau d'alerte central (64 px max, 15 % sous le centre, filets néon) | Flash de fin d'action : « Record » (vert) et « Validé » (cyan) en bandeau de 64 px centré à 65 % de la hauteur ; les alertes durables (palier précédent, coude) sont des bandeaux à liseré cramoisi dans la carte concernée |
| Hiérarchie focale centrale | Le conseil de progression est dans la carte de l'exercice en cours, juste au-dessus de la saisie |
| Double encodage | Chaque couleur d'état a son icône ou son mot : ▲ / ▼, flèches des conseils, coche des séries, « Record », « En pause (coude) », « Repos terminé » |

En-tête d'onglet : grille structurelle acier qui s'efface sous le titre, rune de l'onglet au cyan dans son cadran (fixe, sans rotation ; runes décrites dans `docs/DA_ETERNAL.md`), rail segmenté. Pas de braises (elles restent la marque d'Eternal).

## Non repris (et pourquoi)

| Guide | Raison |
|---|---|
| Flou d'arrière-plan des cartes (8-12 px) et opacité à 85 % | Fond uni : rien à flouter derrière les cartes ; le flou coûte cher sur Android |
| Vignette périphérique pulsée à 1,2 Hz sous 25 % de ressource | Aucune ressource ne « s'épuise » dans l'app ; à reconsidérer pour la fin du repos |
| Réglage d'opacité des panneaux (70-100 %), filtres daltonisme | Pas de réglage en V1 ; le double encodage couvre la lecture sans couleur |
| Préréglages UAC, Sentinel, Exterminator, Amber | Un seul préréglage demandé (Default Arcade) ; une palette se rajoute sans toucher aux écrans |

## Limites

- Rendu vérifié sur l'export web (412 × 915) ; l'APK est à essayer sur le téléphone.
- Le dégradé des boutons finit sur l'orange `#FF6D00` (rôle « avertissement ») au lieu de `#FF6F00` : écart invisible, une couleur de moins dans le thème.
