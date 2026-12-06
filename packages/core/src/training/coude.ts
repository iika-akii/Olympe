/**
 * Garde-fou du coude (feuille « Progression » du programme, 6/12/2026) :
 * douleur au coude qui dure jusqu'au lendemain → G2 supprimée 2 semaines ;
 * si la douleur persiste avec G1 seule → G1 coupée aussi, et on consulte.
 */
import { addDays } from '../dates';
import type { ISODate } from '../domain';

export interface ElbowPause {
  /** Jour où la douleur a été signalée (dernier signalement). */
  since: ISODate;
  /** 1 : G2 coupée 2 semaines. 2 : G1 et G2 coupées jusqu'à ce qu'on lève la pause. */
  level: 1 | 2;
}

export const ELBOW_PAUSE_DAYS = 14;
/** Séances coupées à chaque niveau (identifiants des séances types du programme). */
export const ELBOW_PAUSED: Record<ElbowPause['level'], readonly string[]> = { 1: ['g2'], 2: ['g2', 'g1'] };

export interface ElbowStatus {
  active: boolean;
  level: 0 | 1 | 2;
  /** Séances types coupées aujourd'hui. */
  paused: readonly string[];
  /** Dernier jour de pause (inclus) ; null : jusqu'à ce qu'on la lève. */
  until: ISODate | null;
  message: string;
}

export function elbowStatus(p: ElbowPause | null, today: ISODate): ElbowStatus {
  if (!p) return { active: false, level: 0, paused: [], until: null, message: '' };
  if (p.level === 2) {
    return { active: true, level: 2, paused: ELBOW_PAUSED[2], until: null, message: 'G1 et G2 coupées : la douleur persiste avec G1 seule. Consulte avant de reprendre.' };
  }
  const until = addDays(p.since, ELBOW_PAUSE_DAYS - 1);
  if (today > until) return { active: false, level: 0, paused: [], until: null, message: '' };
  return { active: true, level: 1, paused: ELBOW_PAUSED[1], until, message: 'G2 coupée 2 semaines (douleur au coude). Si la douleur persiste avec G1 seule, signale-le encore.' };
}

/** Nouveau signalement de douleur : la première fois G2 s'arrête ; pendant cette pause, G1 s'arrête aussi. */
export function reportElbowPain(p: ElbowPause | null, today: ISODate): ElbowPause {
  const s = elbowStatus(p, today);
  return { since: today, level: s.active ? 2 : 1 };
}
