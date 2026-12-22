/**
 * Un exercice : son évolution séance par séance (force estimée, charge max ou tonnage), les records,
 * l'écart avec la séance précédente, et sa fiche modifiable. La légende de la courbe est un détail (explications). Le calcul vient de `exerciseEvolution` (packages/core).
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { exerciseEvolution, exerciseHistory, formatDayShort, formatNumber, type Exercise } from '@kcal0/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { ExerciseForm } from '../../components/ExerciseForm';
import { MuscleTags, ProgressChart, shortSet } from '../../components/training';
import { Body, Button, Card, Chip, Row, Screen, SectionTitle, Stat } from '../../components/ui';
import { DetailsButton } from '../../components/Details';
import { confirmAction } from '../../data/confirm';
import { useViewDetails } from '../../data/details';
import { useData } from '../../data/store';
import { useTraining } from '../../data/training';
import { useDirection, useTheme } from '../../theme';

type Metric = 'force' | 'charge' | 'volume';
const METRICS: { id: Metric; label: string }[] = [
  { id: 'force', label: 'Force estimée' },
  { id: 'charge', label: 'Charge max' },
  { id: 'volume', label: 'Tonnage' },
];

export default function ExerciceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { repos, refresh } = useData();
  const data = useTraining();
  const t = useTheme();
  const d = useDirection();
  const { width } = useWindowDimensions();
  const [editing, setEditing] = useState(false);
  const details = useViewDetails(['explications']);
  const ex = data.catalog.get(id);

  const [metric, setMetric] = useState<Metric>('force');
  // Les records se comptent à partir de la dernière performance notée avant l'app.
  const history = useMemo(() => (ex ? exerciseEvolution(exerciseHistory(data.workouts, ex), ex, data.baselines.get(ex.id)) : []), [data.workouts, data.baselines, ex]);
  const points = useMemo(() => {
    if (metric === 'force') return history.map((h) => ({ date: h.date, value: h.best, record: h.record }));
    // Charge max ou tonnage : un point vert quand la séance dépasse toutes les précédentes.
    let top = 0;
    return history.map((h) => {
      const value = metric === 'charge' ? h.topLoadKg : Math.round(h.volumeKg);
      const record = value > top && top > 0;
      top = Math.max(top, value);
      return { date: h.date, value, record };
    });
  }, [history, metric]);

  if (!ex) return <Screen><Body muted>Exercice introuvable.</Body></Screen>;
  const weighted = ex.measure === 'reps' && ex.loadStepKg > 0;
  const unit = weighted ? 'kg' : ex.measure === 'secondes' ? 's' : 'reps';
  const best = Math.max(0, ...history.map((h) => h.best));
  const topLoad = Math.max(0, ...history.map((h) => h.topLoadKg));
  const baseline = data.baselines.get(ex.id);
  const first = history[0];
  const last = history.at(-1);
  const sinceStart = first && last && history.length > 1 ? Math.round((last.best - first.best) * 10) / 10 : null;
  const metricUnit = metric === 'force' ? unit : 'kg';
  const signed = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${formatNumber(Math.abs(v))}`;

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
      {sinceStart !== null && (
        <Text style={[d.type.number, { color: sinceStart > 0 ? t.success : sinceStart < 0 ? t.danger : t.muted, fontSize: 14 }]}>
          {sinceStart > 0 ? '▲' : sinceStart < 0 ? '▼' : '='} {signed(sinceStart)} {unit} depuis la première séance ({formatDayShort(first!.date)})
        </Text>
      )}

      <SectionTitle>Évolution</SectionTitle>
      <Card>
        {weighted && (
          <Row>
            {METRICS.map((m) => <Chip key={m.id} label={m.label} selected={metric === m.id} onPress={() => setMetric(m.id)} />)}
          </Row>
        )}
        <ProgressChart points={points} width={width - 32 - 30} unit={metricUnit} />
        {details.show('explications') && <Body muted>
          {metric === 'force'
            ? weighted ? 'Force estimée sur une répétition (formule d’Epley), meilleure série de chaque séance.' : 'Meilleure série de chaque séance.'
            : metric === 'charge' ? 'Charge la plus lourde de chaque séance.' : 'Tonnage de chaque séance : charge × répétitions, toutes séries.'} Points verts : records.
        </Body>}
      </Card>

      <SectionTitle>Historique</SectionTitle>
      <Card>
        {history.length === 0 && <Body muted>Pas encore de séance enregistrée.</Body>}
        {[...history].reverse().map((h, i) => (
          <View key={h.workoutId} style={[styles.histRow, i > 0 && { borderTopColor: t.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
            <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
              <Text style={[d.type.number, { color: t.muted, fontSize: 14 }]}>{formatDayShort(h.date)}</Text>
              <Row style={{ gap: 6 }}>
                {h.record && <Ionicons name="trophy" size={14} color={t.success} accessibilityLabel="Record" />}
                <Text style={[d.type.number, { color: t.text, fontSize: 14 }]}>{formatNumber(Math.round(h.best))} {unit}</Text>
                {h.deltaBest !== null && (
                  <Text style={[d.type.number, { fontSize: 13, color: h.deltaBest > 0 ? t.success : h.deltaBest < 0 ? t.danger : t.muted }]}>
                    {h.deltaBest > 0 ? '▲' : h.deltaBest < 0 ? '▼' : '='} {signed(h.deltaBest)}
                  </Text>
                )}
              </Row>
            </Row>
            <Text style={[d.type.number, { color: t.text, fontSize: 15 }]}>{h.sets.map((s) => shortSet(s, ex)).join(' · ')}</Text>
          </View>
        ))}
        {baseline && <Body muted>Avant l’app (notes) : {baseline.map((s) => shortSet(s, ex)).join(' · ')}</Body>}
      </Card>

      <DetailsButton open={details.open} hidden={details.hidden} onToggle={details.toggle} />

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

const styles = StyleSheet.create({
  histRow: { gap: 2, paddingVertical: 8 },
});
