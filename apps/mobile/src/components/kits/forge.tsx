/**
 * Kit « Forge écarlate » : plaques d'acier rivetées, coins coupés, une lame d'énergie rouge pour l'action
 * et l'état actif. Tout vient du thème : aucune couleur ni police écrite ici.
 *
 * Le logo est un heaume original de face (facettes d'acier, bandeau riveté, fente en T qui luit), dans
 * l'esprit d'une barbute médiévale : il ne reprend le casque d'aucun jeu, manga ou film.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { useId, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, G, Line, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg';
import { TOUCH, useDirection, useTheme, type Theme } from '../../theme';
import { Chamfer } from '../Chamfer';
import { Glyph, type GlyphName } from '../Sigil';
import type { CardTone, IconName, Tone } from '../ui';
import type { Kit } from './index';

const HIDDEN = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

// ───────── Heaume. Géométrie dans un repère 1024 × 1024, reprise à l'identique par assets/logos/forge.svg.
// <heaume>
/** Moitié gauche [x, y] ; la droite est son miroir (x → 1024 − x). */
const SHELL = [[512, 72], [392, 92], [248, 192], [196, 368], [184, 438], [212, 644], [276, 808], [424, 924], [512, 952]];
const CROWN = [[512, 72], [392, 92], [248, 192], [196, 368], [512, 326]];
const COMB = [[512, 56], [478, 76], [488, 322], [512, 336]];
const BROW = [[512, 314], [190, 354], [184, 440], [512, 402]];
const FACE = [[184, 440], [512, 402], [512, 800], [392, 702], [212, 644]];
const JAW = [[212, 644], [392, 702], [512, 800], [512, 952], [424, 924], [276, 808]];
/** Fente en T : le creux, la lumière, le cœur blanc-chaud. */
const SLIT = [[254, 456], [512, 438], [770, 456], [742, 524], [560, 534], [548, 752], [512, 796], [476, 752], [464, 534], [282, 524]];
const GLOW = [[284, 472], [512, 458], [740, 472], [726, 505], [534, 514], [526, 746], [512, 766], [498, 746], [490, 514], [298, 505]];
const CORE = [[332, 484], [512, 475], [692, 484], [686, 494], [520, 498], [515, 718], [512, 728], [509, 718], [504, 498], [338, 494]];
/** Entaille sur la calotte, hachures d'encre côté ombre, trous d'aération de la mentonnière (moitié gauche). */
const SCAR = [[286, 204], [304, 198], [396, 290], [406, 322], [378, 300]];
const HATCH = [[[628, 130], [588, 222]], [[682, 156], [628, 280]], [[736, 192], [686, 304]], [[782, 252], [748, 330]], [[790, 468], [752, 560]], [[806, 524], [772, 604]], [[760, 660], [706, 744]]];
const BREATHS = [[362, 762], [398, 792], [434, 822]];
const RIVETS = [[234, 397], [340, 384], [446, 371], [262, 300], [268, 694], [318, 796], [458, 896]];
// </heaume>

const pts = (p: number[][]) => p.map(([x, y]) => `${x},${y}`).join(' ');
const mirror = (p: number[][]) => p.map(([x, y]) => [1024 - x!, y!]);
const whole = [...SHELL, ...mirror(SHELL).slice(0, -1).reverse()];

/**
 * Logo de l'app : la rune KCAL // 0 au rouge électrique (assets/logos/rune-kcal.png, tracée par scripts/gen-rune.js,
 * comme l'icône). Décoratif : le titre porte l'information.
 */
