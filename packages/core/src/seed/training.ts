/**
 * Programme d'entraînement de l'utilisateur (notes du 6/12/2026), point de départ de l'app.
 * Tout est modifiable dans l'app : ce seed ne sert qu'au premier lancement.
 *
 * Lecture des notes : « 8/7/ » = répétitions série par série ; « a + b » = les deux exercices d'un superset,
 * ou gauche + droite pour un exercice unilatéral ; « 2x max » = séries jusqu'à l'échec.
 * Jours supposés : Upper A lundi, Lower A mercredi, Upper B jeudi, Lower B vendredi (§8 : lun, mer, jeu, ven).
 */
import type { Exercise, SessionTemplate } from '../training/types';

const ex = (id: string, name: string, primary: Exercise['primary'], secondary: Exercise['secondary'], loadStepKg: number, extra: Partial<Exercise> = {}): Exercise => ({
  id, name, primary, secondary, loadStepKg, unilateral: false, measure: 'reps', ...extra,
});

// Pas de charge par défaut : barre et machines 2,5 kg, haltères 2 kg, poids du corps 0.
export const EXERCISES: readonly Exercise[] = [
  ex('developpe-couche', 'Développé couché barre', ['pectoraux'], ['triceps', 'epaules'], 2.5),
  ex('developpe-incline', 'Développé incliné', ['pectoraux'], ['epaules', 'triceps'], 2.5),
  ex('developpe-militaire-halteres', 'Développé militaire haltères assis', ['epaules'], ['triceps'], 2),
  ex('rowing-barre-uni', 'Rowing barre unilatéral', ['dos'], ['biceps', 'trapezes'], 2.5, { unilateral: true }),
  ex('rowing', 'Rowing', ['dos'], ['biceps', 'trapezes'], 2.5),
  ex('tirage-vertical', 'Tirage vertical prise neutre', ['dos'], ['biceps'], 2.5),
  ex('elevations-laterales', 'Élévations latérales', ['epaules'], [], 2),
  ex('ecarte-poulie', 'Écarté poulie', ['pectoraux'], [], 2.5),
  ex('face-pull-uni', 'Face pull unilatéral haltère', ['epaules'], ['trapezes'], 2, { unilateral: true }),
  ex('curl-rotatif', 'Curl rotatif', ['biceps'], ['avant_bras'], 2),
  ex('curl-marteau', 'Curl marteau', ['biceps'], ['avant_bras'], 2),
  ex('extension-triceps-poulie', 'Extension triceps poulie', ['triceps'], [], 2.5),
  ex('squat', 'Squat', ['quadriceps'], ['fessiers'], 2.5),
  ex('front-squat', 'Front squat', ['quadriceps'], ['fessiers'], 2.5),
  ex('rdl', 'Soulevé de terre roumain (RDL)', ['ischios'], ['fessiers'], 2.5),
  ex('hip-thrust', 'Hip thrust', ['fessiers'], ['ischios'], 2.5),
  ex('fentes-bulgares', 'Fentes bulgares', ['quadriceps', 'fessiers'], [], 2, { unilateral: true }),
  ex('leg-curl-allonge', 'Leg curl allongé', ['ischios'], [], 2.5),
  ex('leg-extension', 'Leg extension', ['quadriceps'], [], 2.5),
  ex('mollets-smith', 'Mollets debout Smith', ['mollets'], [], 2.5),
  ex('farmer-walk', 'Farmer walk', ['avant_bras', 'trapezes'], ['abdos'], 2, { measure: 'secondes' }),
  ex('releves-jambes', 'Relevés de jambes', ['abdos'], [], 0),
];

const at = (loadKg: number, ...reps: number[]) => reps.map((r) => ({ loadKg, reps: r }));
const sides = (loadKg: number, ...pairs: [number, number][]) => pairs.map(([reps, repsOther]) => ({ loadKg, reps, repsOther }));

