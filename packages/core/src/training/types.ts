/**
 * Entraînement : catalogue d'exercices, modèles de séance (modifiables par l'utilisateur), séances réalisées.
 * Voir docs/CONTEXTE_UTILISATEUR.md §8.
 */
import type { ISODate } from '../domain';

export type Muscle =
  | 'pectoraux' | 'dos' | 'trapezes' | 'epaules' | 'biceps' | 'triceps' | 'avant_bras'
  | 'abdos' | 'quadriceps' | 'ischios' | 'fessiers' | 'mollets';

export const MUSCLES: readonly { id: Muscle; label: string; zone: 'haut' | 'bas' | 'tronc' }[] = [
  { id: 'pectoraux', label: 'Pectoraux', zone: 'haut' },
  { id: 'dos', label: 'Dos', zone: 'haut' },
  { id: 'trapezes', label: 'Trapèzes', zone: 'haut' },
  { id: 'epaules', label: 'Épaules', zone: 'haut' },
  { id: 'biceps', label: 'Biceps', zone: 'haut' },
  { id: 'triceps', label: 'Triceps', zone: 'haut' },
  { id: 'avant_bras', label: 'Avant-bras', zone: 'haut' },
  { id: 'abdos', label: 'Abdos', zone: 'tronc' },
  { id: 'quadriceps', label: 'Quadriceps', zone: 'bas' },
  { id: 'ischios', label: 'Ischios', zone: 'bas' },
  { id: 'fessiers', label: 'Fessiers', zone: 'bas' },
  { id: 'mollets', label: 'Mollets', zone: 'bas' },
];

export const muscleLabel = (m: Muscle): string => MUSCLES.find((x) => x.id === m)?.label ?? m;

export interface Exercise {
  id: string;
  name: string;
  /** Comptent pour 1 série effective. */
  primary: Muscle[];
  /** Comptent pour 0,5 série effective. */
  secondary: Muscle[];
  /** Un côté après l'autre : on saisit les répétitions des deux côtés. */
  unilateral: boolean;
  /** Ce qu'on compte dans une série : des répétitions, ou des secondes (marche, gainage). */
  measure: 'reps' | 'secondes';
  /** Pas d'augmentation de charge (kg). 0 : poids du corps. */
  loadStepKg: number;
}

/** Une série : charge et répétitions (ou secondes). `repsOther` : second côté d'un exercice unilatéral. */
export interface SetPerf { loadKg: number; reps: number; repsOther?: number }

export interface TemplateExercise {
  exerciseId: string;
  sets: number;
  repMin: number;
  repMax: number;
  /** Séries jusqu'à l'échec (« max ») : la fourchette sert alors de repère de progression. */
  toFailure?: boolean;
  /** Même lettre = exercices enchaînés en superset. */
  superset?: string;
  /** Dernière performance connue avant l'app, pour la première suggestion. */
  lastKnown?: SetPerf[];
  note?: string;
}

export interface SessionTemplate {
  id: string;
  name: string;
  /** Jour prévu : 0 = dimanche … 6 = samedi ; null = libre. */
  weekday: number | null;
  exercises: TemplateExercise[];
}

export interface LoggedSet extends SetPerf { exerciseId: string }

export interface Workout {
  id: string;
  date: ISODate;
  /** Modèle d'origine ; null pour une séance libre. */
  templateId: string | null;
  name: string;
  sets: LoggedSet[];
  note?: string;
}
