/**
 * Séance en cours (ou à corriger) : exercice par exercice, la suggestion de double progression,
 * la saisie série par série, le minuteur de repos, les records. Chaque série validée est enregistrée tout de suite.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  addDays, formatDayLong, formatNumber, previousPerformances, setScore, suggestNext,
  type Exercise, type LoggedSet, type SetPerf, type TemplateExercise, type Workout,
} from '@olympe/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { haptic, useFx } from '../../components/fx';
import { RestTimer, StepBox, shortSet } from '../../components/training';
import { Body, Button, Card, Row, SectionTitle } from '../../components/ui';
import { useData } from '../../data/store';
import { confirmAction } from '../../data/confirm';
import { useTraining } from '../../data/training';
import { useDirection, useTheme } from '../../theme';

const REST_SECONDS = 120; // §8 : repos de 2 min, chronométrés

interface PlanItem { te: TemplateExercise; ex: Exercise; logged: LoggedSet[]; extra: boolean }

export default function Seance() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { repos, version, refresh } = useData();
  const data = useTraining();
  const fx = useFx();
  const t = useTheme();
  const d = useDirection();
  const workout = useMemo(() => repos.training.workout(id), [repos, id, version]);
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [picking, setPicking] = useState(false);
  const [rest, setRest] = useState<{ until: number; total: number } | null>(null);

  const template = workout?.templateId ? data.templates.find((x) => x.id === workout.templateId) ?? null : null;
  const plan = useMemo<PlanItem[]>(() => {
    if (!workout) return [];
    const items: PlanItem[] = [];
    for (const te of template?.exercises ?? []) {
      const ex = data.catalog.get(te.exerciseId);
      if (ex) items.push({ te, ex, logged: workout.sets.filter((s) => s.exerciseId === ex.id), extra: false });
    }
    const adHoc = [...new Set([...workout.sets.map((s) => s.exerciseId), ...extraIds])].filter((x) => !items.some((i) => i.ex.id === x));
    for (const exId of adHoc) {
      const ex = data.catalog.get(exId);
      if (!ex) continue;
      const logged = workout.sets.filter((s) => s.exerciseId === exId);
      items.push({ te: { exerciseId: exId, sets: Math.max(3, logged.length), repMin: 8, repMax: 12 }, ex, logged, extra: true });
    }
    return items;
  }, [workout, template, data.catalog, extraIds]);

  if (!workout) {
    return <View style={{ flex: 1, backgroundColor: t.bg, padding: 16 }}><Body muted>Cette séance n’existe plus.</Body></View>;
  }

  const save = (w: Workout) => { repos.training.saveWorkout(w); refresh(); };
  const doneSets = workout.sets.length;
  const plannedSets = plan.reduce((s, p) => s + Math.max(p.te.sets, p.logged.length), 0);

  const validate = (item: PlanItem, set: LoggedSet) => {
    const others = data.workouts.filter((w) => w.id !== workout.id && w.date <= workout.date);
    const prior = Math.max(
      0,
      ...others.flatMap((w) => w.sets.filter((s) => s.exerciseId === item.ex.id)).map((s) => setScore(s, item.ex)),
      ...item.logged.map((s) => setScore(s, item.ex)),
      ...(data.baselines.get(item.ex.id) ?? []).map((s) => setScore(s, item.ex)),
    );
    save({ ...workout, sets: [...workout.sets, set] });
    const score = setScore(set, item.ex);
    if (prior > 0 && score > prior) {
      fx.record(item.ex.name, item.ex.measure === 'secondes' || set.loadKg <= 0 ? shortSet(set, item.ex) : `${shortSet(set)} · ${formatNumber(score)} kg estimés`);
    } else {
      haptic.set();
    }
    // Superset : on enchaîne sur l'exercice associé avant de souffler.
    const partners = item.te.superset ? plan.filter((p) => p !== item && p.te.superset === item.te.superset) : [];
    const count = item.logged.length + 1;
    const partnerPending = partners.some((p) => p.logged.length < count && p.logged.length < p.te.sets);
    if (!partnerPending) setRest({ until: Date.now() + REST_SECONDS * 1000, total: REST_SECONDS });
  };

  const undo = (item: PlanItem) => {
    const idx = workout.sets.map((s) => s.exerciseId).lastIndexOf(item.ex.id);
    if (idx < 0) return;
    save({ ...workout, sets: workout.sets.filter((_, i) => i !== idx) });
  };

  const finish = () => {
    if (doneSets === 0) {
      repos.training.removeWorkout(workout.id);
      refresh();
      router.back();
      return;
    }
    fx.done(workout.name, `${doneSets} série${doneSets > 1 ? 's' : ''}`);
    router.back();
  };

  const remove = () => confirmAction('Supprimer cette séance et toutes ses séries ?', () => {
    repos.training.removeWorkout(workout.id);
    refresh();
    router.back();
  });

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={[styles.screen, { paddingBottom: rest ? 140 : 56 }]} keyboardShouldPersistTaps="handled">
        <View style={{ gap: 4 }}>
          <Text style={[d.type.label, { color: t.accent }]}>{doneSets} / {plannedSets} séries</Text>
          <Text accessibilityRole="header" style={[d.type.title, { color: t.text }]}>{workout.name}</Text>
          <Row style={{ flexWrap: 'nowrap', gap: 4 }}>
            <Pressable accessibilityRole="button" accessibilityLabel="Jour précédent" hitSlop={8} onPress={() => save({ ...workout, date: addDays(workout.date, -1) })}>
              <Ionicons name="chevron-back" size={18} color={t.muted} />
            </Pressable>
            <Text style={[d.type.body, { color: t.muted }]}>{formatDayLong(workout.date)}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Jour suivant" hitSlop={8} onPress={() => save({ ...workout, date: addDays(workout.date, 1) })}>
              <Ionicons name="chevron-forward" size={18} color={t.muted} />
            </Pressable>
          </Row>
        </View>

        {plan.map((item, i) => (
          <ExerciseBlock
            key={`${item.ex.id}-${i}`}
            item={item}
            workout={workout}
            history={(() => {
              const prev = previousPerformances(data.workouts, item.ex.id, workout.date, workout.id);
              const base = item.te.lastKnown ?? data.baselines.get(item.ex.id);
              return prev.length > 0 ? prev : base ? [base] : [];
            })()}
            onValidate={(set) => validate(item, set)}
            onUndo={() => undo(item)}
          />
        ))}

        {picking ? (
          <Card>
            <Text style={[d.type.heading, { color: t.text }]}>Ajouter un exercice</Text>
            {data.exercises.filter((e) => !plan.some((p) => p.ex.id === e.id)).map((e) => (
              <Pressable key={e.id} accessibilityRole="button" onPress={() => { setExtraIds((x) => [...x, e.id]); setPicking(false); }} style={({ pressed }) => [styles.pickRow, { borderBottomColor: t.border }, pressed && { backgroundColor: t.raised }]}>
                <Body>{e.name}</Body>
                <Ionicons name="add" size={18} color={t.accent} />
              </Pressable>
            ))}
            <Button label="Annuler" variant="secondary" onPress={() => setPicking(false)} />
          </Card>
        ) : (
          <Button label="Ajouter un exercice" icon="add" variant="secondary" onPress={() => setPicking(true)} />
        )}

        <SectionTitle>Fin de séance</SectionTitle>
        <Button label="Terminer la séance" icon="flag" onPress={finish} />
        <Button label="Supprimer la séance" icon="trash-outline" variant="danger" onPress={remove} />
      </ScrollView>
      {rest && (
        <RestTimer
          until={rest.until}
          total={rest.total}
          onAdd={() => setRest((r) => (r ? { until: r.until + 30_000, total: r.total + 30 } : r))}
          onSkip={() => setRest(null)}
        />
      )}
    </View>
  );
}

function ExerciseBlock({ item, workout, history, onValidate, onUndo }: {
  item: PlanItem; workout: Workout; history: SetPerf[][];
  onValidate: (s: LoggedSet) => void; onUndo: () => void;
}) {
  const t = useTheme();
  const d = useDirection();
  const { te, ex, logged } = item;
  const suggestion = suggestNext(ex, te, history);
  const next = logged.length;
  const lastHere = logged.at(-1);
  const defaultLoad = lastHere?.loadKg ?? suggestion.loadKg ?? history[0]?.[0]?.loadKg ?? 0;
  const defaultReps = suggestion.targetReps[next] ?? suggestion.targetReps.at(-1) ?? te.repMin;
  const [load, setLoad] = useState(defaultLoad);
  const [reps, setReps] = useState(defaultReps);
  const [repsOther, setRepsOther] = useState(defaultReps);
  // Après chaque série, la cible de la suivante se recale.
  const key = `${workout.id}-${ex.id}-${next}`;
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    setLoad(defaultLoad);
    setReps(defaultReps);
    setRepsOther(defaultReps);
  }
  const allDone = next >= te.sets;
  const unit = ex.measure === 'secondes' ? 'Secondes' : 'Reps';
  const step = ex.loadStepKg > 0 ? ex.loadStepKg : 1;
  const tone = allDone ? undefined : 'accent';

  return (
    <Card tone={tone}>
      <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: 2 }}>
          {te.superset ? <Text style={[d.type.badge, { color: t.accent }]}>Superset {te.superset}</Text> : null}
          <Pressable accessibilityRole="link" onPress={() => router.push({ pathname: '/exercice/[id]', params: { id: ex.id } })}>
            <Text style={[d.type.heading, { color: allDone ? t.muted : t.text }]}>{ex.name}</Text>
          </Pressable>
          <Text style={[d.type.label, { color: t.muted }]}>
            {te.sets} × {te.repMin === te.repMax ? te.repMin : `${te.repMin}-${te.repMax}`}{ex.measure === 'secondes' ? ' s' : ''}{te.toFailure ? ' · jusqu’à l’échec' : ''}{ex.unilateral ? ' · par côté' : ''}
          </Text>
        </View>
        {allDone && <Ionicons name="checkmark-circle" size={26} color={t.success} />}
      </Row>

      {!allDone && (
        <View style={[styles.advice, { backgroundColor: t.accentSoft }]}>
          <Ionicons name={suggestion.advice === 'monter' ? 'arrow-up' : suggestion.advice === 'baisser' ? 'arrow-down' : 'locate'} size={16} color={t.accentDeep} />
          <Text style={[d.type.small, { color: t.accentDeep, flex: 1 }]}>{suggestion.message}</Text>
        </View>
      )}
      {history[0] && history[0].length > 0 && (
        <Text style={[d.type.small, { color: t.muted }]}>Dernière fois : {history[0].map((s) => shortSet(s, ex)).join(' · ')}</Text>
      )}

      {logged.map((s, i) => (
        <View key={i} style={[styles.doneRow, { borderColor: t.border }]}>
          <Text style={[d.type.label, { color: t.muted, width: 64 }]}>Série {i + 1}</Text>
          <Text style={[d.type.number, { color: t.text, flex: 1, fontSize: 18 }]}>{shortSet(s, ex)}</Text>
          <Ionicons name="checkmark" size={18} color={t.success} />
        </View>
      ))}

      {!allDone && (
        <View style={{ gap: 10 }}>
          <Text style={[d.type.label, { color: t.accent }]}>Série {next + 1}</Text>
          {/* Unilatéral : la charge sur sa ligne, les deux côtés en dessous (trois cases ne tiennent pas en largeur). */}
          {ex.unilateral && (ex.loadStepKg > 0 || load > 0) && (
            <StepBox label="Charge" unit="kg" value={load} onChange={setLoad} step={step} decimals={2} />
          )}
          <Row style={{ flexWrap: 'nowrap', gap: 8 }}>
            {!ex.unilateral && (ex.loadStepKg > 0 || load > 0) ? <StepBox label="Charge" unit="kg" value={load} onChange={setLoad} step={step} decimals={2} /> : null}
            <StepBox label={ex.unilateral ? `${unit} gauche` : unit} value={reps} onChange={setReps} step={1} />
            {ex.unilateral && <StepBox label={`${unit} droite`} value={repsOther} onChange={setRepsOther} step={1} />}
          </Row>
          <Button
            label={`Valider la série ${next + 1}`}
            icon="checkmark"
            onPress={() => onValidate(ex.unilateral ? { exerciseId: ex.id, loadKg: load, reps, repsOther } : { exerciseId: ex.id, loadKg: load, reps })}
          />
        </View>
      )}
      {logged.length > 0 && (
        <Row style={{ justifyContent: 'space-between' }}>
          <Pressable accessibilityRole="button" onPress={onUndo} hitSlop={8}>
            <Text style={[d.type.label, { color: t.muted }]}>Annuler la dernière série</Text>
          </Pressable>
          {allDone && (
            <Pressable accessibilityRole="button" onPress={() => onValidate({ ...logged.at(-1)! })} hitSlop={8}>
              <Text style={[d.type.label, { color: t.accent }]}>+ Série</Text>
            </Pressable>
          )}
        </Row>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 16, gap: 14 },
  advice: { flexDirection: 'row', gap: 8, alignItems: 'center', paddingHorizontal: 10, paddingVertical: 8 },
  doneRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  pickRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
});
