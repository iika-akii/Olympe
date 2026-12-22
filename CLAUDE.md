# KCAL // 0

App perso diète, cuisine, courses, entraînement, suivi. Utilisateur unique, interface en français. Anciennement « Olympe » : paquets `@kcal0/*` ; l'identifiant Android `com.iikaakii.olympe` et la base `olympe.db` gardent l'ancien nom exprès (les changer installerait une autre app, ou repartirait d'une base vide).

- Contexte et règles métier : `docs/CONTEXTE_UTILISATEUR.md` (fait foi)
- Architecture et décisions : `docs/ARCHITECTURE.md`
- Modèle de domaine : `packages/core/src/domain.ts`
- Direction artistique : `docs/DIRECTION_ARTISTIQUE.md`

## Règles de développement
- **Headless-first** : toute règle métier va dans `packages/core` (fonctions pures + tests Vitest) avant toute UI.
- `packages/core` n'importe jamais React, React Native, Expo ni la base de données.
- Recettes et ingrédients : seed TypeScript dans `packages/core/src/seed`, puis SQLite dans l'app. Le Markdown compatible Obsidian est un format d'export.
- Données du quotidien (plans, pesées, séances, notes) : SQLite via `packages/db`.
- Pas de backend : usage personnel, Android.
- Commandes : `pnpm install`, `pnpm test`, `pnpm typecheck`, `pnpm mobile` (serveur Expo).
- App : `apps/mobile`, Expo SDK 58, doit rester compatible Expo Go (pas de module natif hors Expo Go avant la tranche Health Connect). Lire `apps/mobile/AGENTS.md` avant de toucher une API Expo.
- Dans un conteneur sans accès à api.expo.dev : `EXPO_OFFLINE=1 npx expo install <paquet>` et `EXPO_OFFLINE=1 npx expo export --platform android|web`.
- Interface (V1) : quatre apparences au choix (écran Réglages) : les deux propositions de charte du 22/12/2026, « Forge écarlate » (par défaut) et « Marque de fer » (voir `docs/propals/README.md` ; chacune a un kit de composants dans `components/kits`), puis « Arcade » (`docs/DA_ARCADE.md`) et « Eternal » (`docs/DA_ETERNAL.md`). Aucun démon ni élément graphique de jeu (ni marque, rune, arme, personnage ou écriture tirés d'un jeu ou d'un manga) : des runes du vieux futhark gravées (`components/runes.json`), la rune-logo de l'app (monogramme K // 0, `scripts/gen-rune.js` ; icône par `scripts/render-icons.js`), le personnage de l'app, le Calcineur (`assets/mascotte`), et des animations. Un écran n'écrit jamais une couleur ni une police en dur : il passe par `src/theme` (`useTheme`, `useDirection`, `text`) et les primitives de `src/components/ui.tsx`.
- Règle de design : l'essentiel par défaut, une question et une action principale par vue, le détail au choix par type (explications, chiffres, listes ; réglé dans Réglages, mémorisé sous la clé `details`), rien ne disparaît. Budgets : 40 mots et 8 commandes pour l'accueil d'un onglet, 80 et 12 ailleurs (hors éléments de liste) ; mesures dans `docs/propals/README.md`.
- Périmètre V1 : Aujourd'hui, Entraînement, Poids, Bilan. La cuisine (repas, courses, recettes) est masquée, pas supprimée.
- Entraînement : toute règle (volume, progression, bilan, coude) dans `packages/core/src/training`. Volume = séries effectives (1 muscle principal, 0,5 secondaire). Progression par ligne de programme (feuille « Progression » du programme : top set + back-offs, double progression, séries max, paliers de grip). Changer le seed du programme = incrémenter `PROGRAM_VERSION`.
- Suivi : on juge sur la balance (moyenne sur 7 jours, verdict après 3 semaines). La dépense du bracelet s'affiche et se compare, elle ne modifie jamais le budget.
- Unités canoniques : g, ml, piece.
- Ne jamais ajouter au budget calorique les calories « brûlées » du Fitbit.
- Une information marquée « À confirmer » dans le contexte est demandée à l'utilisateur avant de coder la fonction concernée.
