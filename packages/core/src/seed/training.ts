/**
 * Programme d'entraînement de l'utilisateur : fichier « Programme muscu + grip » (6/12/2026),
 * feuilles Programme, Progression et Semaine. Tout reste modifiable dans l'app.
 *
 * Version 2 du programme : six séances (Upper A lun, Lower A mar, G2 mer, Upper B jeu, Lower B ven, G1 sam),
 * méthode de progression par ligne, repos, charge de départ. La version 1 venait des notes (4 séances).
 * Un téléphone déjà initialisé reçoit la version 2 une fois (packages/db, `syncProgram`).
 * La marche inclinée de fin de G1 et G2 (cardio, sans progression) est dans la consigne de la séance.
 */
import type { Exercise, Progression, SessionTemplate, TemplateExercise } from '../training/types';

export const PROGRAM_VERSION = 2;

const ex = (id: string, name: string, primary: Exercise['primary'], secondary: Exercise['secondary'], loadStepKg: number, extra: Partial<Exercise> = {}): Exercise => ({
  id, name, primary, secondary, loadStepKg, unilateral: false, measure: 'reps', ...extra,
});

// Paliers : barre, machines et poulies 2,5 kg ; haltères 2 kg ; lest de suspension 5 kg ; poids du corps 0.
export const EXERCISES: readonly Exercise[] = [
  ex('developpe-couche', 'Développé couché barre', ['pectoraux'], ['triceps', 'epaules'], 2.5),
  ex('developpe-incline', 'Développé incliné barre', ['pectoraux'], ['epaules', 'triceps'], 2.5),
  ex('developpe-militaire-halteres', 'Développé militaire haltères assis', ['epaules'], ['triceps'], 2.5),
  ex('rowing-barre', 'Rowing barre', ['dos'], ['biceps', 'trapezes'], 2.5),
  ex('rowing', 'Rowing', ['dos'], ['biceps', 'trapezes'], 2.5),
  ex('tirage-vertical', 'Tirage vertical prise neutre', ['dos'], ['biceps'], 2.5),
  ex('tirage-vertical-large', 'Tirage vertical prise large pronation', ['dos'], ['biceps'], 2.5),
  ex('elevations-laterales', 'Élévations latérales', ['epaules'], [], 2),
  ex('ecarte-poulie', 'Écarté poulie', ['pectoraux'], [], 2.5),
  ex('face-pull-corde', 'Face pull poulie corde', ['epaules'], ['trapezes'], 2.5),
  ex('curl-rotatif', 'Curl rotatif', ['biceps'], ['avant_bras'], 2),
  ex('curl-marteau', 'Curl marteau', ['biceps'], ['avant_bras'], 2),
  ex('extension-triceps-poulie', 'Extension triceps poulie', ['triceps'], [], 2.5),
  ex('squat', 'Squat', ['quadriceps'], ['fessiers'], 2.5),
  ex('front-squat', 'Front squat', ['quadriceps'], ['fessiers'], 2.5),
  ex('rdl', 'Soulevé de terre jambes tendues (RDL)', ['ischios'], ['fessiers'], 2.5),
  ex('hip-thrust', 'Hip thrust', ['fessiers'], ['ischios'], 2.5),
  ex('fentes-bulgares', 'Fentes bulgares', ['quadriceps', 'fessiers'], [], 2, { unilateral: true }),
  ex('leg-curl-allonge', 'Leg curl allongé', ['ischios'], [], 2.5),
  ex('leg-extension', 'Leg extension', ['quadriceps'], [], 2.5),
  ex('mollets-smith', 'Mollets debout Smith', ['mollets'], [], 2.5),
  // Grip et abdos.
  ex('farmer-walk', 'Farmer walk', ['avant_bras', 'trapezes'], ['abdos'], 2.5, { measure: 'secondes' }),
  ex('suspension-barre', 'Suspension barre fixe', ['avant_bras'], [], 5, { measure: 'secondes' }),
  ex('suspension-serviette', 'Suspension à la serviette', ['avant_bras'], [], 5, { measure: 'secondes' }),
  ex('pince-disques', 'Pince disques', ['avant_bras'], [], 5, { measure: 'secondes' }),
  ex('wrist-roller', 'Wrist roller', ['avant_bras'], [], 2.5),
  ex('gripper', 'Gripper', ['avant_bras'], [], 5),
  ex('curl-inverse-ez', 'Curl inversé barre EZ', ['avant_bras'], ['biceps'], 2.5),
  ex('curl-poignet', 'Curl poignet barre', ['avant_bras'], [], 2.5),
  ex('curl-poignet-inverse', 'Curl poignet inversé barre', ['avant_bras'], [], 2.5),
  ex('roue-abdominale', 'Roue abdominale', ['abdos'], [], 0),
  ex('pallof-press', 'Pallof press', ['abdos'], [], 2.5, { unilateral: true }),
  ex('crunch-poulie', 'Crunch poulie', ['abdos'], [], 2.5),
  ex('releves-jambes', 'Relevés de jambes suspendus', ['abdos'], ['avant_bras'], 0),
];

