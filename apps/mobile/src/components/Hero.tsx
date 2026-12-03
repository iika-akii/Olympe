/**
 * En-tête d'onglet : une image « encre seule » teintée par le thème, puis le titre.
 * Chaque direction artistique a sa mise en page ; les écrans ne connaissent que `engraving`, `title`, `kicker`.
 * L'image est décorative : elle est masquée aux lecteurs d'écran, le titre porte l'information.
 */
import { useId } from 'react';
import { Image, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useDirection, useTheme, type EngravingName } from '../theme';
import { Ornament } from './Ornament';
import { RavenScene } from './RavenScene';

export type { EngravingName };

const HIDDEN = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

/**
 * Image de la direction courante pour cet emplacement. Sources et traitement : docs/DIRECTION_ARTISTIQUE.md,
 * docs/DA_DOOM_RAVEN.md, scripts/prepare-engravings.py et scripts/prepare-dore.py.
 */
export function Engraving({ name, width, height }: { name: EngravingName; width: number; height: number }) {
  const t = useTheme();
  const d = useDirection();
  const img = d.images[name];
  if ('scene' in img) return <RavenScene name={img.scene} width={width} height={height} />;
  const trait = <Image source={img.source} resizeMode="cover" accessible={false} {...HIDDEN} style={{ width, height, tintColor: t.text }} />;
  if (!img.glow) return trait;
  // Deux calques : la lueur au rehaut dessous, le trait par-dessus.
  return (
    <View style={{ width, height }} {...HIDDEN}>
      <Image source={img.glow} resizeMode="cover" accessible={false} style={[StyleSheet.absoluteFill, { width, height, tintColor: t.accent }]} />
      <Image source={img.source} resizeMode="cover" accessible={false} style={[StyleSheet.absoluteFill, { width, height, tintColor: t.text }]} />
    </View>
  );
}

/** Braise : le rehaut monte du bas de l'image, puis se perd dans le fond de l'écran. */
function Ember({ width, height }: { width: number; height: number }) {
  const t = useTheme();
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill} {...HIDDEN}>
      <Defs>
        <LinearGradient id={`braise${id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={t.accent} stopOpacity={0} />
          <Stop offset="0.7" stopColor={t.accent} stopOpacity={0.16} />
          <Stop offset="1" stopColor={t.bg} stopOpacity={1} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={width} height={height} fill={`url(#braise${id})`} />
    </Svg>
  );
}

export function Hero({ engraving, title, kicker }: { engraving: EngravingName; title: string; kicker?: string }) {
  const t = useTheme();
  const d = useDirection();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const height = Math.round(width / d.images[engraving].ratio);
  const image = <Engraving name={engraving} width={width} height={height} />;

  if (d.hero === 'doom') {
    return (
      <View style={{ backgroundColor: t.bg, paddingTop: insets.top }}>
        <View style={{ width, height }}>
          <Ember width={width} height={height} />
          {image}
        </View>
        {/* Le titre monte sur le bas de l'image, derrière une barre de rehaut. */}
        <View style={styles.doomText}>
          {kicker && (
            <View style={styles.doomKicker}>
              <View style={[styles.doomBar, { backgroundColor: t.accent }]} />
              <Text style={[d.type.heroKicker, { color: t.accent }]}>{kicker}</Text>
            </View>
          )}
          <Text accessibilityRole="header" style={[d.type.heroTitle, { color: t.text }]}>{title}</Text>
        </View>
      </View>
    );
  }

  if (d.hero === 'raven') {
    return (
      <View style={{ backgroundColor: t.bg, paddingTop: insets.top }}>
        {image}
        {/* Titre centré sous la scène, puis un filet orné d'une plume. */}
        <View style={styles.ravenText}>
          {kicker && <Text style={[d.type.heroKicker, { color: t.accent }]}>{kicker}</Text>}
          <Text accessibilityRole="header" style={[d.type.heroTitle, { color: t.text }]}>{title}</Text>
          <View style={styles.ravenRule}>
            <View style={[styles.ravenLine, { backgroundColor: t.border }]} />
            <Ornament kind="plume" color={t.accent} ground={t.bg} size={14} />
            <View style={[styles.ravenLine, { backgroundColor: t.border }]} />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={{ backgroundColor: t.bg, paddingTop: insets.top }}>
      {image}
      {/* Le titre mord sur le bas de la gravure, là où elle s'efface. */}
      <View style={styles.gravureText}>
        {kicker && <Text style={[d.type.heroKicker, { color: t.accent }]}>{kicker}</Text>}
        <Text accessibilityRole="header" style={[d.type.heroTitle, { color: t.text }]}>{title}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  gravureText: { marginTop: -34, paddingHorizontal: 16, gap: 2 },
  doomText: { marginTop: -44, paddingHorizontal: 16, gap: 4 },
  doomKicker: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  doomBar: { width: 22, height: 4 },
  ravenText: { marginTop: -14, paddingHorizontal: 16, alignItems: 'center', gap: 4 },
  ravenRule: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  ravenLine: { width: 48, height: 1 },
});
