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

/**
 * Méthode de progression d'une ligne du programme (feuille « Progression » du programme, 6/12/2026).
 * - `double` : double progression ; toutes les séries au haut de la fourchette → plus petit palier.
 * - `top-backoff` : une série lourde (top set) puis des back-offs à −10 % arrondis au palier ;
 *   le top set au haut de la fourchette → +1 palier sur le top set.
 * - `max` : séries jusqu'à l'échec ; la fourchette (8-12) sert de repère.
 * - `seuil` : grip ; un seuil atteint (secondes, répétitions, montées) → l'action prévue.
 */
export type Progression =
  | { method: 'double' }
  | { method: 'max' }
  | { method: 'top-backoff'; backoff: { repMin: number; repMax: number; pct: number } }
  | {
    method: 'seuil';
    /** Seuil à atteindre (secondes ou répétitions selon l'exercice). */
    threshold: number;
    /** true : toutes les séries ; false : une seule suffit. */
    all: boolean;
    /** Charge ajoutée quand le seuil est atteint ; 0 : changement qui ne se chiffre pas (réglage, disques). */
    stepKg: number;
    /** Ce qu'on fait au seuil, en clair (« +5 kg à la ceinture »). */
    action: string;
  };

export type ProgressionMethod = Progression['method'];

export const METHOD_LABELS: Record<ProgressionMethod, string> = {
  'top-backoff': 'Top set + back-offs',
  double: 'Double progression',
  max: 'Séries max',
  seuil: 'Palier (grip)',
};

export interface TemplateExercise {
  exerciseId: string;
  /** Nombre total de séries (top set compris pour `top-backoff`). */
  sets: number;
  /** Fourchette visée (celle du top set pour `top-backoff`, repère pour `max`). */
  repMin: number;
  repMax: number;
  /** Méthode de progression ; absente : double progression. */
  progression?: Progression;
  /** Même lettre = exercices enchaînés en superset. */
  superset?: string;
  /** Repos après la série (secondes), ou après le duo pour un superset. Absent : 2 min. */
  restSec?: number;
  /** Charge de départ du programme, pour la première séance (0 : poids du corps). */
  startKg?: number;
  /** Dernière performance connue avant l'app, pour la première suggestion. */
  lastKnown?: SetPerf[];
  note?: string;
}

export const DEFAULT_REST_SEC = 120;
export const methodOf = (te: Pick<TemplateExercise, 'progression'>): ProgressionMethod => te.progression?.method ?? 'double';

export interface SessionTemplate {
  id: string;
  name: string;
  /** Jour prévu : 0 = dimanche … 6 = samedi ; null = libre. */
  weekday: number | null;
  exercises: TemplateExercise[];
  /** Consignes de la séance (durée, sangles, cardio de fin). */
  note?: string;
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
