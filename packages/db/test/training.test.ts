import { describe, expect, it } from 'vitest';
import { EXERCISES, SESSION_TEMPLATES } from '@olympe/core';
import { createRepositories, migrate } from '../src';
import { memoryDriver } from './helpers';

const setup = () => {
  const db = memoryDriver();
  migrate(db);
  return createRepositories(db).training;
};

describe('programme de départ', () => {
  it('inséré au premier lancement, une seule fois', () => {
    const t = setup();
    expect(t.ensureSeeded()).toBe(true);
    expect(t.ensureSeeded()).toBe(false);
    expect(t.exercises()).toHaveLength(EXERCISES.length);
    expect(t.templates().map((x) => x.name)).toEqual(['Upper A', 'Lower A', 'Upper B', 'Lower B']);
  });
  it('relit exactement le programme du seed (séries, fourchettes, supersets, dernières performances)', () => {
    const t = setup();
    t.ensureSeeded();
    expect(t.template('upper-a')).toEqual(SESSION_TEMPLATES[0]);
    expect(t.template('lower-b')).toEqual(SESSION_TEMPLATES[3]);
  });
  it('ne revient pas si l’utilisateur supprime toutes les séances', () => {
    const t = setup();
    t.ensureSeeded();
    for (const x of t.templates()) t.removeTemplate(x.id);
    expect(t.ensureSeeded()).toBe(false);
    expect(t.templates()).toEqual([]);
  });
});

describe('modèles de séance', () => {
  it('ajout, modification, suppression', () => {
    const t = setup();
    t.ensureSeeded();
    t.saveTemplate({ id: 'full', name: 'Full body', weekday: null, exercises: [{ exerciseId: 'squat', sets: 2, repMin: 5, repMax: 8 }] });
    expect(t.templates().at(-1)?.name).toBe('Full body');
    t.saveTemplate({ id: 'full', name: 'Full body court', weekday: 6, exercises: [] });
    expect(t.template('full')).toEqual({ id: 'full', name: 'Full body court', weekday: 6, exercises: [] });
    expect(t.templates().map((x) => x.id).at(-1)).toBe('full'); // garde sa place
    t.removeTemplate('full');
    expect(t.template('full')).toBeNull();
  });
  it('un exercice archivé disparaît des choix mais reste connu', () => {
    const t = setup();
    t.ensureSeeded();
    t.archiveExercise('squat');
    expect(t.exercises().some((e) => e.id === 'squat')).toBe(false);
    expect(t.exercises({ withArchived: true }).some((e) => e.id === 'squat')).toBe(true);
  });
  it('dernières performances connues, par exercice', () => {
    const t = setup();
    t.ensureSeeded();
    expect(t.baselines().get('developpe-couche')).toEqual([{ loadKg: 85, reps: 5 }, { loadKg: 85, reps: 3 }, { loadKg: 85, reps: 5 }]);
    expect(t.baselines().get('fentes-bulgares')?.[0]).toEqual({ loadKg: 16, reps: 8, repsOther: 8 });
  });
});

describe('séances réalisées', () => {
  const workout = {
    id: 'w1', date: '2026-12-07', templateId: 'upper-a', name: 'Upper A',
    sets: [{ exerciseId: 'developpe-couche', loadKg: 85, reps: 6 }, { exerciseId: 'rowing-barre-uni', loadKg: 70, reps: 9, repsOther: 8 }],
  };
  it('enregistrée, relue, corrigée, supprimée', () => {
    const t = setup();
    t.saveWorkout(workout);
    expect(t.workout('w1')).toEqual(workout);
    t.saveWorkout({ ...workout, sets: [workout.sets[0]!], note: 'fatigué' });
    expect(t.workout('w1')).toEqual({ ...workout, sets: [workout.sets[0]], note: 'fatigué' });
    t.removeWorkout('w1');
    expect(t.workout('w1')).toBeNull();
    expect(t.workouts()).toEqual([]);
  });
  it('liste par période, dans l’ordre des dates, avec leurs séries', () => {
    const t = setup();
    t.saveWorkout({ ...workout, id: 'w2', date: '2026-12-09' });
    t.saveWorkout(workout);
    t.saveWorkout({ ...workout, id: 'w3', date: '2026-12-20' });
    const week = t.workoutsBetween('2026-12-07', '2026-12-13');
    expect(week.map((w) => w.id)).toEqual(['w1', 'w2']);
    expect(week[1]!.sets).toHaveLength(2);
  });
});
