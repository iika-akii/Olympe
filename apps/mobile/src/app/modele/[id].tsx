/**
 * Séance type, un exercice à la fois. La liste montre chaque exercice et son schéma (« 3 × 8-10 ») ;
 * un appui ouvre son réglage : séries et fourchette d'abord, puis « Plus de réglages » (méthode de progression,
 * back-offs, palier de grip, repos, charge de départ, superset, ordre, retrait).
 * Nom, jour, consignes en tête ; « Enregistrer » reste en bas de l'écran. Les séances déjà faites ne changent pas.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { DEFAULT_REST_SEC, METHOD_LABELS, formatNumber, methodOf, type Exercise, type Progression, type ProgressionMethod, type SessionTemplate, type TemplateExercise } from '@kcal0/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { DetailsButton, IconButton, LinkRow, ListRow } from '../../components/Details';
import { ExerciseForm } from '../../components/ExerciseForm';
import { ScreenRune } from '../../components/Hero';
import { StepBox, schemeLabel } from '../../components/training';
import { Body, Button, Card, Chip, Keycap, Row, SectionTitle } from '../../components/ui';
import { confirmAction } from '../../data/confirm';
import { useViewDetails } from '../../data/details';
import { useData } from '../../data/store';
import { WEEKDAYS, WEEKDAYS_SHORT, newId, sessionRune, useTraining } from '../../data/training';
import { TOUCH, useDirection, useTheme } from '../../theme';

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
  const [choosingDay, setChoosingDay] = useState(false);
  /** Exercice dont le réglage est ouvert (position dans la liste) ; null : la liste. */
  const [editing, setEditing] = useState<number | null>(null);

  const patch = (i: number, p: Partial<TemplateExercise>) => setTpl((x) => ({ ...x, exercises: x.exercises.map((e, j) => (j === i ? { ...e, ...p } : e)) }));
  const move = (i: number, delta: number) => {
    const j = i + delta;
    if (j < 0 || j >= tpl.exercises.length) return;
    setTpl((x) => {
      const list = [...x.exercises];
      [list[i], list[j]] = [list[j]!, list[i]!];
      return { ...x, exercises: list };
    });
    setEditing(j);
  };
  const removeLine = (i: number) => {
    setTpl((x) => ({ ...x, exercises: x.exercises.filter((_, j) => j !== i) }));
    setEditing(null);
  };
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
  const open = editing !== null ? tpl.exercises[editing] : undefined;

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
        {open && editing !== null ? (
          <LineEditor
            key={editing}
            e={open}
            ex={data.catalog.get(open.exerciseId)}
            first={editing === 0}
            last={editing === tpl.exercises.length - 1}
            onPatch={(p) => patch(editing, p)}
            onMove={(delta) => move(editing, delta)}
            onRemove={() => removeLine(editing)}
            onClose={() => setEditing(null)}
          />
        ) : (
          <>
            <Row style={{ flexWrap: 'nowrap', gap: 12, alignItems: 'flex-end' }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={[d.type.label, { color: t.muted }]}>Nom de la séance</Text>
                <TextInput
                  accessibilityLabel="Nom de la séance"
                  value={tpl.name}
                  onChangeText={(name) => setTpl((x) => ({ ...x, name }))}
                  placeholder="Ex. : Upper C"
                  placeholderTextColor={t.faint}
                  style={[d.type.heading, styles.input, { color: t.text, borderColor: t.borderStrong }]}
                />
              </View>
              <ScreenRune name={sessionRune(tpl.name, isNew ? null : tpl.id)} size={76} />
            </Row>

            <Pressable
              accessibilityRole="button"
              aria-expanded={choosingDay}
              accessibilityLabel={`Jour : ${tpl.weekday === null ? 'libre' : WEEKDAYS[tpl.weekday]}. Changer`}
              onPress={() => setChoosingDay((x) => !x)}
              style={({ pressed }) => [styles.dayRow, { borderColor: t.borderStrong }, pressed && { backgroundColor: t.raised }]}
            >
              <Text style={[d.type.label, { color: t.muted }]}>Jour</Text>
              <Text style={[d.type.strong, { color: t.text, flex: 1 }]}>{tpl.weekday === null ? 'Libre' : WEEKDAYS[tpl.weekday]}</Text>
              <Ionicons name={choosingDay ? 'chevron-up' : 'chevron-down'} size={18} color={t.muted} />
            </Pressable>
            {choosingDay && (
              <Row>
                {DAY_ORDER.map((wd) => <Chip key={wd} label={WEEKDAYS_SHORT[wd]!} selected={tpl.weekday === wd} onPress={() => { setTpl((x) => ({ ...x, weekday: wd })); setChoosingDay(false); }} />)}
                <Chip label="Libre" selected={tpl.weekday === null} onPress={() => { setTpl((x) => ({ ...x, weekday: null })); setChoosingDay(false); }} />
              </Row>
            )}

            <View style={{ gap: 4 }}>
              <Text style={[d.type.label, { color: t.muted }]}>Consignes</Text>
              <TextInput
                accessibilityLabel="Consignes de la séance"
                value={tpl.note ?? ''}
                onChangeText={(note) => setTpl((x) => ({ ...x, note }))}
                placeholder="Durée, sangles, cardio de fin…"
                placeholderTextColor={t.faint}
                multiline
                style={[d.type.body, styles.input, { color: t.text, borderColor: t.borderStrong, paddingVertical: 10 }]}
              />
            </View>

            <SectionTitle>Exercices</SectionTitle>
            {tpl.exercises.length === 0 && <Body muted>Aucun exercice pour l’instant.</Body>}
            {tpl.exercises.length > 0 && (
              <Card>
                {tpl.exercises.map((e, i) => {
                  const ex = data.catalog.get(e.exerciseId);
                  const scheme = ex ? schemeLabel(ex, e) : `${e.sets} × ${e.repMin}-${e.repMax}`;
                  return (
                    <ListRow key={`${e.exerciseId}-${i}`} first={i === 0} label={`${ex?.name ?? e.exerciseId}, ${scheme}. Régler`} onPress={() => setEditing(i)}>
                      {e.superset ? <Keycap label={e.superset} /> : null}
                      <View style={{ flex: 1 }}>
                        <Text style={[d.type.strong, { color: t.text }]}>{ex?.name ?? e.exerciseId}</Text>
                        <Text style={[d.type.number, { color: t.muted, fontSize: 13 }]}>{scheme}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={t.muted} />
                    </ListRow>
                  );
                })}
              </Card>
            )}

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
                  style={[d.type.body, styles.input, { color: t.text, borderColor: t.borderStrong }]}
                />
                {candidates.map((ex, i) => (
                  <ListRow key={ex.id} first={i === 0} label={`Ajouter ${ex.name}`} onPress={() => add(ex)}>
                    <Body style={{ flex: 1 }}>{ex.name}</Body>
                    <Ionicons name="add" size={18} color={t.accent} />
                  </ListRow>
                ))}
                <Button label="Créer un exercice" icon="create-outline" variant="secondary" onPress={() => setCreating(true)} />
                <Button label="Fermer" variant="secondary" onPress={() => setPicking(false)} />
              </Card>
            ) : (
              <Button label="Ajouter un exercice" icon="add" variant="secondary" onPress={() => setPicking(true)} />
            )}

            {!isNew && <Button label="Supprimer la séance" icon="trash-outline" variant="danger" onPress={remove} />}
          </>
        )}
      </ScrollView>
      <View style={[styles.bar, { backgroundColor: t.bg, borderTopColor: t.border }]}>
        <Button label={isNew ? 'Créer la séance' : 'Enregistrer'} icon="checkmark" disabled={tpl.name.trim().length === 0} onPress={save} />
      </View>
    </View>
  );
}