export const SESSION_TEMPLATES: readonly SessionTemplate[] = [
  {
    id: 'upper-a', name: 'Upper A', weekday: 1,
    exercises: [
      { exerciseId: 'developpe-couche', sets: 3, repMin: 6, repMax: 8, lastKnown: at(85, 5, 3, 5) },
      { exerciseId: 'rowing-barre-uni', sets: 3, repMin: 6, repMax: 8, lastKnown: sides(70, [9, 9], [8, 8]) },
      { exerciseId: 'developpe-militaire-halteres', sets: 3, repMin: 8, repMax: 10, lastKnown: at(50, 6, 6) },
      { exerciseId: 'tirage-vertical', sets: 3, repMin: 8, repMax: 10, lastKnown: at(75, 8, 6, 6) },
      { exerciseId: 'elevations-laterales', sets: 3, repMin: 12, repMax: 15, lastKnown: at(16, 13, 12) },
      // « SP 2x max » : la fourchette 8-12 est un repère supposé pour la progression.
      { exerciseId: 'curl-rotatif', sets: 2, repMin: 8, repMax: 12, toFailure: true, superset: 'A', lastKnown: at(16, 8, 7) },
      { exerciseId: 'extension-triceps-poulie', sets: 2, repMin: 8, repMax: 12, toFailure: true, superset: 'A', lastKnown: at(30, 10, 9) },
    ],
  },
  {
    id: 'lower-a', name: 'Lower A', weekday: 3,
    exercises: [
      { exerciseId: 'squat', sets: 3, repMin: 6, repMax: 6, lastKnown: at(125, 5, 5, 5) },
      { exerciseId: 'rdl', sets: 3, repMin: 8, repMax: 10, lastKnown: at(90, 8, 7) },
      { exerciseId: 'leg-curl-allonge', sets: 3, repMin: 10, repMax: 12, lastKnown: at(40, 8, 9) },
      { exerciseId: 'leg-extension', sets: 3, repMin: 10, repMax: 12, lastKnown: at(75, 11, 10) },
      { exerciseId: 'mollets-smith', sets: 3, repMin: 12, repMax: 12, superset: 'A', lastKnown: at(60, 12, 12, 11) },
      { exerciseId: 'farmer-walk', sets: 3, repMin: 30, repMax: 60, toFailure: true, superset: 'A', note: 'Durée en secondes, jusqu’à l’échec' },
      { exerciseId: 'releves-jambes', sets: 3, repMin: 12, repMax: 15, lastKnown: at(0, 12, 12) },
    ],
  },
  {
    id: 'upper-b', name: 'Upper B', weekday: 4,
    exercises: [
      { exerciseId: 'developpe-incline', sets: 3, repMin: 6, repMax: 8, lastKnown: at(70, 6, 5) },
      { exerciseId: 'tirage-vertical', sets: 3, repMin: 8, repMax: 10, lastKnown: at(75, 9, 7) },
      { exerciseId: 'rowing', sets: 3, repMin: 10, repMax: 10, lastKnown: at(70, 7, 7, 8), note: 'Ou à la barre (noté : 10/11 à 80 kg)' },
      { exerciseId: 'ecarte-poulie', sets: 2, repMin: 12, repMax: 12, lastKnown: at(11.5, 11, 10) },
      { exerciseId: 'face-pull-uni', sets: 2, repMin: 12, repMax: 15, lastKnown: sides(8, [14, 14]) },
      { exerciseId: 'curl-marteau', sets: 2, repMin: 8, repMax: 12, toFailure: true, superset: 'A', lastKnown: at(20, 10) },
      { exerciseId: 'extension-triceps-poulie', sets: 2, repMin: 8, repMax: 12, toFailure: true, superset: 'A', lastKnown: at(30, 10, 9) },
    ],
  },
  {
    id: 'lower-b', name: 'Lower B', weekday: 5,
    exercises: [
      { exerciseId: 'hip-thrust', sets: 3, repMin: 6, repMax: 8, lastKnown: [...at(120, 8, 8), ...at(140, 8)] },
      { exerciseId: 'front-squat', sets: 3, repMin: 10, repMax: 12, lastKnown: at(60, 8, 11, 11) },
      { exerciseId: 'fentes-bulgares', sets: 2, repMin: 8, repMax: 10, lastKnown: sides(16, [8, 8], [8, 8]) },
      { exerciseId: 'leg-curl-allonge', sets: 2, repMin: 8, repMax: 12, lastKnown: [...at(40, 12), ...at(45, 8)] },
      { exerciseId: 'mollets-smith', sets: 2, repMin: 10, repMax: 15, lastKnown: at(70, 12, 12) },
    ],
  },
];
