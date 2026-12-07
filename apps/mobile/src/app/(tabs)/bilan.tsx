/**
 * Bilan de fin de semaine (lundi → dimanche) : poids, séances, volume par muscle, progression.
 * Toujours comparé à la semaine précédente. Le calcul vient de `weekReport` (packages/core).
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  WEEKLY_SETS_TARGET, addDays, formatDayShort, formatNumber, localISODate, muscleLabel, trainingWeekStart, volumeZone, weekReport,
} from '@kcal0/core';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CountUp, Gauge } from '../../components/fx';
import { Hero } from '../../components/Hero';
import { MuscleMap } from '../../components/MuscleMap';
import { TrendTag } from '../../components/training';
import { Body, Card, Row, Screen, SectionTitle, Segments } from '../../components/ui';
import { useData } from '../../data/store';
import { useTraining } from '../../data/training';
import { useDirection, useTheme } from '../../theme';

const signed = (v: number, digits = 1) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${formatNumber(Math.round(Math.abs(v) * 10 ** digits) / 10 ** digits)}`;
const GAUGE_MAX = 24;

export default function Bilan() {
  const { repos, version } = useData();
  const data = useTraining();
  const t = useTheme();
  const d = useDirection();
  const today = localISODate(new Date());
  const current = trainingWeekStart(today);
  const [start, setStart] = useState(current);

  const r = useMemo(() => weekReport({
    weekStart: start,
    weighIns: repos.weighIns.all(),
    workouts: data.workouts,
    templates: data.templates,
    catalog: data.catalog,
    baselines: data.baselines,
  }), [repos, version, start, data]);

  const ongoing = start === current && today < r.end;
  const w = r.weight;
  const weightColor = w.deltaKg === null ? t.text : w.deltaKg < 0 ? t.success : w.deltaKg > 0 ? t.danger : t.text;
  const verdict = (() => {
    const parts: string[] = [];
    if (w.deltaKg !== null) parts.push(w.deltaKg <= -0.3 ? 'Le poids descend bien.' : w.deltaKg < 0 ? 'Le poids descend doucement.' : w.deltaKg === 0 ? 'Le poids ne bouge pas.' : 'Le poids remonte : regarde la semaine de repas.');
    else parts.push(w.weighIns === 0 ? 'Aucune pesée cette semaine.' : 'Pas de semaine précédente pour comparer le poids.');
    if (r.sessions.done >= r.sessions.planned && r.sessions.planned > 0) parts.push('Toutes les séances sont faites.');
    else if (!ongoing) parts.push(`${r.sessions.planned - r.sessions.done} séance${r.sessions.planned - r.sessions.done > 1 ? 's' : ''} manquée${r.sessions.planned - r.sessions.done > 1 ? 's' : ''}.`);
    if (r.records > 0) parts.push(`${r.records} record${r.records > 1 ? 's' : ''} battu${r.records > 1 ? 's' : ''}.`);
    return parts.join(' ');
  })();

  return (
    <Screen hero={<Hero glyph="dagaz" kicker={ongoing ? 'Semaine en cours' : 'Fin de semaine'} title="Bilan" />}>
      <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Semaine précédente" hitSlop={8} onPress={() => setStart((x) => addDays(x, -7))} style={styles.nav}>
          <Ionicons name="chevron-back" size={22} color={t.accent} />
        </Pressable>
        <View style={{ alignItems: 'center' }}>
          <Text style={[d.type.label, { color: t.accent }]}>Semaine</Text>
          <Text style={[d.type.heading, { color: t.text, fontSize: 20 }]}>{formatDayShort(r.start)} → {formatDayShort(r.end)}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Semaine suivante" hitSlop={8} disabled={start >= current} onPress={() => setStart((x) => addDays(x, 7))} style={[styles.nav, start >= current && { opacity: 0.3 }]}>
          <Ionicons name="chevron-forward" size={22} color={t.accent} />
        </Pressable>
      </Row>

      <Card tone="accent">
        <Text style={[d.type.body, { color: t.text }]}>{verdict}</Text>
      </Card>

      <View style={styles.grid}>
        <Card style={styles.cell}>
          <Text style={[d.type.label, { color: t.muted }]}>Poids moyen</Text>
          <Row style={{ alignItems: 'baseline', gap: 4 }}>
            {w.avgKg === null ? <Text style={[d.type.statValue, { color: t.text }]}>—</Text> : <CountUp value={w.avgKg} decimals={1} style={[d.type.statValue, { color: t.text }]} />}
            <Text style={[d.type.small, { color: t.muted }]}>kg</Text>
          </Row>
          <Text style={[d.type.number, { color: weightColor, fontSize: 14 }]}>{w.deltaKg === null ? `${w.weighIns} pesée${w.weighIns > 1 ? 's' : ''}` : `${signed(w.deltaKg)} kg vs sem. préc.`}</Text>
        </Card>
        <Card style={styles.cell}>
          <Text style={[d.type.label, { color: t.muted }]}>Séances</Text>
          <Row style={{ alignItems: 'baseline', gap: 4 }}>
            <CountUp value={r.sessions.done} style={[d.type.statValue, { color: t.text }]} />
            <Text style={[d.type.small, { color: t.muted }]}>/ {r.sessions.planned}</Text>
          </Row>
          <Segments total={Math.max(r.sessions.planned, r.sessions.done)} filled={r.sessions.done} color={t.accent} label={`${r.sessions.done} séances sur ${r.sessions.planned}`} />
        </Card>
        <Card style={styles.cell}>
          <Text style={[d.type.label, { color: t.muted }]}>Séries effectives</Text>
          <CountUp value={r.totalSets} decimals={r.totalSets % 1 ? 1 : 0} style={[d.type.statValue, { color: t.text }]} />
          <Text style={[d.type.number, { color: t.muted, fontSize: 14 }]}>{signed(r.totalSets - r.prevTotalSets)} vs sem. préc.</Text>
        </Card>
        <Card style={styles.cell}>
          <Text style={[d.type.label, { color: t.muted }]}>Records</Text>
          <CountUp value={r.records} style={[d.type.statValue, { color: r.records > 0 ? t.success : t.text }]} />
          <Text style={[d.type.number, { color: t.muted, fontSize: 14 }]}>{r.progression.length} exercices suivis</Text>
        </Card>
      </View>

      <SectionTitle>Carte des muscles</SectionTitle>
      <Card>
        <MuscleMap scale="semaine" list={false} volume={Object.fromEntries(r.volume.map((v) => [v.muscle, v.sets]))} />
        <Body muted>Plein orange : dans le repère de {WEEKLY_SETS_TARGET.min} à {WEEKLY_SETS_TARGET.max} séries de la semaine. Rouge : au-delà.</Body>
      </Card>

      <SectionTitle>Volume par muscle</SectionTitle>
      <Card>
        {r.volume.length === 0 && <Body muted>Aucune série cette semaine.</Body>}
        {r.volume.map((v, i) => {
          const zone = volumeZone(v.sets);
          const color = zone === 'cible' ? t.success : zone === 'haut' ? t.danger : t.warn;
          return (
            <View key={v.muscle} style={{ gap: 4 }}>
              <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
                <Text style={[d.type.label, { color: t.text }]}>{muscleLabel(v.muscle)}</Text>
                <Text style={[d.type.number, { color: t.muted, fontSize: 14 }]}>
                  <Text style={{ color }}>{formatNumber(v.sets)}</Text> série{v.sets > 1 ? 's' : ''} · sem. préc. {formatNumber(v.prevSets)}
                </Text>
              </Row>
              <Gauge ratio={v.sets / GAUGE_MAX} color={color} track={t.raised} delay={i * 60} segments={GAUGE_MAX} />
            </View>
          );
        })}
        <Body muted>
          Séries effectives : 1 par série pour le muscle principal, ½ pour les secondaires. Repère pour garder le muscle : {WEEKLY_SETS_TARGET.min} à {WEEKLY_SETS_TARGET.max} par muscle et par semaine.
        </Body>
      </Card>

      <SectionTitle>Progression</SectionTitle>
      <Card>
        {r.progression.length === 0 && <Body muted>Aucun exercice cette semaine.</Body>}
        {r.progression.map((p) => {
          const ex = data.catalog.get(p.exerciseId);
          const unit = ex && ex.measure === 'reps' && ex.loadStepKg > 0 ? 'kg' : ex?.measure === 'secondes' ? 's' : 'reps';
          return (
            <Pressable key={p.exerciseId} accessibilityRole="link" accessibilityLabel={`Évolution : ${p.name}`} onPress={() => router.push({ pathname: '/exercice/[id]', params: { id: p.exerciseId } })} style={({ pressed }) => [styles.progRow, pressed && { backgroundColor: t.raised }]}>
              <View style={{ flex: 1 }}>
                <Text style={[d.type.strong, { color: t.text }]}>{p.name}</Text>
                <Text style={[d.type.number, { color: t.muted, fontSize: 13 }]}>
                  {formatNumber(Math.round(p.best))} {unit}{p.prevBest !== null ? ` · avant ${formatNumber(Math.round(p.prevBest))}` : ''}
                </Text>
              </View>
              <TrendTag trend={p.trend} />
              <Ionicons name="chevron-forward" size={16} color={t.faint} />
            </Pressable>
          );
        })}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  nav: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  progRow: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingVertical: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { flexBasis: '47%', flexGrow: 1, gap: 4 },
});
