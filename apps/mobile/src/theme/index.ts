export { DEFAULT_LOOK, LOOKS, V1_DEFAULT_LOOK, V1_LOOKS, isLookId, isV1Look, resolveLook, startupLook, type Look, type LookId, type V1LookId } from './looks';
export { LookProvider, fonts, radius, text, useDirection, useLookChoice, useTheme } from './current';
export { useAppFonts } from './fonts';
export { directions } from './directions';
export { palettes, type PaletteName } from './palettes';
export type { Direction, DirectionName, EngravingName, HeroImage, PaletteTheme, SceneName, Shape, Theme, TypeScale } from './types';

/** Cible tactile minimale (une main, en rayon). */
export const TOUCH = 48;
