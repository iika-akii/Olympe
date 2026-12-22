/**
 * Séance en cours (ou à corriger) — « quelle série maintenant ? » : seul l'exercice en cours est déplié
 * (nom, étiquette de progression, cible de la série suivante, saisie, « Valider ») ; les autres sont des lignes
 * courtes (nom, séries faites, coche) qu'un appui déplie. Chaque série validée est enregistrée tout de suite.
 * Au choix (Réglages ou « Plus ») : la phrase de conseil, la méthode et le repos, la consigne de l'exercice,
 * l'objectif série par série, « dernière fois » ; « Plus » ouvre aussi le changement de date et l'ajout d'un exercice.
 * Jamais caché : minuteur de repos, « Annuler la dernière série », « Terminer la séance », la suppression
 * (avec confirmation), la consigne de la séance, la carte des muscles (en bas).
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  DEFAULT_REST_SEC, addDays, formatDayLong, formatNumber, nextSetTarget, previousPerformances, setScore, setsVolume, suggestNext, templateVolume,
  type Advice, type Exercise, type LoggedSet, type SetPerf, type SetRole, type Suggestion, type TemplateExercise, type Workout,
} from '@kcal0/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DetailsButton, IconButton, ListRow, LIST_ITEM } from '../../components/Details';
import { haptic, useFx } from '../../components/fx';
import { ScreenRune } from '../../components/Hero';
import { MuscleMap } from '../../components/MuscleMap';
import { RestTimer, StepBox, methodLabel, restLabel, roleLabel, schemeLabel, shortSet } from '../../components/training';
import { Banner, Body, Button, Card, Keycap, Row, SectionTitle, Segments, type IconName, type Tone } from '../../components/ui';
import { useViewDetails } from '../../data/details';
import { useData } from '../../data/store';
import { confirmAction } from '../../data/confirm';
import { sessionRune, useTraining } from '../../data/training';
import { TOUCH, useDirection, useTheme } from '../../theme';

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
  const details = useViewDetails(['explications', 'chiffres']);
  const workout = useMemo(() => repos.training.workout(id), [repos, id, version]);
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [picking, setPicking] = useState(false);
  const [rest, setRest] = useState<{ until: number; total: number } | null>(null);
  /** Exercice déplié à la main ; null : celui en cours (le premier qui n'est pas fini). */
  const [chosen, setChosen] = useState<string | null>(null);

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
  const keyOf = (p: PlanItem) => p.ex.id;
  const active = plan.find((p) => p.logged.length < p.te.sets) ?? null;
  const openKey = chosen !== null && plan.some((p) => keyOf(p) === chosen) ? chosen : active ? keyOf(active) : null;
  const allDone = active === null && doneSets > 0;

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
    const partner = partners.find((p) => p.logged.length < count && p.logged.length < p.te.sets);
    if (partner) setChosen(keyOf(partner));
    // Exercice fini : on déplie le suivant.
    else if (count >= item.te.sets && item.logged.length < item.te.sets) setChosen(null);
    // Repos de la ligne de programme (après le duo pour un superset).
    const restSec = item.te.restSec ?? DEFAULT_REST_SEC;
    if (!partner) setRest({ until: Date.now() + restSec * 1000, total: restSec });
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

  const history = (item: PlanItem): SetPerf[][] => {
    const prev = previousPerformances(data.workouts, item.ex.id, workout.date, workout.id);
    const base = item.te.lastKnown ?? data.baselines.get(item.ex.id);
    return prev.length > 0 ? prev : base ? [base] : [];
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={[styles.screen, { paddingBottom: rest ? 140 : 56 }]} keyboardShouldPersistTaps="handled">
        <Row style={{ flexWrap: 'nowrap', gap: 12, alignItems: 'center' }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[d.type.label, { color: t.accent }]}>{doneSets} / {plannedSets} séries</Text>
            <Text accessibilityRole="header" style={[d.type.title, { color: t.text }]}>{workout.name}</Text>
            <Text style={[d.type.body, { color: t.muted }]}>{formatDayLong(workout.date)}</Text>
          </View>
          <ScreenRune name={sessionRune(workout.name, workout.templateId)} size={84} />
        </Row>
        <Segments total={Math.min(plannedSets, 40)} filled={Math.round((doneSets / Math.max(1, plannedSets)) * Math.min(plannedSets, 40))} color={t.accent} label={`${doneSets} séries sur ${plannedSets}`} />

        {template?.note ? <Text style={[d.type.small, { color: t.muted }]}>{template.note}</Text> : null}

        <View style={{ gap: 8 }}>
          {plan.map((item) => (keyOf(item) === openKey ? (
            <ExerciseBlock
              key={keyOf(item)}
              item={item}
              workout={workout}
              history={history(item)}
              show={details.show}
              onValidate={(set) => validate(item, set)}
              onUndo={() => undo(item)}
            />
          ) : (
            <ExerciseRow key={keyOf(item)} item={item} onOpen={() => setChosen(keyOf(item))} />
          )))}
        </View>

        <SectionTitle>Muscles travaillés</SectionTitle>
        <Card>
          {details.show('explications') && <Text style={[d.type.label, { color: t.muted }]}>{doneSets > 0 ? 'Séries effectives faites' : 'Prévu : séries effectives de la séance'}</Text>}
          <MuscleMap scale="seance" volume={doneSets > 0 ? setsVolume(workout.sets, data.catalog) : templateVolume(plan.map((p) => p.te), data.catalog)} />
        </Card>

        <Button label="Terminer la séance" icon="flag" variant={allDone ? 'primary' : 'secondary'} onPress={finish} />
        <Button label="Supprimer la séance" icon="trash-outline" variant="danger" onPress={remove} />

        <DetailsButton open={details.open} onToggle={details.toggle} labels={['Plus', 'Moins']} />
        {details.open && (
          <Card>
            <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
              <IconButton icon="chevron-back" label="Jour précédent" color={t.accent} onPress={() => save({ ...workout, date: addDays(workout.date, -1) })} />
              <Text style={[d.type.strong, { color: t.text, flex: 1, textAlign: 'center' }]}>Date : {formatDayLong(workout.date)}</Text>
              <IconButton icon="chevron-forward" label="Jour suivant" color={t.accent} onPress={() => save({ ...workout, date: addDays(workout.date, 1) })} />
            </Row>
            {picking ? (
              <>
                <Text style={[d.type.heading, { color: t.text }]}>Ajouter un exercice</Text>
                {data.exercises.filter((e) => !plan.some((p) => p.ex.id === e.id)).map((e, i) => (
                  <ListRow key={e.id} first={i === 0} label={`Ajouter ${e.name}`} onPress={() => { setExtraIds((x) => [...x, e.id]); setChosen(e.id); setPicking(false); }}>
                    <Body style={{ flex: 1 }}>{e.name}</Body>
                    <Ionicons name="add" size={18} color={t.accent} />
                  </ListRow>
                ))}
                <Button label="Annuler" variant="secondary" onPress={() => setPicking(false)} />
              </>
            ) : (
              <Button label="Ajouter un exercice" icon="add" variant="secondary" onPress={() => setPicking(true)} />
            )}
          </Card>
        )}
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

/** Exercice replié : nom, séries faites sur prévues, coche quand c'est fini. Un appui le déplie. */
function ExerciseRow({ item, onOpen }: { item: PlanItem; onOpen: () => void }) {
  const t = useTheme();
  const d = useDirection();
  const { te, ex, logged } = item;
  const done = logged.length >= te.sets;
  return (
    <View style={[styles.collapsed, { borderColor: t.border, backgroundColor: t.card, borderRadius: d.shape.sm }]}>
      <ListRow first label={`${ex.name} : ${logged.length} séries sur ${te.sets}${done ? ', terminé' : ''}. Déplier`} onPress={onOpen} style={{ paddingHorizontal: 12 }}>
        {te.superset ? <Keycap label={te.superset} tone="accent" /> : null}
        <Text numberOfLines={1} style={[d.type.strong, { color: done ? t.muted : t.text, flex: 1 }]}>{ex.name}</Text>
        <Text style={[d.type.number, { color: t.muted, fontSize: 14 }]}>{logged.length}/{te.sets}</Text>
        {done ? <Ionicons name="checkmark-circle" size={20} color={t.success} /> : <Ionicons name="chevron-down" size={18} color={t.muted} />}
      </ListRow>
    </View>
  );
}

/** Écart de charge proposé par rapport à la dernière fois : ▲ « +2,5 kg », ▼ « −2,5 kg », « = ». */
function AdviceTag({ s, history }: { s: Suggestion; history: SetPerf[][] }) {
  const t = useTheme();
  const d = useDirection();
  if (s.advice === 'premiere') return null;
  const before = history[0] && history[0].length > 0 ? Math.max(...history[0].map((x) => x.loadKg)) : null;
  const delta = s.loadKg !== null && before !== null ? Math.round((s.loadKg - before) * 100) / 100 : 0;
  const up = s.advice === 'monter';
  const down = s.advice === 'baisser';
  const color = up ? t.success : down ? t.danger : t.muted;
  const label = up ? (delta > 0 ? `▲ +${formatNumber(delta)} kg` : '▲ Monter') : down ? (delta < 0 ? `▼ −${formatNumber(-delta)} kg` : '▼ Baisser') : '= Garde';
  const a11y = up ? `Monter${delta > 0 ? ` de ${formatNumber(delta)} kilos` : ''}` : down ? `Baisser${delta < 0 ? ` de ${formatNumber(-delta)} kilos` : ''}` : 'Garder la charge';
  return (
    <View accessible accessibilityLabel={a11y} style={[styles.tag, { borderColor: color, borderRadius: d.shape.sm }]}>
      <Text style={[d.type.badge, { color }]}>{label}</Text>
    </View>
  );
}

function ExerciseBlock({ item, workout, history, show, onValidate, onUndo }: {
  item: PlanItem; workout: Workout; history: SetPerf[][]; show: (k: 'explications' | 'chiffres') => boolean;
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
  const advice = ADVICE[suggestion.advice];
  const roleAt = (i: number): SetRole => suggestion.sets[i]?.role ?? (te.progression?.method === 'top-backoff' ? (i === 0 ? 'top' : 'backoff') : 'serie');
  const objective = suggestion.sets.map((x) => `${x.loadKg ? `${formatNumber(x.loadKg)}×` : ''}${x.reps}${ex.measure === 'secondes' ? ' s' : ''}`).join(' · ');
  const cible = shortSet({ loadKg: target.loadKg, reps: target.reps }, ex);

  return (
    <Card tone={allDone ? 'success' : 'accent'}>
      <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        {te.superset ? <Keycap label={te.superset} tone="accent" /> : null}
        <Pressable accessibilityRole="link" accessibilityHint="Ouvre la fiche de l’exercice" onPress={() => router.push({ pathname: '/exercice/[id]', params: { id: ex.id } })} style={styles.nameLink}>
          <Text style={[d.type.heading, { color: allDone ? t.muted : t.text }]}>{ex.name}</Text>
        </Pressable>
        {allDone ? <Ionicons name="checkmark-circle" size={26} color={t.success} accessibilityLabel="Exercice terminé" /> : <AdviceTag s={suggestion} history={history} />}
      </Row>

      {show('chiffres') && <Text style={[d.type.label, { color: t.muted }]}>{schemeLabel(ex, te)}</Text>}
      {show('explications') && <Text style={[d.type.small, { color: t.muted }]}>{methodLabel(te)} · repos {restLabel(te.restSec ?? DEFAULT_REST_SEC)}</Text>}
      {show('explications') && te.note ? (
        <Row style={{ flexWrap: 'nowrap', gap: 6, alignItems: 'flex-start' }}>
          <Ionicons name="information-circle-outline" size={16} color={t.muted} style={{ marginTop: 1 }} />
          <Text style={[d.type.small, { color: t.muted, flex: 1 }]}>{te.note}</Text>
        </Row>
      ) : null}
      {show('explications') && !allDone && <Banner tone={advice.tone} icon={advice.icon}>{suggestion.message}</Banner>}
      {show('explications') && !allDone && suggestion.note ? <Banner tone="muted" icon="trending-down-outline">{suggestion.note}</Banner> : null}
      {show('chiffres') && !allDone && <Text style={[d.type.number, { color: t.muted, fontSize: 13 }]}>Objectif : {objective}</Text>}
      {show('chiffres') && history[0] && history[0].length > 0 && (
        <Text style={[d.type.small, { color: t.muted }]}>Dernière fois : {history[0].map((s) => shortSet(s, ex)).join(' · ')}</Text>
      )}

      {logged.map((s, i) => (
        <View key={i} testID={LIST_ITEM} style={[styles.doneRow, { borderColor: t.border }]}>
          <Text style={[d.type.label, { color: t.muted, width: 92 }]}>{roleLabel(roleAt(i), i, i)}</Text>
          <Text style={[d.type.number, { color: t.text, flex: 1, fontSize: 18 }]}>{shortSet(s, ex)}</Text>
          <Ionicons name="checkmark" size={18} color={t.success} accessibilityLabel="Validée" />
        </View>
      ))}

      {!allDone && (
        <View style={{ gap: 10 }}>
          <Text style={[d.type.label, { color: t.accent }]}>{roleLabel(target.role, next, next)} · {cible}</Text>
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
        <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
          <Pressable accessibilityRole="button" onPress={onUndo} style={styles.textButton}>
            <Text style={[d.type.label, { color: t.muted }]}>Annuler la dernière série</Text>
          </Pressable>
          {allDone && (
            <Pressable accessibilityRole="button" accessibilityLabel="Ajouter une série" onPress={() => onValidate({ ...logged.at(-1)! })} style={styles.textButton}>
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
  collapsed: { borderWidth: 1, overflow: 'hidden' },
  nameLink: { flex: 1, minHeight: TOUCH, justifyContent: 'center' },
  tag: { borderWidth: 1, paddingHorizontal: 8, paddingVertical: 4 },
  doneRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  textButton: { minHeight: TOUCH, justifyContent: 'center', paddingHorizontal: 4 },
});
