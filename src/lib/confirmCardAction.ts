import { Alert, Platform } from 'react-native';

export function confirmCardAction(
  title: string,
  action: 'Redigér' | 'Slet',
  onConfirm: () => void,
  message?: string,
) {
  if (Platform.OS === 'web') {
    if (window.confirm(message ? `${title}\n\n${message}` : title)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Annuller', style: 'cancel' },
    { text: action, style: action === 'Slet' ? 'destructive' : 'default', onPress: onConfirm },
  ]);
}
