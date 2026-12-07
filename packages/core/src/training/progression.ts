/**
 * Progression : les quatre méthodes du programme (top set + back-offs, double progression, séries max,
 * paliers de grip), force estimée et records.
 */
import type { ISODate } from '../domain';
import { methodOf, type Exercise, type ProgressionMethod, type SetPerf, type TemplateExercise, type Workout } from './types';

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
export type SetRole = 'top' | 'backoff' | 'serie';

/** Cible d'une série : charge, répétitions (ou secondes) visées et fourchette. */
export interface SetTarget { role: SetRole; loadKg: number | null; reps: number; repMin: number; repMax: number }

export interface Suggestion {
  advice: Advice;
  method: ProgressionMethod;
  /** Charge proposée (kg) : celle du top set, ou des séries de travail ; null si rien n'est connu. */
  loadKg: number | null;
  /** Répétitions visées, série par série. */
  targetReps: number[];
  /** Série par série : rôle, charge, répétitions visées. */
  sets: SetTarget[];
  /** Phrase courte affichée sous l'exercice. */
  message: string;
  /** Rappel quand la force stagne : normal en déficit, on ne force pas. */
  note?: string;
}

const round = (x: number) => Math.round(x * 100) / 100;
/** Arrondi au palier (comme ROUND d'Excel pour des charges positives). */
export const roundToStep = (x: number, step: number): number => (step > 0 ? round(Math.round(x / step) * step) : round(x));

/** Back-off : −10 % (par défaut) du top set, arrondi au palier de l'exercice (2,5 kg à défaut). */
export function backoffLoad(topKg: number, ex: Pick<Exercise, 'loadStepKg'>, pct = 0.9): number {
  return roundToStep(topKg * pct, ex.loadStepKg > 0 ? ex.loadStepKg : 2.5);
}

const kg = (x: number) => `${String(round(x)).replace('.', ',')} kg`;
const count = (n: number, ex: Pick<Exercise, 'measure'>) => (ex.measure === 'secondes' ? `${n} s` : `${n} rep${n > 1 ? 's' : ''}`);
const range = (a: number, b: number, ex: Pick<Exercise, 'measure'>) => (a === b ? count(a, ex) : ex.measure === 'secondes' ? `${a}-${b} s` : `${a}-${b} reps`);

/** Charge la plus lourde d'une séance, et les séries faites à cette charge (dans l'ordre). */
function atTopLoad(perf: readonly SetPerf[]) {
  const load = Math.max(...perf.map((s) => s.loadKg));
  return { load, reps: perf.filter((s) => s.loadKg === load).map(setReps) };
}

function uniform(role: SetRole, n: number, loadKg: number | null, reps: (i: number) => number, te: Pick<TemplateExercise, 'repMin' | 'repMax'>): SetTarget[] {
  return Array.from({ length: n }, (_, i) => ({ role, loadKg, reps: reps(i), repMin: te.repMin, repMax: te.repMax }));
}

function topBackoffSets(ex: Exercise, te: TemplateExercise, topKg: number | null, topReps: number, boReps: (i: number) => number): SetTarget[] {
  const bo = te.progression?.method === 'top-backoff' ? te.progression.backoff : { repMin: te.repMin, repMax: te.repMax, pct: 0.9 };
  const boKg = topKg === null ? null : backoffLoad(topKg, ex, bo.pct);
  return [
    { role: 'top', loadKg: topKg, reps: topReps, repMin: te.repMin, repMax: te.repMax },
    ...Array.from({ length: Math.max(0, te.sets - 1) }, (_, i) => ({ role: 'backoff' as const, loadKg: boKg, reps: boReps(i), repMin: bo.repMin, repMax: bo.repMax })),
  ];
}

const withTargets = (s: Omit<Suggestion, 'targetReps'>): Suggestion => ({ ...s, targetReps: s.sets.map((x) => x.reps) });

/** La force stagne : trois séances à la même charge sans mieux faire. */
function stalled(ex: Exercise, history: readonly (readonly SetPerf[])[]): boolean {
  const h = history.filter((x) => x.length > 0).slice(0, 3);
  if (h.length < 3) return false;
  const loads = h.map((x) => Math.max(...x.map((s) => s.loadKg)));
  const best = (x: readonly SetPerf[]) => Math.max(...x.map((s) => setScore(s, ex)));
  return loads.every((l) => l === loads[0]) && best(h[0]!) <= best(h[2]!);
}

export const STALL_NOTE = 'Ça stagne : normal en déficit. Pas de montée forcée au prix des reps.';

