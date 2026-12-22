/**
 * « Marque de fer » (proposition de charte du 22/12/2026) : encre noire, fer martelé, os sali, sang séché.
 * Une dominante d'encre et de fer, un seul accent vif (le rouge) pour l'action principale et l'état actif ;
 * réussite, avertissement et information restent sourds. Voir docs/propals/marque.md.
 *
 * Contrastes mesurés (WCAG 2.1), sur le fond / sur une carte :
 *   texte 14,0 / 13,1 · texte secondaire 7,6 / 7,1 · icônes et bordures fortes 4,4 / 4,1
 *   rouge (texte) 5,4 / 5,1 · rouge clair sur fond rouge sombre 9,1
 *   aplat d’action : os clair sur sang séché 5,1 ; l’aplat lui-même 3,3 / 3,1
 *   coche os clair sur rouge 3,1 (icône) · laiton 7,4 / 6,9 · danger 7,8 / 7,3 · mousse 8,1 / 7,6 · acier 9,0 / 8,4
 * Le filet ordinaire (1,5 / 1,4) est un décor : aucune information ne repose sur lui seul.
 */
import type { PaletteTheme } from '../types';

export const palette = {
  // Encre et fer : la dominante.
  encre: '#0C0A09', // fond
  ferNoir: '#161311', // cartes
  ferChaud: '#221E1B', // surface pressée, pistes
  taille: '#36302A', // filets, hachures
  fer: '#7F7569', // fer brossé : bordures fortes, icônes inactives
  // Texte : os et parchemin salis.
  os: '#E3D8C2',
  cendre: '#AA9F8C', // texte secondaire
  osClair: '#F4ECDC', // texte posé sur le rouge
  // Le rouge : le seul accent vif.
  rouge: '#D8614A', // fil d'énergie, liens, état actif
  rougeClair: '#EFAE98', // texte sur fond rouge sombre
  rougeOmbre: '#2F140F',
  sangSeche: '#B23A27', // aplat de l'action principale
  // États : sourds, pour ne pas disputer le rouge.
  laiton: '#C9944F', // avertissement, chaleur des muscles
  laitonOmbre: '#2E2010',
  braise: '#EE857A', // danger : un rose de chair à vif, plus clair que l'accent
  braiseOmbre: '#361416',
  mousse: '#99AD72', // réussite
  mousseOmbre: '#1C2414',
  acier: '#A6B1B4', // information
  acierOmbre: '#1A2023',
  lichen: '#C4D690', // repos terminé
} as const;

export const marque: PaletteTheme = {
  scheme: 'dark',
  bg: palette.encre, card: palette.ferNoir, raised: palette.ferChaud,
  text: palette.os, muted: palette.cendre, faint: palette.fer,
  border: palette.taille, borderStrong: palette.fer,
  accent: palette.rouge, accentDeep: palette.rougeClair, accentSoft: palette.rougeOmbre,
  ink: palette.sangSeche, onInk: palette.osClair,
  partner: palette.os, partnerSoft: palette.ferChaud,
  warn: palette.laiton, warnSoft: palette.laitonOmbre,
  danger: palette.braise, dangerSoft: palette.braiseOmbre,
  success: palette.mousse, successSoft: palette.mousseOmbre,
  info: palette.acier, infoSoft: palette.acierOmbre,
  energy: palette.lichen,
};
