# KCAL // 0 V1 : direction artistique « Eternal »

> 6 décembre 2026 · Palette : `apps/mobile/src/theme/palettes/eternal.ts` · Direction : `apps/mobile/src/theme/directions/eternal.ts` · Runes : `apps/mobile/src/components/Sigil.tsx`, `runes.json` · Animations : `apps/mobile/src/components/fx.tsx`

## Idée

L'interface d'un équipement de combat, dans les couleurs de Doom Eternal : métal noirci, orange braise, rouge, vert armure. **Aucun démon, aucune image, aucun élément graphique du jeu** (ni logo, ni symbole du Slayer, ni police du jeu) : seulement des symboles d'instrument dessinés pour l'app et des animations qui ponctuent les vrais événements (une série validée, un record, un chiffre qui change).

## Couleurs

Choix de l'utilisateur (6/12/2026) : l'orange est autorisé.

| Couleur | Valeurs | Rôle |
|---|---|---|
| **Métal** (dominante) | fond `#0C0B0B` · plaque `#161414` · pressé `#211E1D` · filet `#322D2B` · rivet `#7A706A` | Fond, cartes, bordures |
| **Blanc chaud** | texte `#F3EEE7` · acier `#B5ACA3` | Texte |
| **Orange braise** | `#FF6B1A` · clair `#FFA066` · ombre `#3B1D0C` | Rehaut, bouton principal, braises, runes |
| **Rouge** | `#FF3B3B` · clair `#FF7A7A` · ombre `#3A1012` | Danger, poids qui remonte, volume trop haut |
| **Vert armure** | `#7BD13B` · clair `#A6E57A` · ombre `#1B2E10` | Réussite : record, poids qui baisse, volume dans la cible |

Contrastes mesurés (WCAG 2.1) :

| Paire | Rapport |
|---|---|
| Texte / fond | 17,0:1 |
| Texte / plaque | 15,9:1 |
| Acier (texte secondaire) / plaque | 8,2:1 |
| Rivet (icônes inactives) / fond | 4,1:1 |
| Orange / plaque | 6,4:1 |
| Fond sur bouton orange | 6,9:1 |
| Orange clair / ombre orange (badges) | 7,7:1 |
| Rouge / plaque | 5,2:1 |
| Vert / plaque | 9,6:1 |

## Typographie

