/**
 * « Forge écarlate » : métal noirci, acier à canon, et un seul accent vif, le rouge plasma, réservé à l'action
 * principale et à l'état actif. Le reste se tait : ambre, vert et bleu acier ne servent qu'à dire un état.
 * Le danger est un corail plus clair, toujours accompagné d'une icône (et de hachures dans le kit) : il ne se
 * confond pas avec un aplat d'action. Voir docs/propals/forge.md.
 *
 * Contrastes mesurés (WCAG 2.1), sur bg / card / raised :
 * | rôle                  | bg      | card    | raised  | seuil |
 * | text                  | 16,8    | 15,3    | 13,5    | 4,5   |
 * | muted                 |  8,2    |  7,5    |  6,6    | 4,5   |
 * | accent                |  5,7    |  5,2    |  4,6    | 4,5   |
 * | partner               | 15,1    | 13,8    | 12,2    | 4,5   |
 * | warn                  |  9,3    |  8,6    |  7,5    | 4,5   |
 * | danger                |  8,2    |  7,5    |  6,6    | 4,5   |
 * | success               | 10,2    |  9,3    |  8,2    | 4,5   |
 * | info                  | 10,7    |  9,8    |  8,6    | 4,5   |
 * | energy                | 16,8    | 15,4    | 13,5    | 4,5   |
 * | faint, borderStrong   |  3,9    |  3,6    |  3,2    | 3     |
 *
 * Sur les aplats : onInk sur ink et accent 5,7 ; onInk sur accentDeep (bouton pressé) 11,7 ;
 * accentDeep sur accentSoft 10,4, sur warnSoft 9,6, sur dangerSoft 10,0 ; text sur les fonds teintés 13,7 à 14,9 ;
 * success sur successSoft 8,3 ; accent sur accentSoft 5,1 ; bg sur energy (repos terminé) 16,8.
 * `border` n'est qu'un filet décoratif : ce qui doit se voir pour agir utilise borderStrong.
 */
import type { PaletteTheme } from '../types';

export const palette = {
  // Métal noirci : la dominante. Le noir tire sur le violet froid, comme une encre.
  suie: '#0A090B', // fond
  canon: '#161519', // acier à canon : plaques, cartes
  canonChaud: '#222127', // plaque pressée, pistes
  joint: '#312F37', // joints entre plaques
  limaille: '#706D76', // arêtes usinées, icônes inactives
  // Acier clair.
  blancFroid: '#EFEBE7', // texte
  acier: '#A8A5AD', // texte secondaire
  acierClair: '#E4E0DC', // présence de la compagne
  // Plasma : le seul accent vif.
  plasma: '#FF3D4A',
  plasmaPale: '#FFB3B0', // texte sur fond teinté, plaque chauffée (bouton pressé)
  plasmaOmbre: '#300C12',
  coeur: '#FFE8D6', // cœur blanc-chaud de la lame : liseré du bouton principal, repos terminé
  // États.
  ambre: '#E8A53A',
  ambreOmbre: '#2A1E0B',
  corail: '#FF8270',
  corailOmbre: '#32120F',
  vertDeGris: '#8BC79B',
  vertOmbre: '#11241A',
  bleuAcier: '#A9C1D6',
  bleuOmbre: '#151F2A',
} as const;

export const forge: PaletteTheme = {
  scheme: 'dark',
  bg: palette.suie, card: palette.canon, raised: palette.canonChaud,
  text: palette.blancFroid, muted: palette.acier, faint: palette.limaille,
  border: palette.joint, borderStrong: palette.limaille,
  accent: palette.plasma, accentDeep: palette.plasmaPale, accentSoft: palette.plasmaOmbre,
  ink: palette.plasma, onInk: palette.suie,
  partner: palette.acierClair, partnerSoft: palette.canonChaud,
  warn: palette.ambre, warnSoft: palette.ambreOmbre,
  danger: palette.corail, dangerSoft: palette.corailOmbre,
  success: palette.vertDeGris, successSoft: palette.vertOmbre,
  info: palette.bleuAcier, infoSoft: palette.bleuOmbre,
  energy: palette.coeur,
};