/** Exercices de la version 1 remplacés en version 2 : retirés des listes, historique gardé. */
export const OBSOLETE_EXERCISES: readonly string[] = ['rowing-barre-uni', 'face-pull-uni'];

// Lignes de programme, une aide par méthode. Repos en secondes : « 2 à 3 min » → 150, « 1 min 30 à 2 min » → 105.
type Extra = Partial<Pick<TemplateExercise, 'superset' | 'note' | 'startKg'>>;
const tb = (exerciseId: string, startKg: number, top: [number, number], bo: [number, number], restSec: number, extra: Extra = {}): TemplateExercise => ({
  exerciseId, sets: 3, repMin: top[0], repMax: top[1], startKg, restSec,
  progression: { method: 'top-backoff', backoff: { repMin: bo[0], repMax: bo[1], pct: 0.9 } }, ...extra,
});
const dp = (exerciseId: string, sets: number, repMin: number, repMax: number, startKg: number | null, restSec: number, extra: Extra = {}): TemplateExercise => ({
  exerciseId, sets, repMin, repMax, restSec, progression: { method: 'double' }, ...(startKg === null ? {} : { startKg }), ...extra,
});
const mx = (exerciseId: string, sets: number, startKg: number, restSec: number, extra: Extra = {}): TemplateExercise => ({
  exerciseId, sets, repMin: 8, repMax: 12, startKg, restSec, progression: { method: 'max' }, ...extra,
});
const grip = (exerciseId: string, sets: number, repMin: number, repMax: number, startKg: number | null, restSec: number, rule: Omit<Extract<Progression, { method: 'seuil' }>, 'method'>, extra: Extra = {}): TemplateExercise => ({
  exerciseId, sets, repMin, repMax, restSec, progression: { method: 'seuil', ...rule }, ...(startKg === null ? {} : { startKg }), ...extra,
});

const HANG = { threshold: 60, all: false, stepKg: 5, action: '+5 kg à la ceinture, vise un retour vers 30 s' };

