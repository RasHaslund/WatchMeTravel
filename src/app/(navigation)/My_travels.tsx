import CreateTravelForm from '@/components/Forms/CreateTravelForm';
import ProfileAvatar from '@/components/ProfileAvatar';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import {
  Alert,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TravelList from '../../components/TravelList';
import { confirmLogout } from '../../lib/logout';
import { updateAvatar, watchProfile, type Profile } from '../../lib/profiles';
import { useSessionUser } from '../../lib/session';

const AVATAR_SIZE = 50;

export default function MyTravelsScreen() {
  const { width } = useWindowDimensions();

  const [buttonScale] = useState(() => new Animated.Value(1));
  const [showForm, setShowForm] = useState(false);
  const { top } = useSafeAreaInsets();
  const ownerId = useSessionUser()?.uid;
  const [isCreatingTravel, setIsCreatingTravel] = useState(false);
  const [avatarStatus, setAvatarStatus] = useState('');
  const [isUpdatingAvatar, setIsUpdatingAvatar] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);


  async function changeAvatar() {
    if (!ownerId || isUpdatingAvatar) return;

    setIsUpdatingAvatar(true);
    setAvatarStatus('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
      if (!result.canceled) {
        await updateAvatar(ownerId, result.assets[0].uri);
        Alert.alert('Profilbilledet er gemt.');
      }
    } catch {
      setAvatarStatus('Kunne ikke gemme profilbilledet. Prøv igen.');
    } finally {
      setIsUpdatingAvatar(false);
    }
  }

  function confirmChangeAvatar() {
    Alert.alert('Skift profilbillede?', 'Vil du vælge et nyt profilbillede?', [
      { text: 'Annuller', style: 'cancel' },
      { text: 'Vælg billede', onPress: changeAvatar },
    ]);
  }

  useEffect(() => {
    if (!ownerId) return;
    return watchProfile(ownerId, setProfile, () => setProfile(null));
  }, [ownerId]);

  function animateButtonScale(toValue: number, duration: number) {
    Animated.timing(buttonScale, {
      toValue,
      duration,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }

  return (
    <View style={[styles.container, {backgroundColor: 'rgba(220, 222, 224, 0.2)'}]}>
      <View style={[styles.logoutRow, { paddingTop: top + 8 }, { justifyContent: 'space-between', alignItems: 'center', gap: 12, backgroundColor: 'rgba(197, 193, 193, 0.2)'}]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable
            accessibilityRole="button"
            onPress={confirmChangeAvatar}
            disabled={isCreatingTravel || isUpdatingAvatar}
            style={styles.avatarButton}
          >
            <ProfileAvatar size={AVATAR_SIZE} name={profile?.displayName ?? 'Ukendt'} avatarUrl={profile?.avatarUrl} />
          </Pressable>
          <Text style={styles.profileName}>{profile?.displayName ?? 'Ukendt'}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={confirmLogout}
          disabled={isCreatingTravel || isUpdatingAvatar}
          style={styles.logoutButton}
        >
          <Text style={styles.logoutText}>Log ud</Text>
        </Pressable>
      </View>

      {avatarStatus && <Text accessibilityRole="alert" style={styles.error}>{avatarStatus}</Text>}

  <View>

  </View>
      <View>
        <Text style={{ fontSize: 20, fontWeight: '700', color: '#030814', paddingHorizontal: 16, paddingTop: 15, alignSelf: 'center' }}>
          Mine rejser
        </Text>
      </View>

      {ownerId && <TravelList ownerId={ownerId} emptyText="Du har endnu ingen rejser." />}

      {showForm && (
        <Pressable
          onPress={() => setShowForm(false)}
          disabled={isCreatingTravel}
          accessibilityRole="button"
          accessibilityLabel="Luk rejseformular"
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: 'rgba(0, 0, 0, 0.4)' },
          ]}
        />
      )}

      {ownerId && (
        <CreateTravelForm
          key={ownerId}
          ownerId={ownerId}
          visible={showForm}
          isSaving={isCreatingTravel}
          onSaved={() => setShowForm(false)}
          onSavingChange={setIsCreatingTravel}
        />
      )}

      <View style={showForm && styles.formActions}>
        <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
          <Pressable
            style={({ pressed }) => [
              styles.buttonAddTravel,
              showForm && styles.buttonCancelTravel,
              { width: width * 0.4, opacity: pressed ? 0.7 : 1 },
            ]}
            onPressIn={() => animateButtonScale(0.94, 90)}
            onPressOut={() => animateButtonScale(1, 140)}
            onPress={() => setShowForm((wasOpen) => !wasOpen)}
            disabled={isCreatingTravel}
            accessibilityRole="button"
          >
            <Text style={styles.buttonAddTravelText}>
              {showForm ? 'Annuller' : '+ Ny rejse'}
            </Text>
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  formActions: {
    backgroundColor: '#fff',
  },

  buttonAddTravel: {
    padding: 16,
    backgroundColor: '#6d907c',
    borderRadius: 50,
    alignItems: 'center',
    alignSelf: 'center',
    margin: 16,
    shadowColor: '#262e41',
    shadowOpacity: 0.45,
    shadowRadius: 20,
  },
  buttonCancelTravel: {
    backgroundColor: '#A12636',
  },
  buttonAddTravelText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  error: { color: '#A51D2A', textAlign: 'center', marginTop: 8 },
  logoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  logoutButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f0d8d8',
    borderRadius: 8,
  },
  logoutText: {
    color: '#837f7f',
    fontSize: 12,
    fontWeight: '600',
  },
  avatarButton: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    alignSelf: 'center',
    alignItems: 'center',
  },
  profileName: {
    color: '#253352',
    fontSize: 18,
    fontWeight: '700',
  },
});
