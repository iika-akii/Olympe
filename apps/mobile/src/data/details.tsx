/**
 * Détails affichés en plus de l'essentiel (règle de design du 22/12/2026). Trois types, allumés ou éteints
 * partout à la fois : explications, chiffres, listes. Éteints au départ ; le choix est mémorisé dans la base
 * (clé `details` des réglages) et se règle à un seul endroit, l'écran Réglages.
 * Un écran peut aussi ouvrir ses détails sur place (bouton « Détails »), sans changer le réglage.
 */
import { ESSENTIAL_DETAILS, type DetailsPrefs } from '@kcal0/db';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useData } from './store';

export type DetailKind = keyof DetailsPrefs;
export type { DetailsPrefs };

export const DETAIL_KINDS: readonly { id: DetailKind; label: string; hint: string }[] = [
  { id: 'explications', label: 'Explications', hint: 'Consignes, conseils, légendes' },
  { id: 'chiffres', label: 'Chiffres', hint: 'Objectifs série par série, dernière fois, stats' },
  { id: 'listes', label: 'Listes', hint: 'Exercices du jour, pesées, volume, progression' },
];

const ALL_ON: DetailsPrefs = { explications: true, chiffres: true, listes: true };

interface DetailsContextValue {
  prefs: DetailsPrefs;
  setKind: (kind: DetailKind, on: boolean) => void;
  /** Raccourcis : « L'essentiel » (false) et « Tout afficher » (true). */
  setAll: (on: boolean) => void;
}

const DetailsContext = createContext<DetailsContextValue | null>(null);

export function DetailsProvider({ children }: { children: ReactNode }) {
  const { repos } = useData();
  const [prefs, setPrefs] = useState<DetailsPrefs>(() => repos.settings.getDetails());
  const save = useCallback((p: DetailsPrefs) => { repos.settings.setDetails(p); setPrefs(p); }, [repos]);
  const value = useMemo<DetailsContextValue>(() => ({
    prefs,
    setKind: (kind, on) => save({ ...prefs, [kind]: on }),
    setAll: (on) => save(on ? ALL_ON : { ...ESSENTIAL_DETAILS }),
  }), [prefs, save]);
  return <DetailsContext.Provider value={value}>{children}</DetailsContext.Provider>;
}

export function useDetails(): DetailsContextValue {
  const value = useContext(DetailsContext);
  return value ?? { prefs: ESSENTIAL_DETAILS, setKind: () => undefined, setAll: () => undefined };
}

/**
 * Détails d'une vue : `show(kind)` vrai si le type est allumé dans Réglages ou si la vue les a ouverts sur place.
 * `hidden` : la vue a encore quelque chose à montrer (sert à afficher ou non le bouton « Détails »).
 */
export function useViewDetails(kinds: readonly DetailKind[]) {
  const { prefs } = useDetails();
  const [open, setOpen] = useState(false);
  const hidden = kinds.some((k) => !prefs[k]);
  return {
    open,
    hidden,
    toggle: () => setOpen((o) => !o),
    show: (kind: DetailKind) => prefs[kind] || open,
  };
}
