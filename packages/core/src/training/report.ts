/**
 * Bilan de fin de semaine (lundi → dimanche) : poids, séances, volume par muscle, progression.
 * On compare toujours à la semaine précédente.
 */
import { addDays } from '../dates';
import type { ISODate, WeighIn } from '../domain';
import { setScore } from './progression';
import type { Exercise, Muscle, SessionTemplate, SetPerf, Workout } from './types';
import { workoutsVolume } from './volume';
import { MUSCLES } from './types';

/** Lundi de la semaine d'entraînement contenant `d`. */
export function trainingWeekStart(d: ISODate): ISODate {
  const wd = new Date(Date.parse(`${d}T00:00:00Z`)).getUTCDay();
  return addDays(d, -((wd + 6) % 7));
}

const inWeek = (d: ISODate, start: ISODate) => d >= start && d <= addDays(start, 6);
const avg = (xs: number[]) => (xs.length === 0 ? null : Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10);

export type Trend = 'record' | 'hausse' | 'stable' | 'baisse' | 'nouveau';

export interface WeekReport {
  start: ISODate;
  end: ISODate;
  weight: { avgKg: number | null; prevAvgKg: number | null; deltaKg: number | null; weighIns: number };
  sessions: { done: number; planned: number; names: string[] };
  volume: { muscle: Muscle; sets: number; prevSets: number }[];
  totalSets: number;
  prevTotalSets: number;
  progression: { exerciseId: string; name: string; trend: Trend; best: number; prevBest: number | null }[];
  records: number;
}

export interface WeekReportInput {
  weekStart: ISODate;
  weighIns: readonly WeighIn[];
  workouts: readonly Workout[];
  templates: readonly SessionTemplate[];
  catalog: ReadonlyMap<string, Exercise>;
  /** Dernières performances connues du programme (par exercice), pour juger la première semaine. */
  baselines?: ReadonlyMap<string, readonly SetPerf[]>;
}

export function weekReport(input: WeekReportInput): WeekReport {
  const { weekStart: start, catalog } = input;
  const prevStart = addDays(start, -7);
  const week = input.workouts.filter((w) => inWeek(w.date, start));
  const prevWeek = input.workouts.filter((w) => inWeek(w.date, prevStart));
  const wAvg = avg(input.weighIns.filter((w) => inWeek(w.date, start)).map((w) => w.kg));
  const pAvg = avg(input.weighIns.filter((w) => inWeek(w.date, prevStart)).map((w) => w.kg));
  const vol = workoutsVolume(week, catalog);
  const prevVol = workoutsVolume(prevWeek, catalog);
  const volume = MUSCLES.map((m) => ({ muscle: m.id, sets: vol[m.id] ?? 0, prevSets: prevVol[m.id] ?? 0 })).filter((v) => v.sets > 0 || v.prevSets > 0);
  const sum = (v: Partial<Record<Muscle, number>>) => Object.values(v).reduce((a, b) => a + (b ?? 0), 0);

  // Progression : meilleure série de la semaine contre le meilleur avant la semaine.
  const ids = [...new Set(week.flatMap((w) => w.sets.map((s) => s.exerciseId)))];
  const progression = ids.flatMap((id) => {
    const ex = catalog.get(id);
    if (!ex) return [];
    const score = (s: SetPerf) => setScore(s, ex);
    const best = Math.max(0, ...week.flatMap((w) => w.sets.filter((s) => s.exerciseId === id)).map(score));
    const before = input.workouts.filter((w) => w.date < start).flatMap((w) => w.sets.filter((s) => s.exerciseId === id)).map(score);
    const baseline = (input.baselines?.get(id) ?? []).map(score);
    const allBefore = [...before, ...baseline];
    const prevBest = allBefore.length ? Math.max(...allBefore) : null;
    const lastBefore = prevWeek.flatMap((w) => w.sets.filter((s) => s.exerciseId === id)).map(score);
    const ref = lastBefore.length ? Math.max(...lastBefore) : prevBest;
    let trend: Trend;
    if (prevBest === null) trend = 'nouveau';
    else if (best > prevBest) trend = 'record';
    else if (ref !== null && best > ref * 1.005) trend = 'hausse';
    else if (ref !== null && best < ref * 0.97) trend = 'baisse';
    else trend = 'stable';
    return [{ exerciseId: id, name: ex.name, trend, best, prevBest }];
  });
  const order: Record<Trend, number> = { record: 0, hausse: 1, nouveau: 2, stable: 3, baisse: 4 };
  progression.sort((a, b) => order[a.trend] - order[b.trend] || a.name.localeCompare(b.name));

  return {
    start,
    end: addDays(start, 6),
    weight: { avgKg: wAvg, prevAvgKg: pAvg, deltaKg: wAvg !== null && pAvg !== null ? Math.round((wAvg - pAvg) * 10) / 10 : null, weighIns: input.weighIns.filter((w) => inWeek(w.date, start)).length },
    sessions: { done: week.length, planned: input.templates.filter((t) => t.weekday !== null).length, names: week.map((w) => w.name) },
    volume,
    totalSets: sum(vol),
    prevTotalSets: sum(prevVol),
    progression,
    records: progression.filter((p) => p.trend === 'record').length,
  };
}