function Logo({ size }: { size: number }) {
  return <Image source={RUNE} style={{ width: size, height: size }} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />;
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const RUNE = require('../../../assets/logos/rune-kcal.png') as number;

/** Heaume « tête de fer » de la proposition (assets/logos/forge.svg), gardé pour mémoire ; le logo est désormais la rune. */
export function Heaume({ size }: { size: number }) {
  const t = useTheme();
  // Une plaque : un aplat d'acier sur fond sombre, séparée des voisines par un joint.
  const plate = (points: number[][], color: string, opacity = 1) => (
    <G>
      <Polygon points={pts(points)} fill={t.bg} />
      <Polygon points={pts(points)} fill={color} fillOpacity={opacity} stroke={t.bg} strokeWidth={10} strokeLinejoin="miter" />
    </G>
  );
  return (
    <View style={{ width: size, height: size }} {...HIDDEN}>
      <Svg width={size} height={size} viewBox="0 0 1024 1024">
        {/* Lumière venue d'en haut à gauche : la moitié droite reste dans l'ombre. */}
        {plate(CROWN, t.muted, 0.82)}
        {plate(mirror(CROWN), t.borderStrong, 0.62)}
        {plate(FACE, t.borderStrong, 0.85)}
        {plate(mirror(FACE), t.borderStrong, 0.45)}
        {plate(JAW, t.muted, 0.6)}
        {plate(mirror(JAW), t.borderStrong, 0.7)}
        {plate(BROW, t.muted)}
        {plate(mirror(BROW), t.borderStrong)}
        {plate(COMB, t.text)}
        {plate(mirror(COMB), t.muted)}
        {HATCH.map(([a, b], i) => <Line key={i} x1={a![0]} y1={a![1]} x2={b![0]} y2={b![1]} stroke={t.bg} strokeWidth={9} strokeLinecap="round" />)}
        <Polygon points={pts(SCAR)} fill={t.bg} />
        <Line x1={304} y1={198} x2={396} y2={290} stroke={t.text} strokeWidth={5} />
        <Polygon points={pts(whole)} fill="none" stroke={t.muted} strokeWidth={10} strokeLinejoin="miter" />
        {[...BREATHS, ...mirror(BREATHS)].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={13} fill={t.bg} />)}
        {[...RIVETS, ...mirror(RIVETS)].map(([x, y], i) => (
          <G key={i}>
            <Circle cx={x} cy={y! + 5} r={17} fill={t.bg} />
            <Circle cx={x} cy={y} r={14} fill={t.muted} />
            <Circle cx={x! - 4} cy={y! - 4} r={5} fill={t.text} />
          </G>
        ))}
        {/* La fente : halo en traits superposés (pas de filtre SVG), creux, plasma, cœur. */}
        <Polygon points={pts(SLIT)} fill="none" stroke={t.accent} strokeWidth={64} strokeOpacity={0.14} strokeLinejoin="round" />
        <Polygon points={pts(SLIT)} fill="none" stroke={t.accent} strokeWidth={34} strokeOpacity={0.3} strokeLinejoin="round" />
        <Polygon points={pts(SLIT)} fill={t.bg} stroke={t.bg} strokeWidth={12} strokeLinejoin="miter" />
        <Polygon points={pts(GLOW)} fill={t.accent} />
        <Polygon points={pts(CORE)} fill={t.energy} />
      </Svg>
    </View>
  );
}

/**
 * La lame : un trait d'énergie effilé à droite, cœur blanc-chaud, qui se prolonge en joint riveté.
 * C'est la signature des en-têtes (un faisceau, pas une arme : ni garde ni poignée).
 */
function Blade({ width }: { width: number }) {
  const t = useTheme();
  const tip = Math.round(width * 0.68);
  return (
    <Svg width={width} height={14} {...HIDDEN}>
      <Line x1={tip - 8} x2={width - 22} y1={7} y2={7} stroke={t.border} strokeWidth={2} />
      <Circle cx={width - 19} cy={7} r={3} fill={t.borderStrong} />
      <Polygon points={`10,0 ${tip - 40},1 ${tip + 12},7 ${tip - 40},13 10,14`} fill={t.accent} fillOpacity={0.18} />
      <Polygon points={`16,4 ${tip - 30},4 ${tip},7 ${tip - 30},10 16,10`} fill={t.accent} />
      <Polygon points={`16,6 ${tip - 44},6.2 ${tip - 18},7 ${tip - 44},7.8 16,8`} fill={t.energy} />
    </Svg>
  );
}

