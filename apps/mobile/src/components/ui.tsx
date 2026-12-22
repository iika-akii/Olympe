/**
 * Primitives d'interface. Elles portent la DA : un écran qui n'utilise qu'elles est conforme sans effort.
 * Les écrans n'écrivent ni couleur ni police en dur.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { TOUCH, text, useDirection, useTheme, type Theme } from '../theme';
import { Chamfer } from './Chamfer';
import { useKit } from './kits';
import { Ornament } from './Ornament';

export { text };

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** `hero` : en-tête pleine largeur (gravure), posé avant le contenu et qui défile avec lui. */
export function Screen({ children, hero }: { children: ReactNode; hero?: ReactNode }) {
  const t = useTheme();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} keyboardShouldPersistTaps="handled">
      {hero}
      <View style={[styles.screen, hero ? { paddingTop: 8 } : null]}>{children}</View>
    </ScrollView>
  );
}

export type CardTone = 'accent' | 'partner' | 'info' | 'success' | 'warn' | 'danger';

/** Couleur d'une catégorie : bordure (Eternal) ou liseré de 4 px (Arcade). */
export function toneColor(t: Theme, tone: CardTone): string {
  switch (tone) {
    case 'accent': return t.accent;
    case 'partner': return t.partner;
    case 'info': return t.info;
    case 'success': return t.success;
    case 'warn': return t.warn;
    case 'danger': return t.danger;
  }
}

/**
 * Carte. `tone` : catégorie (sélection, information, réussite, alerte). Eternal : bordure de la couleur
 * quand la carte demande l'attention. Arcade (carte « Codex ») : liseré vertical de 4 px à gauche, cyan par défaut.
 */
export function Card({
  children, style, onPress, tone,
}: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; tone?: CardTone }) {
  const t = useTheme();
  const d = useDirection();
  const kit = useKit();
  if (kit?.Card) { const K = kit.Card; return <K {...{ children, style, onPress, tone }} />; }
  const borderColor = tone && tone !== 'info' ? toneColor(t, tone) : t.border;
  if (d.shape.chamfer) {
    const tactical = !!d.shape.tactical;
    // Plaque à coins coupés : le fond est dessiné, la bordure suit la découpe.
    const plate = (pressed: boolean) => (
      <Chamfer
        cut={d.shape.chamfer!}
        corners={d.shape.chamferCorners}
        fill={pressed ? t.raised : t.card}
        stroke={tactical ? (tone === 'accent' ? t.accent : t.border) : borderColor}
        notch={tactical ? undefined : tone === 'accent' ? t.accent : t.borderStrong}
        bar={tactical ? toneColor(t, tone ?? 'info') : undefined}
        style={[styles.card, tactical && styles.cardTactical, style]}
      >
        {children}
      </Chamfer>
    );
    if (!onPress) return plate(false);
    return <Pressable onPress={onPress}>{({ pressed }) => plate(pressed)}</Pressable>;
  }
  const base = [styles.card, d.shape.card, { backgroundColor: t.card, borderColor }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [base, pressed && { backgroundColor: t.raised }]}>
      {children}
    </Pressable>
  );
}

/** Titre d'écran sans gravure (écrans empilés), en gothique. */
export function Title({ children }: { children: ReactNode }) {
  const t = useTheme();
  const d = useDirection();
  return <Text accessibilityRole="header" style={[d.type.title, { color: t.text }]}>{children}</Text>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  const t = useTheme();
  const d = useDirection();
  const kit = useKit();
  if (kit?.SectionTitle) { const K = kit.SectionTitle; return <K {...{ children }} />; }
  return (
    <View style={styles.sectionRow}>
      <Ornament kind={d.ornament} color={t.accent} ground={t.bg} />
      <Text accessibilityRole="header" style={[d.type.section, { color: t.text }]}>{children}</Text>
      <View style={[styles.sectionLine, d.shape.sectionLine, { backgroundColor: t.border }]} />
    </View>
  );
}