/**
 * Suggestion pour la prochaine séance d'un exercice, selon la méthode de sa ligne de programme.
 * `history` : les performances précédentes, de la plus récente à la plus ancienne.
 * Règles (feuille « Progression » du programme) :
 * - Top set + back-offs : top set au haut de la fourchette → +1 palier (back-offs à −10 %, arrondis) ;
 *   top set 2 reps ou plus sous le bas → palier précédent.
 * - Double progression : toutes les séries au haut → plus petit palier ;
 *   1re série 2 reps ou plus sous le bas → saut trop gros, palier précédent.
 * - Séries max : le haut du repère (12) sur toutes les séries → plus petit palier ; 1re série sous le bas (8) → palier en dessous.
 * - Palier (grip) : seuil atteint (sur toutes les séries ou une seule) → l'action prévue ; sinon on garde la charge.
 * - Toutes : en déficit, pas de montée forcée au prix des reps ; une force qui stagne est normale.
 */
export function suggestNext(ex: Exercise, te: TemplateExercise, history: readonly (readonly SetPerf[])[]): Suggestion {
  const method = methodOf(te);
  const last = history.find((h) => h.length > 0);
  const step = ex.loadStepKg;

  if (!last) {
    const start = te.startKg ?? null;
    const sets = method === 'top-backoff'
      ? topBackoffSets(ex, te, start, te.repMin, () => (te.progression?.method === 'top-backoff' ? te.progression.backoff.repMin : te.repMin))
      : uniform('serie', te.sets, start, () => (te.progression?.method === 'seuil' && te.progression.all ? te.progression.threshold : te.repMin), te);
    const target = method === 'seuil' && te.progression?.method === 'seuil' ? (te.progression.all ? count(te.progression.threshold, ex) : 'le maximum') : range(te.repMin, te.repMax, ex);
    const message = start === null
      ? `Première fois : trouve une charge pour ${target}.`
      : start > 0
        ? `Départ du programme : ${kg(start)}${method === 'top-backoff' ? ` (back-offs ${kg(backoffLoad(start, ex, te.progression?.method === 'top-backoff' ? te.progression.backoff.pct : 0.9))})` : ''}, vise ${target}.`
        : `Poids du corps : vise ${target}.`;
    return withTargets({ advice: 'premiere', method, loadKg: start, sets, message });
  }

  const note = stalled(ex, history) ? STALL_NOTE : undefined;
  const { load, reps } = atTopLoad(last);
  const up = round(load + step);
  const down = round(load - step);
  const canDown = step > 0 && down > 0;

  if (method === 'top-backoff') {
    const bo = te.progression?.method === 'top-backoff' ? te.progression.backoff : { repMin: te.repMin, repMax: te.repMax, pct: 0.9 };
    const top = reps[0] ?? 0;
    const lastBo = last.filter((s) => s.loadKg < load).map(setReps);
    if (top >= te.repMax && step > 0) {
      return withTargets({ advice: 'monter', method, loadKg: up, sets: topBackoffSets(ex, te, up, te.repMin, () => bo.repMin), message: `Top set à ${count(top, ex)} : passe à ${kg(up)}, back-offs à ${kg(backoffLoad(up, ex, bo.pct))}.` });
    }
    if (top <= te.repMin - 2 && canDown) {
      return withTargets({ advice: 'baisser', method, loadKg: down, sets: topBackoffSets(ex, te, down, te.repMin, () => bo.repMin), message: `Top set à ${count(top, ex)}, 2 sous la fourchette : reviens à ${kg(down)}.` });
    }
    const topTarget = Math.min(te.repMax, Math.max(te.repMin, top + 1));
    const sets = topBackoffSets(ex, te, load, topTarget, (i) => Math.min(bo.repMax, Math.max(bo.repMin, (lastBo[i] ?? bo.repMin - 1) + 1)));
    return withTargets({ advice: 'maintenir', method, loadKg: load, sets, message: `Garde ${kg(load)} : vise ${count(topTarget, ex)} sur le top set, back-offs à ${kg(sets[1]?.loadKg ?? load)}.`, ...(note ? { note } : {}) });
  }

  if (method === 'seuil' && te.progression?.method === 'seuil') {
    const r = te.progression;
    const reached = r.all ? reps.length >= te.sets && reps.slice(0, te.sets).every((x) => x >= r.threshold) : reps.some((x) => x >= r.threshold);
    if (reached) {
      const next = r.stepKg > 0 ? round(load + r.stepKg) : load;
      return withTargets({ advice: 'monter', method, loadKg: next, sets: uniform('serie', te.sets, next, () => (r.all ? r.threshold : te.repMin), te), message: `Seuil atteint (${count(r.threshold, ex)}) : ${r.action}.` });
    }
    const message = r.all
      ? `Garde ${kg(load)} : vise ${te.sets} × ${count(r.threshold, ex)}.`
      : `Garde ${kg(load)} : au maximum, palier à ${count(r.threshold, ex)}.`;
    return withTargets({ advice: 'maintenir', method, loadKg: load, sets: uniform('serie', te.sets, load, () => r.threshold, te), message, ...(note ? { note } : {}) });
  }

  const counted = reps.slice(0, te.sets);
  const first = counted[0] ?? 0;
  const allTop = counted.length >= te.sets && counted.every((x) => x >= te.repMax);
  if (allTop) {
    if (step <= 0) {
      return withTargets({ advice: 'monter', method, loadKg: load, sets: uniform('serie', te.sets, load, () => te.repMax, te), message: 'Haut de fourchette atteint : variante plus dure, lest ou descente plus lente.' });
    }
    return withTargets({ advice: 'monter', method, loadKg: up, sets: uniform('serie', te.sets, up, () => te.repMin, te), message: `${count(te.repMax, ex)} sur toutes les séries : passe à ${kg(up)}, vise ${count(te.repMin, ex)}.` });
  }
  const tooLow = method === 'max' ? first < te.repMin : first <= te.repMin - 2;
  if (tooLow && canDown) {
    const why = method === 'max' ? `Moins de ${count(te.repMin, ex)}` : `1re série à ${count(first, ex)} : saut trop gros`;
    return withTargets({ advice: 'baisser', method, loadKg: down, sets: uniform('serie', te.sets, down, () => te.repMin, te), message: `${why}, reviens à ${kg(down)}.` });
  }
  const targets = (i: number) => Math.min(te.repMax, (counted[i] ?? te.repMin - 1) + 1);
  if (counted.every((x) => x < te.repMin)) {
    return withTargets({ advice: 'consolider', method, loadKg: load, sets: uniform('serie', te.sets, load, () => te.repMin, te), message: `Sous la fourchette : garde ${load > 0 ? kg(load) : 'la variante'}, vise ${count(te.repMin, ex)} partout.`, ...(note ? { note } : {}) });
  }
  const message = method === 'max'
    ? `Garde ${load > 0 ? kg(load) : 'le poids du corps'} : au maximum à chaque série (repère ${range(te.repMin, te.repMax, ex)}).`
    : `Garde ${load > 0 ? kg(load) : 'le poids du corps'}, une ${ex.measure === 'secondes' ? 'seconde' : 'répétition'} de plus par série.`;
  return withTargets({ advice: 'maintenir', method, loadKg: load, sets: uniform('serie', te.sets, load, targets, te), message, ...(note ? { note } : {}) });
}

