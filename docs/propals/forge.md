# Proposition « Forge écarlate » (22/12/2026)

## L'idée
De la technologie forgée : plaques d'acier noirci rivetées, coins coupés, et une lame d'énergie rouge qui ne sert
qu'à ce qui agit. La touche dark fantasy est dans les noirs (encre froide) et les hachures d'angle. Le décor reste
dans les en-têtes et sur les arêtes : ce qui se lit (cartes, listes, chiffres) est calme.

Règle : **un seul accent vif**. Rouge plasma = action principale et état actif. Si tout est rouge, rien ne l'est.

## Palette (`theme/palettes/forge.ts`)

| Rôle | Couleur | sur fond `#0A090B` | sur carte `#161519` |
|---|---|---|---|
| texte | `#EFEBE7` | 16,8 | 15,3 |
| texte secondaire | `#A8A5AD` | 8,2 | 7,5 |
| accent (plasma) | `#FF3D4A` | 5,7 | 5,2 |
| bordures fortes, icônes inactives | `#706D76` | 3,9 | 3,6 |
| avertissement (ambre) | `#E8A53A` | 9,3 | 8,6 |
| danger (corail) | `#FF8270` | 8,2 | 7,5 |
| réussite (vert-de-gris) | `#8BC79B` | 10,2 | 9,3 |
| information (bleu acier) | `#A9C1D6` | 10,7 | 9,8 |
| repos terminé (blanc-chaud) | `#FFE8D6` | 16,8 | 15,4 |

Aplat d'action : lettrage `#0A090B` sur plasma 5,7 ; sur plaque chauffée (bouton pressé) 11,7. Textes sur fonds
teintés : 7,1 ou plus, sauf accent sur `accentSoft` (5,1). Mesures WCAG 2.1 ; le détail est en tête de la palette.

Le danger est un corail plus clair que l'accent. La teinte seule ne suffit pas (1,4:1 entre les deux) : il n'est
jamais un aplat d'action, il porte une icône, et une carte en danger a une bande de chantier hachurée.

## Polices (`theme/directions/forge.ts`, licence OFL)
- **Teko** (500, 600) : titres, boutons, puces, onglets, en capitales.
- **Barlow** (400, 500, 600) : texte (16), petit texte (15), libellés.
- **Share Tech Mono** (400) : chiffres à chasse fixe.

## Composants (`components/kits/forge.tsx`)
- **En-tête** : kicker, titre sur une ligne (corps réglé sur la place restante), heaume sur Aujourd'hui et rune de
  l'onglet ailleurs, puis la **lame** : un faisceau effilé à cœur blanc-chaud (ni garde ni poignée).
- **Carte** : plaque à coins coupés, deux rivets, liseré de catégorie ; la carte d'action a l'arête qui luit.
- **Bouton** : principal en plasma avec fil blanc-chaud (pressé, il chauffe à blanc) ; secondaire en plaque d'acier ;
  danger en contour corail. 52 px de haut.
- **Puce** : 48 px ; cochée, arête rouge et trait de lame en bas.
- **Titre de section** : deux entailles d'acier, un joint, un rivet.
- **Bandeau** : plaque teintée, liseré et icône du ton.

Aucune animation propre : la rune d'en-tête est fixe.

## Logo (`assets/logos/forge.svg`)
Un heaume original de face : calotte à facettes avec crête, bandeau riveté, fente de visière en T qui luit rouge à
cœur blanc-chaud, mentonnière en deux plaques percées, une entaille et des hachures côté ombre. La référence est la
barbute, casque médiéval à ouverture en T. Le composant `Logo` et le fichier SVG ont la même géométrie.

Pour l'icône Android, le dessin (65 % de la largeur, 87 % de la hauteur) doit être réduit à environ 70 % pour tenir
dans la zone sûre de l'icône adaptative.

## Ce qui n'est pas repris, et pourquoi
Ni symbole ou casque du Slayer, ni épée Crucible, ni Marque du sacrifice, ni casque du Berserker, ni écriture ou
police de jeu : ce sont des œuvres protégées, et la règle du projet l'interdit. On reprend une ambiance (rouge
plasma, métal brut, encre, hachures) et des formes génériques (heaume, rivets) ; les runes sont celles du vieux
futhark.