export function Body({ children, muted, bold, style }: { children: ReactNode; muted?: boolean; bold?: boolean; style?: StyleProp<TextStyle> }) {
  const t = useTheme();
  const d = useDirection();
  return <Text style={[bold ? d.type.strong : d.type.body, { color: muted ? t.muted : t.text }, style]}>{children}</Text>;
}

export type Tone = 'accent' | 'partner' | 'warn' | 'danger' | 'muted' | 'info' | 'success';
function toneColors(t: Theme, tone: Tone) {
  switch (tone) {
    case 'accent': case 'info': return { fg: t.accentDeep, bg: t.accentSoft };
    case 'partner': return { fg: t.onInk, bg: t.ink };
    case 'warn': return { fg: t.accentDeep, bg: t.warnSoft };
    case 'danger': return { fg: t.accentDeep, bg: t.dangerSoft };
    case 'success': return { fg: t.success, bg: t.successSoft };
    case 'muted': return { fg: t.muted, bg: t.raised };
  }
}
/** Arcade : chaque catégorie a son néon (liseré, icône) sur un fond sombre teinté ; le texte reste clair. */
function tacticalTone(t: Theme, tone: Tone) {
  switch (tone) {
    case 'accent': return { line: t.accent, bg: t.accentSoft };
    case 'partner': return { line: t.partner, bg: t.partnerSoft };
    case 'warn': return { line: t.warn, bg: t.warnSoft };
    case 'danger': return { line: t.danger, bg: t.dangerSoft };
    case 'success': return { line: t.success, bg: t.successSoft };
    case 'info': return { line: t.info, bg: t.infoSoft };
    case 'muted': return { line: t.muted, bg: t.raised };
  }
}

export function Badge({ label, tone = 'muted' }: { label: string; tone?: Tone }) {
  const c = toneColors(useTheme(), tone);
  const d = useDirection();
  return (
    <View style={[styles.badge, { backgroundColor: c.bg, borderRadius: d.shape.sm }]}>
      <Text style={[d.type.badge, { color: c.fg }]}>{label}</Text>
    </View>
  );
}

export function Banner({ children, tone = 'warn', icon = 'alert-circle-outline' }: { children: ReactNode; tone?: Tone; icon?: IconName }) {
  const t = useTheme();
  const d = useDirection();
  const kit = useKit();
  if (kit?.Banner) { const K = kit.Banner; return <K {...{ children, tone, icon }} />; }
  if (d.shape.tactical) {
    const c = tacticalTone(t, tone);
    return (
      <View style={[styles.banner, { backgroundColor: c.bg, borderLeftColor: c.line, borderLeftWidth: 4 }]}>
        <Ionicons name={icon} size={18} color={c.line} style={{ marginTop: 1 }} />
        <Text style={[d.type.banner, styles.bannerText, { color: t.text }]}>{children}</Text>
      </View>
    );
  }
  const c = toneColors(t, tone);
  return (
    <View style={[styles.banner, { backgroundColor: c.bg, borderLeftColor: c.fg, borderRadius: d.shape.sm }]}>
      <Ionicons name={icon} size={18} color={c.fg} style={{ marginTop: 2 }} />
      <Text style={[d.type.banner, styles.bannerText, { color: c.fg }]}>{children}</Text>
    </View>
  );
}

/** Touche (Arcade : badge de raccourci) : petit carré à filet, lettrage condensé en capitales. */
export function Keycap({ label, tone }: { label: string; tone?: 'accent' | 'success' }) {
  const t = useTheme();
  const d = useDirection();
  const color = tone === 'accent' ? t.accent : tone === 'success' ? t.success : t.muted;
  return (
    <View style={[styles.keycap, { borderColor: color, borderRadius: d.shape.sm }]}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: t.border, opacity: 0.4 }]} />
      <Text style={[d.type.badge, { color, letterSpacing: 0.6 }]}>{label}</Text>
    </View>
  );
}

/**
 * Barre segmentée : un cran par unité (séance, série, palier), remplie de gauche à droite.
 * Arcade : parallélogrammes inclinés, sans transition. Eternal : blocs droits.
 */
