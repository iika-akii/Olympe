/**
 * Séance en cours (ou à corriger) : exercice par exercice, la suggestion selon la méthode de la ligne
 * (top set + back-offs, double progression, séries max, palier de grip), la saisie série par série,
 * le minuteur de repos propre à chaque exercice, les records. Chaque série validée est enregistrée tout de suite.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  DEFAULT_REST_SEC, addDays, formatDayLong, formatNumber, nextSetTarget, previousPerformances, setScore, setsVolume, suggestNext, templateVolume,
  type Advice, type Exercise, type LoggedSet, type SetPerf, type SetRole, type TemplateExercise, type Workout,
} from '@kcal0/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { haptic, useFx } from '../../components/fx';
import { ScreenRune } from '../../components/Hero';
import { MuscleMap } from '../../components/MuscleMap';
import { RestTimer, StepBox, methodLabel, restLabel, roleLabel, schemeLabel, shortSet } from '../../components/training';
import { Banner, Body, Button, Card, Keycap, Row, SectionTitle, Segments, type IconName, type Tone } from '../../components/ui';
import { useData } from '../../data/store';
import { confirmAction } from '../../data/confirm';
import { sessionRune, useTraining } from '../../data/training';
import { useDirection, useTheme } from '../../theme';

const ADVICE: Record<Advice, { tone: Tone; icon: IconName }> = {
  premiere: { tone: 'info', icon: 'flag-outline' },
  monter: { tone: 'success', icon: 'arrow-up' },
  maintenir: { tone: 'info', icon: 'locate' },
  consolider: { tone: 'info', icon: 'pause' },
  baisser: { tone: 'danger', icon: 'arrow-down' },
};

const validateLabel = (role: SetRole, n: number) => (role === 'top' ? 'Valider le top set' : role === 'backoff' ? `Valider le back-off ${n - 1}` : `Valider la série ${n}`);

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
      items.push({ te: { exerciseId: exId, sets: Math.max(3, logged.length), repMin: 8, repMax: 12, progression: { method: 'double' } }, ex, logged, extra: true });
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
    // Repos de la ligne de programme (après le duo pour un superset).
    const restSec = item.te.restSec ?? DEFAULT_REST_SEC;
    if (!partnerPending) setRest({ until: Date.now() + restSec * 1000, total: restSec });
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
        <Row style={{ flexWrap: 'nowrap', gap: 12, alignItems: 'center' }}>
        <View style={{ flex: 1, gap: 4 }}>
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
          <ScreenRune name={sessionRune(workout.name, workout.templateId)} size={84} />
        </Row>
        <Segments total={Math.min(plannedSets, 40)} filled={Math.round((doneSets / Math.max(1, plannedSets)) * Math.min(plannedSets, 40))} color={t.accent} label={`${doneSets} séries sur ${plannedSets}`} />

        {template?.note ? <Banner tone="info" icon="information-circle-outline">{template.note}</Banner> : null}

        {plan.map((item, i) => (
          <ExerciseBlock
            key={`${item.ex.id}-${i}`}
            item={item}
            active={i === plan.findIndex((p) => p.logged.length < p.te.sets)}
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

        <SectionTitle>Muscles travaillés</SectionTitle>
        <Card>
          <Text style={[d.type.label, { color: t.muted }]}>{doneSets > 0 ? 'Séries effectives faites' : 'Prévu : séries effectives de la séance'}</Text>
          <MuscleMap scale="seance" volume={doneSets > 0 ? setsVolume(workout.sets, data.catalog) : templateVolume(plan.map((p) => p.te), data.catalog)} />
        </Card>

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

function ExerciseBlock({ item, active, workout, history, onValidate, onUndo }: {
  item: PlanItem; active: boolean; workout: Workout; history: SetPerf[][];
  onValidate: (s: LoggedSet) => void; onUndo: () => void;
}) {
  const t = useTheme();
  const d = useDirection();
  const { te, ex, logged } = item;
  const suggestion = suggestNext(ex, te, history);
  const next = logged.length;
  const target = nextSetTarget(ex, te, suggestion, logged);
  const defaultLoad = target.loadKg;
  const defaultReps = target.reps;
  const [load, setLoad] = useState(defaultLoad);
  const [reps, setReps] = useState(defaultReps);
  const [repsOther, setRepsOther] = useState(defaultReps);
  // Après chaque série, la cible de la suivante se recale (le back-off sur le top set réellement fait).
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
  // L'exercice en cours en rehaut, les terminés en réussite, les autres neutres.
  const tone = allDone ? 'success' : active ? 'accent' : undefined;
  const advice = ADVICE[suggestion.advice];
  const roleAt = (i: number): SetRole => suggestion.sets[i]?.role ?? (te.progression?.method === 'top-backoff' ? (i === 0 ? 'top' : 'backoff') : 'serie');
  const objective = suggestion.sets.map((x) => `${x.loadKg ? `${formatNumber(x.loadKg)}×` : ''}${x.reps}${ex.measure === 'secondes' ? ' s' : ''}`).join(' · ');

  return (
    <Card tone={tone}>
      <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: 4 }}>
          {te.superset ? (
            <Row style={{ gap: 6 }}>
              <Keycap label={te.superset} tone="accent" />
              <Text style={[d.type.badge, { color: t.muted }]}>Superset</Text>
            </Row>
          ) : null}
          <Pressable accessibilityRole="link" onPress={() => router.push({ pathname: '/exercice/[id]', params: { id: ex.id } })}>
            <Text style={[d.type.heading, { color: allDone ? t.muted : t.text }]}>{ex.name}</Text>
          </Pressable>
          <Text style={[d.type.label, { color: t.muted }]}>{schemeLabel(ex, te)}</Text>
          <Text style={[d.type.small, { color: t.muted }]}>{methodLabel(te)} · repos {restLabel(te.restSec ?? DEFAULT_REST_SEC)}</Text>
        </View>
        {allDone && <Ionicons name="checkmark-circle" size={26} color={t.success} accessibilityLabel="Exercice terminé" />}
      </Row>

      {te.note ? (
        <Row style={{ flexWrap: 'nowrap', gap: 6, alignItems: 'flex-start' }}>
          <Ionicons name="information-circle-outline" size={16} color={t.muted} style={{ marginTop: 1 }} />
          <Text style={[d.type.small, { color: t.muted, flex: 1 }]}>{te.note}</Text>
        </Row>
      ) : null}

      {!allDone && <Banner tone={advice.tone} icon={advice.icon}>{suggestion.message}</Banner>}
      {!allDone && suggestion.note ? <Banner tone="muted" icon="trending-down-outline">{suggestion.note}</Banner> : null}
      {!allDone && <Text style={[d.type.number, { color: t.muted, fontSize: 13 }]}>Objectif : {objective}</Text>}
      {history[0] && history[0].length > 0 && (
        <Text style={[d.type.small, { color: t.muted }]}>Dernière fois : {history[0].map((s) => shortSet(s, ex)).join(' · ')}</Text>
      )}

      {logged.map((s, i) => (
        <View key={i} style={[styles.doneRow, { borderColor: t.border }]}>
          <Text style={[d.type.label, { color: t.muted, width: 92 }]}>{roleLabel(roleAt(i), i, i)}</Text>
          <Text style={[d.type.number, { color: t.text, flex: 1, fontSize: 18 }]}>{shortSet(s, ex)}</Text>
          <Ionicons name="checkmark" size={18} color={t.success} accessibilityLabel="Validée" />
        </View>
      ))}

      {!allDone && (
        <View style={{ gap: 10 }}>
          <Text style={[d.type.label, { color: t.accent }]}>{roleLabel(target.role, next, next)}</Text>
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
            label={validateLabel(target.role, next + 1)}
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
  doneRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  pickRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
});
