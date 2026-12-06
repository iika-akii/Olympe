/**
 * Aujourd'hui : la pesée du matin, la séance du jour (ou le prochain entraînement), l'état de la semaine,
 * et le choix de l'apparence (Arcade ou Eternal, essai en cours). Un geste pour peser, un pour démarrer.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  addDays, elbowStatus, formatDate, formatDayShort, formatNumber, localISODate, previousPerformances, suggestNext, trainingWeekStart,
  weekReport, weekdayName, workoutRecords, type Exercise, type Suggestion, type TemplateExercise,
} from '@olympe/core';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Pulse } from '../../components/fx';
import { Hero } from '../../components/Hero';
import { WeighInCard } from '../../components/WeighInCard';
import { Banner, Body, Button, Card, Chip, Keycap, Row, Screen, SectionTitle, Segments } from '../../components/ui';
import { useData } from '../../data/store';
import { WEEKDAYS, startWorkout, useTraining } from '../../data/training';
import { LOOKS, V1_LOOKS, useDirection, useLookChoice, useTheme } from '../../theme';

/** Une ligne du programme du jour : « top 6-8 @80 · BO 72,5 », « 3×8-10 @70 », « 4×30 s @40 ». */
function planLine(ex: Exercise, te: TemplateExercise, g: Suggestion): string {
  const r = (a: number, b: number) => (a === b ? `${a}` : `${a}-${b}`);
  const s = ex.measure === 'secondes' ? ' s' : '';
  const at = (kg: number | null | undefined) => (kg ? ` @${formatNumber(kg)}` : '');
  const p = te.progression;
  if (p?.method === 'top-backoff') return `top ${r(te.repMin, te.repMax)}${at(g.sets[0]?.loadKg)} · BO${at(g.sets[1]?.loadKg)}`;
  if (p?.method === 'seuil') return `${te.sets}×${p.all ? p.threshold : 'max'}${s}${at(g.loadKg)}`;
  if (p?.method === 'max') return `${te.sets}×max${at(g.loadKg)}`;
  return `${te.sets}×${r(te.repMin, te.repMax)}${s}${at(g.loadKg)}`;
}

export default function Today() {
  const { repos, version, refresh } = useData();
  const data = useTraining();
  const t = useTheme();
  const d = useDirection();
  const now = new Date();
  const today = localISODate(now);
  const wd = now.getDay();

  const look = useLookChoice();
  const planned = data.templates.find((x) => x.weekday === wd) ?? null;
  const elbow = useMemo(() => elbowStatus(repos.settings.getElbowPause(), today), [repos, version, today]);
  const paused = planned !== null && elbow.paused.includes(planned.id);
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
    <Screen hero={<Hero glyph="olympe" kicker={weekdayName(today)} title={dateTitle} />}>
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
      ) : planned && paused ? (
        <Card tone="danger">
          <Text style={[d.type.label, { color: t.danger }]}>Séance coupée</Text>
          <Text style={[d.type.title, { color: t.text }]}>{planned.name}</Text>
          <Banner tone="danger" icon="bandage-outline">{elbow.message}{elbow.until ? ` Reprise le ${formatDayShort(addDays(elbow.until, 1)).replace(/\.?$/, '.')}` : ''}</Banner>
          <Button label="La faire quand même" icon="play" variant="secondary" onPress={() => start(planned.id)} />
        </Card>
      ) : planned ? (
        <Card tone="accent">
          <Text style={[d.type.label, { color: t.accent }]}>Au programme</Text>
          <Text style={[d.type.title, { color: t.text }]}>{planned.name}</Text>
          {planned.note ? <Text style={[d.type.small, { color: t.muted }]}>{planned.note}</Text> : null}
          <View style={{ gap: 6 }}>
            {planned.exercises.slice(0, 8).map((te, i) => {
              const ex = data.catalog.get(te.exerciseId);
              if (!ex) return null;
              const prev = previousPerformances(data.workouts, ex.id, today);
              const base = te.lastKnown ?? data.baselines.get(ex.id);
              const g = suggestNext(ex, te, prev.length ? prev : base ? [base] : []);
              return (
                <Row key={`${ex.id}-${i}`} style={{ flexWrap: 'nowrap', justifyContent: 'space-between', gap: 8 }}>
                  {te.superset ? <Keycap label={te.superset} /> : null}
                  <Text style={[d.type.body, { color: t.text, flex: 1 }]} numberOfLines={1}>{ex.name}</Text>
                  <Text style={[d.type.number, { color: g.advice === 'monter' ? t.success : g.advice === 'baisser' ? t.danger : t.muted, fontSize: 13 }]}>
                    {planLine(ex, te, g)}{g.advice === 'monter' ? ' ▲' : g.advice === 'baisser' ? ' ▼' : ''}
                  </Text>
                </Row>
              );
            })}
            {planned.exercises.length > 8 && <Body muted>+ {planned.exercises.length - 8} exercices</Body>}
          </View>
          <Pulse>
            <Button label="Démarrer la séance" icon="play" onPress={() => start(planned.id)} />
          </Pulse>
        </Card>
      ) : (
        <Card>
          <Text style={[d.type.label, { color: t.muted }]}>Jour de repos</Text>
          <Text style={[d.type.heading, { color: t.text }]}>Repos complet</Text>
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
        <Segments total={Math.max(week.sessions.planned, week.sessions.done)} filled={week.sessions.done} color={t.accent} label={`${week.sessions.done} séances sur ${week.sessions.planned}`} />
      </Card>

      <SectionTitle>Apparence</SectionTitle>
      <Card>
        <Body muted>Essai : l’interface du guide (Arcade) ou Eternal. Le choix reste enregistré.</Body>
        <Row style={{ flexWrap: 'nowrap' }}>
          {V1_LOOKS.map((id) => <Chip key={id} grow label={LOOKS.find((l) => l.id === id)!.label} selected={look.id === id} onPress={() => look.setLook(id)} />)}
        </Row>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  kpi: { alignItems: 'flex-start', gap: 2 },
});