export function Segments({ total, filled, color, height = 7, label }: { total: number; filled: number; color?: string; height?: number; label?: string }) {
  const t = useTheme();
  const d = useDirection();
  const [w, setW] = useState(0);
  const fill = color ?? t.accent;
  const n = Math.max(1, Math.round(total));
  const a11y = { accessible: true, accessibilityLabel: label ?? `${Math.round(filled)} sur ${n}` };
  if (!d.shape.tactical) {
    return (
      <View style={styles.segments} {...a11y}>
        {Array.from({ length: n }, (_, i) => <View key={i} style={[styles.segment, { height, backgroundColor: i < filled ? fill : t.raised }]} />)}
      </View>
    );
  }
  const gap = 3;
  const skew = Math.round(height * 0.8);
  const sw = w > 0 ? (w - skew - gap * (n - 1)) / n : 0;
  return (
    <View style={{ height }} onLayout={(e) => setW(e.nativeEvent.layout.width)} {...a11y}>
      {sw > 0 && (
        <Svg width={w} height={height}>
          {Array.from({ length: n }, (_, i) => {
            const x = i * (sw + gap);
            return <Polygon key={i} points={`${x + skew},0 ${x + sw + skew},0 ${x + sw},${height} ${x},${height}`} fill={i < filled ? fill : t.raised} />;
          })}
        </Svg>
      )}
    </View>
  );
}

