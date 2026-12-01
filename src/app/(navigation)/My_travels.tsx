import CreateTravelForm from '@/components/Forms/CreateTravelForm';
import ProfileAvatar from '@/components/ProfileAvatar';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import NotificationButton from '../../components/buttons/NotificationButton';
import TravelList from '../../components/travel/TravelList';
import { confirmCardAction } from '../../lib/confirmCardAction';
import { confirmLogout } from '../../lib/logout';
import { updateAvatar, watchProfile, type Profile } from '../../lib/profiles';
import { useSessionUser } from '../../lib/session';
import { deleteTravel, type TravelPreview } from '../../lib/travels';
import { formStyles } from '../../styles/formStyles';

const AVATAR_SIZE = 50;

export default function MyTravelsScreen() {
  const { width } = useWindowDimensions();

  const [buttonScale] = useState(() => new Animated.Value(1));
  const [travelForm, setTravelForm] = useState<'create' | TravelPreview | null>(null);
  const showForm = travelForm !== null;
  const travelToEdit = travelForm === 'create' ? undefined : travelForm ?? undefined;
  const { top } = useSafeAreaInsets();
  const ownerId = useSessionUser()?.uid;
  const [isSavingTravel, setIsSavingTravel] = useState(false);
  const deletingTravel = useRef(false);
  const [travelActionError, setTravelActionError] = useState('');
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

  async function removeTravel(id: string) {
    if (deletingTravel.current) return;
    deletingTravel.current = true;
    setTravelActionError('');
    try {
      await deleteTravel(id);
    } catch {
      setTravelActionError('Kunne ikke slette rejsen. Prøv igen.');
    } finally {
      deletingTravel.current = false;
    }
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
        <View style={styles.profileRow}>
          <Pressable
            accessibilityRole="button"
            onPress={confirmChangeAvatar}
            disabled={isSavingTravel || isUpdatingAvatar}
            style={styles.avatarButton}
          >
            <ProfileAvatar size={AVATAR_SIZE} name={profile?.displayName ?? 'Ukendt'} avatarUrl={profile?.avatarUrl} />
          </Pressable>
          <Text style={styles.profileName} numberOfLines={1}>{profile?.displayName ?? 'Ukendt'}</Text>
        </View>
        <View style={styles.headerActions}>
          <NotificationButton />
          <Pressable
            accessibilityRole="button"
            onPress={confirmLogout}
            disabled={isSavingTravel || isUpdatingAvatar}
            style={styles.logoutButton}
          >
            <Text style={styles.logoutText}>Log ud</Text>
          </Pressable>
        </View>
      </View>

      {avatarStatus && <Text accessibilityRole="alert" style={styles.error}>{avatarStatus}</Text>}

  <View>

  </View>
      <View>
        <Text style={{ fontSize: 20, fontWeight: '700', color: '#030814', paddingHorizontal: 16, paddingTop: 15, alignSelf: 'center' }}>
          Mine rejser
        </Text>
      </View>

      {travelActionError !== '' && <Text accessibilityRole="alert" style={styles.error}>{travelActionError}</Text>}
      {ownerId && (
        <TravelList
          ownerId={ownerId}
          emptyText="Du har endnu ingen rejser."
          onEdit={(travel) => confirmCardAction(
            'Vil du redigere denne rejse?', 'Redigér', () => setTravelForm(travel),
          )}
          onDelete={(travel) => confirmCardAction(
            'Ønsker du at slette denne rejse?', 'Slet', () => void removeTravel(travel.id),
            'Rejsen fjernes fra oversigten. Postkort og filer bliver liggende.',
          )}
        />
      )}

      {showForm && (
        <Pressable
          onPress={() => setTravelForm(null)}
          disabled={isSavingTravel}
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
          key={travelToEdit?.id ?? ownerId}
          ownerId={ownerId}
          travelToEdit={travelToEdit}
          visible={showForm}
          isSaving={isSavingTravel}
          onSaved={() => setTravelForm(null)}
          onSavingChange={setIsSavingTravel}
        />
      )}

      <View style={showForm && styles.formActions}>
        <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
          <Pressable
            style={({ pressed }) => [
              styles.buttonAddTravel,
              !showForm && formStyles.actionButtonWithIcon,
              showForm && styles.buttonCancelTravel,
              { width: width * 0.4, opacity: pressed ? 0.7 : 1 },
            ]}
            onPressIn={() => animateButtonScale(0.94, 90)}
            onPressOut={() => animateButtonScale(1, 140)}
            onPress={() => setTravelForm(showForm ? null : 'create')}
            disabled={isSavingTravel}
            accessibilityRole="button"
          >
            {!showForm && (
              <Image
                source={require('../../assets/icons/MyTravels.png')}
                style={[formStyles.actionIcon, styles.buttonAddTravelIcon]}
                accessible={false}
              />
            )}
            <Text style={styles.buttonAddTravelText}>
              {showForm ? 'Annuller' : 'Ny rejse'}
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
    paddingHorizontal: 8,
    backgroundColor: '#6d907c',
    borderRadius: 50,
    alignItems: 'center',
    alignSelf: 'center',
    justifyContent: 'center',
    margin: 16,
    shadowColor: '#262e41',
    shadowOpacity: 0.45,
    shadowRadius: 20,
  },
  buttonCancelTravel: {
    backgroundColor: '#A12636',
  },
  buttonAddTravelIcon: { tintColor: '#fff' },
  buttonAddTravelText: {
    color: '#fff',
    flexShrink: 1,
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
  profileRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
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
    flexShrink: 1,
    color: '#253352',
    fontSize: 18,
    fontWeight: '700',
  },
});
