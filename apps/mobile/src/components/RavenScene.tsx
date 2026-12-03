/**
 * Scènes de la direction artistique Raven : des corbeaux en silhouette devant une lune, dessinés en vectoriel.
 * Toutes les couleurs viennent du thème : la nuit (fond), la lueur (lune), l'améthyste (halo, œil, baies).
 * Décoratives : masquées aux lecteurs d'écran.
 */
import { useId, type ReactNode } from 'react';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme, type SceneName, type Theme } from '../theme';

/** Corbeau perché, de profil, tourné vers la droite (repère 0..100, pattes en 60,5 ; 84). */
const PERCHED = 'M 62 15 C 68 11, 76 12, 80 17 C 87 18, 94 23, 98 30 C 97 31.5, 95 31.5, 94 30.5 C 89 30.5, 84 31, 80 32 C 80 33.5, 79 35, 77 36 L 80 39 L 75 39.5 L 78 43 L 73 43.5 L 76 47 C 78 54, 76 62, 68 68 C 64 71, 58 72, 54 72 L 40 90 L 31 97 L 30 90 C 32 80, 35 66, 38 56 C 42 40, 50 24, 62 15 Z';
const PERCHED_LEGS = 'M 58 71 L 57 84 M 63 70 L 64 84';
/** Corbeau en vol, vu de dessous : rémiges écartées en doigts, queue en coin (repère 120 × 56, centre 60 ; 28). */
const FLYING = 'M 60 7 C 63.5 7, 65.5 10, 65.5 14 C 66.5 20, 66.5 30, 64.5 38 L 70 52 L 60 49.5 L 50 52 L 55.5 38 C 53.5 30, 53.5 20, 54.5 14 C 54.5 10, 56.5 7, 60 7 Z M 58.6 7.6 L 60 3.6 L 61.4 7.6 Z '
  + 'M 64 20 C 74 14, 86 10, 98 11 C 104 11, 110 12, 116 14 L 120 17.5 L 112 18 L 118.5 22.5 L 110 22 L 115.5 27.5 L 107 26 L 110.5 31.5 L 102 29 L 103 34.5 L 96 31 C 86 34, 74 36, 64 35 Z '
  + 'M 56 20 C 46 14, 34 10, 22 11 C 16 11, 10 12, 4 14 L 0 17.5 L 8 18 L 1.5 22.5 L 10 22 L 4.5 27.5 L 13 26 L 9.5 31.5 L 18 29 L 17 34.5 L 24 31 C 34 34, 46 36, 56 35 Z';
const FEATHER = 'M 0 0 C 5 -9, 9 -20, 5 -34 C 1 -24, -4 -12, 0 0 Z';
const ANVIL = 'M 100 114 C 120 112, 140 112, 150 112 L 282 112 L 282 130 L 258 130 C 252 136, 250 144, 256 150 L 290 156 L 290 172 L 140 172 L 140 156 L 174 150 C 180 144, 178 136, 172 130 L 150 130 C 135 128, 116 122, 100 114 Z';

function Perched({ x, y, s, flip, t }: { x: number; y: number; s: number; flip?: boolean; t: Theme }) {
  return (
    <G transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) translate(-60.5,-84)`}>
      <Path d={PERCHED} fill={t.bg} />
      <Path d={PERCHED_LEGS} stroke={t.bg} strokeWidth={2.4} strokeLinecap="round" />
      <Circle cx={73} cy={21} r={1.5} fill={t.accent} />
    </G>
  );
}

function Flyer({ x, y, s, r = 0, t }: { x: number; y: number; s: number; r?: number; t: Theme }) {
  return <G transform={`translate(${x},${y}) rotate(${r}) scale(${s}) translate(-60,-28)`}><Path d={FLYING} fill={t.bg} /></G>;
}

function Feather({ x, y, s, r, t }: { x: number; y: number; s: number; r: number; t: Theme }) {
  return (
    <G transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
      <Path d={FEATHER} fill={t.muted} opacity={0.8} />
      <Path d="M 0 2 C 2 -10, 4 -22, 5 -34" stroke={t.bg} strokeWidth={0.7} fill="none" />
    </G>
  );
}

function Moon({ cx, cy, r, halo, t }: { cx: number; cy: number; r: number; halo: string; t: Theme }) {
  return (
    <G>
      <Circle cx={cx} cy={cy} r={r * 2.1} fill={`url(#${halo})`} />
      <Circle cx={cx} cy={cy} r={r} fill={t.text} />
      <Circle cx={cx - r * 0.3} cy={cy - r * 0.25} r={r * 0.16} fill={t.muted} opacity={0.35} />
      <Circle cx={cx + r * 0.35} cy={cy + r * 0.1} r={r * 0.1} fill={t.muted} opacity={0.3} />
      <Circle cx={cx - r * 0.05} cy={cy + r * 0.4} r={r * 0.07} fill={t.muted} opacity={0.3} />
    </G>
  );
}

