/**
 * En-tête d'onglet : une image « encre seule » teintée par le thème, puis le titre.
 * Chaque direction artistique a sa mise en page ; les écrans ne connaissent que `engraving`, `title`, `kicker`.
 * L'image est décorative : elle est masquée aux lecteurs d'écran, le titre porte l'information.
 */
import { useId } from 'react';
import { Image, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Line, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg';
import { useDirection, useTheme, type EngravingName } from '../theme';
import { Embers } from './fx';
import { useKit } from './kits';
import { Ornament } from './Ornament';
import { RavenScene } from './RavenScene';
import { Glyph, type GlyphName } from './Sigil';

/** Symbole d'en-tête par défaut quand la direction n'a pas d'image (Eternal). */
const GLYPH_OF: Record<EngravingName, GlyphName> = { adam: 'sceau', hercule: 'uruz', forge: 'kenaz', bacchus: 'jera', ange: 'sceau', phaeton: 'sceau' };

export type { EngravingName };

const HIDDEN = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

/**
 * Image de la direction courante pour cet emplacement. Sources et traitement : docs/DIRECTION_ARTISTIQUE.md,
 * docs/DA_DOOM_RAVEN.md, scripts/prepare-engravings.py et scripts/prepare-dore.py.
 */
export function Engraving({ name, width, height }: { name: EngravingName; width: number; height: number }) {
  const t = useTheme();
  const d = useDirection();
  if (!d.images) {
    const size = Math.min(width, height);
    return <View style={{ width, height, alignItems: 'center', justifyContent: 'center' }} {...HIDDEN}><Glyph name={GLYPH_OF[name]} size={size} color={t.accent} dim={t.faint} spin /></View>;
  }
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

/** En-tête d'instrument (Eternal) : titre lourd, symbole qui tourne, braises, règle graduée. */
function HudHero({ glyph, title, kicker }: { glyph: GlyphName; title: string; kicker?: string }) {
  const t = useTheme();
  const d = useDirection();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const H = 176;
  return (
    <View style={{ backgroundColor: t.bg, paddingTop: insets.top }}>
      <View style={{ width, height: H }}>
        <Svg width={width} height={H} style={StyleSheet.absoluteFill} {...HIDDEN}>
          <Defs>
            <LinearGradient id={`chaleur${id}`} x1="1" y1="0" x2="0.2" y2="1">
              <Stop offset="0" stopColor={t.accent} stopOpacity={0.2} />
              <Stop offset="0.6" stopColor={t.danger} stopOpacity={0.05} />
              <Stop offset="1" stopColor={t.bg} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={width} height={H} fill={`url(#chaleur${id})`} />
          {/* Trame de balayage, très discrète. */}
          {Array.from({ length: Math.floor(H / 4) }, (_, i) => <Line key={i} x1={0} x2={width} y1={i * 4 + 0.5} y2={i * 4 + 0.5} stroke={t.text} strokeOpacity={0.025} strokeWidth={1} />)}
        </Svg>
        <Embers width={width} height={H} />
        <View style={styles.hudGlyph} pointerEvents="none">
          <Glyph name={glyph} size={150} color={t.accent} dim={t.faint} spin />
        </View>
        <View style={styles.hudText}>
          {kicker && (
            <View style={styles.hudKickerRow}>
              <Svg width={14} height={14} {...HIDDEN}><Polygon points="0,0 14,0 14,14" fill={t.accent} /></Svg>
              <Text style={[d.type.heroKicker, { color: t.accent }]}>{kicker}</Text>
            </View>
          )}
          <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit style={[d.type.heroTitle, { color: t.text }]}>{title}</Text>
        </View>
      </View>
      {/* Règle graduée : un segment de rehaut, puis des graduations. */}
      <Svg width={width} height={10} {...HIDDEN}>
        <Line x1={16} x2={width - 16} y1={5} y2={5} stroke={t.border} strokeWidth={1} />
        <Line x1={16} x2={80} y1={5} y2={5} stroke={t.accent} strokeWidth={3} />
        {Array.from({ length: Math.floor((width - 112) / 12) }, (_, i) => <Line key={i} x1={96 + i * 12} x2={96 + i * 12} y1={i % 5 === 0 ? 0 : 3} y2={5} stroke={t.faint} strokeWidth={1} />)}
      </Svg>
    </View>
  );
}

/**
 * En-tête Arcade : panneau de lecture sur grille structurelle (filets acier), titre en capitales espacées,
 * symbole au cyan d'information, rail segmenté. Sobre : 80 % de surface neutre, un seul néon de donnée.
 */
function ArcadeHero({ glyph, title, kicker }: { glyph: GlyphName; title: string; kicker?: string }) {
  const t = useTheme();
  const d = useDirection();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const H = 140;
  const step = 24;
  return (
    <View style={{ backgroundColor: t.bg, paddingTop: insets.top }}>
      <View style={{ width, height: H }}>
        <Svg width={width} height={H} style={StyleSheet.absoluteFill} {...HIDDEN}>
          {Array.from({ length: Math.ceil(width / step) }, (_, i) => <Line key={`v${i}`} x1={i * step + 0.5} x2={i * step + 0.5} y1={0} y2={H} stroke={t.border} strokeOpacity={0.45} strokeWidth={1} />)}
          {Array.from({ length: Math.ceil(H / step) }, (_, i) => <Line key={`h${i}`} x1={0} x2={width} y1={i * step + 0.5} y2={i * step + 0.5} stroke={t.border} strokeOpacity={0.45} strokeWidth={1} />)}
          {/* Le fond reprend le dessus en bas : la grille s'efface sous le titre. */}
          <Defs>
            <LinearGradient id={`fade${id}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={t.bg} stopOpacity={0.2} />
              <Stop offset="0.75" stopColor={t.bg} stopOpacity={0.95} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={width} height={H} fill={`url(#fade${id})`} />
        </Svg>
        <View style={styles.arcadeGlyph} pointerEvents="none">
          <Glyph name={glyph} size={112} color={t.info} dim={t.border} />
        </View>
        <View style={styles.hudText}>
          {kicker && (
            <View style={styles.hudKickerRow}>
              <Ornament kind="bloc" color={t.accent} ground={t.bg} size={11} />
              <Text style={[d.type.heroKicker, { color: t.muted }]}>{kicker}</Text>
            </View>
          )}
          <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit style={[d.type.heroTitle, { color: t.text }]}>{title}</Text>
        </View>
      </View>
      {/* Rail : un segment de donnée au cyan, puis des crans acier. */}
      <Svg width={width} height={8} {...HIDDEN}>
        <Polygon points={`16,0 84,0 80,6 12,6`} fill={t.info} />
        {Array.from({ length: Math.floor((width - 120) / 14) }, (_, i) => {
          const x = 96 + i * 14;
          return <Polygon key={i} points={`${x + 4},0 ${x + 10},0 ${x + 6},6 ${x},6`} fill={t.border} />;
        })}
      </Svg>
    </View>
  );
}

/**
 * Rune d'un écran de travail (séance, séance type) : fixe, sans braises ni grille, à côté du titre.
 * Orange braise (Eternal) ou cyan d'information (Arcade).
 */
export function ScreenRune({ name, size = 80 }: { name: GlyphName; size?: number }) {
  const t = useTheme();
  const d = useDirection();
  // Propositions de charte (kit) : la rune est un décor, elle ne prend pas l'accent réservé à l'action.
  const color = d.kit ? t.muted : d.shape.tactical ? t.info : t.accent;
  return <Glyph name={name} size={size} color={color} dim={d.shape.tactical || d.kit ? t.border : t.faint} />;
}

export function Hero({ engraving = 'adam', glyph, title, kicker }: { engraving?: EngravingName; glyph?: GlyphName; title: string; kicker?: string }) {
  const t = useTheme();
  const d = useDirection();
  const kit = useKit();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  if (kit?.Hero) { const K = kit.Hero; return <K {...{ glyph: glyph ?? GLYPH_OF[engraving], title, kicker }} />; }
  if (d.hero === 'arcade') return <ArcadeHero glyph={glyph ?? GLYPH_OF[engraving]} title={title} kicker={kicker} />;
  if (!d.images || d.hero === 'eternal') return <HudHero glyph={glyph ?? GLYPH_OF[engraving]} title={title} kicker={kicker} />;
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
  arcadeGlyph: { position: 'absolute', right: 8, top: 6 },
  hudGlyph: { position: 'absolute', right: -22, top: 4, opacity: 0.9 },
  hudText: { position: 'absolute', left: 16, right: 16, bottom: 14, gap: 4 },
  hudKickerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
