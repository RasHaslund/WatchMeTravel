import ProfileAvatar from '@/components/ProfileAvatar';
import DateTimePicker from '@react-native-community/datetimepicker';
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
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TravelList from '../../components/TravelList';
import { confirmLogout } from '../../lib/logout';
import { Profile, updateAvatar, watchProfile } from '../../lib/profiles';
import { useSessionUser } from '../../lib/session';
import { reserveTravelId, saveTravel } from '../../lib/travels';

const AVATAR_SIZE = 50;

function today() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

export default function MyTravelsScreen() {

  const { width } = useWindowDimensions();

  const [buttonScale] = useState(() => new Animated.Value(1));
  const [showForm, setShowForm] = useState(false);
  const [travelTitle, setTravelTitle] = useState('');
  const [travelPlace, setTravelPlace] = useState('');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const { top } = useSafeAreaInsets();

  const [coverImageUri, setCoverImageUri] = useState<string | null>(null);

  const ownerId = useSessionUser()?.uid;
  const pendingTravelId = useRef<string | undefined>(undefined);
  const saving = useRef(false);
  const [isCreatingTravel, setIsCreatingTravel] = useState(false);
  const [formError, setFormError] = useState('');
  const [avatarStatus, setAvatarStatus] = useState('');
  const [isUpdatingAvatar, setIsUpdatingAvatar] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);

  const canCreateTravel =
    travelTitle.trim().length > 0 &&
    travelPlace.trim().length > 0 &&
    coverImageUri !== null &&
    endDate >= startDate;


  useEffect(() => {
    if (!ownerId) return;
    return watchProfile(ownerId, (profile) => setProfile(profile), () => setProfile(null));
  }, [ownerId]);



  async function pickCoverImage() {
    setFormError('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
      if (!result.canceled) setCoverImageUri(result.assets[0].uri);
    } catch {
      setFormError('Kunne ikke vælge et billede. Prøv igen.');
    }
  }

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

  async function createTravel() {
    if (!ownerId || !canCreateTravel || !coverImageUri || saving.current) return;

    saving.current = true;
    setIsCreatingTravel(true);
    setFormError('');

    try {
      const isRetry = pendingTravelId.current !== undefined;
      const travelId = pendingTravelId.current ?? reserveTravelId();
      pendingTravelId.current = travelId;

      await saveTravel(travelId, ownerId, {
        title: travelTitle.trim(),
        place: travelPlace.trim(),
        startDate,
        endDate,
      }, coverImageUri, isRetry);

      pendingTravelId.current = undefined;
      setTravelTitle('');
      setTravelPlace('');
      setStartDate(today());
      setEndDate(today());
      setCoverImageUri(null);
      setShowForm(false);
    } catch {
      setFormError('Kunne ikke gemme rejsen. Dine felter er bevaret. Prøv igen.');
    } finally {
      saving.current = false;
      setIsCreatingTravel(false);
    }
  }

  function animateButtonScale(toValue: number, duration: number) {
    Animated.timing(buttonScale, {
      toValue,
      duration,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }

  return (
    <View style={styles.container}>
      <View style={[styles.logoutRow, { paddingTop: top + 8 }, { justifyContent: 'space-between', alignItems: 'center', gap: 12 }]}>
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
    
      {ownerId && <TravelList ownerId={ownerId} emptyText="Du har endnu ingen rejser." />}
      {showForm && (
        <View style={styles.form}>
          <TextInput
            placeholder="Fx Thailand 2026"
            accessibilityLabel="Rejsens titel"
            value={travelTitle}
            onChangeText={setTravelTitle}
            editable={!isCreatingTravel}
            style={styles.travelTitleInput}
          />
          <TextInput
            placeholder="Fx Ko Samui, Thailand"
            accessibilityLabel="Rejsens sted"
            value={travelPlace}
            onChangeText={setTravelPlace}
            editable={!isCreatingTravel}
            style={styles.travelTitleInput}
          />

          <View style={styles.dateFields}>
            <View style={styles.dateField}>
              <Text>Fra</Text>
              <DateTimePicker
                value={startDate}
                mode="date"
                display="compact"
                onChange={(event, date) => {
                  if (event.type !== 'set' || !date || saving.current) return;
                  setStartDate(date);
                  if (date > endDate) setEndDate(date);
                }}
              />
            </View>
            <View style={styles.dateField}>
              <Text>Til og med</Text>
              <DateTimePicker
                value={endDate}
                mode="date"
                display="compact"
                minimumDate={startDate}
                onChange={(event, date) => {
                  if (event.type === 'set' && date && !saving.current) setEndDate(date);
                }}
              />
            </View>
          </View>

          <Pressable
            style={styles.buttonAddTravel}
            onPress={pickCoverImage}
            disabled={isCreatingTravel}
            accessibilityRole="button"
          >
            <Text style={styles.buttonAddTravelText}>
              {coverImageUri ? 'Skift billede' : 'Vælg forsidebillede'}
            </Text>
          </Pressable>

          {coverImageUri && <Image source={{ uri: coverImageUri }} style={styles.coverImage} />}
          {formError !== '' && <Text accessibilityRole="alert" style={styles.error}>{formError}</Text>}

          <Pressable
            style={[styles.buttonAddTravel, { opacity: canCreateTravel && !isCreatingTravel ? 1 : 0.4 }]}
            onPress={createTravel}
            disabled={!canCreateTravel || isCreatingTravel}
            accessibilityRole="button"
          >
            <Text style={styles.buttonAddTravelText}>{isCreatingTravel ? 'Gemmer…' : 'Opret rejse'}</Text>
          </Pressable>
        </View>
      )}

      <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
        <Pressable
          style={({ pressed }) => [
            styles.buttonAddTravel,
            { width: width * 0.4, opacity: pressed ? 0.7 : 1 },
          ]}
          onPressIn={() => animateButtonScale(0.94, 90)}
          onPressOut={() => animateButtonScale(1, 140)}
          onPress={() => setShowForm((wasOpen) => !wasOpen)}
          disabled={isCreatingTravel}
          accessibilityRole="button"
        >
          <Text style={styles.buttonAddTravelText}>
            {showForm ? 'Annuller' : 'Ny rejse'}
          </Text>
        </Pressable>
      </Animated.View>

    </View>

  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  buttonAddTravel: {
    padding: 16,
    borderColor: '#b6c7ef',
    borderWidth: 2,
    borderRadius: 50,
    alignItems: 'center',
    alignSelf: 'center',
    margin: 16,
  },
  buttonAddTravelText: {
    color: '#253352',
    fontSize: 16,
    fontWeight: 'bold',
  },
  travelTitleInput: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#437125',
    borderRadius: 8,
  },
  dateFields: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 12,
  },
  dateField: {
    alignItems: 'center',
    gap: 4,
  },
  coverImage: {
    width: '80%',
    height: 120,
    alignSelf: 'center',
    borderRadius: 8,
  },
  form: {
    padding: 16,
    borderTopWidth: 1,
    borderColor: '#afb0b2'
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
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  profileName: {
    color: '#253352',
    fontSize: 16,
    fontWeight: '600',
  },
});
