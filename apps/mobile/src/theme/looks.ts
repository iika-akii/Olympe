/**
 * Apparences : une direction artistique (formes, polices, images) + une palette (couleurs).
 * Gravure accepte quatre palettes ; Eternal, Arcade, Doom et Raven ont chacune la leur.
 */
import { directions } from './directions';
import { palettes, type PaletteName } from './palettes';
import type { Direction, DirectionName, Theme } from './types';

export const LOOKS = [
  { id: 'eternal', direction: 'eternal', palette: 'eternal', label: 'Eternal' },
  { id: 'arcade', direction: 'arcade', palette: 'arcade', label: 'Arcade' },
  { id: 'forge', direction: 'forge', palette: 'forge', label: 'Forge écarlate' },
  { id: 'marque', direction: 'marque', palette: 'marque', label: 'Marque de fer' },
  { id: 'gravure', direction: 'gravure', palette: 'gravure', label: 'Rouge sang' },
  { id: 'gravure-verdegris', direction: 'gravure', palette: 'verdegris', label: 'Vert-de-gris' },
  { id: 'gravure-outremer', direction: 'gravure', palette: 'outremer', label: 'Outremer' },
  { id: 'gravure-nuit', direction: 'gravure', palette: 'nuit', label: 'Nuit' },
  { id: 'doom', direction: 'doom', palette: 'doom', label: 'Doom' },
  { id: 'raven', direction: 'raven', palette: 'raven', label: 'Raven' },
] as const satisfies readonly { id: string; direction: DirectionName; palette: PaletteName; label: string }[];

export type LookId = (typeof LOOKS)[number]['id'];
export const DEFAULT_LOOK: LookId = 'eternal';

/**
 * V1 : quatre apparences au choix : les deux propositions de charte du 22/12/2026 (Forge écarlate, Marque de fer),
 * Arcade (guide fourni le 6/12/2026) et Eternal. Gravure, Doom et Raven restent dans le code mais ne se choisissent plus (Profil est masqué).
 * L'apparence est enregistrée sous une clé propre aux propositions de charte (`apparence_charte`) : un choix fait avant
 * (Arcade ou Eternal) est ignoré une fois, et la mise à jour ouvre Forge écarlate. Réglages permet d'y revenir.
 */
export const V1_LOOKS = ['forge', 'marque', 'arcade', 'eternal'] as const satisfies readonly LookId[];
export type V1LookId = (typeof V1_LOOKS)[number];
/** Propositions de charte du 22/12/2026 : Forge écarlate s'ouvre tant qu'aucune apparence n'a été choisie. */
export const V1_DEFAULT_LOOK: V1LookId = 'forge';

export const isV1Look = (value: string | null | undefined): value is V1LookId => (V1_LOOKS as readonly string[]).includes(value ?? '');

/** Apparence au démarrage : celle choisie en V1, sinon Arcade. */
export function startupLook(saved: string | null): V1LookId {
  // Navigateur seulement (essais, captures) : `?look=marque` impose une apparence sans toucher à la base.
  const forced = typeof window !== 'undefined' && typeof window.location?.search === 'string'
    ? new URLSearchParams(window.location.search).get('look') : null;
  if (isV1Look(forced)) return forced;
  return isV1Look(saved) ? saved : V1_DEFAULT_LOOK;
}

export interface Look { id: LookId; direction: Direction; theme: Theme }

export function isLookId(value: string | null | undefined): value is LookId {
  return LOOKS.some((l) => l.id === value);
}

export function resolveLook(id: string | null | undefined): Look {
  const entry = LOOKS.find((l) => l.id === id) ?? LOOKS.find((l) => l.id === DEFAULT_LOOK)!;
  return { id: entry.id, direction: directions[entry.direction], theme: palettes[entry.palette] };
}
