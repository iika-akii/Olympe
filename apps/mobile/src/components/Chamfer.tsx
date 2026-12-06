/**
 * Fond à coins coupés à 45°, dessiné en SVG derrière le contenu.
 * La taille est mesurée au rendu : le contenu décide de la hauteur, comme une View ordinaire.
 * Coins : haut-gauche et bas-droite (Eternal), haut-droite et bas-gauche (panneau Arcade),
 * ou les deux coins du haut (bouton trapèze Arcade).
 */
import { useId, useState, type ReactNode } from 'react';
import { View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, Line, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg';

export type Corners = 'tl-br' | 'tr-bl' | 'top';

function outline(w: number, h: number, c: number, i: number, corners: Corners): [number, number][] {
  switch (corners) {
    case 'tl-br': return [[c, i], [w - i, i], [w - i, h - c], [w - c, h - i], [i, h - i], [i, c]];
    case 'tr-bl': return [[i, i], [w - c, i], [w - i, c], [w - i, h - i], [c, h - i], [i, h - c]];
    case 'top': return [[c, i], [w - c, i], [w - i, c], [w - i, h - i], [i, h - i], [i, c]];
  }
}

export function Chamfer({
  children, cut, fill, stroke, strokeWidth = 1, strokeOpacity = 1, notch, corners = 'tl-br', gradient, bar, glow, style,
}: {
  children: ReactNode; cut: number; fill: string; stroke?: string; strokeWidth?: number; strokeOpacity?: number; notch?: string;
  corners?: Corners;
  /** Dégradé linéaire à 135° (haut-gauche → bas-droite) à la place de l'aplat. */
  gradient?: [string, string];
  /** Liseré vertical de 4 px sur la tranche gauche (couleur de la catégorie). */
  bar?: string;
  /** Lueur de 4 px sur les bords (bouton pressé). */
  glow?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== size.w || height !== size.h) setSize({ w: width, h: height });
  };
  const { w, h } = size;
  const c = Math.min(cut, w / 3, h / 3);
  const i = strokeWidth / 2;
  const points = outline(w, h, c, i, corners).map(([x, y]) => `${x},${y}`).join(' ');
  return (
    <View onLayout={onLayout} style={style}>
      {w > 0 && (
        <Svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
          {gradient && (
            <Defs>
              <LinearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor={gradient[0]} />
                <Stop offset="1" stopColor={gradient[1]} />
              </LinearGradient>
            </Defs>
          )}
          {glow && <Polygon points={points} fill="none" stroke={glow} strokeWidth={8} strokeOpacity={0.35} strokeLinejoin="miter" />}
          <Polygon points={points} fill={gradient ? `url(#g${id})` : fill} stroke={stroke ?? 'none'} strokeWidth={stroke ? strokeWidth : 0} strokeOpacity={strokeOpacity} />
          {bar && <Rect x={0} y={corners === 'tr-bl' ? 0 : c} width={4} height={Math.max(0, h - c)} fill={bar} />}
          {/* Encoche : un trait de rehaut le long du coin coupé. */}
          {notch && corners === 'tl-br' && <Line x1={i} y1={c} x2={c} y2={i} stroke={notch} strokeWidth={3} />}
          {notch && corners === 'tr-bl' && <Line x1={w - c} y1={i} x2={w - i} y2={c} stroke={notch} strokeWidth={3} />}
        </Svg>
      )}
      {children}
    </View>
  );
}