/**
 * Cible de la prochaine série d'une séance en cours. Le back-off se recalcule sur le top set réellement fait
 * (−10 %, arrondi) ; sinon on garde la charge de la série précédente, ou celle proposée.
 */
export function nextSetTarget(ex: Exercise, te: TemplateExercise, s: Suggestion, logged: readonly SetPerf[]): { role: SetRole; loadKg: number; reps: number } {
  const i = logged.length;
  const plan = s.sets[i] ?? s.sets.at(-1);
  const reps = plan?.reps ?? te.repMin;
  if (te.progression?.method === 'top-backoff' && i === 1) {
    return { role: 'backoff', loadKg: backoffLoad(logged[0]!.loadKg, ex, te.progression.backoff.pct), reps };
  }
  return { role: plan?.role ?? 'serie', loadKg: logged.at(-1)?.loadKg ?? plan?.loadKg ?? 0, reps };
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

export interface EvolutionRow extends ExerciseSession {
  /** La meilleure série bat tout ce qui précède (dernière performance notée avant l'app comprise). */
  record: boolean;
  /** Écart avec la séance précédente : meilleure série, charge max ; null pour la première. */
  deltaBest: number | null;
  deltaLoadKg: number | null;
}

/** Évolution d'un exercice séance par séance, de la plus ancienne à la plus récente. */
export function exerciseEvolution(history: readonly ExerciseSession[], ex: Exercise, baseline: readonly SetPerf[] = []): EvolutionRow[] {
  let best = Math.max(0, ...baseline.map((s) => setScore(s, ex)));
  return history.map((h, i) => {
    const prev = history[i - 1];
    const record = h.best > best;
    if (record) best = h.best;
    return {
      ...h,
      record,
      deltaBest: prev ? Math.round((h.best - prev.best) * 10) / 10 : null,
      deltaLoadKg: prev ? round(h.topLoadKg - prev.topLoadKg) : null,
    };
  });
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
