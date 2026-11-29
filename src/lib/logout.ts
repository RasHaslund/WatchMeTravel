import { Alert } from 'react-native';
import { auth, signOut } from './firebase';

export function confirmLogout() {
  Alert.alert('Log ud?', 'Er du sikker på, at du vil logge ud?', [
    { text: 'Annuller', style: 'cancel' },
    {
      text: 'Log ud',
      style: 'destructive',
      onPress: async () => {
        try {
          await signOut(auth);
        } catch {
          Alert.alert('Kunne ikke logge ud', 'Prøv igen.');
        }
      },
    },
  ]);
}
