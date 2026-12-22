import type { PaletteTheme, Theme } from '../types';
import { arcade } from './arcade';
import { forge } from './forge';
import { marque } from './marque';
import { doom } from './doom';
import { eternal } from './eternal';
import { gravure } from './gravure';
import { nuit } from './nuit';
import { outremer } from './outremer';
import { raven } from './raven';
import { verdegris } from './verdegris';

/** Toutes les palettes. Gravure en accepte quatre ; Eternal, Arcade, Doom et Raven ont chacune la sienne. */
const complete = (p: PaletteTheme): Theme => ({ info: p.accent, infoSoft: p.accentSoft, energy: p.success, ...p });

export const palettes = {
  eternal: complete(eternal), arcade: complete(arcade), forge: complete(forge), marque: complete(marque),
  gravure: complete(gravure), verdegris: complete(verdegris), outremer: complete(outremer), nuit: complete(nuit),
  doom: complete(doom), raven: complete(raven),
} satisfies Record<string, Theme>;
export type PaletteName = keyof typeof palettes;