function Branch({ d, w = 6, t }: { d: string; w?: number; t: Theme }) {
  return <Path d={d} stroke={t.bg} strokeWidth={w} strokeLinecap="round" fill="none" />;
}

const STARS: [number, number, number][] = [[30, 30, 1], [70, 60, 0.8], [110, 22, 1.2], [340, 40, 1], [370, 90, 0.8], [52, 120, 0.7], [318, 18, 0.8]];
const STARS_SQUARE: [number, number, number][] = [[40, 50, 1.2], [350, 60, 1], [80, 330, 1], [330, 340, 1.2], [200, 30, 0.8]];

function scene(name: SceneName, t: Theme, halo: string): ReactNode {
  switch (name) {
    case 'lune':
      return (
        <>
          <Moon cx={200} cy={100} r={74} halo={halo} t={t} />
          <Branch t={t} d="M -10 170 C 70 166, 150 160, 230 150 C 280 144, 330 136, 410 128" />
          <Branch t={t} w={3.5} d="M 300 140 C 315 125, 322 118, 332 112" />
          <Branch t={t} w={3} d="M 120 162 C 110 172, 104 178, 96 186" />
          <Perched t={t} x={214} y={148.5} s={0.95} flip />
          <Flyer t={t} x={70} y={70} s={0.22} r={-8} />
          <Flyer t={t} x={100} y={52} s={0.15} r={5} />
        </>
      );
    case 'envol':
      return (
        <>
          <Moon cx={215} cy={108} r={92} halo={halo} t={t} />
          <Flyer t={t} x={215} y={112} s={1.25} r={-14} />
          <Feather t={t} x={80} y={200} s={0.9} r={-30} />
          <Feather t={t} x={120} y={228} s={0.7} r={20} />
          <Feather t={t} x={340} y={215} s={0.6} r={50} />
        </>
      );
    case 'enclume':
      return (
        <>
          <Moon cx={200} cy={105} r={86} halo={halo} t={t} />
          <Path d={ANVIL} fill={t.bg} />
          <Perched t={t} x={236} y={112.5} s={0.9} flip />
        </>
      );
    case 'baies':
      return (
        <>
          <Moon cx={215} cy={105} r={88} halo={halo} t={t} />
          <Branch t={t} d="M -10 62 C 60 80, 110 108, 160 124 C 210 140, 260 150, 300 150 C 340 150, 380 144, 410 138" />
          <Branch t={t} w={2} d="M 172 128 C 172 134, 171 138, 170 143" />
          {[[170, 146], [165, 150], [175, 151], [170, 155], [166, 159], [174, 160]].map(([x, y]) => <Circle key={`${x}-${y}`} cx={x} cy={y} r={3.4} fill={t.accent} />)}
          <Perched t={t} x={262} y={149} s={0.9} flip />
        </>
      );
    case 'portrait':
      return (
        <>
          <Moon cx={215} cy={112} r={100} halo={halo} t={t} />
          <G transform="translate(35,45) scale(2.2)">
            <Path d={PERCHED} fill={t.bg} />
            <Circle cx={73} cy={21} r={1.5} fill={t.accent} />
            <Path d="M 44 40 C 50 50, 56 58, 62 64 M 49 34 C 55 44, 61 52, 67 58" stroke={t.muted} strokeWidth={0.4} opacity={0.45} fill="none" />
          </G>
        </>
      );
    case 'nuee':
      return (
        <>
          <Moon cx={200} cy={200} r={110} halo={halo} t={t} />
          <Flyer t={t} x={150} y={170} s={0.75} r={-15} />
          <Flyer t={t} x={255} y={220} s={0.55} r={8} />
          <Flyer t={t} x={205} y={130} s={0.4} r={-5} />
          <Flyer t={t} x={110} y={260} s={0.35} r={-20} />
          <Flyer t={t} x={300} y={150} s={0.3} r={12} />
        </>
      );
  }
}

export function RavenScene({ name, width, height }: { name: SceneName; width: number; height: number }) {
  const t = useTheme();
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const square = name === 'nuee';
  const vh = square ? 400 : 245;
  const stars = square ? STARS_SQUARE : STARS;
  return (
    <Svg width={width} height={height} viewBox={`0 0 400 ${vh}`} preserveAspectRatio="xMidYMid slice" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Defs>
        <RadialGradient id={`halo${id}`}>
          <Stop offset="0.45" stopColor={t.accent} stopOpacity={0.35} />
          <Stop offset="1" stopColor={t.accent} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id={`fond${id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={t.bg} stopOpacity={0} />
          <Stop offset="1" stopColor={t.bg} stopOpacity={1} />
        </LinearGradient>
      </Defs>
      {stars.map(([x, y, r]) => <Circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={t.text} opacity={0.7} />)}
      {scene(name, t, `halo${id}`)}
      {/* Le bas de la scène se fond dans le fond de l'écran. */}
      {!square && <Rect x={0} y={Math.round(vh * 0.88)} width={400} height={vh - Math.round(vh * 0.88) + 1} fill={`url(#fond${id})`} />}
    </Svg>
  );
}
