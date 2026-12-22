/**
 * Bilan de fin de semaine (lundi → dimanche) — l'essentiel : la semaine (on remonte les semaines passées),
 * le verdict, quatre chiffres, la carte des muscles. Au choix (Réglages ou « Détails ») : l'écart avec la semaine
 * précédente, la légende, le volume par muscle, la progression par exercice (un appui ouvre sa fiche).
 * Le calcul vient de `weekReport` (packages/core).
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  WEEKLY_SETS_TARGET, addDays, formatDayShort, formatNumber, localISODate, muscleLabel, trainingWeekStart, volumeZone, weekReport,
} from '@kcal0/core';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DetailsButton, IconButton, ListRow, LIST_ITEM } from '../../components/Details';
import { CountUp, Gauge } from '../../components/fx';
import { Hero } from '../../components/Hero';
import { MuscleMap } from '../../components/MuscleMap';
import { TrendTag } from '../../components/training';
import { Body, Card, Row, Screen, SectionTitle } from '../../components/ui';
import { useViewDetails } from '../../data/details';
import { useData } from '../../data/store';
import { useTraining } from '../../data/training';
import { useDirection, useTheme } from '../../theme';

const signed = (v: number, digits = 1) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${formatNumber(Math.round(Math.abs(v) * 10 ** digits) / 10 ** digits)}`;
const GAUGE_MAX = 24;
const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

export default function Bilan() {
  const { repos, version } = useData();
  const data = useTraining();
  const t = useTheme();
  const d = useDirection();
  const details = useViewDetails(['chiffres', 'explications', 'listes']);
  const today = localISODate(new Date());
  const current = trainingWeekStart(today);
  const [start, setStart] = useState(current);

  const r = useMemo(() => weekReport({
    weekStart: start,
    weighIns: repos.weighIns.all(),
    workouts: data.workouts,
    templates: data.templates,
    catalog: data.catalog,
    baselines: data.baselines,
  }), [repos, version, start, data]);

  const ongoing = start === current && today < r.end;
  const w = r.weight;
  const weightColor = w.deltaKg === null ? t.text : w.deltaKg < 0 ? t.success : w.deltaKg > 0 ? t.danger : t.text;
  const missed = r.sessions.planned - r.sessions.done;
  // Verdict en peu de mots : le poids, les séances, les records.
  const verdict = [
    w.deltaKg !== null
      ? w.deltaKg <= -0.3 ? 'Le poids descend bien.' : w.deltaKg < 0 ? 'Le poids descend doucement.' : w.deltaKg === 0 ? 'Le poids ne bouge pas.' : 'Le poids remonte : regarde tes repas.'
      : w.weighIns === 0 ? 'Aucune pesée.' : 'Pas de semaine d’avant pour comparer.',
    r.sessions.planned > 0 && missed <= 0 ? 'Toutes les séances faites.' : !ongoing && missed > 0 ? `${plural(missed, 'séance')} manquée${missed > 1 ? 's' : ''}.` : '',
    r.records > 0 ? `${plural(r.records, 'record')}.` : '',
  ].filter(Boolean).join(' ');

  return (
    <Screen hero={<Hero glyph="dagaz" kicker={ongoing ? 'Semaine en cours' : 'Fin de semaine'} title="Bilan" />}>
      <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
        <IconButton icon="chevron-back" label="Semaine précédente" color={t.accent} onPress={() => setStart((x) => addDays(x, -7))} />
        <Text accessibilityRole="header" style={[d.type.heading, { color: t.text, fontSize: 20, flex: 1, textAlign: 'center' }]}>{formatDayShort(r.start)} → {formatDayShort(r.end)}</Text>
        <IconButton icon="chevron-forward" label="Semaine suivante" color={t.accent} disabled={start >= current} onPress={() => setStart((x) => addDays(x, 7))} />
      </Row>

      <Card tone="accent">
        <Text style={[d.type.body, { color: t.text }]}>{verdict}</Text>
      </Card>

      <View style={styles.grid}>
        <Card style={styles.cell}>
          <Text style={[d.type.label, { color: t.muted }]}>Poids</Text>
          <Row style={{ alignItems: 'baseline', gap: 4 }}>
            {w.avgKg === null ? <Text style={[d.type.statValue, { color: t.text }]}>—</Text> : <CountUp value={w.avgKg} decimals={1} style={[d.type.statValue, { color: t.text }]} />}
            {w.avgKg !== null && <Text style={[d.type.small, { color: t.muted }]}>kg</Text>}
          </Row>
          {details.show('chiffres') && <Text style={[d.type.number, { color: weightColor, fontSize: 14 }]}>{w.deltaKg === null ? plural(w.weighIns, 'pesée') : `${signed(w.deltaKg)} kg vs sem. préc.`}</Text>}
        </Card>
        <Card style={styles.cell}>
          <Text style={[d.type.label, { color: t.muted }]}>Séances</Text>
          <Text style={[d.type.statValue, { color: t.text }]}>{r.sessions.done}<Text style={[d.type.small, { color: t.muted }]}> / {r.sessions.planned}</Text></Text>
        </Card>
        <Card style={styles.cell}>
          <Text style={[d.type.label, { color: t.muted }]}>Séries</Text>
          <CountUp value={r.totalSets} decimals={r.totalSets % 1 ? 1 : 0} style={[d.type.statValue, { color: t.text }]} />
          {details.show('chiffres') && <Text style={[d.type.number, { color: t.muted, fontSize: 14 }]}>{signed(r.totalSets - r.prevTotalSets)} vs sem. préc.</Text>}
        </Card>
        <Card style={styles.cell}>
          <Text style={[d.type.label, { color: t.muted }]}>Records</Text>
          <CountUp value={r.records} style={[d.type.statValue, { color: r.records > 0 ? t.success : t.text }]} />
          {details.show('chiffres') && <Text style={[d.type.number, { color: t.muted, fontSize: 14 }]}>{r.progression.length} exercices suivis</Text>}
        </Card>
      </View>

      <Card>
        <MuscleMap scale="semaine" list={false} volume={Object.fromEntries(r.volume.map((v) => [v.muscle, v.sets]))} />
        {details.show('explications') && <Body muted>Plein orange : dans le repère de {WEEKLY_SETS_TARGET.min} à {WEEKLY_SETS_TARGET.max} séries de la semaine. Rouge : au-delà.</Body>}
      </Card>

      {details.show('listes') && (
        <>
          <SectionTitle>Volume par muscle</SectionTitle>
          <Card>
            {r.volume.length === 0 && <Body muted>Aucune série cette semaine.</Body>}
            {r.volume.map((v, i) => {
              const zone = volumeZone(v.sets);
              const color = zone === 'cible' ? t.success : zone === 'haut' ? t.danger : t.warn;
              return (
                <View key={v.muscle} testID={LIST_ITEM} style={{ gap: 4 }}>
                  <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
                    <Text style={[d.type.label, { color: t.text }]}>{muscleLabel(v.muscle)}</Text>
                    <Text style={[d.type.number, { color: t.muted, fontSize: 14 }]}>
                      <Text style={{ color }}>{formatNumber(v.sets)}</Text> série{v.sets > 1 ? 's' : ''} · sem. préc. {formatNumber(v.prevSets)}
                    </Text>
                  </Row>
                  <Gauge ratio={v.sets / GAUGE_MAX} color={color} track={t.raised} delay={i * 60} segments={GAUGE_MAX} />
                </View>
              );
            })}
            {details.show('explications') && (
              <Body muted>
                Séries effectives : 1 par série pour le muscle principal, ½ pour les secondaires. Repère pour garder le muscle : {WEEKLY_SETS_TARGET.min} à {WEEKLY_SETS_TARGET.max} par muscle et par semaine.
              </Body>
            )}
          </Card>

          <SectionTitle>Progression</SectionTitle>
          <Card>
            {r.progression.length === 0 && <Body muted>Aucun exercice cette semaine.</Body>}
            {r.progression.map((p, i) => {
              const ex = data.catalog.get(p.exerciseId);
              const unit = ex && ex.measure === 'reps' && ex.loadStepKg > 0 ? 'kg' : ex?.measure === 'secondes' ? 's' : 'reps';
              return (
                <ListRow key={p.exerciseId} first={i === 0} label={`Évolution : ${p.name}`} onPress={() => router.push({ pathname: '/exercice/[id]', params: { id: p.exerciseId } })}>
                  <View style={{ flex: 1 }}>
                    <Text style={[d.type.strong, { color: t.text }]}>{p.name}</Text>
                    <Text style={[d.type.number, { color: t.muted, fontSize: 13 }]}>
                      {formatNumber(Math.round(p.best))} {unit}{p.prevBest !== null ? ` · avant ${formatNumber(Math.round(p.prevBest))}` : ''}
                    </Text>
                  </View>
                  <TrendTag trend={p.trend} />
                  <Ionicons name="chevron-forward" size={16} color={t.muted} />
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
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { flexBasis: '47%', flexGrow: 1, gap: 4 },
});