/** Réglage d'une ligne : séries et fourchette d'abord ; le reste derrière « Plus de réglages ». */
function LineEditor({ e, ex, first, last, onPatch, onMove, onRemove, onClose }: {
  e: TemplateExercise; ex: Exercise | undefined; first: boolean; last: boolean;
  onPatch: (p: Partial<TemplateExercise>) => void; onMove: (delta: number) => void; onRemove: () => void; onClose: () => void;
}) {
  const t = useTheme();
  const d = useDirection();
  const more = useViewDetails(['explications']);
  const [advanced, setAdvanced] = useState(false);
  const method = methodOf(e);
  const p = e.progression;
  return (
    <>
      <LinkRow back icon="chevron-back" label="Liste des exercices" onPress={onClose} />
      <Text accessibilityRole="header" style={[d.type.title, { color: t.text }]}>{ex?.name ?? e.exerciseId}</Text>
      {ex && <Text style={[d.type.number, { color: t.muted, fontSize: 14 }]}>{schemeLabel(ex, e)}</Text>}
      {more.show('explications') && e.note ? <Body muted>{e.note}</Body> : null}

      <Card tone="accent">
        <StepBox label="Séries" value={e.sets} onChange={(sets) => onPatch({ sets: Math.max(1, sets) })} step={1} min={1} />
        <Row style={{ flexWrap: 'nowrap', gap: 8 }}>
          <StepBox label={method === 'top-backoff' ? 'Top min' : ex?.measure === 'secondes' ? 'Min (s)' : 'Reps min'} value={e.repMin} onChange={(repMin) => onPatch({ repMin, repMax: Math.max(repMin, e.repMax) })} step={1} min={1} />
          <StepBox label={method === 'top-backoff' ? 'Top max' : ex?.measure === 'secondes' ? 'Max (s)' : 'Reps max'} value={e.repMax} onChange={(repMax) => onPatch({ repMax, repMin: Math.min(repMax, e.repMin) })} step={1} min={1} />
        </Row>
      </Card>

      <DetailsButton open={advanced} onToggle={() => setAdvanced((x) => !x)} labels={['Plus de réglages', 'Moins de réglages']} />
      {advanced && (
        <>
          <Card>
            <Text style={[d.type.label, { color: t.muted }]}>Progression</Text>
            <Row>
              {METHODS.map((m) => <Chip key={m} label={METHOD_LABELS[m]} selected={method === m} onPress={() => onPatch({ progression: defaultProgression(m, e, ex) })} />)}
            </Row>
            {p?.method === 'top-backoff' && (
              <Row style={{ flexWrap: 'nowrap', gap: 8 }}>
                <StepBox label="Back-off min" value={p.backoff.repMin} onChange={(repMin) => onPatch({ progression: { ...p, backoff: { ...p.backoff, repMin, repMax: Math.max(repMin, p.backoff.repMax) } } })} step={1} min={1} />
                <StepBox label="Back-off max" value={p.backoff.repMax} onChange={(repMax) => onPatch({ progression: { ...p, backoff: { ...p.backoff, repMax, repMin: Math.min(repMax, p.backoff.repMin) } } })} step={1} min={1} />
              </Row>
            )}
            {p?.method === 'seuil' && (
              <>
                <Row style={{ flexWrap: 'nowrap', gap: 8 }}>
                  <StepBox label={ex?.measure === 'secondes' ? 'Seuil (s)' : 'Seuil (reps)'} value={p.threshold} onChange={(threshold) => onPatch({ progression: { ...p, threshold } })} step={ex?.measure === 'secondes' ? 5 : 1} min={1} />
                  <StepBox label="Palier" unit="kg" value={p.stepKg} onChange={(stepKg) => onPatch({ progression: { ...p, stepKg, action: stepKg > 0 ? `+${formatNumber(stepKg)} kg` : p.action } })} step={0.5} decimals={2} />
                </Row>
                <Row>
                  <Chip label="Toutes les séries" selected={p.all} onPress={() => onPatch({ progression: { ...p, all: true } })} />
                  <Chip label="Une seule suffit" selected={!p.all} onPress={() => onPatch({ progression: { ...p, all: false } })} />
                </Row>
                <Body muted>Au seuil : {p.action}.</Body>
              </>
            )}
          </Card>
          <Card>
            <Row style={{ flexWrap: 'nowrap', gap: 8 }}>
              <StepBox label="Repos (s)" value={e.restSec ?? DEFAULT_REST_SEC} onChange={(restSec) => onPatch({ restSec: Math.max(0, restSec) })} step={15} />
              <StepBox label="Départ" unit="kg" value={e.startKg ?? 0} onChange={(startKg) => onPatch({ startKg })} step={ex && ex.loadStepKg > 0 ? ex.loadStepKg : 1} decimals={2} />
            </Row>
            <Row>
              {SUPERSETS.map((s) => <Chip key={s} label={`Superset ${s}`} selected={e.superset === s} onPress={() => onPatch({ superset: e.superset === s ? undefined : s })} />)}
            </Row>
          </Card>
          <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
            <Row style={{ gap: 4 }}>
              <IconButton icon="arrow-up" label="Monter dans la liste" disabled={first} onPress={() => onMove(-1)} />
              <IconButton icon="arrow-down" label="Descendre dans la liste" disabled={last} onPress={() => onMove(1)} />
            </Row>
            <Button label="Retirer" icon="close" variant="danger" onPress={onRemove} />
          </Row>
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 16, gap: 14, paddingBottom: 32 },
  input: { borderWidth: 1, paddingHorizontal: 12, minHeight: 52 },
  dayRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: TOUCH, borderWidth: 1, paddingHorizontal: 12 },
  bar: { padding: 12, paddingHorizontal: 16, borderTopWidth: 1 },
});
