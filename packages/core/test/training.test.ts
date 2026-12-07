import { describe, expect, it } from 'vitest';
import {
  EXERCISES, OBSOLETE_EXERCISES, SESSION_HEAT, SESSION_TEMPLATES, STALL_NOTE, WEEKLY_HEAT, backoffLoad, catalogOf, elbowStatus, exerciseEvolution,
  exerciseHistory, heatLevel, muscleHeat, nextSetTarget, templateVolume, volumeZone as zoneOf,
  previousPerformances, reportElbowPain, setScore, setsVolume, suggestNext, trainingWeekStart, volumeZone, weekReport, workoutRecords,
  type Exercise, type LoggedSet, type TemplateExercise, type Workout,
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
  it('six séances, du lundi au samedi, jamais le même jour (feuille Semaine)', () => {
    expect(SESSION_TEMPLATES.map((t) => [t.id, t.weekday])).toEqual([['upper-a', 1], ['lower-a', 2], ['g2', 3], ['upper-b', 4], ['lower-b', 5], ['g1', 6]]);
  });
  it('les exercices remplacés ne sont plus dans le programme', () => {
    for (const id of OBSOLETE_EXERCISES) {
      expect(CATALOG.has(id)).toBe(false);
      expect(SESSION_TEMPLATES.some((t) => t.exercises.some((e) => e.exerciseId === id))).toBe(false);
    }
  });
  it('back-offs du programme : −10 % arrondi à 2,5 kg (colonne Back-off)', () => {
    const tops = SESSION_TEMPLATES.flatMap((t) => t.exercises).filter((e) => e.progression?.method === 'top-backoff');
    expect(tops.map((e) => [e.exerciseId, e.startKg, backoffLoad(e.startKg!, exo(e.exerciseId))])).toEqual([
      ['developpe-couche', 80, 72.5], ['squat', 120, 107.5], ['rdl', 90, 80], ['developpe-incline', 70, 62.5], ['hip-thrust', 140, 125],
    ]);
    for (const e of tops) expect(e.sets).toBe(3); // 1 top set + 2 back-offs
  });
  it('les deux exercices d’un superset sont dans la même séance', () => {
    for (const t of SESSION_TEMPLATES) {
      const letters = t.exercises.filter((e) => e.superset).map((e) => e.superset);
      for (const l of new Set(letters)) expect(letters.filter((x) => x === l).length).toBe(2);
    }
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

describe('carte de chaleur des muscles', () => {
  it('séance : 0 rien, 1 sous 2 séries, 2 de 2 à 4, 3 de 4 à 6, 4 au-delà', () => {
    expect([0, 1, 2, 3.5, 4, 6, 6.5].map((x) => heatLevel(x, SESSION_HEAT))).toEqual([0, 1, 2, 2, 3, 3, 4]);
  });
  it('semaine : le niveau 3 correspond exactement au repère de 10 à 20 séries', () => {
    for (const x of [0.5, 4, 5, 9.5, 10, 15, 20, 20.5, 30]) expect(heatLevel(x, WEEKLY_HEAT) === 3).toBe(zoneOf(x) === 'cible');
  });
  it('un niveau pour chacun des muscles, 0 pour ceux qui n’ont pas travaillé', () => {
    const h = muscleHeat({ pectoraux: 3, triceps: 1.5 }, SESSION_HEAT);
    expect(Object.keys(h)).toHaveLength(12);
    expect(h).toMatchObject({ pectoraux: 2, triceps: 1, quadriceps: 0 });
  });
  it('volume prévu d’une séance type : séries prévues, muscles principaux et secondaires', () => {
    const upperA = SESSION_TEMPLATES.find((t) => t.id === 'upper-a')!;
    const v = templateVolume(upperA.exercises, CATALOG);
    expect(v.pectoraux).toBe(3); // développé couché 1 + 2
    expect(v.dos).toBe(6); // rowing barre 3 + tirage vertical 3
    expect(v.quadriceps).toBeUndefined();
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
  it('1re série 2 reps ou plus sous le bas : saut trop gros, on revient au palier précédent', () => {
    const low = [{ loadKg: 85, reps: 4 }, { loadKg: 85, reps: 6 }, { loadKg: 85, reps: 6 }];
    expect(suggestNext(bench, te(), [low])).toMatchObject({ advice: 'baisser', loadKg: 82.5 });
  });
  it('1re série une seule rep sous le bas : on garde la charge', () => {
    const g = suggestNext(bench, te(), [[{ loadKg: 85, reps: 5 }, { loadKg: 85, reps: 6 }, { loadKg: 85, reps: 6 }]]);
    expect(g).toMatchObject({ advice: 'maintenir', loadKg: 85 });
  });
  it('charge de départ du programme quand rien n’est encore fait', () => {
    const g = suggestNext(bench, te({ startKg: 72.5 }), []);
    expect(g).toMatchObject({ advice: 'premiere', loadKg: 72.5, targetReps: [6, 6, 6] });
  });
  it('trois séances à la même charge sans mieux faire : rappel du déficit', () => {
    const p = [{ loadKg: 85, reps: 7 }, { loadKg: 85, reps: 7 }, { loadKg: 85, reps: 6 }];
    expect(suggestNext(bench, te(), [p, p, p]).note).toBe(STALL_NOTE);
    expect(suggestNext(bench, te(), [p, p]).note).toBeUndefined();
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

const line = (exerciseId: string, templateId: string) => SESSION_TEMPLATES.find((t) => t.id === templateId)!.exercises.find((e) => e.exerciseId === exerciseId)!;

describe('top set + back-offs', () => {
  const bench = exo('developpe-couche');
  const tpl = line('developpe-couche', 'upper-a');
  const perf = (top: number, topReps: number, bo: number, ...boReps: number[]) => [{ loadKg: top, reps: topReps }, ...boReps.map((reps) => ({ loadKg: bo, reps }))];
  it('première séance : top set à la charge de départ, back-offs à −10 %', () => {
    const g = suggestNext(bench, tpl, []);
    expect(g.sets.map((x) => [x.role, x.loadKg, x.repMin, x.repMax])).toEqual([['top', 80, 6, 8], ['backoff', 72.5, 8, 10], ['backoff', 72.5, 8, 10]]);
  });
  it('top set au haut de la fourchette : +2,5 kg, back-offs recalculés', () => {
    const g = suggestNext(bench, tpl, [perf(80, 8, 72.5, 10, 9)]);
    expect(g).toMatchObject({ advice: 'monter', loadKg: 82.5 });
    expect(g.sets.map((x) => x.loadKg)).toEqual([82.5, 75, 75]);
  });
  it('top set 2 reps ou plus sous le bas : palier précédent', () => {
    expect(suggestNext(bench, tpl, [perf(82.5, 4, 75, 8, 8)])).toMatchObject({ advice: 'baisser', loadKg: 80 });
  });
  it('dans la fourchette : même charge, une rep de plus sur le top set et les back-offs', () => {
    const g = suggestNext(bench, tpl, [perf(80, 6, 72.5, 9, 8)]);
    expect(g).toMatchObject({ advice: 'maintenir', loadKg: 80, targetReps: [7, 10, 9] });
  });
  it('en séance, le back-off se recalcule sur le top set réellement fait', () => {
    const g = suggestNext(bench, tpl, []);
    expect(nextSetTarget(bench, tpl, g, [])).toMatchObject({ role: 'top', loadKg: 80 });
    expect(nextSetTarget(bench, tpl, g, [{ loadKg: 85, reps: 6 }])).toMatchObject({ role: 'backoff', loadKg: 77.5 });
    expect(nextSetTarget(bench, tpl, g, [{ loadKg: 85, reps: 6 }, { loadKg: 75, reps: 9 }])).toMatchObject({ role: 'backoff', loadKg: 75 });
  });
});

describe('séries max', () => {
  const curl = exo('curl-rotatif');
  const tpl = line('curl-rotatif', 'upper-a');
  it('12 reps sur les 2 séries : plus petit palier', () => {
    expect(suggestNext(curl, tpl, [[{ loadKg: 16, reps: 12 }, { loadKg: 16, reps: 12 }]])).toMatchObject({ advice: 'monter', loadKg: 18 });
  });
  it('moins de 8 reps (1re série) : on baisse d’un palier', () => {
    expect(suggestNext(curl, tpl, [[{ loadKg: 18, reps: 7 }, { loadKg: 18, reps: 6 }]])).toMatchObject({ advice: 'baisser', loadKg: 16 });
  });
  it('entre les deux : même charge, au maximum', () => {
    expect(suggestNext(curl, tpl, [[{ loadKg: 16, reps: 10 }, { loadKg: 16, reps: 7 }]])).toMatchObject({ advice: 'maintenir', loadKg: 16 });
  });
});

describe('paliers de grip', () => {
  it('farmer walk : 4 × 30 s sans lâcher → +2,5 kg par main', () => {
    const g = suggestNext(exo('farmer-walk'), line('farmer-walk', 'g1'), [[30, 31, 30, 30].map((reps) => ({ loadKg: 40, reps }))]);
    expect(g).toMatchObject({ advice: 'monter', loadKg: 42.5 });
  });
  it('farmer walk : lâché avant 20 s → on garde la charge', () => {
    const g = suggestNext(exo('farmer-walk'), line('farmer-walk', 'g1'), [[30, 30, 18, 25].map((reps) => ({ loadKg: 40, reps }))]);
    expect(g).toMatchObject({ advice: 'maintenir', loadKg: 40 });
  });
  it('suspension : 60 s tenues au poids du corps → +5 kg à la ceinture', () => {
    const g = suggestNext(exo('suspension-barre'), line('suspension-barre', 'g1'), [[{ loadKg: 0, reps: 62 }, { loadKg: 0, reps: 48 }]]);
    expect(g).toMatchObject({ advice: 'monter', loadKg: 5 });
    expect(g.message).toContain('+5 kg à la ceinture');
  });
  it('gripper : plus de 15 reps → réglage plus dur (charge inchangée, le réglage se note à la main)', () => {
    const g = suggestNext(exo('gripper'), line('gripper', 'g1'), [[{ loadKg: 30, reps: 16 }, { loadKg: 30, reps: 12 }]]);
    expect(g).toMatchObject({ advice: 'monter', loadKg: 30 });
    expect(g.message).toContain('réglage plus dur');
    expect(suggestNext(exo('gripper'), line('gripper', 'g1'), [[{ loadKg: 30, reps: 15 }]]).advice).toBe('maintenir');
  });
  it('wrist roller : 3 montées propres → +2,5 kg', () => {
    const tpl = line('wrist-roller', 'g2');
    expect(suggestNext(exo('wrist-roller'), tpl, [[1, 1, 1].map((reps) => ({ loadKg: 5, reps }))])).toMatchObject({ advice: 'monter', loadKg: 7.5 });
    expect(suggestNext(exo('wrist-roller'), tpl, [[1, 0, 1].map((reps) => ({ loadKg: 5, reps }))])).toMatchObject({ advice: 'maintenir', loadKg: 5 });
  });
  it('pince disques : 60 s tenues → disques plus lourds ou plus épais', () => {
    const g = suggestNext(exo('pince-disques'), line('pince-disques', 'g2'), [[{ loadKg: 20, reps: 60 }]]);
    expect(g.message).toContain('disques plus lourds ou plus épais');
  });
});

describe('coude', () => {
  it('première douleur : G2 coupée 14 jours, G1 maintenue', () => {
    const p = reportElbowPain(null, '2026-12-09');
    expect(elbowStatus(p, '2026-12-10')).toMatchObject({ active: true, level: 1, paused: ['g2'], until: '2026-12-22' });
    expect(elbowStatus(p, '2026-12-23').active).toBe(false);
  });
  it('la douleur persiste pendant la pause : G1 coupée aussi, jusqu’à ce qu’on lève la pause', () => {
    const p = reportElbowPain(reportElbowPain(null, '2026-12-09'), '2026-12-14');
    expect(elbowStatus(p, '2027-02-01')).toMatchObject({ active: true, level: 2, paused: ['g2', 'g1'], until: null });
  });
  it('une nouvelle douleur après la fin de la pause recommence au niveau 1', () => {
    const p = reportElbowPain({ since: '2026-11-01', level: 1 }, '2026-12-09');
    expect(p).toEqual({ since: '2026-12-09', level: 1 });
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

describe('évolution par exercice', () => {
  const bench = exo('developpe-couche');
  const ws = [
    w('a', '2026-12-07', [s('developpe-couche', 80, 6), s('developpe-couche', 72.5, 8)]),
    w('b', '2026-12-14', [s('developpe-couche', 80, 8)]),
    w('c', '2026-12-21', [s('developpe-couche', 82.5, 5)]),
  ];
  const rows = exerciseEvolution(exerciseHistory(ws, bench), bench);
  it('écart avec la séance précédente : meilleure série et charge max', () => {
    expect(rows.map((r) => r.deltaLoadKg)).toEqual([null, 0, 2.5]);
    expect(rows[1]!.deltaBest).toBe(Math.round((setScore({ loadKg: 80, reps: 8 }, bench) - setScore({ loadKg: 80, reps: 6 }, bench)) * 10) / 10);
    expect(rows[2]!.deltaBest).toBeLessThan(0);
  });
  it('records : la première séance en est un sans performance notée avant, pas avec', () => {
    expect(rows.map((r) => r.record)).toEqual([true, true, false]);
    expect(exerciseEvolution(exerciseHistory(ws, bench), bench, [{ loadKg: 100, reps: 5 }]).some((r) => r.record)).toBe(false);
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
    expect(r.sessions).toMatchObject({ done: 2, planned: 6 });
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
