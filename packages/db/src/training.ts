/**
 * Stockage de l'entraînement : exercices, modèles de séance (ajoutés, modifiés, supprimés par l'utilisateur),
 * séances réalisées. Le programme de départ (`@olympe/core`, seed) est inséré une seule fois.
 */
import {
  EXERCISES, OBSOLETE_EXERCISES, PROGRAM_VERSION, SESSION_TEMPLATES,
  type Exercise, type ISODate, type LoggedSet, type Muscle, type Progression, type SessionTemplate, type SetPerf, type TemplateExercise, type Workout,
} from '@olympe/core';
import { transaction, type SqlDriver } from './driver';

interface ExerciseRow { id: string; name: string; primary_json: string; secondary_json: string; unilateral: number; measure: Exercise['measure']; load_step_kg: number; archived: number }
interface TemplateRow { id: string; name: string; weekday: number | null; position: number; note: string | null }
interface TemplateExerciseRow {
  template_id: string; position: number; exercise_id: string; sets: number; rep_min: number; rep_max: number; to_failure: number;
  superset: string | null; last_known_json: string | null; note: string | null; progression_json: string | null; rest_sec: number | null; start_kg: number | null;
}
interface WorkoutRow { id: string; date: string; template_id: string | null; name: string; note: string | null }
interface SetRow { workout_id: string; position: number; exercise_id: string; load_kg: number; reps: number; reps_other: number | null }

const exFromRow = (r: ExerciseRow): Exercise => ({
  id: r.id, name: r.name,
  primary: JSON.parse(r.primary_json) as Muscle[], secondary: JSON.parse(r.secondary_json) as Muscle[],
  unilateral: r.unilateral === 1, measure: r.measure, loadStepKg: r.load_step_kg,
});
const teFromRow = (r: TemplateExerciseRow): TemplateExercise => ({
  exerciseId: r.exercise_id, sets: r.sets, repMin: r.rep_min, repMax: r.rep_max,
  ...(r.progression_json ? { progression: JSON.parse(r.progression_json) as Progression } : {}),
  ...(r.superset ? { superset: r.superset } : {}),
  ...(r.rest_sec !== null ? { restSec: r.rest_sec } : {}),
  ...(r.start_kg !== null ? { startKg: r.start_kg } : {}),
  ...(r.last_known_json ? { lastKnown: JSON.parse(r.last_known_json) as SetPerf[] } : {}),
  ...(r.note ? { note: r.note } : {}),
});
const tplFromRow = (r: TemplateRow, exercises: TemplateExercise[]): SessionTemplate => ({
  id: r.id, name: r.name, weekday: r.weekday, exercises, ...(r.note ? { note: r.note } : {}),
});
const setFromRow = (r: SetRow): LoggedSet => (r.reps_other === null
  ? { exerciseId: r.exercise_id, loadKg: r.load_kg, reps: r.reps }
  : { exerciseId: r.exercise_id, loadKg: r.load_kg, reps: r.reps, repsOther: r.reps_other });