export function Button({
  label, onPress, variant = 'primary', icon, disabled,
}: { label: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'danger'; icon?: IconName; disabled?: boolean }) {
  const t = useTheme();
  const d = useDirection();
  const kit = useKit();
  if (kit?.Button) { const K = kit.Button; return <K {...{ label, onPress, variant, icon, disabled }} />; }
  const fg = variant === 'primary' ? t.onInk : variant === 'danger' ? t.danger : t.text;
  const border = variant === 'danger' ? t.danger : t.ink;
  if (d.shape.tactical) {
    // Bouton trapèze : au repos olive à filet ambre atténué ; action principale en dégradé ambre à 135° ;
    // pressé : décalage de 2 px vers la droite et lueur de 4 px sur les bords.
    return (
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} style={disabled ? styles.disabled : undefined}>
        {({ pressed }) => (
          <Chamfer
            cut={11}
            corners="top"
            fill={variant === 'primary' ? t.ink : variant === 'danger' ? t.dangerSoft : t.raised}
            gradient={variant === 'primary' ? [t.ink, t.warn] : undefined}
            stroke={variant === 'primary' ? undefined : border}
            strokeOpacity={variant === 'secondary' ? 0.55 : 1}
            glow={pressed ? (variant === 'primary' ? t.accentDeep : border) : undefined}
            style={[styles.button, pressed && styles.shift]}
          >
            {icon && <Ionicons name={icon} size={18} color={fg} />}
            <Text style={[d.type.button, { color: fg }]}>{label}</Text>
          </Chamfer>
        )}
      </Pressable>
    );
  }
  if (d.shape.chamfer) {
    const cut = Math.round(d.shape.chamfer * 0.8);
    return (
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [pressed && styles.pressed, disabled && styles.disabled]}>
        <Chamfer cut={cut} fill={variant === 'primary' ? t.ink : 'transparent'} stroke={variant === 'primary' ? undefined : border} strokeWidth={1.5} style={styles.button}>
          {icon && <Ionicons name={icon} size={18} color={fg} />}
          <Text style={[d.type.button, { color: fg }]}>{label}</Text>
        </Chamfer>
      </Pressable>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { borderRadius: d.shape.button, borderWidth: d.shape.buttonBorder, borderColor: border, backgroundColor: variant === 'primary' ? t.ink : 'transparent' }, pressed && styles.pressed, disabled && styles.disabled]}
    >
      {icon && <Ionicons name={icon} size={18} color={fg} />}
      <Text style={[d.type.button, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

/**
 * Puce à cocher. `tone="partner"` : aplat d'encre quand elle est cochée (présence de la compagne).
 * `grow` : occupe toute la largeur disponible. `disabled` : affichée mais inerte.
 */
export function Chip({
  label, selected, onPress, tone = 'accent', disabled, grow,
}: { label: string; selected: boolean; onPress: () => void; tone?: 'accent' | 'partner'; disabled?: boolean; grow?: boolean }) {
  const t = useTheme();
  const d = useDirection();
  const kit = useKit();
  if (kit?.Chip) { const K = kit.Chip; return <K {...{ label, selected, onPress, disabled, grow }} />; }
  if (d.shape.tactical) {
    // Sélection active : aplat en dégradé ambre, texte sombre ; au repos : filet, texte clair.
    return (
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: selected, disabled: !!disabled }} aria-checked={selected} aria-disabled={!!disabled} disabled={disabled} onPress={onPress} style={grow ? { flex: 1 } : undefined}>
        {({ pressed }) => (
          <Chamfer
            cut={7}
            corners="tr-bl"
            fill={selected ? t.ink : 'transparent'}
            gradient={selected ? [t.ink, t.warn] : undefined}
            stroke={selected ? undefined : disabled ? t.border : t.borderStrong}
            style={[styles.chip, styles.chipTactical, pressed && styles.shift]}
          >
            <Text style={[d.type.chip, { color: selected ? t.onInk : disabled ? t.faint : t.text }]}>{label}</Text>
          </Chamfer>
        )}
      </Pressable>
    );
  }
  const solid = tone === 'partner';
  const border = disabled ? t.border : selected ? (solid ? t.ink : t.accent) : t.borderStrong;
  const bg = disabled ? 'transparent' : selected ? (solid ? t.ink : t.accentSoft) : 'transparent';
  const fg = disabled ? t.faint : selected ? (solid ? t.onInk : t.accentDeep) : t.muted;
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected, disabled: !!disabled }} aria-checked={selected} aria-disabled={!!disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, grow && styles.chipGrow, { borderRadius: d.shape.chip, borderColor: border, backgroundColor: bg }, pressed && styles.pressed]}
    >
      <Text style={[d.type.chip, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function CheckBox({ checked }: { checked: boolean }) {
  const t = useTheme();
  const d = useDirection();
  return (
    <View style={[styles.checkbox, { borderRadius: d.shape.sm, borderColor: checked ? t.accent : t.borderStrong, backgroundColor: checked ? t.accent : 'transparent' }]}>
      {checked && <Ionicons name="checkmark" size={16} color={t.onInk} />}
    </View>
  );
}

/** Chiffre clé avec son libellé. */
export function Stat({ value, unit, label, tone }: { value: string; unit?: string; label: string; tone?: 'accent' }) {
  const t = useTheme();
  const d = useDirection();
  return (
    <View style={[styles.stat, { borderColor: t.border, backgroundColor: t.card, borderRadius: d.shape.sm }]}>
      <Text numberOfLines={1} style={[d.type.statValue, { color: tone === 'accent' ? t.accent : t.text }]}>
        {value}
        {unit ? <Text style={[d.type.statUnit, { color: t.muted }]}> {unit}</Text> : null}
      </Text>
      <Text style={[d.type.label, { color: t.muted, fontSize: Number(d.type.label.fontSize ?? 13) - 1 }]}>{label}</Text>
    </View>
  );
}

/** Saisie d'un nombre avec boutons moins et plus : une main suffit. La valeur se tape aussi au clavier. */
export function Stepper({
  value, onChange, step, unit, label, decimals = 1, min = 0,
}: { value: number; onChange: (v: number) => void; step: number; unit: string; label: string; decimals?: number; min?: number }) {
  const t = useTheme();
  const d = useDirection();
  const f = 10 ** decimals;
  const clamp = (v: number) => Math.max(min, Math.round(v * f) / f);
  const shown = value.toFixed(decimals).replace('.', ',');
  const side = (icon: IconName, delta: number, a11y: string) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      onPress={() => onChange(clamp(value + delta))}
      style={({ pressed }) => [styles.stepButton, { borderColor: d.kit ? t.borderStrong : t.ink, borderWidth: d.shape.buttonBorder, borderRadius: d.shape.button === 999 ? TOUCH / 2 : d.shape.md }, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={20} color={t.text} />
    </Pressable>
  );
  return (
    <View style={styles.stepper}>
      {side('remove', -step, `${label} : moins ${step}`)}
      <View style={[styles.stepField, { borderColor: t.border, backgroundColor: t.card, borderRadius: d.shape.md }]}>
        <TextInput
          accessibilityLabel={label}
          key={shown}
          defaultValue={shown}
          keyboardType="decimal-pad"
          selectTextOnFocus
          onEndEditing={(e) => {
            const parsed = Number(e.nativeEvent.text.replace(',', '.'));
            if (Number.isFinite(parsed) && parsed > 0) onChange(clamp(parsed));
          }}
          style={[d.type.stepValue, styles.stepValue, { color: t.text }]}
        />
        <Text style={[d.type.body, { color: t.muted }]}>{unit}</Text>
      </View>
      {side('add', step, `${label} : plus ${step}`)}
    </View>
  );
}

/** Champ de saisie d'un nombre entier, avec son libellé. */
export function NumberField({ label, value, onChange, unit }: { label: string; value: number | undefined; onChange: (v: number | undefined) => void; unit: string }) {
  const t = useTheme();
  const d = useDirection();
  return (
    <View style={{ flex: 1, gap: 4 }}>
      <Text style={[d.type.label, { color: t.muted }]}>{label}</Text>
      <View style={[styles.field, { borderColor: t.borderStrong, backgroundColor: t.card, borderRadius: d.shape.md }]}>
        <TextInput
          accessibilityLabel={label}
          key={String(value)}
          defaultValue={value === undefined ? '' : String(value)}
          placeholder="—"
          placeholderTextColor={t.faint}
          keyboardType="number-pad"
          onEndEditing={(e) => {
            const raw = e.nativeEvent.text.replace(/[^0-9]/g, '');
            onChange(raw === '' ? undefined : Number(raw));
          }}
          style={[d.type.fieldInput, styles.fieldInput, { color: t.text }]}
        />
        <Text style={[d.type.small, { color: t.muted }]}>{unit}</Text>
      </View>
    </View>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

export function Divider() {
  const t = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: t.border, marginVertical: 10 }} />;
}

const styles = StyleSheet.create({
  screen: { padding: 16, paddingBottom: 56, gap: 14 },
  card: { padding: 14, gap: 10 },
  cardTactical: { paddingLeft: 18 },
  shift: { transform: [{ translateX: 2 }] },
  chipTactical: { borderWidth: 0, alignItems: 'center' },
  keycap: { minWidth: 24, height: 24, paddingHorizontal: 5, borderWidth: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  segments: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  sectionLine: { flex: 1, height: 1 },
  badge: { paddingHorizontal: 7, paddingVertical: 2, alignSelf: 'flex-start' },
  banner: { flexDirection: 'row', gap: 10, padding: 12, borderLeftWidth: 2, alignItems: 'flex-start' },
  bannerText: { flex: 1 },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 16, minHeight: TOUCH, overflow: 'hidden' },
  pressed: { opacity: 0.72 },
  disabled: { opacity: 0.4 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, minHeight: 48, justifyContent: 'center' },
  chipGrow: { flex: 1, alignItems: 'center' },
  stat: { flex: 1, minWidth: 96, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 8, alignItems: 'center', gap: 2 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepButton: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  stepField: { flex: 1, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 6, borderWidth: 1, minHeight: TOUCH, paddingHorizontal: 10 },
  stepValue: { minWidth: 76, textAlign: 'right', paddingVertical: 8 },
  field: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, minHeight: TOUCH, paddingHorizontal: 12 },
  fieldInput: { flex: 1, minWidth: 0, paddingVertical: 8 },
  checkbox: { width: 22, height: 22, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
});
