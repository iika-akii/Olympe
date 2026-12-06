import { transaction, type SqlDriver } from './driver';

export interface Migration { version: number; sql: string }

/** Migrations appliquées dans l'ordre ; la version courante est stockée dans PRAGMA user_version. */
export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    sql: `
      CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
      CREATE TABLE partner_dates (date TEXT PRIMARY KEY NOT NULL);
      CREATE TABLE recipe_ratings (
        recipe_id TEXT PRIMARY KEY NOT NULL,
        user_liked INTEGER,
        partner_verdict TEXT NOT NULL CHECK (partner_verdict IN ('oui', 'non', 'a_tester')),
        note TEXT,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE week_plans (
        start_date TEXT PRIMARY KEY NOT NULL,
        plan_json TEXT NOT NULL,
        options_json TEXT NOT NULL,
        generated_at TEXT NOT NULL
      );
      CREATE TABLE shopping_checks (
        start_date TEXT NOT NULL,
        ingredient_id TEXT NOT NULL,
        PRIMARY KEY (start_date, ingredient_id)
      );
    `,
  },
  {
    // La présence de la compagne se saisit repas par repas ; suivi du poids et de l'activité.
    version: 2,
    sql: `
      CREATE TABLE partner_meals (
        date TEXT NOT NULL,
        slot TEXT NOT NULL CHECK (slot IN ('dejeuner', 'diner')),
        PRIMARY KEY (date, slot)
      );
      -- Ancienne saisie par jour : dîner, plus le déjeuner le samedi.
      INSERT INTO partner_meals (date, slot) SELECT date, 'diner' FROM partner_dates;
      INSERT INTO partner_meals (date, slot) SELECT date, 'dejeuner' FROM partner_dates WHERE strftime('%w', date) = '6';
      DROP TABLE partner_dates;
      CREATE TABLE weigh_ins (date TEXT PRIMARY KEY NOT NULL, kg REAL NOT NULL);
      CREATE TABLE daily_health (
        date TEXT PRIMARY KEY NOT NULL,
        steps INTEGER,
        expenditure_kcal INTEGER,
        sleep_minutes INTEGER,
        source TEXT NOT NULL CHECK (source IN ('health_connect', 'manual'))
      );
    `,
  },
  {
    // Entraînement : catalogue d'exercices, modèles de séance modifiables, séances réalisées et leurs séries.
    version: 3,
    sql: `
      CREATE TABLE exercises (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        primary_json TEXT NOT NULL,
        secondary_json TEXT NOT NULL,
        unilateral INTEGER NOT NULL DEFAULT 0,
        measure TEXT NOT NULL CHECK (measure IN ('reps', 'secondes')),
        load_step_kg REAL NOT NULL,
        archived INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE session_templates (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        weekday INTEGER CHECK (weekday BETWEEN 0 AND 6),
        position INTEGER NOT NULL
      );
      CREATE TABLE template_exercises (
        template_id TEXT NOT NULL,
        position INTEGER NOT NULL,
        exercise_id TEXT NOT NULL,
        sets INTEGER NOT NULL,
        rep_min INTEGER NOT NULL,
        rep_max INTEGER NOT NULL,
        to_failure INTEGER NOT NULL DEFAULT 0,
        superset TEXT,
        last_known_json TEXT,
        note TEXT,
        PRIMARY KEY (template_id, position)
      );
      CREATE TABLE workouts (
        id TEXT PRIMARY KEY NOT NULL,
        date TEXT NOT NULL,
        template_id TEXT,
        name TEXT NOT NULL,
        note TEXT
      );
      CREATE INDEX workouts_date ON workouts (date);
      CREATE TABLE workout_sets (
        workout_id TEXT NOT NULL,
        position INTEGER NOT NULL,
        exercise_id TEXT NOT NULL,
        load_kg REAL NOT NULL,
        reps INTEGER NOT NULL,
        reps_other INTEGER,
        PRIMARY KEY (workout_id, position)
      );
      CREATE INDEX workout_sets_exercise ON workout_sets (exercise_id);
    `,
  },
  {
    // Programme v2 : méthode de progression par ligne (top set + back-offs, double, séries max, palier de grip),
    // repos, charge de départ ; consignes de séance. « Jusqu'à l'échec » devient la méthode « séries max ».
    version: 4,
    sql: `
      ALTER TABLE template_exercises ADD COLUMN progression_json TEXT;
      ALTER TABLE template_exercises ADD COLUMN rest_sec INTEGER;
      ALTER TABLE template_exercises ADD COLUMN start_kg REAL;
      UPDATE template_exercises SET progression_json = '{"method":"max"}' WHERE to_failure = 1;
      ALTER TABLE session_templates ADD COLUMN note TEXT;
    `,
  },
];

export const LATEST_VERSION = MIGRATIONS.at(-1)?.version ?? 0;

export function currentVersion(db: SqlDriver): number {
  return db.all<{ user_version: number }>('PRAGMA user_version')[0]?.user_version ?? 0;
}

export function migrate(db: SqlDriver): number {
  const from = currentVersion(db);
  for (const m of MIGRATIONS) {
    if (m.version <= from) continue;
    transaction(db, () => {
      db.exec(m.sql);
      db.exec(`PRAGMA user_version = ${m.version}`);
    });
  }
  return currentVersion(db);
}
