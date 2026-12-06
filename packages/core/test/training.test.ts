import { describe, expect, it } from 'vitest';
import {
  EXERCISES, SESSION_TEMPLATES, catalogOf, exerciseHistory, previousPerformances, setScore, setsVolume, suggestNext,
  trainingWeekStart, volumeZone, weekReport, workoutRecords, type Exercise, type LoggedSet, type TemplateExercise, type Workout,
} from '../src';

const CATALOG = catalogOf(EXERCISES);
const exo = (id: string) => CATALOG.get(id)!;
const te = (over: Partial<TemplateExercise> = {}): TemplateExercise => ({ exerciseId: 'developpe-couche', sets: 3, repMin: 6, repMax: 8, ...over });
const s = (exerciseId: string, loadKg: number, reps: number, repsOther?: number): LoggedSet => (repsOther === undefined ? { exerciseId, loadKg, reps } : { exerciseId, loadKg, reps, repsOther });
const w = (id: string, date: string, sets: LoggedSet[], templateId: string | null = null): Workout => ({ id, date, templateId, name: id, sets });

describe('programme de départ', () => {
  it('chaque exercice des séances existe dans le catalogue', () => {
    for (const t of SESSION_TEMPLATES) for (const e of t.exercises) expect(CATALOG.has(e.exerciseId), e.exerciseId).toBe(true);
  });
  it('quatre séances, du lundi au vendredi, jamais le même jour', () => {
    expect(SESSION_TEMPLATES.map((t) => t.weekday)).toEqual([1, 3, 4, 5]);
  });
  it('les fourchettes sont cohérentes', () => {
    for (const t of SESSION_TEMPLATES) for (const e of t.exercises) {
      expect(e.repMin).toBeLessThanOrEqual(e.repMax);
      expect(e.sets).toBeGreaterThan(0);
    }
  });
});

describe('séries effectives par muscle', () => {
  it('1 pour le muscle principal, 0,5 pour les secondaires', () => {
    const v = setsVolume([s('developpe-couche', 85, 6), s('developpe-couche', 85, 6)], CATALOG);
    expect(v).toEqual({ pectoraux: 2, triceps: 1, epaules: 1 });
  });
  it('un exercice unilatéral compte une série par série, pas une par côté', () => {
    expect(setsVolume([s('fentes-bulgares', 16, 8, 8)], CATALOG)).toEqual({ quadriceps: 1, fessiers: 1 });
  });
  it('une série à 0 répétition ne compte pas', () => {
    expect(setsVolume([s('squat', 125, 0)], CATALOG)).toEqual({});
  });
  it('zones du repère hebdomadaire', () => {
    expect([volumeZone(6), volumeZone(12), volumeZone(24)]).toEqual(['bas', 'cible', 'haut']);
  });
});

describe('double progression', () => {
  const bench = exo('developpe-couche');
  it('sans historique : trouver une charge', () => {
    expect(suggestNext(bench, te(), []).advice).toBe('premiere');
  });
  it('toutes les séries au haut de la fourchette : on monte d’un pas et on repart du bas', () => {
    const g = suggestNext(bench, te(), [[{ loadKg: 85, reps: 8 }, { loadKg: 85, reps: 8 }, { loadKg: 85, reps: 9 }]]);
    expect(g).toMatchObject({ advice: 'monter', loadKg: 87.5, targetReps: [6, 6, 6] });
  });
  it('dans la fourchette : même charge, une répétition de plus par série, plafonnée au haut', () => {
    const g = suggestNext(bench, te(), [[{ loadKg: 85, reps: 8 }, { loadKg: 85, reps: 7 }, { loadKg: 85, reps: 6 }]]);
    expect(g).toMatchObject({ advice: 'maintenir', loadKg: 85, targetReps: [8, 8, 7] });
  });
  it('une séance sous la fourchette : on consolide la charge', () => {
    const g = suggestNext(bench, te(), [[{ loadKg: 85, reps: 5 }, { loadKg: 85, reps: 3 }, { loadKg: 85, reps: 5 }]]);
    expect(g).toMatchObject({ advice: 'consolider', loadKg: 85, targetReps: [6, 6, 6] });
  });
  it('deux séances de suite sous la fourchette à la même charge : on baisse d’un pas', () => {
    const low = [{ loadKg: 85, reps: 5 }, { loadKg: 85, reps: 4 }, { loadKg: 85, reps: 5 }];
    expect(suggestNext(bench, te(), [low, low])).toMatchObject({ advice: 'baisser', loadKg: 82.5 });
  });
  it('il faut toutes les séries prévues au haut de la fourchette pour monter', () => {
    const g = suggestNext(bench, te(), [[{ loadKg: 85, reps: 8 }, { loadKg: 85, reps: 8 }]]);
    expect(g.advice).toBe('maintenir');
  });
  it('unilatéral : le côté le plus faible décide', () => {
    const g = suggestNext(exo('fentes-bulgares'), te({ exerciseId: 'fentes-bulgares', sets: 2, repMin: 8, repMax: 10 }), [[{ loadKg: 16, reps: 10, repsOther: 9 }, { loadKg: 16, reps: 10, repsOther: 10 }]]);
    expect(g.advice).toBe('maintenir');
  });
  it('charge la plus lourde de la séance comme référence (dernière série plus chargée)', () => {
    const g = suggestNext(exo('hip-thrust'), te({ exerciseId: 'hip-thrust' }), [[{ loadKg: 120, reps: 8 }, { loadKg: 120, reps: 8 }, { loadKg: 140, reps: 8 }]]);
    expect(g).toMatchObject({ advice: 'maintenir', loadKg: 140 });
  });
  it('poids du corps : au haut de la fourchette, on conseille du lest sans inventer de charge', () => {
    const g = suggestNext(exo('releves-jambes'), te({ exerciseId: 'releves-jambes', sets: 2, repMin: 12, repMax: 15 }), [[{ loadKg: 0, reps: 15 }, { loadKg: 0, reps: 15 }]]);
    expect(g).toMatchObject({ advice: 'monter', loadKg: 0 });
  });
});

