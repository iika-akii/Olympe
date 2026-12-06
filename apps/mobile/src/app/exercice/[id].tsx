/**
 * Un exercice : courbe de progression (force estimée par séance), records, historique, et sa fiche modifiable.
 */
import { exerciseHistory, formatDayShort, formatNumber, setScore, type Exercise } from '@olympe/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { ExerciseForm } from '../../components/ExerciseForm';
import { MuscleTags, ProgressChart, shortSet } from '../../components/training';
import { Body, Button, Card, Row, Screen, SectionTitle, Stat } from '../../components/ui';
import { confirmAction } from '../../data/confirm';
import { useData } from '../../data/store';
import { useTraining } from '../../data/training';
import { useDirection, useTheme } from '../../theme';

export default function ExerciceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { repos, refresh } = useData();
  const data = useTraining();
  const t = useTheme();
  const d = useDirection();
  const { width } = useWindowDimensions();
  const [editing, setEditing] = useState(false);
  const ex = data.catalog.get(id);

  const history = useMemo(() => (ex ? exerciseHistory(data.workouts, ex) : []), [data.workouts, ex]);
  const points = useMemo(() => {
    // Les records se comptent à partir de la dernière performance notée avant l'app.
    let best = Math.max(0, ...(ex ? (data.baselines.get(ex.id) ?? []).map((s) => setScore(s, ex)) : []));
    return history.map((h) => {
      const record = h.best > best;
      if (record) best = h.best;
      return { date: h.date, value: h.best, record };
    });
  }, [history, data.baselines, ex]);

  if (!ex) return <Screen><Body muted>Exercice introuvable.</Body></Screen>;
  const weighted = ex.measure === 'reps' && ex.loadStepKg > 0;
  const unit = weighted ? 'kg' : ex.measure === 'secondes' ? 's' : 'reps';
  const best = Math.max(0, ...history.map((h) => h.best));
  const topLoad = Math.max(0, ...history.map((h) => h.topLoadKg));
  const baseline = data.baselines.get(ex.id);

  return (
    <Screen>
      <View style={{ gap: 8 }}>
        <Text accessibilityRole="header" style={[d.type.title, { color: t.text }]}>{ex.name}</Text>
        <MuscleTags ex={ex} />
      </View>

      <Row style={{ gap: 8 }}>
        <Stat label={weighted ? 'Force estimée' : 'Meilleure série'} value={best > 0 ? formatNumber(Math.round(best)) : '—'} unit={unit} tone="accent" />
        {weighted && <Stat label="Charge max" value={topLoad > 0 ? formatNumber(topLoad) : '—'} unit="kg" />}
        <Stat label="Séances" value={String(history.length)} />
      </Row>

      <SectionTitle>Progression</SectionTitle>
      <Card>
        <ProgressChart points={points} width={width - 32 - 30} unit={unit} />
        <Body muted>
          {weighted ? 'Force estimée sur une répétition (formule d’Epley), meilleure série de chaque séance.' : 'Meilleure série de chaque séance.'} Points verts : records.
        </Body>
      </Card>

      <SectionTitle>Historique</SectionTitle>
      <Card>
        {history.length === 0 && <Body muted>Pas encore de séance enregistrée.</Body>}
        {[...history].reverse().map((h) => (
          <Row key={h.workoutId} style={{ flexWrap: 'nowrap', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Text style={[d.type.number, { color: t.muted, width: 96, fontSize: 14 }]}>{formatDayShort(h.date)}</Text>
            <Text style={[d.type.number, { color: t.text, flex: 1, fontSize: 15 }]}>{h.sets.map((s) => shortSet(s, ex)).join(' · ')}</Text>
          </Row>
        ))}
        {baseline && <Body muted>Avant l’app (notes) : {baseline.map((s) => shortSet(s, ex)).join(' · ')}</Body>}
      </Card>

      <SectionTitle>Fiche</SectionTitle>
      {editing ? (
        <Card>
          <ExerciseForm
            initial={ex}
            onSave={(e: Exercise) => { repos.training.saveExercise(e); refresh(); setEditing(false); }}
            onCancel={() => setEditing(false)}
          />
        </Card>
      ) : (
        <>
          <Button label="Modifier l’exercice" icon="create-outline" variant="secondary" onPress={() => setEditing(true)} />
          <Button
            label="Retirer des listes"
            icon="archive-outline"
            variant="danger"
            onPress={() => confirmAction(`Retirer « ${ex.name} » des listes ? Son historique reste.`, () => { repos.training.archiveExercise(ex.id); refresh(); router.back(); }, 'Retirer')}
          />
        </>
      )}
    </Screen>
  );
}
