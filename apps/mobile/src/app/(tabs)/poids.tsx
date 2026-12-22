/**
 * Poids — l'essentiel : la moyenne sur 7 jours, la pesée (aujourd'hui ou un jour passé), la courbe.
 * Au choix (Réglages ou « Détails ») : les stats secondaires, l'objectif et la date d'arrivée, le poids visé,
 * la liste des pesées (chacune se supprime, après confirmation).
 */
import {
  START_WEIGHT_KG, addDays, formatDayLong, formatDayShort, formatNumber, localISODate, projectGoal, summarizeProgress, weightTrend,
} from '@kcal0/core';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { DetailsButton, IconButton, ListRow } from '../../components/Details';
import { CountUp, haptic } from '../../components/fx';
import { GoalPath } from '../../components/GoalPath';
import { Hero } from '../../components/Hero';
import { WeightChart } from '../../components/WeightChart';
import { Body, Button, Card, Row, Screen, SectionTitle, Stat, Stepper } from '../../components/ui';
import { confirmAction } from '../../data/confirm';
import { useViewDetails } from '../../data/details';
import { useData } from '../../data/store';
import { useDirection, useTheme } from '../../theme';

const signed = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${formatNumber(Math.abs(v))}`;

export default function Poids() {
  const { repos, version, refresh } = useData();
  const t = useTheme();
  const d = useDirection();
  const details = useViewDetails(['chiffres', 'listes', 'explications']);
  const { width } = useWindowDimensions();
  const today = localISODate(new Date());
  const [date, setDate] = useState(today);

  const data = useMemo(() => {
    const weighIns = repos.weighIns.all();
    const goalKg = repos.settings.getGoalKg();
    const summary = summarizeProgress({ weighIns, goalKg, today, startKg: weighIns[0]?.kg ?? START_WEIGHT_KG });
    return {
      weighIns,
      goalKg,
      summary,
      points: weightTrend(weighIns),
      projection: projectGoal({
        fromDate: summary.latest?.date ?? today,
        fromKg: summary.trendKg ?? START_WEIGHT_KG,
        goalKg,
        scaleWeeklyLossKg: summary.weeklyLossKg,
        braceletDeficitKcal: null,
      }),
    };
  }, [repos, today, version]);

  const existing = data.weighIns.find((w) => w.date === date) ?? null;
  const before = [...data.weighIns].reverse().find((w) => w.date <= date) ?? data.weighIns.at(-1) ?? null;
  const [kg, setKg] = useState(existing?.kg ?? before?.kg ?? START_WEIGHT_KG);
  useEffect(() => { setKg(existing?.kg ?? before?.kg ?? START_WEIGHT_KG); }, [date, existing?.kg, before?.kg]);

  const save = () => {
    repos.weighIns.set({ date, kg });
    haptic.set();
    refresh();
  };
  const { summary } = data;

  return (
    <Screen hero={<Hero glyph="naudiz" kicker={`Objectif ${formatNumber(data.goalKg)} kg`} title="Poids" />}>
      <Card tone="accent">
        <Text style={[d.type.label, { color: t.accent }]}>Moyenne sur 7 jours</Text>
        <Row style={{ alignItems: 'baseline', gap: 6 }}>
          {summary.trendKg === null
            ? <Text style={[d.type.statValue, { color: t.text, fontSize: 52, lineHeight: 58 }]}>—</Text>
            : <CountUp value={summary.trendKg} decimals={1} style={[d.type.statValue, { color: t.text, fontSize: 52, lineHeight: 58 }]} />}
          <Text style={[d.type.label, { color: t.muted }]}>kg</Text>
        </Row>
        {details.show('chiffres') && (
          <Row style={{ gap: 8 }}>
            <Stat label="Depuis le départ" value={summary.lostKg === null ? '—' : signed(-summary.lostKg)} unit="kg" />
            <Stat label="Reste" value={summary.remainingKg === null ? '—' : formatNumber(summary.remainingKg)} unit="kg" />
            <Stat label="Par semaine" value={summary.weeklyLossKg === null ? '—' : signed(-summary.weeklyLossKg)} unit="kg" />
          </Row>
        )}
      </Card>

      <Card>
        <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
          <IconButton icon="chevron-back" label="Jour précédent" color={t.accent} onPress={() => setDate((x) => addDays(x, -1))} />
          <View style={{ alignItems: 'center', flex: 1 }}>
            <Text style={[d.type.label, { color: date === today ? t.accent : t.muted }]}>{date === today ? 'Ce matin' : 'Pesée passée'}</Text>
            <Text style={[d.type.strong, { color: t.text }]}>{formatDayLong(date)}</Text>
          </View>
          <IconButton icon="chevron-forward" label="Jour suivant" color={t.accent} disabled={date >= today} onPress={() => setDate((x) => addDays(x, 1))} />
        </Row>
        <Stepper label="Poids" value={kg} onChange={setKg} step={0.1} unit="kg" min={30} />
        {details.show('explications') && <Body muted>À jeun, au réveil. On juge sur la moyenne de la semaine, jamais sur une pesée.</Body>}
        <Button label={existing ? 'Corriger la pesée' : 'Enregistrer la pesée'} icon="scale-outline" variant={existing ? 'secondary' : 'primary'} onPress={save} />
      </Card>

      <Card>
        <WeightChart points={data.points} goalKg={data.goalKg} width={width - 32 - 30} />
      </Card>

      {details.show('chiffres') && (
        <>
          <SectionTitle>Objectif</SectionTitle>
          <Card tone="accent">
            <GoalPath projection={data.projection} summary={summary} goalKg={data.goalKg} />
          </Card>
          <Card>
            <Stepper label="Poids visé" value={data.goalKg} onChange={(v) => { repos.settings.setGoalKg(v); refresh(); }} step={0.5} unit="kg" min={40} />
          </Card>
        </>
      )}

      {details.show('listes') && (
        <>
          <SectionTitle>Pesées</SectionTitle>
          <Card>
            {data.weighIns.length === 0 && <Body muted>Aucune pesée encore.</Body>}
            {[...data.weighIns].reverse().slice(0, 21).map((w, i, list) => {
              const prev = list[i + 1];
              const delta = prev ? Math.round((w.kg - prev.kg) * 10) / 10 : null;
              return (
                <ListRow key={w.date} first={i === 0} style={styles.weighRow}>
                  <Text style={[d.type.number, { color: t.muted, width: 104, fontSize: 14 }]}>{formatDayShort(w.date)}</Text>
                  <Text style={[d.type.number, { color: t.text, flex: 1, fontSize: 17 }]}>{formatNumber(w.kg)} kg</Text>
                  <Text style={[d.type.number, { color: delta === null || delta === 0 ? t.muted : delta < 0 ? t.success : t.danger, width: 56, textAlign: 'right', fontSize: 14 }]}>{delta === null ? '' : signed(delta)}</Text>
                  <IconButton
                    icon="close"
                    label={`Supprimer la pesée du ${formatDayShort(w.date)}`}
                    onPress={() => confirmAction(`Supprimer la pesée du ${formatDayShort(w.date)} ?`, () => { repos.weighIns.remove(w.date); refresh(); })}
                  />
                </ListRow>
              );
            })}
          </Card>
        </>
      )}

      <DetailsButton open={details.open} hidden={details.hidden} onToggle={details.toggle} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  weighRow: { paddingVertical: 0 },
});
