# Olympe V1 : direction artistique « Eternal »

> 6 décembre 2026 · Palette : `apps/mobile/src/theme/palettes/eternal.ts` · Direction : `apps/mobile/src/theme/directions/eternal.ts` · Symboles : `apps/mobile/src/components/Sigil.tsx` · Animations : `apps/mobile/src/components/fx.tsx`

## Idée

L'interface d'un équipement de combat, dans les couleurs de Doom Eternal : métal noirci, orange braise, rouge, vert armure. **Aucun démon, aucune image, aucun élément graphique du jeu** (ni logo, ni symbole du Slayer, ni police du jeu) : seulement des symboles d'instrument dessinés pour Olympe et des animations qui ponctuent les vrais événements (une série validée, un record, un chiffre qui change).

## Couleurs

Choix de l'utilisateur (6/12/2026) : l'orange est autorisé.

| Couleur | Valeurs | Rôle |
|---|---|---|
| **Métal** (dominante) | fond `#0C0B0B` · plaque `#161414` · pressé `#211E1D` · filet `#322D2B` · rivet `#7A706A` | Fond, cartes, bordures |
| **Blanc chaud** | texte `#F3EEE7` · acier `#B5ACA3` | Texte |
| **Orange braise** | `#FF6B1A` · clair `#FFA066` · ombre `#3B1D0C` | Rehaut, bouton principal, braises, symboles |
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
- **Symboles dessinés** (cadran gradué qui tourne lentement autour d'un cœur) :

| Écran | Symbole |
|---|---|
| Aujourd'hui, icône, écran de démarrage | Fer de lance dans un losange |
| Entraînement | Barre chargée |
| Poids | Trois chevrons qui descendent |
| Bilan | Réticule |

## Animations

API Animated de React Native : rien à installer, compatible Expo Go. Toutes respectent le réglage « réduire les animations » du téléphone.

| Animation | Où | Quand |
|---|---|---|
| Braises qui montent | En-têtes d'onglet | En continu, discrètes |
| Cadran qui tourne | Symboles d'en-tête | En continu, un tour en 24 s |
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
| **Entraînement** | Séances types (ajouter, modifier, supprimer, réordonner les exercices, supersets, jusqu'à l'échec) ; démarrer une séance ; séance libre ; historique ; fiche de chaque exercice (courbe, records, historique, modification) |
| **Poids** | Moyenne sur 7 jours, pesée du jour ou d'un jour passé, courbe, objectif et date d'arrivée selon le rythme actuel, liste des pesées (suppression) |
| **Bilan** | Semaine du lundi au dimanche, comparée à la précédente : poids moyen, séances faites, séries effectives par muscle (repère 10 à 20), progression et records par exercice |

La cuisine (repas, courses, recettes, plats plaisir) est masquée, pas supprimée.

## Hypothèses à vérifier

- Jours des séances : Upper A lundi, Lower A mercredi, Upper B jeudi, Lower B vendredi.
- « SP 2x max » : séries jusqu'à l'échec avec un repère de progression à 8-12 répétitions.
- Farmer walk : compté en secondes, repère 30-60 s.
- Rowing d'Upper B : 3 × 10 à 70 kg (la note « @80 10/11 » est gardée en commentaire).
- Pas de charge : barre et machines 2,5 kg, haltères 2 kg.

Tout se corrige dans l'app (séance type, fiche exercice).

## Limites

- L'apparence est imposée en V1 (`LOCKED_LOOK` dans `theme/looks.ts`) : un téléphone qui avait choisi Gravure, Doom ou Raven avant la V1 repasse en Eternal au démarrage (corrigé le 6/12/2026 après une mise à jour restée en Raven).

- Rendu vérifié sur l'export web (412 × 915) ; l'APK reste à essayer sur le téléphone.
- Dans le navigateur, la base SQLite tourne dans un worker et ses appels synchrones échouent parfois : un écran peut rester vide jusqu'au rechargement. Ce n'est pas le cas sur Android, où l'accès est vraiment synchrone.