export function trainingRepo(db: SqlDriver) {
  const saveExercise = (e: Exercise) => db.run(
    `INSERT INTO exercises (id, name, primary_json, secondary_json, unilateral, measure, load_step_kg, archived) VALUES (?, ?, ?, ?, ?, ?, ?, 0)
     ON CONFLICT(id) DO UPDATE SET name = excluded.name, primary_json = excluded.primary_json, secondary_json = excluded.secondary_json,
       unilateral = excluded.unilateral, measure = excluded.measure, load_step_kg = excluded.load_step_kg, archived = 0`,
    [e.id, e.name, JSON.stringify(e.primary), JSON.stringify(e.secondary), e.unilateral ? 1 : 0, e.measure, e.loadStepKg],
  );

  const templateExercises = (templateId: string) =>
    db.all<TemplateExerciseRow>('SELECT * FROM template_exercises WHERE template_id = ? ORDER BY position', [templateId]).map(teFromRow);

  /** Écrit un modèle et ses exercices (sans transaction : l'appelant l'ouvre). */
  const writeTemplate = (t: SessionTemplate, position?: number) => {
    const existing = db.all<{ position: number }>('SELECT position FROM session_templates WHERE id = ?', [t.id])[0];
    const pos = position ?? existing?.position ?? (db.all<{ n: number }>('SELECT COALESCE(MAX(position), -1) + 1 AS n FROM session_templates')[0]?.n ?? 0);
    db.run(
      `INSERT INTO session_templates (id, name, weekday, position, note) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET name = excluded.name, weekday = excluded.weekday, position = excluded.position, note = excluded.note`,
      [t.id, t.name, t.weekday, pos, t.note ?? null],
    );
    db.run('DELETE FROM template_exercises WHERE template_id = ?', [t.id]);
    t.exercises.forEach((e, i) => db.run(
      `INSERT INTO template_exercises (template_id, position, exercise_id, sets, rep_min, rep_max, to_failure, superset, last_known_json, note, progression_json, rest_sec, start_kg)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        t.id, i, e.exerciseId, e.sets, e.repMin, e.repMax, e.progression?.method === 'max' ? 1 : 0, e.superset ?? null,
        e.lastKnown ? JSON.stringify(e.lastKnown) : null, e.note ?? null, e.progression ? JSON.stringify(e.progression) : null, e.restSec ?? null, e.startKg ?? null,
      ],
    ));
  };

  const getWorkout = (id: string): Workout | null => {
    const r = db.all<WorkoutRow>('SELECT * FROM workouts WHERE id = ?', [id])[0];
    if (!r) return null;
    const sets = db.all<SetRow>('SELECT * FROM workout_sets WHERE workout_id = ? ORDER BY position', [id]).map(setFromRow);
    return { id: r.id, date: r.date, templateId: r.template_id, name: r.name, sets, ...(r.note ? { note: r.note } : {}) };
  };

  const workoutsWhere = (where: string, params: (string | number)[]): Workout[] => {
    const rows = db.all<WorkoutRow>(`SELECT * FROM workouts ${where} ORDER BY date, id`, params);
    if (rows.length === 0) return [];
    const sets = db.all<SetRow>(`SELECT s.* FROM workout_sets s JOIN workouts w ON w.id = s.workout_id ${where.replace(/\bdate\b/g, 'w.date')} ORDER BY s.workout_id, s.position`, params);
    const byWorkout = new Map<string, LoggedSet[]>();
    for (const s of sets) byWorkout.set(s.workout_id, [...(byWorkout.get(s.workout_id) ?? []), setFromRow(s)]);
    return rows.map((r) => ({ id: r.id, date: r.date, templateId: r.template_id, name: r.name, sets: byWorkout.get(r.id) ?? [], ...(r.note ? { note: r.note } : {}) }));
  };

  return {
    /**
     * Programme de départ. Premier lancement : tout est inséré. Téléphone déjà initialisé avec une version
     * antérieure du programme : ses séances (mêmes identifiants) sont remplacées et les nouvelles ajoutées, une fois ;
     * les séances créées par l'utilisateur et tout l'historique restent. Ensuite, plus jamais (même si tout est supprimé).
     * Renvoie true si quelque chose a été écrit.
     */
    ensureSeeded: () => {
      const setting = (key: string) => db.all<{ value: string }>('SELECT value FROM settings WHERE key = ?', [key])[0]?.value ?? null;
      const seeded = setting('training_seeded') !== null;
      const version = Number(setting('training_program') ?? (seeded ? 1 : 0));
      if (version >= PROGRAM_VERSION) return false;
      transaction(db, () => {
        EXERCISES.forEach(saveExercise);
        const ids = SESSION_TEMPLATES.map((t) => t.id);
        // Les séances de l'utilisateur gardent leur ordre, après celles du programme.
        const own = db.all<{ id: string }>('SELECT id FROM session_templates ORDER BY position').map((r) => r.id).filter((id) => !ids.includes(id));
        SESSION_TEMPLATES.forEach((t, i) => writeTemplate(t, i));
        own.forEach((id, i) => db.run('UPDATE session_templates SET position = ? WHERE id = ?', [ids.length + i, id]));
        for (const id of OBSOLETE_EXERCISES) {
          const used = db.all('SELECT 1 FROM template_exercises WHERE exercise_id = ? LIMIT 1', [id]).length > 0;
          if (!used) db.run('UPDATE exercises SET archived = 1 WHERE id = ?', [id]);
        }
        db.run("INSERT INTO settings (key, value) VALUES ('training_seeded', '1') ON CONFLICT(key) DO NOTHING");
        db.run("INSERT INTO settings (key, value) VALUES ('training_program', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", [String(PROGRAM_VERSION)]);
      });
      return true;
    },

    // Exercices
    exercises: (opts: { withArchived?: boolean } = {}): Exercise[] =>
      db.all<ExerciseRow>(`SELECT * FROM exercises ${opts.withArchived ? '' : 'WHERE archived = 0'} ORDER BY name`).map(exFromRow),
    saveExercise,
    /** Retire l'exercice des listes de choix ; son historique reste. */
    archiveExercise: (id: string) => db.run('UPDATE exercises SET archived = 1 WHERE id = ?', [id]),

    // Modèles de séance
    templates: (): SessionTemplate[] =>
      db.all<TemplateRow>('SELECT * FROM session_templates ORDER BY position').map((r) => tplFromRow(r, templateExercises(r.id))),
    template: (id: string): SessionTemplate | null => {
      const r = db.all<TemplateRow>('SELECT * FROM session_templates WHERE id = ?', [id])[0];
      return r ? tplFromRow(r, templateExercises(r.id)) : null;
    },
    saveTemplate: (t: SessionTemplate) => transaction(db, () => writeTemplate(t)),
    /** Supprime le modèle ; les séances déjà faites restent dans l'historique. */
    removeTemplate: (id: string) => transaction(db, () => {
      db.run('DELETE FROM template_exercises WHERE template_id = ?', [id]);
      db.run('DELETE FROM session_templates WHERE id = ?', [id]);
    }),

    // Séances réalisées
    workouts: (): Workout[] => workoutsWhere('', []),
    workoutsBetween: (from: ISODate, to: ISODate): Workout[] => workoutsWhere('WHERE date >= ? AND date <= ?', [from, to]),
    workout: getWorkout,
    saveWorkout: (w: Workout) => transaction(db, () => {
      db.run(
        `INSERT INTO workouts (id, date, template_id, name, note) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET date = excluded.date, template_id = excluded.template_id, name = excluded.name, note = excluded.note`,
        [w.id, w.date, w.templateId, w.name, w.note ?? null],
      );
      db.run('DELETE FROM workout_sets WHERE workout_id = ?', [w.id]);
      w.sets.forEach((s, i) => db.run(
        'INSERT INTO workout_sets (workout_id, position, exercise_id, load_kg, reps, reps_other) VALUES (?, ?, ?, ?, ?, ?)',
        [w.id, i, s.exerciseId, s.loadKg, s.reps, s.repsOther ?? null],
      ));
    }),
    removeWorkout: (id: string) => transaction(db, () => {
      db.run('DELETE FROM workout_sets WHERE workout_id = ?', [id]);
      db.run('DELETE FROM workouts WHERE id = ?', [id]);
    }),

    /** Dernière performance connue du programme, par exercice (première trouvée dans l'ordre des modèles). */
    baselines: (): Map<string, SetPerf[]> => {
      const m = new Map<string, SetPerf[]>();
      for (const r of db.all<TemplateExerciseRow>('SELECT te.* FROM template_exercises te JOIN session_templates t ON t.id = te.template_id WHERE te.last_known_json IS NOT NULL ORDER BY t.position, te.position')) {
        if (!m.has(r.exercise_id)) m.set(r.exercise_id, JSON.parse(r.last_known_json!) as SetPerf[]);
      }
      return m;
    },
  };
}
