/**
 * Primitives de l'allègement des écrans (règle de design du 22/12/2026) : le bouton « Détails » d'une vue,
 * les onglets d'une vue découpée, les choix (apparence, raccourcis), les interrupteurs de Réglages,
 * les lignes de liste. Cibles d'au moins 48 px ; couleurs et polices du thème seulement.
 * Les états (coché, choisi, déplié) passent par les props aria-*, lues sur Android comme dans le navigateur.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { TOUCH, useDirection, useTheme } from '../theme';
import { CheckBox, type IconName } from './ui';

/** Repère des éléments de liste pour la mesure des vues (mots et commandes « hors éléments de liste »). */
export const LIST_ITEM = 'liste';

/**
 * Bouton « Détails » d'une vue : ouvre sur place ce que Réglages cache, sans changer le réglage.
 * N'apparaît que si la vue a encore quelque chose à montrer.
 */
export function DetailsButton({
  open, onToggle, hidden = true, labels = ['Détails', 'Moins'],
}: { open: boolean; onToggle: () => void; hidden?: boolean; labels?: readonly [string, string] }) {
  const t = useTheme();
  const d = useDirection();
  if (!hidden) return null;
  return (
    <Pressable
      accessibilityRole="button"
      aria-expanded={open}
      accessibilityHint="Affiche ou masque les détails de cet écran"
      onPress={onToggle}
      style={({ pressed }) => [styles.details, { borderColor: t.border, borderRadius: d.shape.sm }, pressed && { backgroundColor: t.raised }]}
    >
      <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={t.muted} />
      <Text style={[d.type.chip, { color: t.muted }]}>{open ? labels[1] : labels[0]}</Text>
    </Pressable>
  );
}

/** Ligne qui mène ailleurs (Réglages, une fiche) : icône, libellé, chevron. `back` : retour, sans chevron final. */
export function LinkRow({ icon, label, onPress, hint, back }: { icon: IconName; label: string; onPress: () => void; hint?: string; back?: boolean }) {
  const t = useTheme();
  const d = useDirection();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      accessibilityHint={hint}
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && { backgroundColor: t.raised }]}
    >
      <Ionicons name={icon} size={20} color={t.muted} />
      <Text style={[d.type.chip, { color: t.muted, flex: 1, textAlign: 'left' }]}>{label}</Text>
      {!back && <Ionicons name="chevron-forward" size={16} color={t.muted} />}
    </Pressable>
  );
}

/**
 * Choix exclusif : onglets d'une vue découpée (`role="tab"`) ou options (`role="radio"`).
 * L'option active porte le rehaut (un seul accent) ; les autres restent calmes.
 */
export function Choices<T extends string>({
  options, value, onChange, role = 'radio', columns,
}: { options: readonly { id: T; label: string }[]; value: T | null; onChange: (id: T) => void; role?: 'tab' | 'radio'; columns?: number }) {
  const t = useTheme();
  const d = useDirection();
  const cols = columns ?? options.length;
  return (
    <View accessibilityRole={role === 'tab' ? 'tablist' : 'radiogroup'} style={styles.choices}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            accessibilityRole={role}
            aria-selected={role === 'tab' ? on : undefined}
            aria-checked={role === 'radio' ? on : undefined}
            onPress={() => onChange(o.id)}
            style={({ pressed }) => [
              styles.choice,
              { flexBasis: `${100 / cols - 4}%` as `${number}%`, borderRadius: d.shape.sm, borderColor: on ? t.accent : t.border, backgroundColor: on ? t.accentSoft : 'transparent' },
              role === 'tab' && { borderBottomWidth: on ? 3 : 1 },
              pressed && { backgroundColor: t.raised },
            ]}
          >
            <Text numberOfLines={1} style={[d.type.chip, { color: on ? t.text : t.muted, textAlign: 'center' }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Interrupteur de Réglages : toute la ligne se touche. */
export function SwitchRow({ label, hint, value, onChange }: { label: string; hint?: string; value: boolean; onChange: (v: boolean) => void }) {
  const t = useTheme();
  const d = useDirection();
  return (
    <Pressable
      accessibilityRole="switch"
      aria-checked={value}
      accessibilityLabel={hint ? `${label} : ${hint}` : label}
      onPress={() => onChange(!value)}
      style={({ pressed }) => [styles.switchRow, pressed && { backgroundColor: t.raised }]}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[d.type.strong, { color: t.text }]}>{label}</Text>
        {hint ? <Text style={[d.type.small, { color: t.muted }]}>{hint}</Text> : null}
      </View>
      <CheckBox checked={value} />
    </Pressable>
  );
}

/** Ligne de liste qui se touche (séance passée, exercice, séance type) ; séparateur fin entre deux lignes. */
export function ListRow({
  children, onPress, label, first, style,
}: { children: ReactNode; onPress?: () => void; label?: string; first?: boolean; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const sep = !first && { borderTopColor: t.border, borderTopWidth: StyleSheet.hairlineWidth };
  if (!onPress) return <View testID={LIST_ITEM} style={[styles.row, sep, style]}>{children}</View>;
  return (
    <Pressable
      testID={LIST_ITEM}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.row, sep, pressed && { backgroundColor: t.raised }, style]}
    >
      {children}
    </Pressable>
  );
}

/** Bouton icône carré de 48 px (démarrer depuis une liste, monter, descendre…). */
export function IconButton({ icon, label, onPress, color, disabled }: { icon: IconName; label: string; onPress: () => void; color?: string; disabled?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={!!disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, pressed && { backgroundColor: t.raised }, disabled && { opacity: 0.35 }]}
    >
      <Ionicons name={icon} size={22} color={color ?? t.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  details: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: TOUCH, borderWidth: 1, borderStyle: 'dashed' },
  link: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: TOUCH, paddingHorizontal: 4 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' },
  choice: { flexGrow: 1, minHeight: TOUCH, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: TOUCH, paddingVertical: 6 },
  icon: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
});
