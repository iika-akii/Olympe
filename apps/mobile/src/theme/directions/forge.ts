/**
 * « Forge écarlate » : de la technologie forgée. Titres Teko en capitales serrées, texte Barlow (signalétique
 * industrielle), chiffres Share Tech Mono. Plaques rivetées à coins coupés, aucun arrondi.
 * Aucun élément graphique de jeu ou de manga : un heaume original et les runes du vieux futhark.
 * Voir docs/propals/forge.md.
 */
import type { Direction } from '../types';

const F = { display: 'Teko', text: 'Barlow', label: 'Barlow', number: 'ShareTechMono' } as const;
const tab = ['tabular-nums'] as const;

export const forge: Direction = {
  name: 'forge',
  label: 'Forge écarlate',
  families: { display: F.display, text: F.text, label: F.label },
  fontFiles: [
    {
      family: F.display,
      files: [
        { path: require('@expo-google-fonts/teko/500Medium/Teko_500Medium.ttf'), weight: 500, style: 'normal' },
        { path: require('@expo-google-fonts/teko/600SemiBold/Teko_600SemiBold.ttf'), weight: 600, style: 'normal' },
      ],
    },
    {
      family: F.text,
      files: [
        { path: require('@expo-google-fonts/barlow/400Regular/Barlow_400Regular.ttf'), weight: 400, style: 'normal' },
        { path: require('@expo-google-fonts/barlow/500Medium/Barlow_500Medium.ttf'), weight: 500, style: 'normal' },
        { path: require('@expo-google-fonts/barlow/600SemiBold/Barlow_600SemiBold.ttf'), weight: 600, style: 'normal' },
      ],
    },
    {
      // Une seule graisse : les chiffres restent en 400, sans faux gras.
      family: F.number,
      files: [
        { path: require('@expo-google-fonts/share-tech-mono/400Regular/ShareTechMono_400Regular.ttf'), weight: 400, style: 'normal' },
      ],
    },
  ],
  type: {
    // Teko est petit à corps égal et haut sur sa ligne : corps généreux, interligne égal au corps ou un peu plus.
    heroTitle: { fontFamily: F.display, fontWeight: '600', fontSize: 52, lineHeight: 54, letterSpacing: 0.5, textTransform: 'uppercase' },
    heroKicker: { fontFamily: F.label, fontWeight: '600', fontSize: 13, lineHeight: 16, letterSpacing: 2.8, textTransform: 'uppercase' },
    title: { fontFamily: F.display, fontWeight: '600', fontSize: 40, lineHeight: 42, letterSpacing: 0.5, textTransform: 'uppercase' },
    heading: { fontFamily: F.display, fontWeight: '600', fontSize: 28, lineHeight: 30, letterSpacing: 0.6, textTransform: 'uppercase' },
    section: { fontFamily: F.display, fontWeight: '600', fontSize: 22, lineHeight: 26, letterSpacing: 2, textTransform: 'uppercase' },
    body: { fontFamily: F.text, fontWeight: '400', fontSize: 16, lineHeight: 23 },
    strong: { fontFamily: F.text, fontWeight: '600', fontSize: 16, lineHeight: 23 },
    small: { fontFamily: F.text, fontWeight: '400', fontSize: 15, lineHeight: 20 },
    label: { fontFamily: F.label, fontWeight: '600', fontSize: 13, lineHeight: 17, letterSpacing: 1.3, textTransform: 'uppercase' },
    number: { fontFamily: F.number, fontWeight: '400', fontSize: 16, lineHeight: 22, fontVariant: [...tab] },
    button: { fontFamily: F.display, fontWeight: '600', fontSize: 23, lineHeight: 26, letterSpacing: 1.2, textTransform: 'uppercase' },
    badge: { fontFamily: F.label, fontWeight: '600', fontSize: 12, lineHeight: 15, letterSpacing: 1, textTransform: 'uppercase' },
    banner: { fontFamily: F.text, fontWeight: '500', fontSize: 15, lineHeight: 21 },
    chip: { fontFamily: F.display, fontWeight: '600', fontSize: 20, lineHeight: 23, letterSpacing: 0.8, textTransform: 'uppercase', textAlign: 'center' },
    statValue: { fontFamily: F.number, fontWeight: '400', fontSize: 28, lineHeight: 32, fontVariant: [...tab] },
    statUnit: { fontFamily: F.text, fontWeight: '500', fontSize: 13 },
    stepValue: { fontFamily: F.number, fontWeight: '400', fontSize: 28, fontVariant: [...tab] },
    fieldInput: { fontFamily: F.number, fontWeight: '400', fontSize: 19, fontVariant: [...tab] },
    tabLabel: { fontFamily: F.display, fontWeight: '600', fontSize: 14, lineHeight: 17, letterSpacing: 0.2, textTransform: 'uppercase' },
    headerTitle: { fontFamily: F.display, fontWeight: '600', fontSize: 28, letterSpacing: 2, textTransform: 'uppercase' },
    step: { fontFamily: F.number, fontWeight: '400', fontSize: 21, lineHeight: 25 },
  },
  shape: {
    sm: 0, md: 0, button: 0, chip: 0, buttonBorder: 1,
    card: { borderRadius: 0, borderWidth: 0 },
    sectionLine: { height: 1 },
    chamfer: 14,
    chamferCorners: 'tl-br',
  },
  ornament: 'bloc',
  hero: 'eternal',
  images: null,
  credit: 'Proposition de charte : heaume et composants dessinés pour KCAL // 0 ; polices Teko, Barlow et Share Tech Mono (OFL).',
  kit: 'forge',
};
