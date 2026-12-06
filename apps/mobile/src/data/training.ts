/** Lecture des données d'entraînement, relue après chaque écriture (compteur `version` du store). */
import { catalogOf, type Exercise, type SessionTemplate, type SetPerf, type Workout } from '@kcal0/core';
import { useMemo } from 'react';
import type { GlyphName } from '../components/Sigil';
import { useData } from './store';

export interface TrainingData {
  exercises: Exercise[];
  allExercises: Exercise[];
  catalog: Map<string, Exercise>;
  templates: SessionTemplate[];
  workouts: Workout[];
  baselines: Map<string, SetPerf[]>;
}

export function useTraining(): TrainingData {
  const { repos, version } = useData();
  return useMemo(() => {
    const allExercises = repos.training.exercises({ withArchived: true });
    return {
      exercises: repos.training.exercises(),
      allExercises,
      catalog: catalogOf(allExercises),
      templates: repos.training.templates(),
      // Les séances vides (démarrées puis abandonnées) ne comptent nulle part.
      workouts: repos.training.workouts().filter((w) => w.sets.length > 0),
      baselines: repos.training.baselines(),
    };
  }, [repos, version]);
}

/**
 * Rune d'une séance, d'après son type : Upper → Tiwaz (le guerrier), Lower → Ehwaz (le cheval, l'élan),
 * grip G1 / G2 → Thurisaz (l'épine, la poigne) ; séance libre ou autre → Uruz (la force).
 */
export function sessionRune(name: string, templateId: string | null): GlyphName {
  if (templateId === 'g1' || templateId === 'g2' || /^g\d\b/i.test(name.trim()) || /grip/i.test(name)) return 'thurisaz';
  if (/upper|haut/i.test(name)) return 'tiwaz';
  if (/lower|bas|jambes/i.test(name)) return 'ehwaz';
  return 'uruz';
}

/** Identifiant unique local (pas de serveur). */
export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const WEEKDAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'] as const;
export const WEEKDAYS_SHORT = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'] as const;

/**
 * Démarre une séance (ou reprend celle du jour pour ce modèle) et renvoie son identifiant.
 * Les séances restées vides sont supprimées au passage : elles ne comptent nulle part.
 */
export function startWorkout(repos: ReturnType<typeof useData>['repos'], template: SessionTemplate | null, date: string): string {
  const existing = repos.training.workoutsBetween(date, date).find((w) => w.templateId === (template?.id ?? null) && (template !== null || w.sets.length === 0));
  if (existing) return existing.id;
  for (const w of repos.training.workouts()) if (w.sets.length === 0) repos.training.removeWorkout(w.id);
  const id = newId('seance');
  repos.training.saveWorkout({ id, date, templateId: template?.id ?? null, name: template?.name ?? 'Séance libre', sets: [] });
  return id;
}