describe('force estimée, historique et records', () => {
  const bench = exo('developpe-couche');
  it('Epley : 100 kg × 10 ≈ 133,3 kg', () => {
    expect(setScore({ loadKg: 100, reps: 10 }, bench)).toBe(133.3);
  });
  it('sans charge, on compare les répétitions', () => {
    expect(setScore({ loadKg: 0, reps: 14 }, exo('releves-jambes'))).toBe(14);
  });
  const ws = [
    w('a', '2026-12-07', [s('developpe-couche', 85, 6), s('developpe-couche', 85, 5)]),
    w('b', '2026-12-14', [s('developpe-couche', 85, 7)]),
    w('c', '2026-12-21', [s('developpe-couche', 87.5, 6), s('squat', 125, 6)]),
  ];
  it('historique chronologique avec meilleure série', () => {
    const h = exerciseHistory([...ws].reverse(), bench);
    expect(h.map((x) => x.date)).toEqual(['2026-12-07', '2026-12-14', '2026-12-21']);
    expect(h[1]!.best).toBe(setScore({ loadKg: 85, reps: 7 }, bench));
  });
  it('performances précédentes, de la plus récente à la plus ancienne', () => {
    const p = previousPerformances(ws, 'developpe-couche', '2026-12-21', 'c');
    expect(p.map((x) => x[0]!.reps)).toEqual([7, 6]);
  });
  it('record : la meilleure série dépasse tout ce qui précède, dernière performance du programme comprise', () => {
    expect(workoutRecords(ws[1]!, ws, CATALOG)).toEqual(['developpe-couche']);
    const baselines = new Map([['developpe-couche', [{ loadKg: 100, reps: 5 }]]]);
    expect(workoutRecords(ws[1]!, ws, CATALOG, baselines)).toEqual([]);
  });
});

describe('bilan de la semaine', () => {
  it('la semaine d’entraînement commence le lundi', () => {
    expect(trainingWeekStart('2026-12-06')).toBe('2026-11-30'); // dimanche → lundi précédent
    expect(trainingWeekStart('2026-12-07')).toBe('2026-12-07');
  });
  const workouts = [
    w('p1', '2026-11-30', [s('developpe-couche', 85, 6), s('squat', 120, 6)], 'upper-a'),
    w('c1', '2026-12-07', [s('developpe-couche', 85, 8), s('developpe-couche', 85, 7)], 'upper-a'),
    w('c2', '2026-12-09', [s('squat', 115, 6)], 'lower-a'),
  ];
  const r = weekReport({
    weekStart: '2026-12-07',
    weighIns: [{ date: '2026-12-01', kg: 100 }, { date: '2026-12-03', kg: 99.6 }, { date: '2026-12-08', kg: 99.2 }, { date: '2026-12-10', kg: 99 }],
    workouts, templates: SESSION_TEMPLATES, catalog: CATALOG,
  });
  it('poids : moyenne de la semaine contre la précédente', () => {
    expect(r.weight).toEqual({ avgKg: 99.1, prevAvgKg: 99.8, deltaKg: -0.7, weighIns: 2 });
  });
  it('séances faites sur les séances prévues', () => {
    expect(r.sessions).toMatchObject({ done: 2, planned: 4 });
  });
  it('volume par muscle, comparé à la semaine précédente', () => {
    expect(r.volume.find((v) => v.muscle === 'pectoraux')).toEqual({ muscle: 'pectoraux', sets: 2, prevSets: 1 });
    expect(r.volume.find((v) => v.muscle === 'quadriceps')).toEqual({ muscle: 'quadriceps', sets: 1, prevSets: 1 });
    expect(r.totalSets).toBe(2 + 1 + 1 + 1 + 0.5); // pecs, triceps, épaules (0,5 × 2), quadriceps, fessiers
  });
  it('progression : record au développé couché, baisse au squat', () => {
    expect(r.progression.map((p) => [p.exerciseId, p.trend])).toEqual([['developpe-couche', 'record'], ['squat', 'baisse']]);
    expect(r.records).toBe(1);
  });
});
