/**
 * Aujourd'hui : la pesée du matin, la séance du jour (ou le prochain entraînement), l'état de la semaine.
 * Tout tient en un écran : un geste pour peser, un pour démarrer.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  formatDate, formatNumber, localISODate, previousPerformances, suggestNext, trainingWeekStart, weekReport, weekdayName, workoutRecords,
} from '@olympe/core';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Pulse } from '../../components/fx';
import { Hero } from '../../components/Hero';
import { WeighInCard } from '../../components/WeighInCard';
import { Banner, Body, Button, Card, Row, Screen, SectionTitle } from '../../components/ui';
import { useData } from '../../data/store';
import { WEEKDAYS, startWorkout, useTraining } from '../../data/training';
import { useDirection, useTheme } from '../../theme';

export default function Today() {
  const { repos, version, refresh } = useData();
  const data = useTraining();
  const t = useTheme();
  const d = useDirection();
  const now = new Date();
  const today = localISODate(now);
  const wd = now.getDay();

  const planned = data.templates.find((x) => x.weekday === wd) ?? null;
  const doneToday = data.workouts.filter((w) => w.date === today);
  const next = useMemo(() => {
    for (let k = 1; k <= 7; k++) {
      const tpl = data.templates.find((x) => x.weekday === (wd + k) % 7);
      if (tpl) return { tpl, inDays: k };
    }
    return null;
  }, [data.templates, wd]);
  const week = useMemo(() => weekReport({
    weekStart: trainingWeekStart(today), weighIns: repos.weighIns.all(), workouts: data.workouts, templates: data.templates, catalog: data.catalog, baselines: data.baselines,
  }), [repos, version, today, data]);

  const start = (tplId: string | null) => {
    const tpl = tplId ? data.templates.find((x) => x.id === tplId) ?? null : null;
    const id = startWorkout(repos, tpl, today);
    refresh();
    router.push({ pathname: '/seance/[id]', params: { id } });
  };

  const dateTitle = formatDate(today).replace(/ \d{4}$/, '');

  return (
    <Screen hero={<Hero glyph="sigil" kicker={weekdayName(today)} title={dateTitle} />}>
      {wd === 0 && (
        <Banner tone="accent" icon="stats-chart-outline">Dimanche : ton bilan de la semaine est prêt dans l’onglet Bilan.</Banner>
      )}

      <SectionTitle>Pesée du matin</SectionTitle>
      <WeighInCard onOpenTracking={() => router.push('/poids')} />

      <SectionTitle>Séance du jour</SectionTitle>
      {doneToday.length > 0 ? (
        doneToday.map((w) => {
          const records = workoutRecords(w, data.workouts, data.catalog, data.baselines).length;
          return (
            <Card key={w.id} onPress={() => router.push({ pathname: '/seance/[id]', params: { id: w.id } })}>
              <Row style={{ flexWrap: 'nowrap', gap: 12 }}>
                <Ionicons name="checkmark-circle" size={30} color={t.success} />
                <View style={{ flex: 1 }}>
                  <Text style={[d.type.heading, { color: t.text }]}>{w.name}</Text>
                  <Text style={[d.type.small, { color: t.muted }]}>{w.sets.length} séries{records > 0 ? ` · ${records} record${records > 1 ? 's' : ''}` : ''}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={t.faint} />
              </Row>
            </Card>
          );
        })
      ) : planned ? (
        <Card tone="accent">
          <Text style={[d.type.label, { color: t.accent }]}>Au programme</Text>
          <Text style={[d.type.title, { color: t.text }]}>{planned.name}</Text>
          <View style={{ gap: 6 }}>
            {planned.exercises.slice(0, 6).map((te, i) => {
              const ex = data.catalog.get(te.exerciseId);
              if (!ex) return null;
              const prev = previousPerformances(data.workouts, ex.id, today);
              const base = te.lastKnown ?? data.baselines.get(ex.id);
              const g = suggestNext(ex, te, prev.length ? prev : base ? [base] : []);
              return (
                <Row key={`${ex.id}-${i}`} style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
                  <Text style={[d.type.body, { color: t.text, flex: 1 }]} numberOfLines={1}>{ex.name}</Text>
                  <Text style={[d.type.number, { color: g.advice === 'monter' ? t.success : t.muted, fontSize: 14 }]}>
                    {te.sets}×{te.repMin === te.repMax ? te.repMin : `${te.repMin}-${te.repMax}`}{g.loadKg ? ` @${formatNumber(g.loadKg)}` : ''}{g.advice === 'monter' ? ' ▲' : ''}
                  </Text>
                </Row>
              );
            })}
            {planned.exercises.length > 6 && <Body muted>+ {planned.exercises.length - 6} exercices</Body>}
          </View>
          <Pulse>
            <Button label="Démarrer la séance" icon="play" onPress={() => start(planned.id)} />
          </Pulse>
        </Card>
      ) : (
        <Card>
          <Text style={[d.type.label, { color: t.muted }]}>Jour de repos</Text>
          <Text style={[d.type.heading, { color: t.text }]}>Abdos courts et marche inclinée</Text>
          {next && <Body muted>Prochaine séance : {next.tpl.name}, {next.inDays === 1 ? 'demain' : WEEKDAYS[(wd + next.inDays) % 7]!.toLowerCase()}.</Body>}
          <Button label="Séance libre" icon="flash-outline" variant="secondary" onPress={() => start(null)} />
        </Card>
      )}

      <SectionTitle>Cette semaine</SectionTitle>
      <Card onPress={() => router.push('/bilan')}>
        <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
          <View style={styles.kpi}>
            <Text style={[d.type.label, { color: t.muted }]}>Séances</Text>
            <Text style={[d.type.statValue, { color: t.text }]}>{week.sessions.done}<Text style={[d.type.small, { color: t.muted }]}> / {week.sessions.planned}</Text></Text>
          </View>
          <View style={styles.kpi}>
            <Text style={[d.type.label, { color: t.muted }]}>Poids</Text>
            <Text style={[d.type.statValue, { color: week.weight.deltaKg === null ? t.text : week.weight.deltaKg < 0 ? t.success : t.danger }]}>
              {week.weight.deltaKg === null ? '—' : `${week.weight.deltaKg > 0 ? '+' : week.weight.deltaKg < 0 ? '−' : ''}${formatNumber(Math.abs(week.weight.deltaKg))}`}
            </Text>
          </View>
          <View style={styles.kpi}>
            <Text style={[d.type.label, { color: t.muted }]}>Séries</Text>
            <Text style={[d.type.statValue, { color: t.text }]}>{formatNumber(week.totalSets)}</Text>
          </View>
          <View style={styles.kpi}>
            <Text style={[d.type.label, { color: t.muted }]}>Records</Text>
            <Text style={[d.type.statValue, { color: week.records > 0 ? t.success : t.text }]}>{week.records}</Text>
          </View>
        </Row>
        <View style={styles.segments}>
          {Array.from({ length: Math.max(week.sessions.planned, week.sessions.done) }, (_, i) => (
            <View key={i} style={[styles.segment, { backgroundColor: i < week.sessions.done ? t.accent : t.raised }]} />
          ))}
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  kpi: { alignItems: 'flex-start', gap: 2 },
  segments: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 6 },
});
