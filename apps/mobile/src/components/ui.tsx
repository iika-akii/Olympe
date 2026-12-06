/**
 * Primitives d'interface. Elles portent la DA : un écran qui n'utilise qu'elles est conforme sans effort.
 * Les écrans n'écrivent ni couleur ni police en dur.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { TOUCH, text, useDirection, useTheme, type Theme } from '../theme';
import { Chamfer } from './Chamfer';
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

/** `tone` : couleur de la bordure quand la carte demande l'attention ou concerne la compagne. */
export function Card({
  children, style, onPress, tone,
}: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; tone?: 'accent' | 'partner' }) {
  const t = useTheme();
  const borderColor = tone === 'partner' ? t.partner : tone === 'accent' ? t.accent : t.border;
  const d = useDirection();
  if (d.shape.chamfer) {
    // Plaque à coins coupés : le fond est dessiné, la bordure suit la découpe.
    const plate = (pressed: boolean) => (
      <Chamfer cut={d.shape.chamfer!} fill={pressed ? t.raised : t.card} stroke={borderColor} notch={tone === 'accent' ? t.accent : t.borderStrong} style={[styles.card, style]}>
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

export type Tone = 'accent' | 'partner' | 'warn' | 'danger' | 'muted';
function toneColors(t: Theme, tone: Tone) {
  switch (tone) {
    case 'accent': return { fg: t.accentDeep, bg: t.accentSoft };
    case 'partner': return { fg: t.onInk, bg: t.ink };
    case 'warn': return { fg: t.accentDeep, bg: t.warnSoft };
    case 'danger': return { fg: t.accentDeep, bg: t.dangerSoft };
    case 'muted': return { fg: t.muted, bg: t.raised };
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
  const c = toneColors(useTheme(), tone);
  const d = useDirection();
  return (
    <View style={[styles.banner, { backgroundColor: c.bg, borderLeftColor: c.fg, borderRadius: d.shape.sm }]}>
      <Ionicons name={icon} size={18} color={c.fg} style={{ marginTop: 2 }} />
      <Text style={[d.type.banner, styles.bannerText, { color: c.fg }]}>{children}</Text>
    </View>
  );
}

export function Button({
  label, onPress, variant = 'primary', icon, disabled,
}: { label: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'danger'; icon?: IconName; disabled?: boolean }) {
  const t = useTheme();
  const d = useDirection();
  const fg = variant === 'primary' ? t.onInk : variant === 'danger' ? t.danger : t.text;
  const border = variant === 'danger' ? t.danger : t.ink;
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
  const solid = tone === 'partner';
  const border = disabled ? t.border : selected ? (solid ? t.ink : t.accent) : t.borderStrong;
  const bg = disabled ? 'transparent' : selected ? (solid ? t.ink : t.accentSoft) : 'transparent';
  const fg = disabled ? t.faint : selected ? (solid ? t.onInk : t.accentDeep) : t.muted;
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected, disabled: !!disabled }}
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
      style={({ pressed }) => [styles.stepButton, { borderColor: t.ink, borderWidth: d.shape.buttonBorder, borderRadius: d.shape.button === 999 ? TOUCH / 2 : d.shape.md }, pressed && styles.pressed]}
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
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  sectionLine: { flex: 1, height: 1 },
  badge: { paddingHorizontal: 7, paddingVertical: 2, alignSelf: 'flex-start' },
  banner: { flexDirection: 'row', gap: 10, padding: 12, borderLeftWidth: 2, alignItems: 'flex-start' },
  bannerText: { flex: 1 },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 16, minHeight: TOUCH, overflow: 'hidden' },
  pressed: { opacity: 0.72 },
  disabled: { opacity: 0.4 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, minHeight: 40, justifyContent: 'center' },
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
