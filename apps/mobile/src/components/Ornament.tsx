/** Puces des titres de section, une par direction artistique. Décoratives : masquées aux lecteurs d'écran. */
import Svg, { Circle, Path } from 'react-native-svg';
import type { Direction } from '../theme';

const HIDDEN = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

/** `ground` : couleur du fond, pour les jours percés dans le motif. */
export function Ornament({ kind, color, ground, size = 12 }: { kind: Direction['ornament']; color: string; ground: string; size?: number }) {
  switch (kind) {
    case 'quadrilobe':
      // Le motif des remplages gothiques.
      return (
        <Svg width={size} height={size} viewBox="0 0 12 12" {...HIDDEN}>
          {[[6, 3], [9, 6], [6, 9], [3, 6]].map(([cx, cy]) => <Circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={2.4} fill="none" stroke={color} strokeWidth={1.1} />)}
        </Svg>
      );
    case 'crane':
      // Un crâne cornu, orbites percées.
      return (
        <Svg width={size} height={size} viewBox="0 0 12 12" {...HIDDEN}>
          <Path d="M 3.8 5 C 2 4.5, 1 3, 0.8 0.6 C 2 2.2, 3 3, 4.6 3.5 Z M 8.2 5 C 10 4.5, 11 3, 11.2 0.6 C 10 2.2, 9 3, 7.4 3.5 Z" fill={color} />
          <Path d="M 3.2 6.2 C 3.2 3.2, 8.8 3.2, 8.8 6.2 L 8.8 8.2 L 7.7 8.8 L 7.7 10.8 L 4.3 10.8 L 4.3 8.8 L 3.2 8.2 Z" fill={color} />
          <Circle cx={4.9} cy={6.4} r={1} fill={ground} />
          <Circle cx={7.1} cy={6.4} r={1} fill={ground} />
          <Path d="M 5.4 10.8 L 5.4 9.6 M 6.6 10.8 L 6.6 9.6" stroke={ground} strokeWidth={0.5} />
        </Svg>
      );
    case 'chevron':
      // Double chevron d'instrument.
      return (
        <Svg width={size} height={size} viewBox="0 0 12 12" {...HIDDEN}>
          <Path d="M 1 1.5 L 5.5 6 L 1 10.5 L 3.2 10.5 L 7.7 6 L 3.2 1.5 Z" fill={color} />
          <Path d="M 5.5 1.5 L 10 6 L 5.5 10.5 L 7.2 10.5 L 11.7 6 L 7.2 1.5 Z" fill={color} opacity={0.5} />
        </Svg>
      );
    case 'bloc':
      // Deux crans de barre segmentée (Arcade) : parallélogrammes inclinés.
      return (
        <Svg width={size + 4} height={size} viewBox="0 0 16 12" {...HIDDEN}>
          <Path d="M 4 1 L 9 1 L 6 11 L 1 11 Z" fill={color} />
          <Path d="M 11 1 L 15.5 1 L 12.5 11 L 8 11 Z" fill={color} opacity={0.4} />
        </Svg>
      );
    case 'plume':
      // Une plume de corbeau, le rachis en creux.
      return (
        <Svg width={size} height={size} viewBox="0 0 12 12" {...HIDDEN}>
          <Path d="M 1.5 11 C 3 7.5, 6.5 3, 11.2 0.8 C 10.6 5, 7.5 8.8, 1.5 11 Z" fill={color} />
          <Path d="M 1 11.5 L 10 2" stroke={ground} strokeWidth={0.6} strokeLinecap="round" />
        </Svg>
      );
  }
}
