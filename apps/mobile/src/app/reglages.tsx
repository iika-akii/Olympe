/**
 * Réglages : le seul endroit où se choisissent l'apparence et les détails affichés en plus de l'essentiel
 * (explications, chiffres, listes). Deux raccourcis : « L'essentiel » (tout éteint, le départ) et « Tout afficher ».
 * Chaque choix est enregistré dans la base dès qu'on le touche.
 */
import { Card, Screen, SectionTitle } from '../components/ui';
import { Choices, SwitchRow } from '../components/Details';
import { DETAIL_KINDS, useDetails } from '../data/details';
import { LOOKS, V1_LOOKS, useLookChoice, type V1LookId } from '../theme';

const LOOK_OPTIONS = V1_LOOKS.map((id) => ({ id, label: LOOKS.find((l) => l.id === id)!.label }));
type Shortcut = 'essentiel' | 'tout';
const SHORTCUTS: readonly { id: Shortcut; label: string }[] = [
  { id: 'essentiel', label: 'L’essentiel' },
  { id: 'tout', label: 'Tout afficher' },
];

export default function Reglages() {
  const look = useLookChoice();
  const { prefs, setKind, setAll } = useDetails();
  const on = DETAIL_KINDS.filter((k) => prefs[k.id]).length;
  const shortcut: Shortcut | null = on === 0 ? 'essentiel' : on === DETAIL_KINDS.length ? 'tout' : null;

  return (
    <Screen>
      <SectionTitle>Apparence</SectionTitle>
      <Choices options={LOOK_OPTIONS} value={look.id as V1LookId} columns={2} onChange={(id) => look.setLook(id)} />

      <SectionTitle>Détails</SectionTitle>
      <Choices options={SHORTCUTS} value={shortcut} onChange={(id) => setAll(id === 'tout')} />
      <Card>
        {DETAIL_KINDS.map((k) => (
          <SwitchRow key={k.id} label={k.label} hint={k.hint} value={prefs[k.id]} onChange={(v) => setKind(k.id, v)} />
        ))}
      </Card>
    </Screen>
  );
}
