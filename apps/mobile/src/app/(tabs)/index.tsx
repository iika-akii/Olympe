/**
 * Aujourd'hui — « que fais-je maintenant ? » : la pesée du matin (une action), puis la séance du jour (son nom
 * et « Démarrer »), et une ligne pour la semaine. Au choix (Réglages ou « Détails ») : les exercices du jour,
 * la consigne, les chiffres de la semaine. Jamais caché : la séance coupée (coude), le rappel du dimanche.
 * L'apparence et les détails se règlent dans Réglages (lien en bas).
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  START_WEIGHT_KG, addDays, elbowStatus, formatDate, formatDayShort, formatNumber, localISODate, previousPerformances, suggestNext,
  summarizeProgress, trainingWeekStart, weekReport, weekdayName, workoutRecords, type Exercise, type Suggestion, type TemplateExercise,
} from '@kcal0/core';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DetailsButton, LinkRow, LIST_ITEM } from '../../components/Details';
import { Pulse, haptic } from '../../components/fx';
import { Hero } from '../../components/Hero';
import { Banner, Body, Button, Card, Keycap, Row, Screen, Segments, Stepper } from '../../components/ui';
import { useViewDetails } from '../../data/details';
import { useData } from '../../data/store';
import { WEEKDAYS, startWorkout, useTraining } from '../../data/training';
import { useDirection, useTheme } from '../../theme';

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
  const details = useViewDetails(['explications', 'chiffres', 'listes']);
  const now = new Date();
  const today = localISODate(now);
  const wd = now.getDay();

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

  // Pesée du matin : la valeur de la veille est déjà là, il reste à l'ajuster et à valider.
  const scale = useMemo(() => {
    const all = repos.weighIns.all();
    const summary = summarizeProgress({ weighIns: all, goalKg: repos.settings.getGoalKg(), today });
    return { saved: all.find((w) => w.date === today) ?? null, last: all.at(-1) ?? null, trendKg: summary.trendKg };
  }, [repos, today, version]);
  const [kg, setKg] = useState(scale.saved?.kg ?? scale.last?.kg ?? START_WEIGHT_KG);
  useEffect(() => { setKg(scale.saved?.kg ?? scale.last?.kg ?? START_WEIGHT_KG); }, [scale.saved?.kg, scale.last?.kg]);
  const weigh = () => { repos.weighIns.set({ date: today, kg }); haptic.set(); refresh(); };
  const weighed = scale.saved !== null;

  const start = (tplId: string | null) => {
    const tpl = tplId ? data.templates.find((x) => x.id === tplId) ?? null : null;
    const id = startWorkout(repos, tpl, today);
    refresh();
    router.push({ pathname: '/seance/[id]', params: { id } });
  };

  const dateTitle = formatDate(today).replace(/ \d{4}$/, '');
  const resume = elbow.until ? ` Reprise le ${formatDayShort(addDays(elbow.until, 1)).replace(/\.?$/, '.')}` : '';

  return (
    <Screen hero={<Hero glyph="sceau" kicker={weekdayName(today)} title={dateTitle} />}>
      {wd === 0 && (
        <Banner tone="accent" icon="stats-chart-outline">Dimanche : ton bilan de la semaine est prêt dans l’onglet Bilan.</Banner>
      )}

      {weighed ? (
        <Card onPress={() => router.push('/poids')}>
          <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Body bold>{formatNumber(scale.saved!.kg)} kg ce matin</Body>
              {details.show('chiffres') && scale.trendKg !== null && <Body muted>Moyenne sur 7 jours : {formatNumber(scale.trendKg)} kg</Body>}
            </View>
            <Ionicons name="chevron-forward" size={18} color={t.muted} />
          </Row>
        </Card>
      ) : (
        <Card>
          <Text style={[d.type.label, { color: t.accent }]}>Pesée du matin</Text>
          <Stepper label="Poids du matin" value={kg} onChange={setKg} step={0.1} unit="kg" min={30} />
          {details.show('explications') && <Body muted>À jeun, au réveil. On juge sur la moyenne de la semaine, jamais sur une pesée.</Body>}
          <Button label="Enregistrer la pesée" icon="scale-outline" onPress={weigh} />
        </Card>
      )}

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
                <Ionicons name="chevron-forward" size={18} color={t.muted} />
              </Row>
            </Card>
          );
        })
      ) : planned && paused ? (
        <Card tone="danger">
          <Text style={[d.type.label, { color: t.danger }]}>Séance coupée</Text>
          <Text style={[d.type.title, { color: t.text }]}>{planned.name}</Text>
          <Banner tone="danger" icon="bandage-outline">{elbow.message}{resume}</Banner>
          <Button label="La faire quand même" icon="play" variant="secondary" onPress={() => start(planned.id)} />
        </Card>
      ) : planned ? (
        <Card tone="accent">
          <Text style={[d.type.label, { color: t.accent }]}>Au programme</Text>
          <Text style={[d.type.title, { color: t.text }]}>{planned.name}</Text>
          {details.show('explications') && planned.note ? <Text style={[d.type.small, { color: t.muted }]}>{planned.note}</Text> : null}
          {details.show('listes') && (
            <View style={{ gap: 6 }}>
              {planned.exercises.map((te, i) => {
                const ex = data.catalog.get(te.exerciseId);
                if (!ex) return null;
                const prev = previousPerformances(data.workouts, ex.id, today);
                const base = te.lastKnown ?? data.baselines.get(ex.id);
                const g = suggestNext(ex, te, prev.length ? prev : base ? [base] : []);
                return (
                  <Row key={`${ex.id}-${i}`} style={{ flexWrap: 'nowrap', justifyContent: 'space-between', gap: 8 }}>
                    {te.superset ? <Keycap label={te.superset} /> : null}
                    <Text testID={LIST_ITEM} style={[d.type.body, { color: t.text, flex: 1 }]} numberOfLines={1}>{ex.name}</Text>
                    <Text testID={LIST_ITEM} style={[d.type.number, { color: g.advice === 'monter' ? t.success : g.advice === 'baisser' ? t.danger : t.muted, fontSize: 13 }]}>
                      {planLine(ex, te, g)}{g.advice === 'monter' ? ' ▲' : g.advice === 'baisser' ? ' ▼' : ''}
                    </Text>
                  </Row>
                );
              })}
            </View>
          )}
          {weighed ? (
            <Pulse>
              <Button label="Démarrer la séance" icon="play" onPress={() => start(planned.id)} />
            </Pulse>
          ) : (
            <Button label="Démarrer la séance" icon="play" variant="secondary" onPress={() => start(planned.id)} />
          )}
        </Card>
      ) : (
        <Card>
          <Text style={[d.type.label, { color: t.muted }]}>Jour de repos</Text>
          {next && <Body muted>Prochaine séance : {next.tpl.name}, {next.inDays === 1 ? 'demain' : WEEKDAYS[(wd + next.inDays) % 7]!.toLowerCase()}.</Body>}
          <Button label="Séance libre" icon="flash-outline" variant="secondary" onPress={() => start(null)} />
        </Card>
      )}

      <View style={{ gap: 8 }}>
        <Text style={[d.type.label, { color: t.muted }]}>Semaine : {week.sessions.done}/{week.sessions.planned} séances</Text>
        <Segments total={Math.max(week.sessions.planned, week.sessions.done)} filled={week.sessions.done} color={t.accent} label={`${week.sessions.done} séances sur ${week.sessions.planned}`} />
      </View>
      {details.show('chiffres') && (
        <Card onPress={() => router.push('/bilan')}>
          <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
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
            <Ionicons name="chevron-forward" size={18} color={t.muted} />
          </Row>
        </Card>
      )}

      <DetailsButton open={details.open} hidden={details.hidden} onToggle={details.toggle} />
      <LinkRow icon="settings-outline" label="Réglages" hint="Apparence et détails affichés" onPress={() => router.push('/reglages')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  kpi: { alignItems: 'flex-start', gap: 2 },
});
