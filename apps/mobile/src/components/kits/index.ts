/**
 * Jeux de composants des directions qui ont leur propre anatomie (propositions de charte du 22/12/2026).
 * Un kit fournit tout ou partie des composants ci-dessous ; ui.tsx et Hero.tsx prennent celui du kit quand il existe,
 * sinon leur version standard. Mêmes propriétés que les primitives : les écrans ne voient aucune différence.
 * Un kit n'importe jamais ui.tsx (sauf ses types) : il lit le thème (useTheme, useDirection) et dessine.
 */
import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { useDirection } from '../../theme';
import type { GlyphName } from '../Sigil';
import type { CardTone, IconName, Tone } from '../ui';
import { forgeKit } from './forge';
import { marqueKit } from './marque';

export interface Kit {
  /** En-tête d'onglet : le titre, la mention au-dessus, la rune de l'onglet (ou le logo pour Aujourd'hui). */
  Hero?: (p: { glyph: GlyphName; title: string; kicker?: string }) => ReactNode;
  /** Logo « tête de fer » : casque dessiné, carré de `size` px. */
  Logo?: (p: { size: number }) => ReactNode;
  Card?: (p: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; tone?: CardTone }) => ReactNode;
  Button?: (p: { label: string; onPress: () => void; variant: 'primary' | 'secondary' | 'danger'; icon?: IconName; disabled?: boolean }) => ReactNode;
  Chip?: (p: { label: string; selected: boolean; onPress: () => void; disabled?: boolean; grow?: boolean }) => ReactNode;
  SectionTitle?: (p: { children: ReactNode }) => ReactNode;
  Banner?: (p: { children: ReactNode; tone: Tone; icon: IconName }) => ReactNode;
}

export const KITS: Record<string, Kit> = { forge: forgeKit, marque: marqueKit };

/** Le kit de la direction courante, ou null. */
export function useKit(): Kit | null {
  const d = useDirection();
  return d.kit ? KITS[d.kit] ?? null : null;
}
