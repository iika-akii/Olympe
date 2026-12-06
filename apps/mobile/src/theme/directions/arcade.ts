/**
 * « Arcade » : le guide « Design System & Consignes UI » fourni le 6/12/2026, préréglage Default (Arcade).
 * Titres Rajdhani en capitales espacées (0,08 à 0,12 em), texte Inter, chiffres JetBrains Mono à chasse fixe.
 * Aucun arrondi ; panneaux biseautés à 45° (16 px, haut-droite et bas-gauche), boutons trapèze,
 * barres segmentées, touches, cartes « Codex » à liseré de catégorie. Voir docs/DA_ARCADE.md.
 * Aucun élément graphique de jeu (logo, symbole, police) : seulement les règles d'ergonomie du guide.
 */
import type { Direction } from '../types';

const F = { display: 'Rajdhani', text: 'Inter', number: 'JetBrainsMono' } as const;
const tab = ['tabular-nums'] as const;
const em = (size: number, k = 0.1) => Math.round(size * k * 10) / 10;

export const arcade: Direction = {
  name: 'arcade',
  label: 'Arcade',
  families: { display: F.display, text: F.text, label: F.display },
  fontFiles: [
    {
      family: F.display,
      files: [
        { path: require('@expo-google-fonts/rajdhani/600SemiBold/Rajdhani_600SemiBold.ttf'), weight: 600, style: 'normal' },
        { path: require('@expo-google-fonts/rajdhani/700Bold/Rajdhani_700Bold.ttf'), weight: 700, style: 'normal' },
      ],
    },
    {
      family: F.text,
      files: [
        { path: require('@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf'), weight: 400, style: 'normal' },
        { path: require('@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf'), weight: 500, style: 'normal' },
        { path: require('@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf'), weight: 600, style: 'normal' },
      ],
    },
    {
      family: F.number,
      files: [
        { path: require('@expo-google-fonts/jetbrains-mono/500Medium/JetBrainsMono_500Medium.ttf'), weight: 500, style: 'normal' },
        { path: require('@expo-google-fonts/jetbrains-mono/700Bold/JetBrainsMono_700Bold.ttf'), weight: 700, style: 'normal' },
      ],
    },
  ],
  type: {
    heroTitle: { fontFamily: F.display, fontWeight: '700', fontSize: 40, lineHeight: 42, letterSpacing: em(40, 0.08), textTransform: 'uppercase' },
    heroKicker: { fontFamily: F.display, fontWeight: '600', fontSize: 14, lineHeight: 18, letterSpacing: em(14, 0.12), textTransform: 'uppercase' },
    title: { fontFamily: F.display, fontWeight: '700', fontSize: 30, lineHeight: 32, letterSpacing: em(30, 0.08), textTransform: 'uppercase' },
    heading: { fontFamily: F.display, fontWeight: '700', fontSize: 21, lineHeight: 24, letterSpacing: em(21, 0.08), textTransform: 'uppercase' },
    section: { fontFamily: F.display, fontWeight: '700', fontSize: 15, lineHeight: 18, letterSpacing: em(15, 0.12), textTransform: 'uppercase' },
    body: { fontFamily: F.text, fontWeight: '400', fontSize: 15, lineHeight: 22 },
    strong: { fontFamily: F.text, fontWeight: '600', fontSize: 15, lineHeight: 22 },
    small: { fontFamily: F.text, fontWeight: '400', fontSize: 13, lineHeight: 18 },
    label: { fontFamily: F.display, fontWeight: '700', fontSize: 14, lineHeight: 17, letterSpacing: em(14), textTransform: 'uppercase' },
    number: { fontFamily: F.number, fontWeight: '500', fontSize: 15, lineHeight: 21, fontVariant: [...tab] },
    button: { fontFamily: F.display, fontWeight: '700', fontSize: 18, lineHeight: 22, letterSpacing: em(18), textTransform: 'uppercase' },
    badge: { fontFamily: F.display, fontWeight: '700', fontSize: 13, lineHeight: 15, letterSpacing: em(13), textTransform: 'uppercase' },
    banner: { fontFamily: F.text, fontWeight: '500', fontSize: 14, lineHeight: 20 },
    chip: { fontFamily: F.display, fontWeight: '700', fontSize: 15, lineHeight: 18, letterSpacing: em(15, 0.08), textTransform: 'uppercase', textAlign: 'center' },
    statValue: { fontFamily: F.number, fontWeight: '700', fontSize: 24, lineHeight: 30, fontVariant: [...tab] },
    statUnit: { fontFamily: F.text, fontWeight: '500', fontSize: 12 },
    stepValue: { fontFamily: F.number, fontWeight: '700', fontSize: 24, fontVariant: [...tab] },
    fieldInput: { fontFamily: F.number, fontWeight: '500', fontSize: 17, fontVariant: [...tab] },
    tabLabel: { fontFamily: F.display, fontWeight: '700', fontSize: 12, lineHeight: 14, letterSpacing: em(12), textTransform: 'uppercase' },
    headerTitle: { fontFamily: F.display, fontWeight: '700', fontSize: 22, letterSpacing: em(22, 0.08), textTransform: 'uppercase' },
    step: { fontFamily: F.number, fontWeight: '700', fontSize: 19, lineHeight: 24 },
  },
  shape: {
    sm: 0, md: 0, button: 0, chip: 0, buttonBorder: 1,
    card: { borderRadius: 0, borderWidth: 0 },
    sectionLine: { height: 1 },
    chamfer: 16,
    chamferCorners: 'tr-bl',
    tactical: true,
  },
  ornament: 'bloc',
  hero: 'arcade',
  images: null,
  credit: 'Règles d’interface du guide fourni ; symboles dessinés pour KCAL // 0.',
};