/** En-tête : la plaque signalétique à gauche, le heaume (Aujourd'hui) ou la rune de l'onglet à droite. */
function Hero({ glyph, title, kicker }: { glyph: GlyphName; title: string; kicker?: string }) {
  const t = useTheme();
  const d = useDirection();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const H = 148;
  const logo = glyph === 'sceau';
  const mark = logo ? (width < 400 ? 112 : 124) : 92;
  // Le titre tient sur une ligne : le corps se règle sur la place restante (Teko ≈ 0,46 cadratin par capitale).
  // Calculé ici car le navigateur ignore adjustsFontSizeToFit, qui reste le filet de sécurité sur le téléphone.
  const base = d.type.heroTitle.fontSize ?? 52;
  const size = Math.min(base, Math.floor((width - mark - 36) / (title.length * 0.46)));
  return (
    <View style={{ backgroundColor: t.bg, paddingTop: insets.top }}>
      <View style={[styles.hero, { width, minHeight: H }]}>
        <Svg width={width} height={H} style={styles.heroPlate} {...HIDDEN}>
          <Defs>
            <LinearGradient id={`forge${id}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={t.raised} stopOpacity={0.9} />
              <Stop offset="1" stopColor={t.bg} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={width} height={H} fill={`url(#forge${id})`} />
          {/* Hachures d'encre dans l'angle : la matière, sans passer sous le titre. */}
          {Array.from({ length: 9 }, (_, i) => <Line key={i} x1={width - 196 + i * 26} y1={0} x2={width - 244 + i * 26} y2={64 - (i % 3) * 14} stroke={t.text} strokeOpacity={0.05} strokeWidth={2} />)}
          <Circle cx={10} cy={12} r={2.5} fill={t.borderStrong} />
          <Circle cx={width - 10} cy={12} r={2.5} fill={t.borderStrong} />
        </Svg>
        <View style={styles.heroText}>
          {kicker && <Text style={[d.type.heroKicker, { color: t.muted }]}>{kicker}</Text>}
          <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit style={[d.type.heroTitle, { color: t.text, fontSize: size, lineHeight: size + 2 }]}>{title}</Text>
        </View>
        {logo ? <Logo size={mark} /> : <Glyph name={glyph} size={mark} color={t.text} dim={t.borderStrong} />}
      </View>
      <Blade width={width} />
    </View>
  );
}

/** Couleur d'une catégorie (liseré, bordure, icône). */
function toneLine(t: Theme, tone: Tone): string {
  switch (tone) {
    case 'accent': return t.accent;
    case 'partner': return t.partner;
    case 'info': return t.info;
    case 'success': return t.success;
    case 'warn': return t.warn;
    case 'danger': return t.danger;
    case 'muted': return t.muted;
  }
}
function toneSoft(t: Theme, tone: Tone): string {
  switch (tone) {
    case 'accent': return t.accentSoft;
    case 'partner': return t.partnerSoft;
    case 'info': return t.infoSoft;
    case 'success': return t.successSoft;
    case 'warn': return t.warnSoft;
    case 'danger': return t.dangerSoft;
    case 'muted': return t.raised;
  }
}

/** Bande de chantier sur l'arête haute : le danger se reconnaît à sa forme, pas seulement à sa teinte. */
function Hazard({ color }: { color: string }) {
  return (
    <View pointerEvents="none" style={styles.hazard} {...HIDDEN}>
      <Svg width="100%" height={5}>
        {Array.from({ length: 48 }, (_, i) => <Polygon key={i} points={`${i * 14 + 5},0 ${i * 14 + 12},0 ${i * 14 + 7},5 ${i * 14},5`} fill={color} />)}
      </Svg>
    </View>
  );
}

function Card({ children, style, onPress, tone }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; tone?: CardTone }) {
  const t = useTheme();
  const d = useDirection();
  const line = tone ? toneLine(t, tone) : undefined;
  const rivet = [styles.rivet, { backgroundColor: t.borderStrong }];
  const plate = (pressed: boolean) => (
    <Chamfer
      cut={d.shape.chamfer ?? 0}
      fill={pressed ? t.raised : t.card}
      stroke={pressed ? t.borderStrong : line ?? t.border}
      strokeOpacity={tone && tone !== 'accent' && !pressed ? 0.6 : 1}
      // La seule arête qui luit : ce qui attend l'action.
      glow={tone === 'accent' ? t.accent : undefined}
      bar={line}
      style={[styles.card, style]}
    >
      {tone === 'danger' && <Hazard color={t.danger} />}
      {children}
      <View pointerEvents="none" style={[rivet, styles.rivetTop]} {...HIDDEN} />
      <View pointerEvents="none" style={[rivet, styles.rivetBottom]} {...HIDDEN} />
    </Chamfer>
  );
  if (!onPress) return plate(false);
  return <Pressable onPress={onPress}>{({ pressed }) => plate(pressed)}</Pressable>;
}

/**
 * Bouton. Principal : lame de plasma, fil blanc-chaud en bas, lettrage sombre ; pressé, il chauffe à blanc.
 * Secondaire : plaque d'acier à arête usinée. Danger : contour corail, jamais un aplat d'action.
 */
function Button({ label, onPress, variant, icon, disabled }: { label: string; onPress: () => void; variant: 'primary' | 'secondary' | 'danger'; icon?: IconName; disabled?: boolean }) {
  const t = useTheme();
  const d = useDirection();
  const primary = variant === 'primary';
  const danger = variant === 'danger';
  const fg = primary ? t.onInk : danger ? t.danger : t.text;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} style={disabled ? styles.disabled : undefined}>
      {({ pressed }) => (
        <Chamfer
          cut={12}
          fill={primary ? (pressed ? t.accentDeep : t.ink) : danger ? t.dangerSoft : pressed ? t.bg : t.raised}
          stroke={primary ? undefined : danger ? t.danger : pressed ? t.accent : t.borderStrong}
          strokeWidth={1.5}
          glow={pressed && !primary ? (danger ? t.danger : t.accent) : undefined}
          style={[styles.button, pressed && styles.sink]}
        >
          {icon && <Ionicons name={icon} size={20} color={fg} />}
          <Text style={[d.type.button, styles.buttonText, { color: fg }]}>{label}</Text>
          {primary && <View pointerEvents="none" style={[styles.core, { backgroundColor: t.energy }]} {...HIDDEN} />}
        </Chamfer>
      )}
    </Pressable>
  );
}

