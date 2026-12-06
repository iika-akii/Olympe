/**
 * Progression : double progression (on monte les répétitions dans la fourchette sur toutes les séries,
 * puis la charge), force estimée et records.
 */
import type { ISODate } from '../domain';
import type { Exercise, SetPerf, TemplateExercise, Workout } from './types';

/** Répétitions retenues pour une série : le côté le plus faible d'un exercice unilatéral. */
export const setReps = (s: SetPerf): number => (s.repsOther === undefined ? s.reps : Math.min(s.reps, s.repsOther));

/**
 * Force estimée d'une série (formule d'Epley, 1 répétition maximale). Sans charge (poids du corps) ou en secondes,
 * on garde les répétitions (ou secondes) : la comparaison reste juste d'une séance à l'autre pour un même exercice.
 */
export function setScore(s: SetPerf, ex: Pick<Exercise, 'measure'>): number {
  const reps = setReps(s);
  if (reps <= 0) return 0;
  if (ex.measure === 'secondes' || s.loadKg <= 0) return reps;
  return Math.round(s.loadKg * (1 + reps / 30) * 10) / 10;
}

export type Advice = 'premiere' | 'monter' | 'maintenir' | 'consolider' | 'baisser';

export interface Suggestion {
  advice: Advice;
  /** Charge proposée (kg), null si rien n'est connu. */
  loadKg: number | null;
  /** Répétitions visées, série par série. */
  targetReps: number[];
  /** Phrase courte affichée sous l'exercice. */
  message: string;
}

const round = (x: number) => Math.round(x * 100) / 100;

/**
 * Suggestion pour la prochaine séance d'un exercice.
 * `history` : les performances précédentes, de la plus récente à la plus ancienne (au moins la dernière).
 * Règles : toutes les séries au haut de la fourchette → on monte la charge et on repart du bas ;
 * deux séances de suite sous le bas de la fourchette à la même charge → on baisse ;
 * une seule → on consolide ; sinon on garde la charge et on vise une répétition de plus par série.
 */
export function suggestNext(ex: Exercise, te: TemplateExercise, history: readonly (readonly SetPerf[])[]): Suggestion {
  const last = history.find((h) => h.length > 0);
  const unit = ex.measure === 'secondes' ? 's' : 'reps';
  if (!last) {
    return { advice: 'premiere', loadKg: null, targetReps: Array(te.sets).fill(te.repMin), message: `Première fois : trouve une charge pour ${te.repMin}-${te.repMax} ${unit}.` };
  }
  const load = Math.max(...last.map((s) => s.loadKg));
  const atLoad = last.filter((s) => s.loadKg === load).map(setReps);
  const counted = atLoad.slice(0, te.sets);
  const allTop = counted.length >= te.sets && counted.every((r) => r >= te.repMax);
  if (allTop) {
    if (ex.loadStepKg <= 0) {
      return { advice: 'monter', loadKg: load, targetReps: Array(te.sets).fill(te.repMax), message: `Haut de fourchette atteint : ajoute du lest ou ralentis la descente.` };
    }
    const next = round(load + ex.loadStepKg);
    return { advice: 'monter', loadKg: next, targetReps: Array(te.sets).fill(te.repMin), message: `Toutes les séries à ${te.repMax} : passe à ${next} kg, vise ${te.repMin} ${unit}.` };
  }
  const below = (perf: readonly SetPerf[]) => {
    const l = Math.max(...perf.map((s) => s.loadKg));
    return l === load && perf.filter((s) => s.loadKg === l).every((s) => setReps(s) < te.repMin);
  };
  const prev = history.filter((h) => h.length > 0)[1];
  if (below(last) && prev && below(prev) && ex.loadStepKg > 0 && load - ex.loadStepKg > 0) {
    const next = round(load - ex.loadStepKg);
    return { advice: 'baisser', loadKg: next, targetReps: Array(te.sets).fill(te.repMin), message: `Deux séances sous ${te.repMin} ${unit} : redescends à ${next} kg et reconstruis.` };
  }
  if (below(last)) {
    return { advice: 'consolider', loadKg: load, targetReps: Array(te.sets).fill(te.repMin), message: `Sous la fourchette : garde ${load} kg, vise ${te.repMin} ${unit} partout.` };
  }
  const targets = Array.from({ length: te.sets }, (_, i) => Math.min(te.repMax, (counted[i] ?? te.repMin - 1) + 1));
  return { advice: 'maintenir', loadKg: load, targetReps: targets, message: `Garde ${load} kg, une ${unit === 's' ? 'seconde' : 'répétition'} de plus par série.` };
}