export const SESSION_TEMPLATES: readonly SessionTemplate[] = [
  {
    id: 'upper-a', name: 'Upper A', weekday: 1,
    note: '1 h 15 max, échauffement compris. Rowing et tirage sans sangles.',
    exercises: [
      tb('developpe-couche', 80, [6, 8], [8, 10], 150),
      dp('rowing-barre', 3, 6, 8, 72.5, 120, { note: 'Sans sangles' }),
      dp('developpe-militaire-halteres', 3, 8, 10, 47.5, 120, { note: 'Un palier sous 50 : adapte au palier dispo' }),
      dp('tirage-vertical', 3, 8, 10, 70, 120, { note: 'Sans sangles' }),
      dp('elevations-laterales', 3, 12, 15, 16, 90),
      mx('curl-rotatif', 2, 16, 90, { superset: 'A' }),
      mx('extension-triceps-poulie', 2, 30, 90, { superset: 'A' }),
    ],
  },
  {
    id: 'lower-a', name: 'Lower A', weekday: 2,
    note: '1 h 15 max, échauffement compris. RDL sans sangles.',
    exercises: [
      tb('squat', 120, [6, 8], [8, 10], 180),
      tb('rdl', 90, [8, 10], [8, 10], 150, { note: 'Double pronation sans sangles ; sangles seulement si la prise lâche' }),
      dp('leg-curl-allonge', 3, 10, 12, 37.5, 90),
      dp('leg-extension', 3, 10, 12, 75, 90),
      dp('mollets-smith', 3, 12, 15, 60, 60),
    ],
  },
  {
    id: 'g2', name: 'G2 modérée', weekday: 3,
    note: 'Grip + abdos, modérée : 24 h avant les tirages d’Upper B. Finir par 20 à 25 min de marche inclinée.',
    exercises: [
      grip('pince-disques', 3, 60, 60, 20, 90, { threshold: 60, all: false, stepKg: 0, action: 'disques plus lourds ou plus épais' }, { note: '2 disques de 10 kg, faces lisses à l’extérieur' }),
      grip('suspension-serviette', 3, 30, 60, 0, 90, HANG),
      grip('wrist-roller', 3, 1, 1, 5, 90, { threshold: 1, all: true, stepKg: 2.5, action: '+2,5 kg' }, { note: '1 montée + descente par série : 1 si propre, 0 sinon' }),
      dp('curl-inverse-ez', 3, 12, 12, 20, 60, { note: 'Charge à tester (~20 kg)' }),
      dp('roue-abdominale', 3, 8, 12, 0, 60, { note: 'Planche lestée si pas de roue' }),
      dp('pallof-press', 3, 12, 12, null, 60, { note: 'Charge à tester' }),
    ],
  },
  {
    id: 'upper-b', name: 'Upper B', weekday: 4,
    note: '1 h 15 max, échauffement compris. Sangles sur la dernière série si la prise lâche.',
    exercises: [
      tb('developpe-incline', 70, [6, 8], [8, 10], 150),
      dp('tirage-vertical-large', 3, 8, 10, 65, 120, { note: 'Sans sangles ; sangles sur la dernière série si la prise lâche (G2 la veille)' }),
      dp('rowing', 3, 10, 12, 75, 120, { note: 'Charge à confirmer (70 et 80 notés)' }),
      dp('ecarte-poulie', 2, 12, 15, 11.5, 90),
      dp('face-pull-corde', 2, 12, 15, null, 90, { note: 'Charge à tester' }),
      mx('curl-marteau', 2, 20, 90, { superset: 'A' }),
      mx('extension-triceps-poulie', 2, 30, 90, { superset: 'A' }),
      grip('suspension-barre', 2, 30, 60, 0, 60, HANG, { note: 'Optionnel si le temps le permet' }),
    ],
  },
  {
    id: 'lower-b', name: 'Lower B', weekday: 5,
    note: '1 h 15 max, échauffement compris.',
    exercises: [
      dp('front-squat', 3, 6, 8, 65, 150, { note: 'En premier, quadriceps frais' }),
      tb('hip-thrust', 140, [6, 8], [8, 10], 150),
      dp('fentes-bulgares', 2, 8, 10, 16, 90),
      dp('leg-curl-allonge', 2, 8, 12, 40, 90),
      dp('mollets-smith', 2, 10, 15, 70, 60),
    ],
  },
  {
    id: 'g1', name: 'G1 lourde', weekday: 6,
    note: 'Grip + abdos, lourde : 48 h avant les tirages du lundi. Finir par 20 à 25 min de marche inclinée.',
    exercises: [
      grip('farmer-walk', 4, 30, 30, 40, 105, { threshold: 30, all: true, stepKg: 2.5, action: '+2,5 kg par main' }, { note: 'Charge par main. Tu lâches avant 20 s : garde la charge.' }),
      grip('suspension-barre', 3, 30, 60, 0, 90, HANG, { note: 'Lest à la ceinture à partir de 60 s' }),
      grip('gripper', 4, 8, 12, null, 60, { threshold: 16, all: false, stepKg: 0, action: 'réglage plus dur' }, { note: 'Modèle réglable : la charge est le réglage. Réglage pour 8-12 reps.' }),
      dp('curl-poignet', 2, 15, 15, null, 60, { superset: 'A', note: 'Charge à tester' }),
      dp('curl-poignet-inverse', 2, 15, 15, null, 60, { superset: 'A', note: 'Charge à tester' }),
      dp('crunch-poulie', 3, 10, 15, null, 60, { note: 'Charge à tester' }),
      mx('releves-jambes', 3, 0, 60),
    ],
  },
];
