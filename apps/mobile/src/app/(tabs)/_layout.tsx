import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { StyleSheet, View, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { IconName } from '../../components/ui';
import { useDirection, useTheme } from '../../theme';

/** Icône d'onglet : pleine et surmontée d'un trait de rehaut quand l'onglet est actif. */
const icon = (outline: IconName, filled: IconName) => ({ color, focused }: { color: ColorValue; size: number; focused: boolean }) => (
  <View style={styles.icon}>
    <View style={[styles.marker, focused && { backgroundColor: color }]} />
    <Ionicons name={focused ? filled : outline} size={22} color={typeof color === 'string' ? color : undefined} />
  </View>
);

export default function TabLayout() {
  const t = useTheme();
  const d = useDirection();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        // Pas de barre de titre : la statue de chaque onglet monte jusqu'en haut de l'écran.
        headerShown: false,
        tabBarActiveTintColor: t.accent,
        // Les libellés d'onglets inactifs sont des mots à lire : encre voilée (6,6:1), pas encre pâle (2,8:1).
        tabBarInactiveTintColor: t.muted,
        // Hauteur explicite (la barre ajoute elle-même la marge basse du système) : par défaut, l'étiquette est rognée.
        tabBarStyle: { backgroundColor: t.bg, borderTopColor: t.border, borderTopWidth: 1, height: 64 + insets.bottom },
        tabBarLabelStyle: d.type.tabLabel,
        sceneStyle: { backgroundColor: t.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Aujourd’hui', tabBarIcon: icon('flash-outline', 'flash') }} />
      <Tabs.Screen name="entrainement" options={{ title: 'Entraînement', tabBarIcon: icon('barbell-outline', 'barbell') }} />
      <Tabs.Screen name="poids" options={{ title: 'Poids', tabBarIcon: icon('trending-down-outline', 'trending-down') }} />
      <Tabs.Screen name="bilan" options={{ title: 'Bilan', tabBarIcon: icon('stats-chart-outline', 'stats-chart') }} />
      {/* Hors de la V1 : le code reste, les onglets sont masqués. */}
      <Tabs.Screen name="repas" options={{ href: null }} />
      <Tabs.Screen name="cuisine" options={{ href: null }} />
      <Tabs.Screen name="forger" options={{ href: null }} />
      <Tabs.Screen name="profil" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  icon: { alignItems: 'center', justifyContent: 'center', width: 44 },
  marker: { position: 'absolute', top: -5, width: 22, height: 2, backgroundColor: 'transparent' },
});
