/**
 * « Arcade » : le préréglage « Default (Arcade) » du guide « Design System & Consignes UI » fourni le 6/12/2026.
 * Surfaces sombres neutres (80 %), texte et structure (15 %), néons réservés aux états (5 %, 2 à 3 par vue).
 * Rôles des néons : cyan = information primaire, vert = validation, ambre = sélection et action principale,
 * orange = avertissement, cramoisi = danger, lime = recharge terminée (fin du repos).
 * Contrastes mesurés (WCAG 2.1) : docs/DA_ARCADE.md.
 */
import type { PaletteTheme } from '../types';

export const palette = {
  // Surfaces.
  vide: '#0A0D10', // Abyssal Void : fond
  ardoise: '#12171D', // Obsidian Slate : panneaux, cartes
  olive: '#1A2018', // Sentinel Olive-Dark : boutons secondaires au repos, pistes
  oliveFilet: '#9E9D24', // bordure olive des boutons au repos (6,3:1 sur une carte)
  metal: '#2C353F', // Steel Gunmetal : filets, grilles, bordures
  // Texte.
  blanc: '#FFFFFF', // Pure Stark White : grands titres, valeurs critiques (18:1)
  titane: '#E0E4E8', // Titanium Light Grey : texte courant (14,1:1 sur une carte)
  cendre: '#8A96A3', // Muted Ash : libellés secondaires, touches (6,0:1)
  cendreSombre: '#6B7682', // icônes inactives (3,9:1 sur une carte)
  cendreFilet: '#5C6773', // bordures fortes (3,1:1 sur une carte)
  // Néons.
  cyan: '#00E5FF', // Argent Cyan : information (11,7:1)
  cyanOmbre: '#062A30',
  vert: '#39FF14', // Praetor Neon Green : validation, réussite (13,3:1)
  vertOmbre: '#0E2A08',
  ambre: '#FF8F00', // Sentinel Amber-Gold : sélection, focus, action principale (7,9:1)
  ambreFin: '#FF6F00', // fin du dégradé des boutons (135°)
  ambreClair: '#FFB547',
  ambreOmbre: '#2B1C05',
  orange: '#FF6D00', // Flame Belch Orange : avertissement modéré (6,4:1)
  orangeOmbre: '#2B1500',
  cramoisi: '#FF1744', // Slayer Crimson : danger (4,7:1 sur une carte, 5,1:1 sur le fond)
  cramoisiFond: '#880C0E', // fond du bandeau d'alerte (à 70 %)
  cramoisiOmbre: '#2B0810',
  lime: '#C6FF00', // Dash Lime : recharge terminée (15,2:1)
} as const;

export const arcade: PaletteTheme = {
  scheme: 'dark',
  bg: palette.vide, card: palette.ardoise, raised: palette.olive,
  text: palette.titane, muted: palette.cendre, faint: palette.cendreSombre,
  border: palette.metal, borderStrong: palette.cendreFilet,
  accent: palette.ambre, accentDeep: palette.ambreClair, accentSoft: palette.ambreOmbre,
  ink: palette.ambre, onInk: palette.vide,
  partner: palette.titane, partnerSoft: palette.olive,
  warn: palette.orange, warnSoft: palette.orangeOmbre,
  danger: palette.cramoisi, dangerSoft: palette.cramoisiOmbre,
  success: palette.vert, successSoft: palette.vertOmbre,
  info: palette.cyan, infoSoft: palette.cyanOmbre,
  energy: palette.lime,
};
