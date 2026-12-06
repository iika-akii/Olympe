import { Alert, Platform } from 'react-native';

/** Demande une confirmation avant une action destructrice (boîte du système ; `confirm` du navigateur sur le web). */
export function confirmAction(message: string, onYes: () => void, yesLabel = 'Supprimer'): void {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(message)) onYes();
    return;
  }
  Alert.alert(message, undefined, [
    { text: 'Annuler', style: 'cancel' },
    { text: yesLabel, style: 'destructive', onPress: onYes },
  ]);
}
