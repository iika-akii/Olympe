/**
 * « Eternal » : noir métal, orange braise, rouge, vert armure. Inspiré des couleurs de Doom Eternal,
 * sans en reprendre aucun élément graphique. Choix de l'utilisateur (6/12/2026) : l'orange est autorisé.
 * Contrastes mesurés (WCAG 2.1) : docs/DA_ETERNAL.md.
 */
import type { PaletteTheme } from '../types';

export const palette = {
  // Métal : la couleur dominante.
  noir: '#0C0B0B', // fond
  plaque: '#161414', // cartes
  plaquePressee: '#211E1D', // surface pressée, pistes
  filet: '#322D2B', // bordures
  rivet: '#7A706A', // bordures fortes (3,8:1 sur une carte), icônes inactives
  // Texte.
  blanc: '#F3EEE7', // texte (15,9:1 sur une carte)
  acier: '#B5ACA3', // texte secondaire (8,2:1)
  // Orange braise : le rehaut et l'action.
  braise: '#FF6B1A', // (6,4:1 sur une carte)
  braiseClaire: '#FFA066', // texte sur fond braise (7,7:1)
  braiseOmbre: '#3B1D0C',
  // Rouge : alerte, danger.
  sang: '#FF3B3B', // (5,2:1 sur une carte)
  sangClair: '#FF7A7A',
  sangOmbre: '#3A1012',
  // Vert armure : réussite, record.
  armure: '#7BD13B', // (9,6:1 sur une carte)
  armureClaire: '#A6E57A',
  armureOmbre: '#1B2E10',
} as const;

export const eternal: PaletteTheme = {
  scheme: 'dark',
  bg: palette.noir, card: palette.plaque, raised: palette.plaquePressee,
  text: palette.blanc, muted: palette.acier, faint: palette.rivet,
  border: palette.filet, borderStrong: palette.rivet,
  accent: palette.braise, accentDeep: palette.braiseClaire, accentSoft: palette.braiseOmbre,
  ink: palette.braise, onInk: palette.noir,
  partner: palette.blanc, partnerSoft: palette.plaquePressee,
  warn: palette.braise, warnSoft: palette.braiseOmbre,
  danger: palette.sang, dangerSoft: palette.sangOmbre,
  success: palette.armure, successSoft: palette.armureOmbre,
};
