/**
 * « Eternal » : l'interface d'un équipement de combat. Capitales condensées et lourdes, chiffres d'instrument,
 * plaques d'acier à coins coupés, chevrons, braises qui montent. Aucun démon, aucune image : des symboles dessinés.
 * Voir docs/DA_ETERNAL.md.
 */
import type { Direction } from '../types';

const F = { display: 'SairaCondensed', text: 'ChakraPetch', label: 'SairaCondensed', number: 'Oxanium' } as const;
const tab = ['tabular-nums'] as const;

export const eternal: Direction = {
  name: 'eternal',
  label: 'Eternal',
  families: { display: F.display, text: F.text, label: F.label },
  fontFiles: [
    {
      family: F.display,
      files: [
        { path: require('@expo-google-fonts/saira-condensed/600SemiBold/SairaCondensed_600SemiBold.ttf'), weight: 600, style: 'normal' },
        { path: require('@expo-google-fonts/saira-condensed/700Bold/SairaCondensed_700Bold.ttf'), weight: 700, style: 'normal' },
        { path: require('@expo-google-fonts/saira-condensed/800ExtraBold/SairaCondensed_800ExtraBold.ttf'), weight: 800, style: 'normal' },
      ],
    },
    {
      family: F.text,
      files: [
        { path: require('@expo-google-fonts/chakra-petch/400Regular/ChakraPetch_400Regular.ttf'), weight: 400, style: 'normal' },
        { path: require('@expo-google-fonts/chakra-petch/500Medium/ChakraPetch_500Medium.ttf'), weight: 500, style: 'normal' },
        { path: require('@expo-google-fonts/chakra-petch/600SemiBold/ChakraPetch_600SemiBold.ttf'), weight: 600, style: 'normal' },
      ],
    },
    {
      family: F.number,
      files: [
        { path: require('@expo-google-fonts/oxanium/500Medium/Oxanium_500Medium.ttf'), weight: 500, style: 'normal' },
        { path: require('@expo-google-fonts/oxanium/700Bold/Oxanium_700Bold.ttf'), weight: 700, style: 'normal' },
      ],
    },
  ],
  type: {
    heroTitle: { fontFamily: F.display, fontWeight: '800', fontSize: 46, lineHeight: 46, letterSpacing: 0.5, textTransform: 'uppercase' },
    heroKicker: { fontFamily: F.label, fontWeight: '600', fontSize: 13, lineHeight: 16, letterSpacing: 3.2, textTransform: 'uppercase' },
    title: { fontFamily: F.display, fontWeight: '800', fontSize: 32, lineHeight: 34, textTransform: 'uppercase' },
    heading: { fontFamily: F.display, fontWeight: '700', fontSize: 22, lineHeight: 24, letterSpacing: 0.4, textTransform: 'uppercase' },
    section: { fontFamily: F.label, fontWeight: '700', fontSize: 14, lineHeight: 16, letterSpacing: 2.6, textTransform: 'uppercase' },
    body: { fontFamily: F.text, fontWeight: '400', fontSize: 16, lineHeight: 23 },
    strong: { fontFamily: F.text, fontWeight: '600', fontSize: 16, lineHeight: 23 },
    small: { fontFamily: F.text, fontWeight: '400', fontSize: 13, lineHeight: 18 },
    label: { fontFamily: F.label, fontWeight: '600', fontSize: 13, lineHeight: 16, letterSpacing: 1.8, textTransform: 'uppercase' },
    number: { fontFamily: F.number, fontWeight: '500', fontSize: 16, lineHeight: 22, fontVariant: [...tab] },
    button: { fontFamily: F.display, fontWeight: '700', fontSize: 18, lineHeight: 22, letterSpacing: 2, textTransform: 'uppercase' },
    badge: { fontFamily: F.label, fontWeight: '700', fontSize: 12, lineHeight: 15, letterSpacing: 1.4, textTransform: 'uppercase' },
    banner: { fontFamily: F.text, fontWeight: '500', fontSize: 15, lineHeight: 21 },
    chip: { fontFamily: F.label, fontWeight: '700', fontSize: 14, lineHeight: 18, letterSpacing: 1.2, textTransform: 'uppercase', textAlign: 'center' },
    statValue: { fontFamily: F.number, fontWeight: '700', fontSize: 26, lineHeight: 30, fontVariant: [...tab] },
    statUnit: { fontFamily: F.text, fontWeight: '500', fontSize: 12 },
    stepValue: { fontFamily: F.number, fontWeight: '700', fontSize: 26, fontVariant: [...tab] },
    fieldInput: { fontFamily: F.number, fontWeight: '500', fontSize: 18, fontVariant: [...tab] },
    tabLabel: { fontFamily: F.label, fontWeight: '700', fontSize: 11, lineHeight: 14, letterSpacing: 1.2, textTransform: 'uppercase' },
    headerTitle: { fontFamily: F.display, fontWeight: '800', fontSize: 22, letterSpacing: 1, textTransform: 'uppercase' },
    step: { fontFamily: F.number, fontWeight: '700', fontSize: 20, lineHeight: 24 },
  },
  shape: {
    sm: 2, md: 2, button: 2, chip: 2, buttonBorder: 1,
    card: { borderRadius: 0, borderWidth: 0 },
    sectionLine: { height: 1 },
    chamfer: 12,
  },
  ornament: 'chevron',
  hero: 'eternal',
  images: null,
  credit: 'Symboles et animations dessinés pour KCAL // 0.',
};
