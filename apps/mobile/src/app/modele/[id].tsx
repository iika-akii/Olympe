/**
 * Séance type : nom, jour, consignes, exercices (séries, fourchette, méthode de progression, back-offs,
 * palier de grip, repos, charge de départ, superset, ordre). Ajout, modification, suppression.
 * Les séances déjà faites ne changent pas.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { DEFAULT_REST_SEC, METHOD_LABELS, formatNumber, methodOf, type Exercise, type Progression, type ProgressionMethod, type SessionTemplate, type TemplateExercise } from '@kcal0/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ExerciseForm } from '../../components/ExerciseForm';
import { ScreenRune } from '../../components/Hero';
import { StepBox } from '../../components/training';
import { Body, Button, Card, Chip, Row, Screen, SectionTitle } from '../../components/ui';
import { confirmAction } from '../../data/confirm';
import { useData } from '../../data/store';
import { WEEKDAYS_SHORT, newId, sessionRune, useTraining } from '../../data/training';
import { useDirection, useTheme } from '../../theme';

const SUPERSETS = ['A', 'B', 'C'] as const;
const METHODS: ProgressionMethod[] = ['double', 'top-backoff', 'max', 'seuil'];

/** Réglages par défaut d'une méthode, à partir de la ligne actuelle. */
function defaultProgression(m: ProgressionMethod, e: TemplateExercise, ex: Exercise | undefined): Progression {
  const step = ex?.loadStepKg ?? 2.5;
  switch (m) {
    case 'top-backoff': return { method: 'top-backoff', backoff: { repMin: e.repMax, repMax: e.repMax + 2, pct: 0.9 } };
    case 'seuil': return { method: 'seuil', threshold: e.repMax, all: true, stepKg: step, action: step > 0 ? `+${formatNumber(step)} kg` : 'variante plus dure' };
    case 'max': return { method: 'max' };
    default: return { method: 'double' };
  }
}
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export default function Modele() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { repos, refresh } = useData();
  const data = useTraining();
  const t = useTheme();
  const d = useDirection();
  const isNew = id === 'nouveau';
  const [tpl, setTpl] = useState<SessionTemplate>(() => (isNew ? null : data.templates.find((x) => x.id === id)) ?? { id: newId('modele'), name: '', weekday: null, exercises: [] });
  const [picking, setPicking] = useState(false);
  const [creating, setCreating] = useState(false);
  const [filter, setFilter] = useState('');

  const patch = (i: number, p: Partial<TemplateExercise>) => setTpl((x) => ({ ...x, exercises: x.exercises.map((e, j) => (j === i ? { ...e, ...p } : e)) }));
  const move = (i: number, delta: number) => setTpl((x) => {
    const list = [...x.exercises];
    const j = i + delta;
    if (j < 0 || j >= list.length) return x;
    [list[i], list[j]] = [list[j]!, list[i]!];
    return { ...x, exercises: list };
  });
  const add = (ex: Exercise) => {
    setTpl((x) => ({ ...x, exercises: [...x.exercises, { exerciseId: ex.id, sets: 3, repMin: 8, repMax: 12, progression: { method: 'double' }, restSec: DEFAULT_REST_SEC }] }));
    setPicking(false);
    setCreating(false);
    setFilter('');
  };
  const save = () => {
    const note = tpl.note?.trim();
    repos.training.saveTemplate({ ...tpl, name: tpl.name.trim(), ...(note ? { note } : { note: undefined }) });
    refresh();
    router.back();
  };
  const remove = () => confirmAction(`Supprimer la séance « ${tpl.name} » ? Les séances déjà faites restent dans l’historique.`, () => {
    repos.training.removeTemplate(tpl.id);
    refresh();
    router.back();
  });

  const candidates = data.exercises.filter((e) => e.name.toLowerCase().includes(filter.trim().toLowerCase()));

  return (
    <Screen>
      <Row style={{ flexWrap: 'nowrap', gap: 12, alignItems: 'flex-end' }}>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={[d.type.label, { color: t.muted }]}>Nom de la séance</Text>
        <TextInput
          accessibilityLabel="Nom de la séance"
          value={tpl.name}
          onChangeText={(name) => setTpl((x) => ({ ...x, name }))}
          placeholder="Ex. : Upper C"
          placeholderTextColor={t.faint}
          style={[d.type.heading, { color: t.text, borderWidth: 1, borderColor: t.borderStrong, paddingHorizontal: 12, minHeight: 52 }]}
        />
      </View>
        <ScreenRune name={sessionRune(tpl.name, isNew ? null : tpl.id)} size={76} />
      </Row>
      <Text style={[d.type.label, { color: t.muted }]}>Jour</Text>
      <Row>
        {DAY_ORDER.map((wd) => <Chip key={wd} label={WEEKDAYS_SHORT[wd]!} selected={tpl.weekday === wd} onPress={() => setTpl((x) => ({ ...x, weekday: x.weekday === wd ? null : wd }))} />)}
        <Chip label="Libre" selected={tpl.weekday === null} onPress={() => setTpl((x) => ({ ...x, weekday: null }))} />
      </Row>
      <View style={{ gap: 4 }}>
        <Text style={[d.type.label, { color: t.muted }]}>Consignes</Text>
        <TextInput
          accessibilityLabel="Consignes de la séance"
          value={tpl.note ?? ''}
          onChangeText={(note) => setTpl((x) => ({ ...x, note }))}
          placeholder="Durée, sangles, cardio de fin…"
          placeholderTextColor={t.faint}
          multiline
          style={[d.type.body, { color: t.text, borderWidth: 1, borderColor: t.borderStrong, paddingHorizontal: 12, paddingVertical: 10, minHeight: 52 }]}
        />
      </View>

      <SectionTitle>Exercices</SectionTitle>
      {tpl.exercises.length === 0 && <Body muted>Aucun exercice pour l’instant.</Body>}
      {tpl.exercises.map((e, i) => {
        const ex = data.catalog.get(e.exerciseId);
        const method = methodOf(e);
        const p = e.progression;
        return (
          <Card key={`${e.exerciseId}-${i}`}>
            <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
              <Text style={[d.type.heading, { color: t.text, flex: 1 }]}>{ex?.name ?? e.exerciseId}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Monter" hitSlop={6} onPress={() => move(i, -1)} style={styles.icon}><Ionicons name="arrow-up" size={20} color={t.muted} /></Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Descendre" hitSlop={6} onPress={() => move(i, 1)} style={styles.icon}><Ionicons name="arrow-down" size={20} color={t.muted} /></Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Retirer l’exercice" hitSlop={6} onPress={() => setTpl((x) => ({ ...x, exercises: x.exercises.filter((_, j) => j !== i) }))} style={styles.icon}><Ionicons name="close" size={22} color={t.danger} /></Pressable>
            </Row>
            <Row style={{ flexWrap: 'nowrap', gap: 8 }}>
              <StepBox label="Séries" value={e.sets} onChange={(sets) => patch(i, { sets: Math.max(1, sets) })} step={1} min={1} />
              <StepBox label={method === 'top-backoff' ? 'Top min' : ex?.measure === 'secondes' ? 'Min (s)' : 'Reps min'} value={e.repMin} onChange={(repMin) => patch(i, { repMin, repMax: Math.max(repMin, e.repMax) })} step={1} min={1} />
              <StepBox label={method === 'top-backoff' ? 'Top max' : ex?.measure === 'secondes' ? 'Max (s)' : 'Reps max'} value={e.repMax} onChange={(repMax) => patch(i, { repMax, repMin: Math.min(repMax, e.repMin) })} step={1} min={1} />
            </Row>
            <Text style={[d.type.label, { color: t.muted }]}>Progression</Text>
            <Row>
              {METHODS.map((m) => <Chip key={m} label={METHOD_LABELS[m]} selected={method === m} onPress={() => patch(i, { progression: defaultProgression(m, e, ex) })} />)}
            </Row>
            {p?.method === 'top-backoff' && (
              <Row style={{ flexWrap: 'nowrap', gap: 8 }}>
                <StepBox label="Back-off min" value={p.backoff.repMin} onChange={(repMin) => patch(i, { progression: { ...p, backoff: { ...p.backoff, repMin, repMax: Math.max(repMin, p.backoff.repMax) } } })} step={1} min={1} />
                <StepBox label="Back-off max" value={p.backoff.repMax} onChange={(repMax) => patch(i, { progression: { ...p, backoff: { ...p.backoff, repMax, repMin: Math.min(repMax, p.backoff.repMin) } } })} step={1} min={1} />
              </Row>
            )}
            {p?.method === 'seuil' && (
              <>
                <Row style={{ flexWrap: 'nowrap', gap: 8 }}>
                  <StepBox label={ex?.measure === 'secondes' ? 'Seuil (s)' : 'Seuil (reps)'} value={p.threshold} onChange={(threshold) => patch(i, { progression: { ...p, threshold } })} step={ex?.measure === 'secondes' ? 5 : 1} min={1} />
                  <StepBox label="Palier" unit="kg" value={p.stepKg} onChange={(stepKg) => patch(i, { progression: { ...p, stepKg, action: stepKg > 0 ? `+${formatNumber(stepKg)} kg` : p.action } })} step={0.5} decimals={2} />
                </Row>
                <Row>
                  <Chip label="Toutes les séries" selected={p.all} onPress={() => patch(i, { progression: { ...p, all: true } })} />
                  <Chip label="Une seule suffit" selected={!p.all} onPress={() => patch(i, { progression: { ...p, all: false } })} />
                </Row>
                <Body muted>Au seuil : {p.action}.</Body>
              </>
            )}
            <Row style={{ flexWrap: 'nowrap', gap: 8 }}>
              <StepBox label="Repos (s)" value={e.restSec ?? DEFAULT_REST_SEC} onChange={(restSec) => patch(i, { restSec: Math.max(0, restSec) })} step={15} />
              <StepBox label="Départ" unit="kg" value={e.startKg ?? 0} onChange={(startKg) => patch(i, { startKg })} step={ex && ex.loadStepKg > 0 ? ex.loadStepKg : 1} decimals={2} />
            </Row>
            <Row>
              {SUPERSETS.map((s) => <Chip key={s} label={`Superset ${s}`} selected={e.superset === s} onPress={() => patch(i, { superset: e.superset === s ? undefined : s })} />)}
            </Row>
            {e.note ? <Body muted>{e.note}</Body> : null}
          </Card>
        );
      })}

      {creating ? (
        <Card tone="accent">
          <Text style={[d.type.heading, { color: t.text }]}>Nouvel exercice</Text>
          <ExerciseForm
            initial={{ id: newId('exercice'), name: filter, primary: [], secondary: [], unilateral: false, measure: 'reps', loadStepKg: 2.5 }}
            saveLabel="Créer et ajouter"
            onSave={(ex) => { repos.training.saveExercise(ex); refresh(); add(ex); }}
            onCancel={() => setCreating(false)}
          />
        </Card>
      ) : picking ? (
        <Card>
          <TextInput
            accessibilityLabel="Chercher un exercice"
            value={filter}
            onChangeText={setFilter}
            placeholder="Chercher…"
            placeholderTextColor={t.faint}
            style={[d.type.body, { color: t.text, borderWidth: 1, borderColor: t.borderStrong, paddingHorizontal: 12, minHeight: 48 }]}
          />
          {candidates.map((ex) => (
            <Pressable key={ex.id} accessibilityRole="button" onPress={() => add(ex)} style={({ pressed }) => [styles.pickRow, { borderBottomColor: t.border }, pressed && { backgroundColor: t.raised }]}>
              <Body>{ex.name}</Body>
              <Ionicons name="add" size={18} color={t.accent} />
            </Pressable>
          ))}
          <Button label="Créer un exercice" icon="create-outline" variant="secondary" onPress={() => setCreating(true)} />
          <Button label="Fermer" variant="secondary" onPress={() => setPicking(false)} />
        </Card>
      ) : (
        <Button label="Ajouter un exercice" icon="add" variant="secondary" onPress={() => setPicking(true)} />
      )}

      <SectionTitle>Enregistrer</SectionTitle>
      <Button label={isNew ? 'Créer la séance' : 'Enregistrer'} icon="checkmark" disabled={tpl.name.trim().length === 0} onPress={save} />
      {!isNew && <Button label="Supprimer la séance" icon="trash-outline" variant="danger" onPress={remove} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  icon: { width: 36, height: 44, alignItems: 'center', justifyContent: 'center' },
  pickRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
});
