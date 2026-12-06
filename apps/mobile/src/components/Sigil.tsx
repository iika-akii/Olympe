/**
 * Symboles de la direction artistique Eternal, dessinés pour Olympe : des runes géométriques d'instrument
 * (cadrans, chevrons, réticules). Aucun logo, aucune créature. Décoratifs : masqués aux lecteurs d'écran.
 */
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Polygon } from 'react-native-svg';

const HIDDEN = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;
const native = Platform.OS !== 'web';

export type GlyphName = 'sigil' | 'barbell' | 'descent' | 'reticle' | 'forge' | 'wave';

/** Cœur du symbole, dans un repère 100 × 100 centré en 50 ; 50. */
function Core({ name, color, dim }: { name: GlyphName; color: string; dim: string }) {
  switch (name) {
    case 'sigil':
      // Fer de lance dans un losange : la marque de l'app.
      return (
        <G>
          <Polygon points="50,18 76,50 50,82 24,50" fill="none" stroke={color} strokeWidth={3} />
          <Path d="M 50 30 L 62 56 L 50 50 L 38 56 Z" fill={color} />
          <Line x1="50" y1="58" x2="50" y2="72" stroke={color} strokeWidth={3} />
          <Line x1="42" y1="64" x2="58" y2="64" stroke={dim} strokeWidth={2} />
        </G>
      );
    case 'barbell':
      // Barre chargée, vue de face.
      return (
        <G>
          <Line x1="20" y1="50" x2="80" y2="50" stroke={color} strokeWidth={4} />
          <Path d="M 28 34 h 8 v 32 h -8 Z M 64 34 h 8 v 32 h -8 Z" fill={color} />
          <Path d="M 22 40 h 5 v 20 h -5 Z M 73 40 h 5 v 20 h -5 Z" fill={dim} />
        </G>
      );
    case 'descent':
      // Trois chevrons qui descendent : le poids qui baisse.
      return (
        <G fill="none" strokeWidth={4} strokeLinejoin="miter">
          <Path d="M 32 28 L 50 42 L 68 28" stroke={dim} />
          <Path d="M 32 42 L 50 56 L 68 42" stroke={color} opacity={0.75} />
          <Path d="M 32 56 L 50 70 L 68 56" stroke={color} />
        </G>
      );
    case 'reticle':
      // Réticule : le bilan vise juste.
      return (
        <G fill="none">
          <Circle cx="50" cy="50" r="16" stroke={color} strokeWidth={3} />
          <Line x1="50" y1="22" x2="50" y2="38" stroke={color} strokeWidth={3} />
          <Line x1="50" y1="62" x2="50" y2="78" stroke={color} strokeWidth={3} />
          <Line x1="22" y1="50" x2="38" y2="50" stroke={color} strokeWidth={3} />
          <Line x1="62" y1="50" x2="78" y2="50" stroke={color} strokeWidth={3} />
          <Circle cx="50" cy="50" r="3" fill={color} />
        </G>
      );
    case 'forge':
      // Enclume stylisée et étincelle.
      return (
        <G>
          <Path d="M 26 46 H 74 L 66 54 H 58 V 64 H 70 V 72 H 30 V 64 H 42 V 54 H 34 Z" fill={color} />
          <Path d="M 56 26 L 60 36 L 70 34 L 62 40 L 66 46 L 58 42 L 52 46 L 54 38 Z" fill={dim} />
        </G>
      );
    case 'wave':
      // Pouls : la courbe du jour.
      return <Path d="M 20 52 H 36 L 42 34 L 52 70 L 58 46 L 63 52 H 80" fill="none" stroke={color} strokeWidth={4} strokeLinejoin="miter" />;
  }
}

/**
 * Symbole complet : un cadran dont la couronne graduée tourne lentement autour du cœur.
 * `spin` : la couronne tourne (en-têtes) ; sinon tout est fixe (puces, listes).
 */
export function Glyph({ name, size, color, dim, spin = false }: { name: GlyphName; size: number; color: string; dim: string; spin?: boolean }) {
  const turn = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!spin) return;
    const loop = Animated.loop(Animated.timing(turn, { toValue: 1, duration: 24000, easing: Easing.linear, useNativeDriver: native }));
    loop.start();
    return () => loop.stop();
  }, [spin, turn]);
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const ticks = Array.from({ length: 24 }, (_, i) => i);
  return (
    <View style={{ width: size, height: size }} {...HIDDEN}>
      <Animated.View style={{ position: 'absolute', width: size, height: size, transform: [{ rotate }] }}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          {/* Couronne : trois arcs séparés et une graduation. */}
          <Path d="M 50 4 A 46 46 0 0 1 89.8 27" fill="none" stroke={color} strokeWidth={2} />
          <Path d="M 93 58 A 46 46 0 0 1 58 95.3" fill="none" stroke={color} strokeWidth={2} />
          <Path d="M 34 93 A 46 46 0 0 1 8 32" fill="none" stroke={color} strokeWidth={2} />
          {ticks.map((i) => (
            <Line key={i} x1="50" y1="9" x2="50" y2={i % 6 === 0 ? 15 : 12} stroke={dim} strokeWidth={i % 6 === 0 ? 2 : 1} transform={`rotate(${i * 15} 50 50)`} />
          ))}
        </Svg>
      </Animated.View>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute' }}>
        <Core name={name} color={color} dim={dim} />
      </Svg>
    </View>
  );
}