export interface ExerciseSession { date: ISODate; workoutId: string; sets: SetPerf[]; best: number; topLoadKg: number; volumeKg: number }

/** Historique d'un exercice, de la séance la plus ancienne à la plus récente. */
export function exerciseHistory(workouts: readonly Workout[], ex: Exercise): ExerciseSession[] {
  return [...workouts]
    .sort((a, b) => (a.date === b.date ? a.id.localeCompare(b.id) : a.date.localeCompare(b.date)))
    .map((w) => {
      const sets = w.sets.filter((s) => s.exerciseId === ex.id);
      return {
        date: w.date,
        workoutId: w.id,
        sets: sets.map(({ loadKg, reps, repsOther }) => (repsOther === undefined ? { loadKg, reps } : { loadKg, reps, repsOther })),
        best: Math.max(0, ...sets.map((s) => setScore(s, ex))),
        topLoadKg: Math.max(0, ...sets.map((s) => s.loadKg)),
        volumeKg: sets.reduce((sum, s) => sum + s.loadKg * (s.reps + (s.repsOther ?? 0)) / (s.repsOther === undefined ? 1 : 2), 0),
      };
    })
    .filter((h) => h.sets.length > 0);
}

/** Performances précédentes d'un exercice avant `beforeDate` (exclue), de la plus récente à la plus ancienne. */
export function previousPerformances(workouts: readonly Workout[], exerciseId: string, beforeDate: ISODate, excludeWorkoutId?: string): SetPerf[][] {
  return [...workouts]
    .filter((w) => w.date <= beforeDate && w.id !== excludeWorkoutId)
    .sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)))
    .map((w) => w.sets.filter((s) => s.exerciseId === exerciseId).map(({ loadKg, reps, repsOther }) => (repsOther === undefined ? { loadKg, reps } : { loadKg, reps, repsOther })))
    .filter((p) => p.length > 0);
}

/** Meilleur score d'un exercice avant une date (exclue), en comptant la dernière performance connue du programme. */
export function bestBefore(workouts: readonly Workout[], ex: Exercise, date: ISODate, baseline: readonly SetPerf[] = []): number {
  const before = workouts.filter((w) => w.date < date).flatMap((w) => w.sets.filter((s) => s.exerciseId === ex.id));
  return Math.max(0, ...before.map((s) => setScore(s, ex)), ...baseline.map((s) => setScore(s, ex)));
}

/** Records battus dans une séance : exercices dont la meilleure série dépasse tout ce qui précède (dernière performance du programme comprise). */
export function workoutRecords(w: Workout, workouts: readonly Workout[], catalog: ReadonlyMap<string, Exercise>, baselines: ReadonlyMap<string, readonly SetPerf[]> = new Map()): string[] {
  const prior = workouts.filter((x) => x.id !== w.id && (x.date < w.date || (x.date === w.date && x.id < w.id)));
  const ids = [...new Set(w.sets.map((s) => s.exerciseId))];
  return ids.filter((id) => {
    const ex = catalog.get(id);
    if (!ex) return false;
    const score = (s: SetPerf) => setScore(s, ex);
    const best = Math.max(0, ...w.sets.filter((s) => s.exerciseId === id).map(score));
    const before = Math.max(0, ...prior.flatMap((x) => x.sets.filter((s) => s.exerciseId === id)).map(score), ...(baselines.get(id) ?? []).map(score));
    return best > before;
  });
}