| Police | Usage |
|---|---|
| **Saira Condensed** 600 / 700 / 800 | Titres, libellés, boutons : capitales condensées et lourdes |
| **Chakra Petch** 400 / 500 / 600 | Texte courant (dessin anguleux, très lisible) |
| **Oxanium** 500 / 700 | Chiffres : poids, charges, répétitions, compteurs (chiffres d'instrument, à chasse fixe) |

## Formes et symboles

- **Plaques à coins coupés** (12 px) : cartes et boutons. Une encoche de rehaut souligne le coin coupé des cartes actives.
- **Double chevron** devant chaque titre de section.
- **En-tête d'instrument** : grand titre en capitales, étiquette d'angle orange, trame de balayage, chaleur orange en haut à droite, règle graduée.
- **Runes gravées** dans un cadran gradué qui tourne lentement (6/12/2026, demande de l'utilisateur : des runes à la place des symboles). Formes du **vieux futhark** (alphabet runique historique, domaine public), traits taillés en pointe comme au ciseau ; tracés dans `src/components/runes.json`. La rune de l'app (le sceau) est une rune liée dessinée pour l'app : **aucune rune, aucun symbole ni aucune écriture tirés d'un jeu** (ni marque du Slayer, ni écriture Maykr, ni sceau de démon).

| Écran | Rune | Sens |
|---|---|---|
| Icône, écran de démarrage, Aujourd'hui | **Sceau** : Tiwaz ᛏ et Algiz ᛉ liées en fer de lance sur une hampe, racines d'Algiz renversée | Victoire et protection |
| Entraînement | Uruz ᚢ | La force (l'aurochs) |
| Poids | Naudiz ᚾ | La nécessité, la discipline |
| Bilan | Dagaz ᛞ | Le jour, le cycle qui se boucle |
| Forger, Repas (masqués) | Kenaz ᚲ, Jera ᛃ | Le feu de la forge, la récolte |
| Séance et séance type Upper | Tiwaz ᛏ | Le guerrier |
| Séance et séance type Lower | Ehwaz ᛖ | Le cheval, l'élan |
| Séance et séance type G1, G2 (grip) | Thurisaz ᚦ | L'épine, le marteau : la poigne |
| Séance libre ou autre | Uruz ᚢ | La force |

Sur les écrans de travail (séance, séance type), la rune est fixe, à côté du titre, sans braises ; elle suit le nom de la séance (`sessionRune`, `data/training.ts`).

L'icône et l'écran de lancement se régénèrent depuis les mêmes tracés : `node scripts/render-icons.js` (dans `apps/mobile`).

## Carte des muscles

Silhouette de face et de dos en plaques taillées, une par muscle (`components/MuscleMap.tsx`), chauffée selon les séries effectives : piste sans travail, puis orange de plus en plus plein, rouge au-delà. Seuils dans `packages/core` (`SESSION_HEAT` : 2, 4, 6 séries par séance ; `WEEKLY_HEAT` : 5, 10, 20 séries par semaine, le niveau plein étant exactement le repère). Légende chiffrée et liste des muscles sous la carte : la couleur n'est jamais seule.

## Animations

API Animated de React Native : rien à installer, compatible Expo Go. Toutes respectent le réglage « réduire les animations » du téléphone.

| Animation | Où | Quand |
|---|---|---|
| Braises qui montent | En-têtes d'onglet | En continu, discrètes |
| Cadran qui tourne | Runes d'en-tête | En continu, un tour en 24 s |
| Pulsation | Bouton « Démarrer la séance », fin du repos | Tant que l'action attend |
| Compteur qui défile | Poids moyen, chiffres du bilan | Quand la valeur change |
| Jauges qui se remplissent | Volume par muscle | À l'affichage, en cascade |
| Flash « Record » + vibration | Séance | Quand une série bat tout ce qui précède (force estimée) |
| Flash « Validé » | Séance | En la terminant |
| Vibrations | Saisie, validation, fin du repos | À chaque geste |

## Ce que la V1 contient

| Onglet | Contenu |
|---|---|
| **Aujourd'hui** | Pesée du matin ; séance du jour avec la charge proposée pour chaque exercice ; le dimanche, rappel du bilan ; la semaine en quatre chiffres |
| **Entraînement** | Séances types (ajouter, modifier, supprimer, réordonner les exercices, supersets, jusqu'à l'échec) ; démarrer une séance ; séance libre ; historique ; fiche de chaque exercice (courbe, records, historique, modification) ; évolution par exercice (dernière meilleure série, écart avec la séance d'avant, record) ; fiche d'un exercice : courbe de force estimée, de charge max ou de tonnage, historique séance par séance avec écarts ; en séance, carte des muscles travaillés (prévue avant la 1re série, faite ensuite) |
| **Poids** | Moyenne sur 7 jours, pesée du jour ou d'un jour passé, courbe, objectif et date d'arrivée selon le rythme actuel, liste des pesées (suppression) |
| **Bilan** | Semaine du lundi au dimanche, comparée à la précédente : poids moyen, séances faites, séries effectives par muscle (repère 10 à 20), progression et records par exercice ; carte des muscles de la semaine (niveau plein = repère de 10 à 20 séries) ; chaque exercice ouvre sa fiche d'évolution |

La cuisine (repas, courses, recettes, plats plaisir) est masquée, pas supprimée.

## Programme

Le programme vient du fichier « Programme muscu + grip » (6/12/2026) : voir `docs/CONTEXTE_UTILISATEUR.md` §8 et `docs/DA_ARCADE.md` (méthodes de progression). Tout se corrige dans l'app (séance type, fiche exercice).

## Limites

- Depuis l'essai Arcade (6/12/2026), Eternal se choisit en bas de l'écran Aujourd'hui (clé `apparence` dans la base, distincte de l'ancienne clé `look` : un téléphone resté sur Gravure, Doom ou Raven ne les rouvre pas).

- Rendu vérifié sur l'export web (412 × 915) ; l'APK reste à essayer sur le téléphone.
- Dans le navigateur, la base SQLite tourne dans un worker et ses appels synchrones échouent parfois : un écran peut rester vide jusqu'au rechargement. Ce n'est pas le cas sur Android, où l'accès est vraiment synchrone.
