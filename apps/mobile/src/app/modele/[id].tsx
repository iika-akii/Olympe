/**
 * Séance type : nom, jour, exercices (séries, fourchette, jusqu'à l'échec, superset, ordre).
 * Ajout, modification, suppression. Les séances déjà faites ne changent pas.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import type { Exercise, SessionTemplate, TemplateExercise } from '@olympe/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ExerciseForm } from '../../components/ExerciseForm';
import { StepBox } from '../../components/training';
import { Body, Button, Card, Chip, Row, Screen, SectionTitle } from '../../components/ui';
import { confirmAction } from '../../data/confirm';
import { useData } from '../../data/store';
import { WEEKDAYS_SHORT, newId, useTraining } from '../../data/training';
import { useDirection, useTheme } from '../../theme';

const SUPERSETS = ['A', 'B', 'C'] as const;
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
    setTpl((x) => ({ ...x, exercises: [...x.exercises, { exerciseId: ex.id, sets: 3, repMin: 8, repMax: 12 }] }));
    setPicking(false);
    setCreating(false);
    setFilter('');
  };
  const save = () => {
    repos.training.saveTemplate({ ...tpl, name: tpl.name.trim() });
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
      <View style={{ gap: 4 }}>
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
      <Text style={[d.type.label, { color: t.muted }]}>Jour</Text>
      <Row>
        {DAY_ORDER.map((wd) => <Chip key={wd} label={WEEKDAYS_SHORT[wd]!} selected={tpl.weekday === wd} onPress={() => setTpl((x) => ({ ...x, weekday: x.weekday === wd ? null : wd }))} />)}
        <Chip label="Libre" selected={tpl.weekday === null} onPress={() => setTpl((x) => ({ ...x, weekday: null }))} />
      </Row>

      <SectionTitle>Exercices</SectionTitle>
      {tpl.exercises.length === 0 && <Body muted>Aucun exercice pour l’instant.</Body>}
      {tpl.exercises.map((e, i) => {
        const ex = data.catalog.get(e.exerciseId);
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
              <StepBox label={ex?.measure === 'secondes' ? 'Min (s)' : 'Reps min'} value={e.repMin} onChange={(repMin) => patch(i, { repMin, repMax: Math.max(repMin, e.repMax) })} step={1} min={1} />
              <StepBox label={ex?.measure === 'secondes' ? 'Max (s)' : 'Reps max'} value={e.repMax} onChange={(repMax) => patch(i, { repMax, repMin: Math.min(repMax, e.repMin) })} step={1} min={1} />
            </Row>
            <Row>
              <Chip label="Jusqu’à l’échec" selected={!!e.toFailure} onPress={() => patch(i, { toFailure: !e.toFailure })} />
              {SUPERSETS.map((s) => <Chip key={s} label={`Superset ${s}`} selected={e.superset === s} onPress={() => patch(i, { superset: e.superset === s ? undefined : s })} />)}
            </Row>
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
