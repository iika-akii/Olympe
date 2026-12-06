import { useFonts } from 'expo-font';
import { directions } from './directions';

/**
 * Chargement à l'exécution (compatible Expo Go) des polices des trois directions artistiques,
 * pour pouvoir en changer sans relancer l'app. Toutes les graisses d'une famille sont déclarées
 * dans le même appel : une famille ne se charge qu'une fois (expo-font, SDK 58).
 */
// Une famille partagée par deux directions (même nom) n'est déclarée qu'une fois, avec toutes ses graisses.
const byFamily = new Map<string, Map<string, { path: number; weight: number; style: 'normal' | 'italic' }>>();
for (const f of Object.values(directions).flatMap((d) => d.fontFiles)) {
  const files = byFamily.get(f.family) ?? new Map();
  for (const x of f.files) files.set(`${x.weight}-${x.style}`, x);
  byFamily.set(f.family, files);
}
const ALL = [...byFamily].map(([family, files]) => ({
  fontFamily: family,
  fontDefinitions: [...files.values()].map((x) => ({ path: x.path, weight: x.weight, style: x.style })),
}));

export function useAppFonts(): boolean {
  const [loaded, error] = useFonts(ALL as Parameters<typeof useFonts>[0]);
  // En cas d'échec de chargement, l'app reste utilisable avec la police du système.
  return loaded || error !== null;
}
