import { ActivityIndicator, Image, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useTheme } from '../theme';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const CALCINEUR = require('../../assets/mascotte/calcineur.png') as number;

/**
 * Écran d'attente (polices, base de données) : le Calcineur, le personnage de l'app (assets/mascotte).
 * Aucune police personnalisée ici : elles ne sont pas encore chargées. Image décorative, masquée aux lecteurs d'écran.
 */
export function Splash() {
  const t = useTheme();
  const { width, height } = useWindowDimensions();
  // Le portrait entier (2:3), centré ; le fond noir du dessin se fond dans celui de l'écran.
  const w = Math.min(width, height / 1.5);
  return (
    <View style={[styles.screen, { backgroundColor: t.bg }]}>
      <Image source={CALCINEUR} resizeMode="contain" style={{ width: w, height: w * 1.5 }} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
      <ActivityIndicator color={t.accent} style={styles.spinner} accessibilityLabel="Chargement" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  spinner: { position: 'absolute', left: 0, right: 0, bottom: 56 },
});
