/**
 * Fond à coins coupés (haut-gauche et bas-droite), dessiné en SVG derrière le contenu.
 * La taille est mesurée au rendu : le contenu décide de la hauteur, comme une View ordinaire.
 */
import { useState, type ReactNode } from 'react';
import { View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Line, Polygon } from 'react-native-svg';

export function Chamfer({
  children, cut, fill, stroke, strokeWidth = 1, notch, style,
}: { children: ReactNode; cut: number; fill: string; stroke?: string; strokeWidth?: number; notch?: string; style?: StyleProp<ViewStyle> }) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== size.w || height !== size.h) setSize({ w: width, h: height });
  };
  const { w, h } = size;
  const c = Math.min(cut, w / 3, h / 3);
  const i = strokeWidth / 2;
  const points = `${c},${i} ${w - i},${i} ${w - i},${h - c} ${w - c},${h - i} ${i},${h - i} ${i},${c}`;
  return (
    <View onLayout={onLayout} style={style}>
      {w > 0 && (
        <Svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
          <Polygon points={points} fill={fill} stroke={stroke ?? 'none'} strokeWidth={stroke ? strokeWidth : 0} />
          {/* Encoche : un trait de rehaut le long du coin coupé. */}
          {notch && <Line x1={i} y1={c} x2={c} y2={i} stroke={notch} strokeWidth={3} />}
        </Svg>
      )}
      {children}
    </View>
  );
}
