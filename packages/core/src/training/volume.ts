/**
 * Volume d'entraînement en séries effectives : une série compte 1 pour chaque muscle principal
 * de l'exercice et 0,5 pour chaque muscle secondaire. Un exercice unilatéral compte une série par série
 * (les deux côtés forment une série). Les séries à 0 répétition ne comptent pas.
 */
import type { Exercise, LoggedSet, Muscle, Workout } from './types';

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

export const catalogOf = (exercises: readonly Exercise[]): Map<string, Exercise> => new Map(exercises.map((e) => [e.id, e]));
