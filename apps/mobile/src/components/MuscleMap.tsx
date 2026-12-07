/**
 * Carte de chaleur des muscles : une silhouette de face et de dos faite de plaques taillées (une par muscle),
 * chauffées selon les séries effectives. Les seuils viennent de packages/core (`SESSION_HEAT`, `WEEKLY_HEAT`).
 * Couleurs : piste sans travail, puis « ressource thermique » (orange) de plus en plus pleine, rouge au-delà.
 * Double encodage : la légende chiffrée, et la liste des muscles avec leurs séries sous la carte.
 */
import { MUSCLES, SESSION_HEAT, WEEKLY_HEAT, formatNumber, muscleHeat, muscleLabel, type HeatLevel, type Muscle, type MuscleVolume } from '@kcal0/core';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { G, Polygon } from 'react-native-svg';
import { useDirection, useTheme, type Theme } from '../theme';

type Pt = [number, number];
type Plate = { muscle: Muscle | null; pts: Pt[]; mirror?: boolean };

// Repère 100 × 170 par vue, axe du corps en x = 50. `mirror` : la plaque est dessinée aussi à droite.
const HEAD: Plate = { muscle: null, pts: [[44, 3], [56, 3], [59, 10], [56, 18], [44, 18], [41, 10]] };
const ARMS_AND_LEGS: Plate[] = [
  { muscle: 'avant_bras', pts: [[18, 64], [26, 62], [25, 70], [21, 86], [15, 84], [15, 72]], mirror: true },
  { muscle: null, pts: [[15, 87], [21, 89], [20, 95], [15, 94]], mirror: true },
  { muscle: null, pts: [[37, 124], [46, 122], [46, 128], [38, 129]], mirror: true },
  { muscle: null, pts: [[38, 161], [45, 161], [47, 167], [36, 167]], mirror: true },
];

const FRONT: Plate[] = [
  HEAD,
  { muscle: null, pts: [[46, 19], [54, 19], [55, 23], [45, 23]] },
  { muscle: 'trapezes', pts: [[45, 22], [45, 25], [36, 27], [39, 24]], mirror: true },
  { muscle: 'epaules', pts: [[24, 27], [35, 27], [36, 37], [29, 44], [22, 40], [21, 32]], mirror: true },
  { muscle: 'pectoraux', pts: [[37, 27], [49, 26], [49, 43], [41, 45], [37, 40]], mirror: true },
  { muscle: 'biceps', pts: [[21, 42], [28, 46], [27, 60], [21, 62], [18, 52]], mirror: true },
  { muscle: 'abdos', pts: [[42, 47], [49, 47], [49, 55], [42, 55]], mirror: true },
  { muscle: 'abdos', pts: [[42, 57], [49, 57], [49, 64], [42, 64]], mirror: true },
  { muscle: 'abdos', pts: [[43, 66], [49, 66], [49, 74], [44, 74]], mirror: true },
  { muscle: 'abdos', pts: [[44, 76], [49, 76], [49, 82], [47, 82]], mirror: true },
  { muscle: 'abdos', pts: [[36, 46], [40, 47], [40, 72], [37, 68], [35, 56]], mirror: true },
  { muscle: 'quadriceps', pts: [[33, 84], [47, 86], [48, 94], [46, 118], [39, 122], [33, 110], [31, 96]], mirror: true },
  { muscle: 'mollets', pts: [[36, 131], [46, 130], [44, 150], [41, 158], [37, 150]], mirror: true },
  ...ARMS_AND_LEGS,
];

const BACK: Plate[] = [
  HEAD,
  { muscle: 'trapezes', pts: [[44, 19], [56, 19], [66, 27], [57, 30], [50, 46], [43, 30], [34, 27]] },
  { muscle: 'epaules', pts: [[22, 28], [33, 27], [35, 33], [29, 42], [21, 39]], mirror: true },
  { muscle: 'dos', pts: [[36, 31], [43, 32], [49, 48], [49, 60], [41, 66], [35, 56], [32, 42]], mirror: true },
  { muscle: 'dos', pts: [[42, 68], [49, 62], [51, 62], [58, 68], [56, 78], [44, 78]] },
  { muscle: 'triceps', pts: [[20, 42], [28, 44], [27, 60], [20, 61], [18, 52]], mirror: true },
  { muscle: 'fessiers', pts: [[34, 80], [49, 80], [49, 96], [41, 100], [33, 94], [32, 86]], mirror: true },
  { muscle: 'ischios', pts: [[33, 100], [41, 102], [48, 98], [47, 120], [40, 124], [34, 114]], mirror: true },
  { muscle: 'mollets', pts: [[35, 131], [46, 130], [45, 147], [41, 158], [36, 150], [34, 140]], mirror: true },
  ...ARMS_AND_LEGS,
];

