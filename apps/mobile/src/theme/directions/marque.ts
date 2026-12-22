/**
 * « Marque de fer » (proposition de charte du 22/12/2026) : dark fantasy à l'encre et fer brut, un fil d'énergie rouge.
 * Pirata One pour les titres seulement, Cinzel pour les libellés en capitales, Spectral pour le texte et les chiffres
 * (chiffres alignés à chasse fixe). Aucun arrondi : les bords taillés sont dessinés par le kit
 * (components/kits/marque.tsx). Aucun dessin repris d'une œuvre. Voir docs/propals/marque.md.
 */
import type { TextStyle } from 'react-native';
import type { Direction } from '../types';

const F = { display: 'PirataOne', text: 'Spectral', label: 'Cinzel' } as const;
const figures: TextStyle['fontVariant'] = ['tabular-nums', 'lining-nums'];

export const marque: Direction = {
  name: 'marque',
  label: 'Marque de fer',
  families: { display: F.display, text: F.text, label: F.label },
  fontFiles: [
    {
      family: F.display,
      files: [{ path: require('@expo-google-fonts/pirata-one/400Regular/PirataOne_400Regular.ttf'), weight: 400, style: 'normal' }],
    },
    {
      family: F.text,
      files: [
        { path: require('@expo-google-fonts/spectral/400Regular/Spectral_400Regular.ttf'), weight: 400, style: 'normal' },
        { path: require('@expo-google-fonts/spectral/500Medium/Spectral_500Medium.ttf'), weight: 500, style: 'normal' },
        { path: require('@expo-google-fonts/spectral/600SemiBold/Spectral_600SemiBold.ttf'), weight: 600, style: 'normal' },
        { path: require('@expo-google-fonts/spectral/700Bold/Spectral_700Bold.ttf'), weight: 700, style: 'normal' },
      ],
    },
    {
      family: F.label,
      files: [
        { path: require('@expo-google-fonts/cinzel/600SemiBold/Cinzel_600SemiBold.ttf'), weight: 600, style: 'normal' },
        { path: require('@expo-google-fonts/cinzel/700Bold/Cinzel_700Bold.ttf'), weight: 700, style: 'normal' },
      ],
    },
  ],
  type: {
    heroTitle: { fontFamily: F.display, fontWeight: '400', fontSize: 44, lineHeight: 48, letterSpacing: 0.5 },
    heroKicker: { fontFamily: F.label, fontWeight: '700', fontSize: 13, lineHeight: 17, letterSpacing: 2.4, textTransform: 'uppercase' },
    title: { fontFamily: F.display, fontWeight: '400', fontSize: 34, lineHeight: 38, letterSpacing: 0.4 },
    // Les noms (exercice, séance) se lisent d'un coup d'œil : Spectral gras, pas le gothique.
    heading: { fontFamily: F.text, fontWeight: '700', fontSize: 20, lineHeight: 26 },
    section: { fontFamily: F.label, fontWeight: '700', fontSize: 14, lineHeight: 18, letterSpacing: 1.8, textTransform: 'uppercase' },
    body: { fontFamily: F.text, fontWeight: '400', fontSize: 15, lineHeight: 23 },
    strong: { fontFamily: F.text, fontWeight: '600', fontSize: 15, lineHeight: 23 },
    small: { fontFamily: F.text, fontWeight: '400', fontSize: 14, lineHeight: 20 },
    label: { fontFamily: F.label, fontWeight: '700', fontSize: 13, lineHeight: 17, letterSpacing: 0.8, textTransform: 'uppercase' },
    number: { fontFamily: F.text, fontWeight: '500', fontSize: 16, lineHeight: 22, fontVariant: figures },
    button: { fontFamily: F.label, fontWeight: '700', fontSize: 16, lineHeight: 21, letterSpacing: 1.2, textTransform: 'uppercase', textAlign: 'center' },
    badge: { fontFamily: F.label, fontWeight: '700', fontSize: 12, lineHeight: 15, letterSpacing: 0.8, textTransform: 'uppercase' },
    banner: { fontFamily: F.text, fontWeight: '500', fontSize: 15, lineHeight: 22 },
    chip: { fontFamily: F.label, fontWeight: '700', fontSize: 12, lineHeight: 17, letterSpacing: 0, textTransform: 'uppercase', textAlign: 'center' },
    statValue: { fontFamily: F.text, fontWeight: '700', fontSize: 25, lineHeight: 31, fontVariant: figures },
    statUnit: { fontFamily: F.text, fontWeight: '500', fontSize: 13 },
    stepValue: { fontFamily: F.text, fontWeight: '700', fontSize: 24, fontVariant: figures },
    fieldInput: { fontFamily: F.text, fontWeight: '500', fontSize: 18, fontVariant: figures },
    // La barre d'onglets en Spectral : « Entraînement » en capitales Cinzel ne tient pas dans un quart de 375 px.
    tabLabel: { fontFamily: F.text, fontWeight: '600', fontSize: 12, lineHeight: 16 },
    headerTitle: { fontFamily: F.display, fontWeight: '400', fontSize: 26, letterSpacing: 0.4 },
    step: { fontFamily: F.text, fontWeight: '700', fontSize: 20, lineHeight: 26, fontVariant: figures },
  },
  shape: {
    sm: 0, md: 0, button: 0, chip: 0, buttonBorder: 1,
    card: { borderRadius: 0, borderWidth: 1 },
    sectionLine: { height: 1 },
  },
  ornament: 'bloc',
  hero: 'eternal',
  images: null,
  credit: 'Heaume et symboles dessinés pour KCAL // 0 ; runes du vieux futhark. Polices Pirata One, Cinzel, Spectral (OFL).',
  kit: 'marque',
};
