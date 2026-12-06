/** Formulaire d'un exercice : nom, muscles principaux et secondaires, unilatéral, mesure, pas de charge. */
import { MUSCLES, type Exercise, type Muscle } from '@olympe/core';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useDirection, useTheme } from '../theme';
import { StepBox } from './training';
import { Body, Button, Chip, Row } from './ui';

export function ExerciseForm({ initial, onSave, onCancel, saveLabel = 'Enregistrer l’exercice' }: {
  initial: Exercise; onSave: (e: Exercise) => void; onCancel?: () => void; saveLabel?: string;
}) {
  const t = useTheme();
  const d = useDirection();
  const [e, setE] = useState<Exercise>(initial);
  const toggle = (list: 'primary' | 'secondary', m: Muscle) => {
    const other = list === 'primary' ? 'secondary' : 'primary';
    setE((x) => ({
      ...x,
      [list]: x[list].includes(m) ? x[list].filter((y) => y !== m) : [...x[list], m],
      [other]: x[other].filter((y) => y !== m),
    }));
  };
  const valid = e.name.trim().length > 0 && e.primary.length > 0;
  return (
    <View style={{ gap: 12 }}>
      <View style={{ gap: 4 }}>
        <Text style={[d.type.label, { color: t.muted }]}>Nom</Text>
        <TextInput
          accessibilityLabel="Nom de l’exercice"
          value={e.name}
          onChangeText={(name) => setE((x) => ({ ...x, name }))}
          placeholder="Ex. : Tirage horizontal"
          placeholderTextColor={t.faint}
          style={[d.type.body, { color: t.text, borderWidth: 1, borderColor: t.borderStrong, paddingHorizontal: 12, minHeight: 48 }]}
        />
      </View>
      <Text style={[d.type.label, { color: t.muted }]}>Muscles principaux (1 série)</Text>
      <Row>{MUSCLES.map((m) => <Chip key={m.id} label={m.label} selected={e.primary.includes(m.id)} onPress={() => toggle('primary', m.id)} />)}</Row>
      <Text style={[d.type.label, { color: t.muted }]}>Muscles secondaires (½ série)</Text>
      <Row>{MUSCLES.map((m) => <Chip key={m.id} label={m.label} selected={e.secondary.includes(m.id)} onPress={() => toggle('secondary', m.id)} />)}</Row>
      <Row style={{ flexWrap: 'nowrap' }}>
        <Chip grow label="Deux côtés" selected={!e.unilateral} onPress={() => setE((x) => ({ ...x, unilateral: false }))} />
        <Chip grow label="Un côté à la fois" selected={e.unilateral} onPress={() => setE((x) => ({ ...x, unilateral: true }))} />
      </Row>
      <Row style={{ flexWrap: 'nowrap' }}>
        <Chip grow label="Répétitions" selected={e.measure === 'reps'} onPress={() => setE((x) => ({ ...x, measure: 'reps' }))} />
        <Chip grow label="Secondes" selected={e.measure === 'secondes'} onPress={() => setE((x) => ({ ...x, measure: 'secondes' }))} />
      </Row>
      <StepBox label="Pas de charge (0 : poids du corps)" unit="kg" value={e.loadStepKg} onChange={(loadStepKg) => setE((x) => ({ ...x, loadStepKg }))} step={0.5} decimals={2} />
      {!valid && <Body muted>Un nom et au moins un muscle principal.</Body>}
      <Button label={saveLabel} icon="checkmark" disabled={!valid} onPress={() => onSave({ ...e, name: e.name.trim() })} />
      {onCancel && <Button label="Annuler" variant="secondary" onPress={onCancel} />}
    </View>
  );
}
