/**
 * Entraînement, en trois vues courtes au lieu d'un long défilement :
 * - Séances : la séance du jour (« Démarrer » en évidence), les séances types (jour, nom, ▶ ; un appui ouvre
 *   le réglage), « Nouvelle séance », « Séance libre », et l'état du coude (le garde-fou reste ici) ;
 * - Historique : les séances faites ;
 * - Exercices : l'évolution de chaque exercice (un appui ouvre sa fiche).
 * Au choix (Réglages ou « Détails ») : le résumé de chaque séance type, l'explication du coude et son bouton
 * (toujours visible pendant une pause), la légende de l'évolution.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  addDays, elbowStatus, exerciseEvolution, exerciseHistory, formatDayShort, formatNumber, localISODate, muscleLabel, reportElbowPain, setsVolume, workoutRecords,
  type Muscle, type SessionTemplate,
} from '@kcal0/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { Choices, DetailsButton, IconButton, ListRow } from '../../components/Details';
import { Hero } from '../../components/Hero';
import { Glyph } from '../../components/Sigil';
import { Banner, Body, Button, Card, Keycap, Row, Screen } from '../../components/ui';
import { confirmAction } from '../../data/confirm';
import { useViewDetails } from '../../data/details';
import { useData } from '../../data/store';
import { WEEKDAYS_SHORT, startWorkout, useTraining } from '../../data/training';
import { useDirection, useTheme } from '../../theme';

type Vue = 'seances' | 'historique' | 'exercices';
const VUES: readonly { id: Vue; label: string }[] = [
  { id: 'seances', label: 'Séances' },
  { id: 'historique', label: 'Historique' },
  { id: 'exercices', label: 'Exercices' },
];
const isVue = (v: unknown): v is Vue => VUES.some((x) => x.id === v);

export default function Entrainement() {
  const params = useLocalSearchParams<{ vue?: string }>();
  const [vue, setVue] = useState<Vue>(isVue(params.vue) ? params.vue : 'seances');
  const data = useTraining();
  return (
    <Screen hero={<Hero glyph="uruz" kicker={`${data.templates.length} séances types`} title="Entraînement" />}>
      <Choices role="tab" options={VUES} value={vue} onChange={setVue} />
      {vue === 'seances' ? <Seances /> : vue === 'historique' ? <Historique /> : <Exercices />}
    </Screen>
  );
}

function Seances() {
  const { repos, version, refresh } = useData();
  const data = useTraining();
  const t = useTheme();
  const d = useDirection();
  const details = useViewDetails(['chiffres', 'explications']);
  const today = localISODate(new Date());
  const wd = new Date().getDay();

  const start = (tpl: SessionTemplate | null) => {
    const id = startWorkout(repos, tpl, today);
    refresh();
    router.push({ pathname: '/seance/[id]', params: { id } });
  };
  const edit = (id: string) => router.push({ pathname: '/modele/[id]', params: { id } });

  const pause = useMemo(() => repos.settings.getElbowPause(), [repos, version]);
  const elbow = elbowStatus(pause, today);
  const reportPain = () => confirmAction(
    elbow.active ? 'La douleur persiste avec G1 seule ? G1 s’arrête aussi, jusqu’à ce que tu lèves la pause.' : 'Douleur au coude qui dure jusqu’au lendemain ? G2 s’arrête 2 semaines.',
    () => { repos.settings.setElbowPause(reportElbowPain(pause, today)); refresh(); },
    'Confirmer',
  );
  const muscles = (tpl: SessionTemplate) => {
    const v = setsVolume(tpl.exercises.flatMap((e) => Array.from({ length: e.sets }, () => ({ exerciseId: e.exerciseId, loadKg: 0, reps: 1 }))), data.catalog);
    return (Object.entries(v) as [Muscle, number][]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([m]) => muscleLabel(m)).join(' · ');
  };

  const planned = data.templates.find((x) => x.weekday === wd) ?? null;
  const plannedPaused = planned !== null && elbow.paused.includes(planned.id);

  return (
    <>
      {planned && (
        <Card tone={plannedPaused ? 'danger' : 'accent'}>
          <Text style={[d.type.label, { color: plannedPaused ? t.danger : t.accent }]}>{plannedPaused ? 'Aujourd’hui · en pause (coude)' : 'Aujourd’hui'}</Text>
          <Text style={[d.type.title, { color: t.text }]}>{planned.name}</Text>
          <Button label="Démarrer" icon="play" variant={plannedPaused ? 'secondary' : 'primary'} onPress={() => start(planned)} />
        </Card>
      )}

      <Card>
        {data.templates.map((tpl, i) => {
          const isToday = tpl.weekday !== null && tpl.weekday === wd;
          const paused = elbow.paused.includes(tpl.id);
          const sets = tpl.exercises.reduce((s, e) => s + e.sets, 0);
          return (
            <ListRow key={tpl.id} first={i === 0} label={`Modifier ${tpl.name}`} onPress={() => edit(tpl.id)}>
              <Keycap label={tpl.weekday === null ? '—' : WEEKDAYS_SHORT[tpl.weekday]!} tone={isToday ? 'accent' : undefined} />
              <View style={{ flex: 1 }}>
                <Text style={[d.type.strong, { color: t.text }]}>{tpl.name}</Text>
                {paused && <Text style={[d.type.small, { color: t.danger }]}>En pause (coude)</Text>}
                {details.show('chiffres') && <Text style={[d.type.small, { color: t.muted }]}>{tpl.exercises.length} exercices · {sets} séries · {muscles(tpl)}</Text>}
              </View>
              <IconButton icon="play" label={`Démarrer ${tpl.name}`} color={t.accent} onPress={() => start(tpl)} />
            </ListRow>
          );
        })}
      </Card>
      <Row style={{ flexWrap: 'nowrap', gap: 8 }}>
        <View style={{ flex: 1 }}><Button label="Nouvelle séance" icon="add" variant="secondary" onPress={() => edit('nouveau')} /></View>
        <View style={{ flex: 1 }}><Button label="Séance libre" icon="flash-outline" variant="secondary" onPress={() => start(null)} /></View>
      </Row>

      {elbow.active ? (
        <Card tone="danger">
          <Banner tone="danger" icon="bandage-outline">{elbow.message}{elbow.until ? ` Reprise le ${formatDayShort(addDays(elbow.until, 1)).replace(/\.?$/, '.')}` : ''}</Banner>
          {elbow.level < 2 && <Button label="La douleur persiste" icon="bandage-outline" variant="danger" onPress={reportPain} />}
          <Button label="Lever la pause" icon="checkmark" variant="secondary" onPress={() => { repos.settings.setElbowPause(null); refresh(); }} />
        </Card>
      ) : (
        <>
          <Row style={{ gap: 8 }}>
            <Ionicons name="bandage-outline" size={18} color={t.success} />
            <Text style={[d.type.label, { color: t.muted }]}>Coude : pas de pause</Text>
          </Row>
          {details.show('explications') && (
            <Card>
              <Body muted>Douleur au coude qui dure jusqu’au lendemain : G2 s’arrête 2 semaines. Si elle persiste avec G1 seule, G1 s’arrête aussi et tu consultes.</Body>
              <Button label="Douleur au coude" icon="bandage-outline" variant="danger" onPress={reportPain} />
            </Card>
          )}
        </>
      )}

      <DetailsButton open={details.open} hidden={details.hidden} onToggle={details.toggle} />
    </>
  );
}

function Historique() {
  const data = useTraining();
  const t = useTheme();
  const d = useDirection();
  const recent = useMemo(() => [...data.workouts].reverse(), [data.workouts]);
  if (recent.length === 0) {
    return (
      <Card>
        <Row style={{ flexWrap: 'nowrap', gap: 14 }}>
          <Glyph name="uruz" size={56} color={t.faint} dim={t.border} />
          <Body muted style={{ flex: 1 }}>Aucune séance encore.</Body>
        </Row>
      </Card>
    );
  }
  return (
    <Card>
      {recent.map((w, i) => {
        const records = workoutRecords(w, data.workouts, data.catalog, data.baselines).length;
        return (
          <ListRow key={w.id} first={i === 0} label={`${w.name}, ${formatDayShort(w.date)}, ${w.sets.length} séries`} onPress={() => router.push({ pathname: '/seance/[id]', params: { id: w.id } })}>
            <Text numberOfLines={1} style={[d.type.number, { color: t.muted, width: 104, fontSize: 14 }]}>{formatDayShort(w.date)}</Text>
            <Text style={[d.type.strong, { color: t.text, flex: 1 }]}>{w.name}</Text>
            <Text style={[d.type.number, { color: t.muted, fontSize: 14 }]}>{w.sets.length} séries</Text>
            {records > 0 && <Ionicons name="trophy" size={16} color={t.success} accessibilityLabel={`${records} record${records > 1 ? 's' : ''}`} />}
          </ListRow>
        );
      })}
    </Card>
  );
}

function Exercices() {
  const data = useTraining();
  const t = useTheme();
  const d = useDirection();
  const details = useViewDetails(['chiffres', 'explications']);
  // Exercices déjà faits d'abord (le plus récent en tête), puis les autres par ordre alphabétique.
  const evolution = useMemo(() => data.exercises
    .map((ex) => ({ ex, rows: exerciseEvolution(exerciseHistory(data.workouts, ex), ex, data.baselines.get(ex.id)) }))
    .sort((a, b) => (b.rows.at(-1)?.date ?? '').localeCompare(a.rows.at(-1)?.date ?? '') || a.ex.name.localeCompare(b.ex.name)), [data]);

  return (
    <>
      <Card>
        {evolution.map(({ ex, rows }, i) => {
          const last = rows.at(-1);
          const unit = ex.measure === 'secondes' ? 's' : ex.loadStepKg > 0 ? 'kg' : 'reps';
          const delta = last?.deltaBest ?? null;
          return (
            <ListRow key={ex.id} first={i === 0} label={`Évolution : ${ex.name}`} onPress={() => router.push({ pathname: '/exercice/[id]', params: { id: ex.id } })}>
              <View style={{ flex: 1 }}>
                <Text style={[d.type.body, { color: t.text }]}>{ex.name}</Text>
                {details.show('chiffres') && last && <Text style={[d.type.small, { color: t.muted }]}>{rows.length} séance{rows.length > 1 ? 's' : ''} · dernière le {formatDayShort(last.date)}</Text>}
              </View>
              {last ? (
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[d.type.number, { color: t.text, fontSize: 14 }]}>{formatNumber(Math.round(last.best))} {unit}</Text>
                  {delta !== null && (
                    <Text style={[d.type.number, { fontSize: 12, color: delta > 0 ? t.success : delta < 0 ? t.danger : t.muted }]}>
                      {delta > 0 ? '▲ +' : delta < 0 ? '▼ −' : '= '}{formatNumber(Math.abs(delta))}
                    </Text>
                  )}
                </View>
              ) : <Text style={[d.type.number, { color: t.muted, fontSize: 14 }]}>—</Text>}
              {last?.record && <Ionicons name="trophy" size={14} color={t.success} accessibilityLabel="Record à la dernière séance" />}
              <Ionicons name="chevron-forward" size={16} color={t.muted} />
            </ListRow>
          );
        })}
        {details.show('explications') && <Body muted>Meilleure série de la dernière séance (force estimée pour les exercices chargés) et écart avec la séance d’avant.</Body>}
      </Card>
      <DetailsButton open={details.open} hidden={details.hidden} onToggle={details.toggle} />
    </>
  );
}