const toPoints = (pts: Pt[], flip: boolean) => pts.map(([x, y]) => `${flip ? 100 - x : x},${y}`).join(' ');

function heatFill(t: Theme, level: HeatLevel): { fill: string; opacity: number } {
  switch (level) {
    case 0: return { fill: t.raised, opacity: 1 };
    case 1: return { fill: t.warn, opacity: 0.3 };
    case 2: return { fill: t.warn, opacity: 0.6 };
    case 3: return { fill: t.warn, opacity: 1 };
    case 4: return { fill: t.danger, opacity: 1 };
  }
}

function Body({ plates, heat, width }: { plates: Plate[]; heat: Record<Muscle, HeatLevel>; width: number }) {
  const t = useTheme();
  const height = width * 1.7;
  return (
    <Svg width={width} height={height} viewBox="0 0 100 170">
      {plates.map((p, i) => {
        const shapes = p.mirror ? [false, true] : [false];
        return (
          <G key={i}>
            {shapes.map((flip) => {
              const pts = toPoints(p.pts, flip);
              if (!p.muscle) return <Polygon key={String(flip)} points={pts} fill="none" stroke={t.borderStrong} strokeWidth={0.8} />;
              const f = heatFill(t, heat[p.muscle]);
              return <Polygon key={String(flip)} points={pts} fill={f.fill} fillOpacity={f.opacity} stroke={t.bg} strokeWidth={1.1} strokeLinejoin="miter" />;
            })}
          </G>
        );
      })}
    </Svg>
  );
}

const LEGEND = {
  seance: ['moins de 2', '2 à 4', '4 à 6', 'plus de 6'],
  semaine: ['moins de 5', '5 à 10', '10 à 20', 'plus de 20'],
} as const;

/**
 * `volume` : séries effectives par muscle. `scale` : seuils d'une séance ou d'une semaine.
 * `list` : la liste des muscles travaillés sous la carte (désactivée quand l'écran l'affiche déjà).
 */
export function MuscleMap({ volume, scale, list = true }: { volume: MuscleVolume; scale: 'seance' | 'semaine'; list?: boolean }) {
  const t = useTheme();
  const d = useDirection();
  const [w, setW] = useState(0);
  const heat = muscleHeat(volume, scale === 'seance' ? SESSION_HEAT : WEEKLY_HEAT);
  const worked = MUSCLES.filter((m) => (volume[m.id] ?? 0) > 0).sort((a, b) => (volume[b.id] ?? 0) - (volume[a.id] ?? 0));
  const summary = worked.length === 0
    ? 'Aucun muscle travaillé.'
    : worked.map((m) => `${muscleLabel(m.id)} ${formatNumber(volume[m.id] ?? 0)} série${(volume[m.id] ?? 0) > 1 ? 's' : ''}`).join(', ');
  const view = Math.max(0, (w - 16) / 2);
  return (
    <View style={{ gap: 10 }}>
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)} accessible accessibilityRole="image" accessibilityLabel={`Carte des muscles : ${summary}`} style={styles.views}>
        {view > 0 && (['Face', 'Dos'] as const).map((label) => (
          <View key={label} style={{ alignItems: 'center', gap: 2 }}>
            <Body plates={label === 'Face' ? FRONT : BACK} heat={heat} width={view} />
            <Text style={[d.type.badge, { color: t.muted }]}>{label}</Text>
          </View>
        ))}
      </View>
      <View style={styles.legend}>
        {LEGEND[scale].map((txt, i) => {
          const f = heatFill(t, (i + 1) as HeatLevel);
          return (
            <View key={txt} style={styles.legendItem}>
              <View style={[styles.swatch, { backgroundColor: f.fill, opacity: f.opacity }]} />
              <Text style={[d.type.small, { color: t.muted, fontSize: 12 }]}>{txt}</Text>
            </View>
          );
        })}
      </View>
      {list && worked.length > 0 && (
        <Text style={[d.type.number, { color: t.text, fontSize: 13, lineHeight: 19 }]}>
          {worked.map((m) => `${muscleLabel(m.id)} ${formatNumber(volume[m.id] ?? 0)}`).join(' · ')}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  views: { flexDirection: 'row', justifyContent: 'space-between' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  swatch: { width: 14, height: 10 },
});
