/**
 * Entraînement : les séances types (modifiables), le démarrage d'une séance, le garde-fou du coude,
 * l'historique et les exercices.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  addDays, elbowStatus, exerciseHistory, formatDayShort, localISODate, muscleLabel, reportElbowPain, setsVolume, workoutRecords,
  type Muscle, type SessionTemplate,
} from '@olympe/core';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Hero } from '../../components/Hero';
import { Glyph } from '../../components/Sigil';
import { Banner, Body, Button, Card, Keycap, Row, Screen, SectionTitle } from '../../components/ui';
import { confirmAction } from '../../data/confirm';
import { useData } from '../../data/store';
import { WEEKDAYS, WEEKDAYS_SHORT, startWorkout, useTraining } from '../../data/training';
import { useDirection, useTheme } from '../../theme';

export default function Entrainement() {
  const { repos, version, refresh } = useData();
  const data = useTraining();
  const t = useTheme();
  const d = useDirection();
  const today = localISODate(new Date());

  const start = (tpl: SessionTemplate | null) => {
    const id = startWorkout(repos, tpl, today);
    refresh();
    router.push({ pathname: '/seance/[id]', params: { id } });
  };

  const pause = useMemo(() => repos.settings.getElbowPause(), [repos, version]);
  const elbow = elbowStatus(pause, today);
  const reportPain = () => confirmAction(
    elbow.active ? 'La douleur persiste avec G1 seule ? G1 s’arrête aussi, jusqu’à ce que tu lèves la pause.' : 'Douleur au coude qui dure jusqu’au lendemain ? G2 s’arrête 2 semaines.',
    () => { repos.settings.setElbowPause(reportElbowPain(pause, today)); refresh(); },
    'Confirmer',
  );

  const recent = useMemo(() => [...data.workouts].reverse().slice(0, 12), [data.workouts]);
  const muscles = (tpl: SessionTemplate) => {
    const v = setsVolume(tpl.exercises.flatMap((e) => Array.from({ length: e.sets }, () => ({ exerciseId: e.exerciseId, loadKg: 0, reps: 1 }))), data.catalog);
    return (Object.entries(v) as [Muscle, number][]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([m]) => muscleLabel(m)).join(' · ');
  };

  return (
    <Screen hero={<Hero glyph="barbell" kicker={`${data.templates.length} séances types`} title="Entraînement" />}>
      <SectionTitle>Mes séances</SectionTitle>
      {data.templates.map((tpl) => {
        const sets = tpl.exercises.reduce((s, e) => s + e.sets, 0);
        const isToday = tpl.weekday !== null && tpl.weekday === new Date().getDay();
        const paused = elbow.paused.includes(tpl.id);
        return (
          <Card key={tpl.id} tone={paused ? 'danger' : isToday ? 'accent' : undefined}>
            <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Row style={{ gap: 8 }}>
                  <Keycap label={tpl.weekday === null ? '—' : WEEKDAYS_SHORT[tpl.weekday]!} tone={isToday ? 'accent' : undefined} />
                  <Text style={[d.type.label, { color: paused ? t.danger : isToday ? t.accent : t.muted }]}>{tpl.weekday === null ? 'Jour libre' : WEEKDAYS[tpl.weekday]}{isToday ? ' · aujourd’hui' : ''}{paused ? ' · en pause (coude)' : ''}</Text>
                </Row>
                <Text style={[d.type.heading, { color: t.text }]}>{tpl.name}</Text>
                <Text style={[d.type.small, { color: t.muted }]}>{tpl.exercises.length} exercices · {sets} séries · {muscles(tpl)}</Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel={`Modifier ${tpl.name}`} hitSlop={10} onPress={() => router.push({ pathname: '/modele/[id]', params: { id: tpl.id } })} style={styles.icon}>
                <Ionicons name="create-outline" size={22} color={t.muted} />
              </Pressable>
            </Row>
            <Button label="Démarrer" icon="play" variant={isToday && !paused ? 'primary' : 'secondary'} onPress={() => start(tpl)} />
          </Card>
        );
      })}
      <Row style={{ flexWrap: 'nowrap', gap: 8 }}>
        <View style={{ flex: 1 }}><Button label="Nouvelle séance" icon="add" variant="secondary" onPress={() => router.push({ pathname: '/modele/[id]', params: { id: 'nouveau' } })} /></View>
        <View style={{ flex: 1 }}><Button label="Séance libre" icon="flash-outline" variant="secondary" onPress={() => start(null)} /></View>
      </Row>

      <SectionTitle>Coude</SectionTitle>
      <Card tone={elbow.active ? 'danger' : undefined}>
        {elbow.active
          ? <Banner tone="danger" icon="bandage-outline">{elbow.message}{elbow.until ? ` Reprise le ${formatDayShort(addDays(elbow.until, 1)).replace(/\.?$/, '.')}` : ''}</Banner>
          : <Body muted>Douleur au coude qui dure jusqu’au lendemain : G2 s’arrête 2 semaines. Si elle persiste avec G1 seule, G1 s’arrête aussi et tu consultes.</Body>}
        {elbow.level < 2 && <Button label={elbow.active ? 'La douleur persiste' : 'Douleur au coude'} icon="bandage-outline" variant="danger" onPress={reportPain} />}
        {elbow.active && <Button label="Lever la pause" icon="checkmark" variant="secondary" onPress={() => { repos.settings.setElbowPause(null); refresh(); }} />}
      </Card>

      <SectionTitle>Historique</SectionTitle>
      {recent.length === 0 && (
        <Card>
          <Row style={{ flexWrap: 'nowrap', gap: 14 }}>
            <Glyph name="barbell" size={56} color={t.faint} dim={t.border} />
            <Body muted style={{ flex: 1 }}>Aucune séance encore. La première suggestion part de tes dernières charges notées.</Body>
          </Row>
        </Card>
      )}
      {recent.length > 0 && (
        <Card>
          {recent.map((w, i) => {
            const records = workoutRecords(w, data.workouts, data.catalog, data.baselines).length;
            return (
              <Pressable key={w.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/seance/[id]', params: { id: w.id } })} style={({ pressed }) => [styles.row, i > 0 && { borderTopColor: t.border, borderTopWidth: StyleSheet.hairlineWidth }, pressed && { backgroundColor: t.raised }]}>
                <Text numberOfLines={1} style={[d.type.number, { color: t.muted, width: 112, fontSize: 14 }]}>{formatDayShort(w.date)}</Text>
                <Text style={[d.type.strong, { color: t.text, flex: 1 }]}>{w.name}</Text>
                <Text style={[d.type.number, { color: t.muted, fontSize: 14 }]}>{w.sets.length} séries</Text>
                {records > 0 && <Ionicons name="trophy" size={16} color={t.success} accessibilityLabel={`${records} record${records > 1 ? 's' : ''}`} />}
              </Pressable>
            );
          })}
        </Card>
      )}

      <SectionTitle>Exercices</SectionTitle>
      <Card>
        {data.exercises.map((ex, i) => {
          const h = exerciseHistory(data.workouts, ex);
          const last = h.at(-1);
          return (
            <Pressable key={ex.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/exercice/[id]', params: { id: ex.id } })} style={({ pressed }) => [styles.row, i > 0 && { borderTopColor: t.border, borderTopWidth: StyleSheet.hairlineWidth }, pressed && { backgroundColor: t.raised }]}>
              <Text style={[d.type.body, { color: t.text, flex: 1 }]}>{ex.name}</Text>
              <Text style={[d.type.number, { color: t.muted, fontSize: 14 }]}>{last ? `${h.length} séance${h.length > 1 ? 's' : ''}` : '—'}</Text>
              <Ionicons name="chevron-forward" size={16} color={t.faint} />
            </Pressable>
          );
        })}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingVertical: 8 },
});
