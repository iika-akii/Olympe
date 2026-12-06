import { describe, expect, it } from 'vitest';
import { EXERCISES, SESSION_TEMPLATES } from '@olympe/core';
import { MIGRATIONS, createRepositories, migrate } from '../src';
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
    expect(t.templates().map((x) => x.name)).toEqual(['Upper A', 'Lower A', 'G2 modérée', 'Upper B', 'Lower B', 'G1 lourde']);
  });
  it('relit exactement le programme du seed (méthodes, back-offs, paliers de grip, repos, charges de départ, consignes)', () => {
    const t = setup();
    t.ensureSeeded();
    for (const tpl of SESSION_TEMPLATES) expect(t.template(tpl.id)).toEqual(tpl);
  });
  it('ne revient pas si l’utilisateur supprime toutes les séances', () => {
    const t = setup();
    t.ensureSeeded();
    for (const x of t.templates()) t.removeTemplate(x.id);
    expect(t.ensureSeeded()).toBe(false);
    expect(t.templates()).toEqual([]);
  });
});

describe('mise à jour d’un téléphone resté sur le programme v1', () => {
  // État v1 : base en version 3, quatre séances des notes, « jusqu'à l'échec », un exercice remplacé depuis.
  const v1 = () => {
    const db = memoryDriver();
    for (const m of MIGRATIONS.filter((x) => x.version <= 3)) db.exec(m.sql);
    db.exec('PRAGMA user_version = 3');
    db.run("INSERT INTO exercises (id, name, primary_json, secondary_json, unilateral, measure, load_step_kg) VALUES ('rowing-barre-uni', 'Rowing barre unilatéral', '[\"dos\"]', '[]', 1, 'reps', 2.5)");
    db.run("INSERT INTO exercises (id, name, primary_json, secondary_json, unilateral, measure, load_step_kg) VALUES ('curl-rotatif', 'Curl rotatif', '[\"biceps\"]', '[]', 0, 'reps', 2)");
    for (const [id, name, wd, pos] of [['upper-a', 'Upper A', 1, 0], ['lower-a', 'Lower A', 3, 1], ['perso', 'Bras', null, 2]] as const) {
      db.run('INSERT INTO session_templates (id, name, weekday, position) VALUES (?, ?, ?, ?)', [id, name, wd, pos]);
    }
    db.run("INSERT INTO template_exercises (template_id, position, exercise_id, sets, rep_min, rep_max, to_failure) VALUES ('upper-a', 0, 'rowing-barre-uni', 3, 6, 8, 0)");
    db.run("INSERT INTO template_exercises (template_id, position, exercise_id, sets, rep_min, rep_max, to_failure) VALUES ('perso', 0, 'curl-rotatif', 2, 8, 12, 1)");
    db.run("INSERT INTO workouts (id, date, template_id, name) VALUES ('w0', '2026-12-01', 'upper-a', 'Upper A')");
    db.run("INSERT INTO workout_sets (workout_id, position, exercise_id, load_kg, reps, reps_other) VALUES ('w0', 0, 'rowing-barre-uni', 70, 9, 9)");
    db.run("INSERT INTO settings (key, value) VALUES ('training_seeded', '1')");
    migrate(db);
    return createRepositories(db).training;
  };
  it('« jusqu’à l’échec » devient la méthode séries max', () => {
    expect(v1().template('perso')?.exercises[0]?.progression).toEqual({ method: 'max' });
  });
  it('reçoit le programme v2 une fois : séances remplacées et ajoutées, les siennes gardées après', () => {
    const t = v1();
    expect(t.ensureSeeded()).toBe(true);
    expect(t.ensureSeeded()).toBe(false);
    expect(t.templates().map((x) => x.id)).toEqual([...SESSION_TEMPLATES.map((x) => x.id), 'perso']);
    expect(t.template('lower-a')).toEqual(SESSION_TEMPLATES[1]); // mardi désormais
    expect(t.exercises()).toHaveLength(EXERCISES.length);
  });
  it('l’exercice remplacé est retiré des choix, son historique reste', () => {
    const t = v1();
    t.ensureSeeded();
    expect(t.exercises().some((e) => e.id === 'rowing-barre-uni')).toBe(false);
    expect(t.exercises({ withArchived: true }).some((e) => e.id === 'rowing-barre-uni')).toBe(true);
    expect(t.workout('w0')?.sets).toEqual([{ exerciseId: 'rowing-barre-uni', loadKg: 70, reps: 9, repsOther: 9 }]);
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
    t.saveTemplate({ id: 'notes', name: 'Notes', weekday: null, exercises: [{ exerciseId: 'fentes-bulgares', sets: 2, repMin: 8, repMax: 10, lastKnown: [{ loadKg: 16, reps: 8, repsOther: 8 }] }] });
    expect(t.baselines().get('fentes-bulgares')).toEqual([{ loadKg: 16, reps: 8, repsOther: 8 }]);
    expect(t.baselines().has('developpe-couche')).toBe(false);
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
