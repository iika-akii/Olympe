import type { ImageSourcePropType, TextStyle, ViewStyle } from 'react-native';

/** Rôles sémantiques. Les écrans ne lisent que ces clés ; une palette n'est qu'un jeu de valeurs pour elles. */
export interface Theme {
  /** Clair ou sombre : règle la barre d'état et le thème de navigation, jamais une couleur d'écran. */
  scheme: 'light' | 'dark';
  bg: string; card: string; raised: string; text: string; muted: string; faint: string;
  border: string; borderStrong: string;
  /** Rehaut : sélection, repère du jour, liens. `accentDeep` : texte sur `accentSoft`. */
  accent: string; accentDeep: string; accentSoft: string;
  /** Aplat : action principale, présence de la compagne. `onInk` : texte et coche posés sur un aplat ou sur le rehaut. */
  ink: string; onInk: string;
  partner: string; partnerSoft: string;
  warn: string; warnSoft: string;
  danger: string; dangerSoft: string;
  /** Réussite : record, poids qui baisse, objectif tenu. Reprend le rehaut là où la palette n'a pas de vert. */
  success: string; successSoft: string;
  /** Information primaire (donnée neutre : poids, courbes). Reprend le rehaut là où la palette n'a pas de cyan. */
  info: string; infoSoft: string;
  /** Recharge terminée : fin du repos. Reprend la réussite là où la palette n'a pas de lime. */
  energy: string;
}

/** Une palette peut omettre les rôles ajoutés pour Arcade ; ils reprennent alors le rehaut et la réussite. */
export type PaletteTheme = Omit<Theme, 'info' | 'infoSoft' | 'energy'> & Partial<Pick<Theme, 'info' | 'infoSoft' | 'energy'>>;

/** Rôles typographiques. Chaque direction artistique donne un style complet pour chacun. */
export type TypeRole =
  | 'heroTitle' | 'heroKicker' | 'title' | 'heading' | 'section'
  | 'body' | 'strong' | 'small' | 'label' | 'number'
  | 'button' | 'badge' | 'banner' | 'chip'
  | 'statValue' | 'statUnit' | 'stepValue' | 'fieldInput'
  | 'tabLabel' | 'headerTitle' | 'step';
export type TypeScale = Record<TypeRole, TextStyle>;

/** Formes : rayons, épaisseurs, découpe des cartes et des filets. */
export interface Shape {
  sm: number; md: number;
  button: number; chip: number;
  /** Bordure des boutons et des cases à pas. */
  buttonBorder: number;
  /** Bordures propres à la carte (rayon, épaisseurs). */
  card: ViewStyle;
  /** Filet qui prolonge un titre de section. */
  sectionLine: ViewStyle;
  /** Coins coupés des cartes (px), 0 : rectangle. */
  chamfer?: number;
  /** Coins coupés : haut-gauche et bas-droite (Eternal), ou haut-droite et bas-gauche (Arcade). */
  chamferCorners?: 'tl-br' | 'tr-bl';
  /**
   * Composants du guide Arcade : boutons trapèze en dégradé, liseré de catégorie des cartes (4 px),
   * barres segmentées en parallélogrammes, touches, bandeau d'alerte central.
   */
  tactical?: boolean;
}

/** Scènes vectorielles de Raven (components/RavenScene.tsx). */
export type SceneName = 'lune' | 'envol' | 'enclume' | 'baies' | 'portrait' | 'nuee';

/**
 * Image d'en-tête. Soit une image « une couleur » (la transparence porte le dessin, le thème la teinte),
 * avec en option un calque de lueurs teint au rehaut ; soit une scène dessinée en vectoriel.
 */
export type HeroImage =
  | { source: ImageSourcePropType; ratio: number; glow?: ImageSourcePropType }
  | { scene: SceneName; ratio: number };
/** Noms historiques des images de Gravure ; chaque direction fournit une image pour chacun. */
export type EngravingName = 'adam' | 'ange' | 'hercule' | 'forge' | 'bacchus' | 'phaeton';

export interface FontFamily {
  family: string;
  files: { path: number; weight: number; style: 'normal' | 'italic' }[];
}

export type DirectionName = 'gravure' | 'doom' | 'raven' | 'eternal' | 'arcade' | 'forge' | 'marque';

/** Jeu de composants propre à une direction (components/kits) : il remplace ceux de ui.tsx qu'il fournit. */
export type KitName = 'forge' | 'marque';

/** Une direction artistique : tout le visuel sauf la couleur, qui vient d'une palette. */
export interface Direction {
  name: DirectionName;
  label: string;
  families: { display: string; text: string; label: string };
  fontFiles: FontFamily[];
  type: TypeScale;
  shape: Shape;
  /** Puce des titres de section. */
  ornament: 'quadrilobe' | 'crane' | 'plume' | 'chevron' | 'bloc';
  /** Mise en page de l'en-tête d'onglet. */
  hero: 'gravure' | 'doom' | 'raven' | 'eternal' | 'arcade';
  /** null : la direction n'a pas d'image (en-têtes et écran d'attente dessinés). */
  images: Record<EngravingName, HeroImage> | null;
  /** Mention des sources, affichée dans Profil. */
  credit: string;
  /** Jeu de composants dédié (propositions de charte du 22/12/2026) ; absent : les primitives de ui.tsx. */
  kit?: KitName;
}