/** Puce à cocher : cochée, elle porte le trait de lame en bas et l'arête rouge. */
function Chip({ label, selected, onPress, disabled, grow }: { label: string; selected: boolean; onPress: () => void; disabled?: boolean; grow?: boolean }) {
  const t = useTheme();
  const d = useDirection();
  const active = selected && !disabled;
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: selected, disabled: !!disabled }} disabled={disabled} onPress={onPress} style={grow ? styles.grow : undefined}>
      {({ pressed }) => (
        <Chamfer
          cut={8}
          fill={pressed ? t.raised : active ? t.accentSoft : t.card}
          stroke={active ? t.accent : disabled ? t.border : t.borderStrong}
          strokeWidth={active ? 1.5 : 1}
          style={[styles.chip, pressed && styles.sink]}
        >
          <Text style={[d.type.chip, { color: disabled ? t.faint : active ? t.text : t.muted }]}>{label}</Text>
          {selected && <View pointerEvents="none" style={[styles.chipBlade, { backgroundColor: disabled ? t.borderStrong : t.accent }]} {...HIDDEN} />}
        </Chamfer>
      )}
    </Pressable>
  );
}

/** Titre de section : deux entailles d'acier, le titre, un joint qui finit sur un rivet. */
function SectionTitle({ children }: { children: ReactNode }) {
  const t = useTheme();
  const d = useDirection();
  return (
    <View style={styles.section}>
      <Svg width={14} height={14} {...HIDDEN}>
        <Polygon points="4,0 8,0 4,14 0,14" fill={t.muted} />
        <Polygon points="11,0 14,0 10,14 7,14" fill={t.borderStrong} />
      </Svg>
      <Text accessibilityRole="header" style={[d.type.section, styles.sectionText, { color: t.text }]}>{children}</Text>
      <View style={[styles.sectionLine, d.shape.sectionLine, { backgroundColor: t.border }]} />
      <View style={[styles.sectionRivet, { backgroundColor: t.borderStrong }]} {...HIDDEN} />
    </View>
  );
}

function Banner({ children, tone, icon }: { children: ReactNode; tone: Tone; icon: IconName }) {
  const t = useTheme();
  const d = useDirection();
  const line = toneLine(t, tone);
  return (
    <Chamfer cut={10} fill={toneSoft(t, tone)} bar={line} style={styles.banner}>
      <Ionicons name={icon} size={19} color={line} style={styles.bannerIcon} />
      <Text style={[d.type.banner, styles.bannerText, { color: t.text }]}>{children}</Text>
    </Chamfer>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 16, paddingRight: 12, paddingVertical: 10 },
  heroPlate: { position: 'absolute', left: 0, top: 0 },
  heroText: { flex: 1, alignSelf: 'flex-end', gap: 2 },
  card: { padding: 14, paddingLeft: 16, gap: 10 },
  rivet: { position: 'absolute', width: 4, height: 4, borderRadius: 2 },
  rivetTop: { top: 7, right: 7 },
  rivetBottom: { bottom: 6, left: 8 },
  hazard: { position: 'absolute', top: 0, left: 16, right: 1, height: 5, overflow: 'hidden' },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: TOUCH + 4, paddingVertical: 10, paddingHorizontal: 14 },
  buttonText: { flexShrink: 1, textAlign: 'center' },
  core: { position: 'absolute', left: 16, right: 18, bottom: 4, height: 2 },
  sink: { transform: [{ translateY: 1 }] },
  disabled: { opacity: 0.4 },
  grow: { flex: 1 },
  chip: { minHeight: TOUCH, minWidth: TOUCH, paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center', justifyContent: 'center' },
  chipBlade: { position: 'absolute', left: 8, right: 10, bottom: 3, height: 3 },
  section: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  sectionText: { flexShrink: 1 },
  sectionLine: { flex: 1 },
  sectionRivet: { width: 4, height: 4, borderRadius: 2 },
  banner: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 12, paddingRight: 12, paddingLeft: 16 },
  bannerIcon: { marginTop: 1 },
  bannerText: { flex: 1 },
});

export const forgeKit: Kit = { Hero, Logo, Card, Button, Chip, SectionTitle, Banner };
