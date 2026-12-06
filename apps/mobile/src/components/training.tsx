/**
 * Composants de l'entraînement : saisie compacte d'une série, minuteur de repos, courbe de progression,
 * étiquettes de muscles et de tendance. Toutes les couleurs et polices viennent du thème.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { METHOD_LABELS, formatNumber, methodOf, muscleLabel, type Exercise, type Muscle, type SetRole, type TemplateExercise, type Trend } from '@olympe/core';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Circle, Line, Path, Polyline } from 'react-native-svg';
import { TOUCH, useDirection, useTheme } from '../theme';
import { haptic, Pulse } from './fx';
import { Segments } from './ui';

/** Boîte de saisie : moins / valeur / plus. La valeur se tape aussi au clavier. */
export function StepBox({ value, onChange, step, label, unit, decimals = 0, min = 0 }: {
  value: number; onChange: (v: number) => void; step: number; label: string; unit?: string; decimals?: number; min?: number;
}) {
  const t = useTheme();
  const d = useDirection();
  const f = 10 ** decimals;
  const clamp = (v: number) => Math.max(min, Math.round(v * f) / f);
  const shown = formatNumber(value);
  const side = (icon: 'remove' | 'add', delta: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} : ${delta < 0 ? 'moins' : 'plus'} ${formatNumber(Math.abs(delta))}`}
      hitSlop={6}
      onPress={() => { haptic.tap(); onChange(clamp(value + delta)); }}
      style={({ pressed }) => [styles.stepBtn, { borderColor: t.border, backgroundColor: pressed ? t.raised : 'transparent' }]}
    >
      <Ionicons name={icon} size={18} color={t.text} />
    </Pressable>
  );
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text style={[d.type.label, { color: t.muted, fontSize: 11 }]}>{label}</Text>
      <View style={[styles.stepRow, { borderColor: t.border, backgroundColor: t.bg }]}>
        {side('remove', -step)}
        <TextInput
          accessibilityLabel={label}
          key={shown}
          defaultValue={shown}
          keyboardType="decimal-pad"
          selectTextOnFocus
          onEndEditing={(e) => {
            const parsed = Number(e.nativeEvent.text.replace(',', '.'));
            if (Number.isFinite(parsed) && parsed >= min) onChange(clamp(parsed));
          }}
          style={[d.type.stepValue, styles.stepValue, { color: t.text }]}
        />
        {unit ? <Text style={[d.type.small, { color: t.muted, marginRight: 2 }]}>{unit}</Text> : null}
        {side('add', step)}
      </View>
    </View>
  );
}

/** Étiquettes des muscles travaillés : principaux en plein, secondaires en contour. */
export function MuscleTags({ ex }: { ex: Pick<Exercise, 'primary' | 'secondary'> }) {
  const t = useTheme();
  const d = useDirection();
  const tag = (m: Muscle, main: boolean) => (
    <View key={`${m}-${main}`} style={[styles.tag, main ? { backgroundColor: d.shape.tactical ? t.infoSoft : t.accentSoft } : { borderWidth: 1, borderColor: t.border }]}>
      <Text style={[d.type.badge, { color: main ? (d.shape.tactical ? t.info : t.accentDeep) : t.muted }]}>{muscleLabel(m)}</Text>
    </View>
  );
  return <View style={styles.tags}>{ex.primary.map((m) => tag(m, true))}{ex.secondary.map((m) => tag(m, false))}</View>;
}

const TREND: Record<Trend, { icon: keyof typeof Ionicons.glyphMap; label: string }> = {
  record: { icon: 'trophy', label: 'Record' },
  hausse: { icon: 'caret-up', label: 'En hausse' },
  stable: { icon: 'remove', label: 'Stable' },
  baisse: { icon: 'caret-down', label: 'En baisse' },
  nouveau: { icon: 'sparkles', label: 'Nouveau' },
};

export function TrendTag({ trend }: { trend: Trend }) {
  const t = useTheme();
  const d = useDirection();
  const color = trend === 'record' || trend === 'hausse' ? t.success : trend === 'baisse' ? t.danger : trend === 'nouveau' ? t.info : t.muted;
  return (
    <View style={[styles.trend, { borderColor: color }]}>
      <Ionicons name={TREND[trend].icon} size={12} color={color} />
      <Text style={[d.type.badge, { color }]}>{TREND[trend].label}</Text>
    </View>
  );
}

/** Minuteur de repos : barre fixe en bas de l'écran. Vibre à zéro. */
export function RestTimer({ until, total, onAdd, onSkip }: { until: number; total: number; onAdd: () => void; onSkip: () => void }) {
  const t = useTheme();
  const d = useDirection();
  const [now, setNow] = useState(Date.now());
  const rang = useRef(false);
  useEffect(() => {
    rang.current = false;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [until]);
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  useEffect(() => {
    if (left === 0 && !rang.current) { rang.current = true; haptic.alarm(); }
  }, [left]);
  const ratio = total > 0 ? Math.max(0, Math.min(1, (until - now) / (total * 1000))) : 0;
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, '0');
  const done = left === 0;
  const tactical = !!d.shape.tactical;
  // Arcade : la recharge se lit au cyan, la recharge terminée au lime (rôle « énergie » du guide).
  const on = done ? t.energy : tactical ? t.info : t.accent;
  return (
    <View style={[styles.rest, { backgroundColor: t.card, borderTopColor: on }]} accessibilityLiveRegion="polite">
      {tactical ? (
        <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
          <Segments total={24} filled={done ? 24 : Math.ceil(ratio * 24)} color={on} height={6} label={done ? 'Repos terminé' : `Repos : ${mm} min ${ss} s`} />
        </View>
      ) : (
        <View style={{ height: 3, backgroundColor: t.raised }}>
          <View style={{ height: 3, width: `${ratio * 100}%`, backgroundColor: on }} />
        </View>
      )}
      <View style={styles.restRow}>
        <Pulse active={done} color={on} style={{ paddingHorizontal: 6 }}>
          <Text style={[d.type.label, { color: done ? on : t.muted }]}>{done ? 'Repos terminé' : 'Repos'}</Text>
          <Text style={[d.type.statValue, { color: done ? on : t.text, fontSize: 34, lineHeight: 38 }]}>{mm}:{ss}</Text>
        </Pulse>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable accessibilityRole="button" onPress={onAdd} style={[styles.restBtn, { borderColor: t.border }]}>
            <Text style={[d.type.chip, { color: t.text }]}>+30 s</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={onSkip} style={[styles.restBtn, { borderColor: done ? on : t.accent, backgroundColor: done ? on : 'transparent' }]}>
            <Text style={[d.type.chip, { color: done ? t.bg : t.accent }]}>{done ? 'Go' : 'Passer'}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

/** Courbe de progression d'un exercice : force estimée par séance, records en vert. */
export function ProgressChart({ points, width, height = 160, unit }: { points: { date: string; value: number; record: boolean }[]; width: number; height?: number; unit: string }) {
  const t = useTheme();
  const d = useDirection();
  if (points.length === 0) return <Text style={[d.type.body, { color: t.muted }]}>Pas encore de séance enregistrée.</Text>;
  const pad = { l: 40, r: 10, t: 10, b: 16 };
  const vals = points.map((p) => p.value);
  let lo = Math.min(...vals);
  let hi = Math.max(...vals);
  const m = Math.max(1, (hi - lo) * 0.2);
  lo -= m; hi += m;
  const x = (i: number) => pad.l + (points.length === 1 ? (width - pad.l - pad.r) / 2 : (i / (points.length - 1)) * (width - pad.l - pad.r));
  const y = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * (height - pad.t - pad.b);
  const ticks = [hi - m, (hi + lo) / 2, lo + m];
  return (
    <View accessible accessibilityLabel={`Progression : ${formatNumber(points[0]!.value)} puis ${formatNumber(points.at(-1)!.value)} ${unit}.`}>
      <Svg width={width} height={height}>
        {ticks.map((v) => <Line key={v} x1={pad.l} x2={width - pad.r} y1={y(v)} y2={y(v)} stroke={t.border} strokeWidth={1} />)}
        {points.length > 1 && (
          <>
            <Path d={`M${x(0)} ${height - pad.b} ${points.map((p, i) => `L${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join(' ')} L${x(points.length - 1)} ${height - pad.b} Z`} fill={t.info} fillOpacity={0.08} />
            <Polyline points={points.map((p, i) => `${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')} fill="none" stroke={t.info} strokeWidth={2.4} strokeLinejoin="miter" />
          </>
        )}
        {points.map((p, i) => <Circle key={`${p.date}-${i}`} cx={x(i)} cy={y(p.value)} r={p.record ? 5 : 3.2} fill={p.record ? t.success : t.info} />)}
      </Svg>
      {ticks.map((v) => <Text key={v} style={[d.type.small, styles.tick, { color: t.muted, top: y(v) - 9 }]}>{formatNumber(Math.round(v))}</Text>)}
    </View>
  );
}

/** Schéma d'une ligne de programme : « 1 + 2 · top 6-8 / back-off 8-10 », « 2 × max (repère 8-12) », « 4 × 30 s ». */
export function schemeLabel(ex: Pick<Exercise, 'measure' | 'unilateral'>, te: TemplateExercise): string {
  const s = ex.measure === 'secondes' ? ' s' : '';
  const r = (a: number, b: number) => (a === b ? `${a}` : `${a}-${b}`);
  const p = te.progression;
  const side = ex.unilateral ? ' · par côté' : '';
  switch (p?.method ?? 'double') {
    case 'top-backoff': {
      const bo = p?.method === 'top-backoff' ? p.backoff : { repMin: te.repMin, repMax: te.repMax };
      return `1 + ${te.sets - 1} · top ${r(te.repMin, te.repMax)} / back-off ${r(bo.repMin, bo.repMax)}${side}`;
    }
    case 'max': return `${te.sets} × max (repère ${r(te.repMin, te.repMax)})${side}`;
    case 'seuil': {
      if (p?.method !== 'seuil') return '';
      return p.all ? `${te.sets} × ${p.threshold}${s}${side}` : `${te.sets} × max${s} · palier ${p.threshold}${s}${side}`;
    }
    default: return `${te.sets} × ${r(te.repMin, te.repMax)}${s}${side}`;
  }
}

export const methodLabel = (te: Pick<TemplateExercise, 'progression'>) => METHOD_LABELS[methodOf(te)];

export const roleLabel = (role: SetRole, index: number, backoffIndex: number) =>
  role === 'top' ? 'Top set' : role === 'backoff' ? `Back-off ${backoffIndex}` : `Série ${index + 1}`;

/** Repos lisible : 90 → « 1 min 30 ». */
export const restLabel = (sec: number) => {
  const m = Math.floor(sec / 60);
  const r = sec % 60;
  return m === 0 ? `${r} s` : r === 0 ? `${m} min` : `${m} min ${String(r).padStart(2, '0')}`;
};

export const shortSet = (s: { loadKg: number; reps: number; repsOther?: number }, ex?: Pick<Exercise, 'measure'>) => {
  const reps = s.repsOther === undefined ? `${s.reps}` : `${s.reps}+${s.repsOther}`;
  const unit = ex?.measure === 'secondes' ? ' s' : '';
  return s.loadKg > 0 ? `${formatNumber(s.loadKg)}×${reps}${unit}` : `${reps}${unit}`;
};

const styles = StyleSheet.create({
  stepRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, minHeight: TOUCH },
  stepBtn: { width: 40, height: TOUCH - 2, alignItems: 'center', justifyContent: 'center' },
  stepValue: { flex: 1, minWidth: 0, textAlign: 'center', paddingVertical: 6, fontSize: 22 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { paddingHorizontal: 7, paddingVertical: 3 },
  trend: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, paddingHorizontal: 6, paddingVertical: 2 },
  rest: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopWidth: 2 },
  restRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 },
  restBtn: { minHeight: TOUCH, minWidth: 72, paddingHorizontal: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  tick: { position: 'absolute', left: 0, width: 34, textAlign: 'right' },
});
