/**
 * Symboles de KCAL // 0 : des runes gravées dans un cadran. Formes du vieux futhark (alphabet runique historique,
 * domaine public) et une rune liée dessinée pour l'app ; aucun logo ni symbole de jeu. Tracés : runes.json
 * (partagés avec scripts/render-icons.js, qui en tire l'icône). Décoratifs : masqués aux lecteurs d'écran.
 *
 * | Rune | Sens | Où |
 * |---|---|---|
 * | sceau : Tiwaz + Algiz liées en fer de lance, racines d'Algiz inversée | victoire, protection | icône, écran d'attente, Aujourd'hui |
 * | uruz ᚢ | force, l'aurochs | Entraînement |
 * | naudiz ᚾ | nécessité, discipline | Poids |
 * | dagaz ᛞ | le jour, le cycle qui se boucle | Bilan |
 * | kenaz ᚲ | le feu de la forge | Forger (masqué) |
 * | jera ᛃ | la récolte | Repas (masqué) |
 * | tiwaz ᛏ | le guerrier | séances Upper |
 * | ehwaz ᛖ | le cheval, l'élan | séances Lower |
 * | thurisaz ᚦ | l'épine, le marteau : la poigne | séances de grip (G1, G2) |
 */
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { G, Line, Path, Polygon } from 'react-native-svg';
import RUNES from './runes.json';

const HIDDEN = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;
const native = Platform.OS !== 'web';

export type GlyphName = 'sceau' | 'uruz' | 'naudiz' | 'dagaz' | 'kenaz' | 'jera' | 'tiwaz' | 'ehwaz' | 'thurisaz';

/**
 * Un trait gravé : losange étiré aux deux bouts pointus, comme une entaille au ciseau.
 * Mêmes calculs que scripts/render-icons.js.
 */
export function chiselCut([x1, y1, x2, y2]: readonly number[], w: number): string {
  const dx = x2! - x1!, dy = y2! - y1!;
  const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, h = w / 2, t = Math.min(w * 0.9, L / 3);
  const pts = [
    [x1!, y1!], [x1! + ux * t + nx * h, y1! + uy * t + ny * h], [x2! - ux * t + nx * h, y2! - uy * t + ny * h],
    [x2!, y2!], [x2! - ux * t - nx * h, y2! - uy * t - ny * h], [x1! + ux * t - nx * h, y1! + uy * t - ny * h],
  ];
  return pts.map(([x, y]) => `${x!.toFixed(2)},${y!.toFixed(2)}`).join(' ');
}

/** Cœur du symbole : la rune, dans un repère 100 × 100 centré en 50 ; 50, avec un halo discret. */
function Core({ name, color }: { name: GlyphName; color: string }) {
  const cuts = (RUNES[name] as number[][]).map((s) => chiselCut(s, 7));
  return (
    <G>
      {cuts.map((points, i) => <Polygon key={`h${i}`} points={points} fill="none" stroke={color} strokeWidth={3} strokeOpacity={0.22} strokeLinejoin="round" />)}
      {cuts.map((points, i) => <Polygon key={i} points={points} fill={color} />)}
    </G>
  );
}

/**
 * Symbole complet : un cadran dont la couronne graduée tourne lentement autour de la rune.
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
        <Core name={name} color={color} />
      </Svg>
    </View>
  );
}
