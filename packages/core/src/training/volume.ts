/**
 * Volume d'entraînement en séries effectives : une série compte 1 pour chaque muscle principal
 * de l'exercice et 0,5 pour chaque muscle secondaire. Un exercice unilatéral compte une série par série
 * (les deux côtés forment une série). Les séries à 0 répétition ne comptent pas.
 */
import { MUSCLES, type Exercise, type LoggedSet, type Muscle, type Workout } from './types';

export type MuscleVolume = Partial<Record<Muscle, number>>;

/** Repère usuel pour l'hypertrophie, en séries effectives par muscle et par semaine. [Estimé] */
export const WEEKLY_SETS_TARGET = { min: 10, max: 20 } as const;

export function setsVolume(sets: readonly LoggedSet[], catalog: ReadonlyMap<string, Exercise>): MuscleVolume {
  const v: MuscleVolume = {};
  const add = (m: Muscle, x: number) => { v[m] = (v[m] ?? 0) + x; };
  for (const s of sets) {
    if (s.reps <= 0 && (s.repsOther ?? 0) <= 0) continue;
    const ex = catalog.get(s.exerciseId);
    if (!ex) continue;
    ex.primary.forEach((m) => add(m, 1));
    ex.secondary.forEach((m) => add(m, 0.5));
  }
  return v;
}

export function workoutsVolume(workouts: readonly Workout[], catalog: ReadonlyMap<string, Exercise>): MuscleVolume {
  return setsVolume(workouts.flatMap((w) => w.sets), catalog);
}

/** Zone par rapport au repère hebdomadaire. */
export function volumeZone(weeklySets: number): 'bas' | 'cible' | 'haut' {
  if (weeklySets < WEEKLY_SETS_TARGET.min) return 'bas';
  if (weeklySets > WEEKLY_SETS_TARGET.max) return 'haut';
  return 'cible';
}

/**
 * Carte de chaleur des muscles : un niveau de 0 (rien) à 4 (au-delà) par muscle.
 * Seuils [a, b, c] en séries effectives : 1 sous a, 2 de a à b (exclu), 3 de b à c (inclus), 4 au-delà de c.
 */
export type HeatLevel = 0 | 1 | 2 | 3 | 4;
export type HeatSteps = readonly [number, number, number];

/** Une séance : 4 à 6 séries effectives pour un muscle est une bonne dose, au-delà c'est beaucoup. [Estimé] */
export const SESSION_HEAT: HeatSteps = [2, 4, 6];
/** Une semaine : le niveau 3 est exactement le repère de 10 à 20 séries (`volumeZone` « cible »). */
export const WEEKLY_HEAT: HeatSteps = [5, WEEKLY_SETS_TARGET.min, WEEKLY_SETS_TARGET.max];

export function heatLevel(sets: number, [a, b, c]: HeatSteps): HeatLevel {
  if (!(sets > 0)) return 0;
  if (sets < a) return 1;
  if (sets < b) return 2;
  if (sets <= c) return 3;
  return 4;
}

export function muscleHeat(v: MuscleVolume, steps: HeatSteps): Record<Muscle, HeatLevel> {
  return Object.fromEntries(MUSCLES.map((m) => [m.id, heatLevel(v[m.id] ?? 0, steps)])) as Record<Muscle, HeatLevel>;
}

/** Volume prévu d'une séance type : chaque série prévue comptée comme faite. */
export function templateVolume(exercises: readonly { exerciseId: string; sets: number }[], catalog: ReadonlyMap<string, Exercise>): MuscleVolume {
  return setsVolume(exercises.flatMap((e) => Array.from({ length: e.sets }, () => ({ exerciseId: e.exerciseId, loadKg: 0, reps: 1 }))), catalog);
}

export const catalogOf = (exercises: readonly Exercise[]): Map<string, Exercise> => new Map(exercises.map((e) => [e.id, e]));
