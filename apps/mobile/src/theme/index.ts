export { DEFAULT_LOOK, LOCKED_LOOK, LOOKS, isLookId, resolveLook, startupLook, type Look, type LookId } from './looks';
export { LookProvider, fonts, radius, text, useDirection, useLookChoice, useTheme } from './current';
export { useAppFonts } from './fonts';
export { directions } from './directions';
export { palettes, type PaletteName } from './palettes';
export type { Direction, DirectionName, EngravingName, HeroImage, SceneName, Shape, Theme, TypeScale } from './types';

/** Cible tactile minimale (une main, en rayon). */
export const TOUCH = 48;
