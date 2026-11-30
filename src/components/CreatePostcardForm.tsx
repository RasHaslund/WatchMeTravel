import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { File } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Pedometer } from 'expo-sensors';
import { useRef, useState } from 'react';
import { Image, Keyboard, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import MapView, { Marker, type LatLng } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MAX_POSTCARD_IMAGES, reservePostcardId, savePostcard } from '../lib/postcards';
import { formStyles } from '../styles/formStyles';
import DateRangeFields, { todayDateRange } from './DateRangeFields';
import PostcardGallery from './PostcardGallery';


type CreatePostcardFormProps = {
  ownerId: string;
  travelId: string;
  placeName: string;
  isSaving: boolean;
  onSavingChange: (isSaving: boolean) => void;
  onSaved: () => void;
};

type DailyStepCount = { date: Date; steps: number };
const STEP_HISTORY_MS = 7 * 24 * 60 * 60 * 1000;

export default function CreatePostcardForm({ ownerId, travelId, placeName, isSaving, onSavingChange, onSaved }: CreatePostcardFormProps) {
  const { width } = useWindowDimensions();
  
  //Postcard props states
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [dateRange, setDateRange] = useState(todayDateRange);
  const [imageUris, setImageUris] = useState<string[]>([]);

  //States
  const [error, setError] = useState('');
  const pendingId = useRef<string | undefined>(undefined);
  const saving = useRef(false);
  const canSave = title.trim().length > 0 && imageUris.length > 0
    && dateRange.endDate >= dateRange.startDate && !isSaving;

  //Map
  const [showMap, setShowMap] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<LatLng | null>(null);
  const [postcardLocation, setPostcardLocation] = useState<LatLng | null>(null);
  const [locationName, setLocationName] = useState('');

//Searchbar for map
  const [searchText, setSearchText] = useState('');
  const [searchError, setSearchError] = useState('');
  const mapRef = useRef<MapView>(null);
  const { bottom } = useSafeAreaInsets();

//Steps per day
  const [dailySteps, setDailySteps] = useState<DailyStepCount[]>([]);
  const [isLoadingSteps, setIsLoadingSteps] = useState(false);
  const [stepsError, setStepsError] = useState('');
  const hasDailySteps = dailySteps.length > 0;

//VoiceRecorder
  const recorder = useAudioRecorder({
    ...RecordingPresets.HIGH_QUALITY,
    directory: 'document',
  });
  const { isRecording, durationMillis } = useAudioRecorderState(recorder);
  const recordingSeconds = Math.floor(durationMillis / 1000);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const audioPlayer = useAudioPlayer(audioUri);
  const audioStatus = useAudioPlayerStatus(audioPlayer);
  const hasRecordedAudio = audioUri !== null && !isRecording;



  async function pickImages() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: MAX_POSTCARD_IMAGES,
      });
      if (result.canceled) return;
      if (result.assets.length > MAX_POSTCARD_IMAGES) {
        setError(`Du kan højst vælge ${MAX_POSTCARD_IMAGES} billeder.`);
        return;
      }

      setImageUris(result.assets.map((asset) => asset.uri));
      setError('');
    } catch {
      setError('Kunne ikke vælge billeder. Prøv igen.');
    }
  }


  async function startRecording() {
    setError('');
    try {
      const { granted } = await requestRecordingPermissionsAsync();
      if (!granted) {
        setError('Giv adgang til mikrofonen for at optage lyd.');
        return;
      }

      if (audioStatus.playing) audioPlayer.pause();
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch {
      setError('Kunne ikke starte optagelsen. Prøv igen.');
    }
  }

  async function stopRecording() {
    setError('');
    try {
      await recorder.stop();
      setAudioUri(recorder.uri);
      await setAudioModeAsync({ allowsRecording: false });
    } catch {
      setError('Kunne ikke afslutte optagelsen. Prøv igen.');
    }
  }

  function deleteRecording() {
    if (!audioUri) return;

    setError('');
    try {
      if (audioStatus.playing) audioPlayer.pause();
      if (Platform.OS === 'web') {
        if (audioUri.startsWith('blob:')) URL.revokeObjectURL(audioUri);
      } else {
        const recording = new File(audioUri);
        if (recording.exists) recording.delete();
      }
      setAudioUri(null);
    } catch {
      setError('Kunne ikke slette optagelsen. Prøv igen.');
    }
  }

//afspiller lydfil
  async function togglePlayback() {
    setError('');
    try {
      if (audioStatus.playing) {
        audioPlayer.pause();
        return;
      }

      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      if (audioStatus.didJustFinish || (audioStatus.duration > 0 && audioStatus.currentTime >= audioStatus.duration)) {
        await audioPlayer.seekTo(0);
      }
      audioPlayer.play();
    } catch {
      setError('Kunne ikke afspille lydoptagelsen. Prøv igen.');
    }
  }

//Pakker location i en string så det er let at aflæse koordinat
  async function pickLocation() {
    setPostcardLocation(selectedLocation);
    setShowMap(false);

    if (!selectedLocation) return;

    const [address] = await Location.reverseGeocodeAsync(selectedLocation);
    const city = address?.city ?? address?.subregion;
    const placeLabel = [city, address?.country].filter(Boolean).join(', ');

    setLocationName(placeLabel);
  }


//Henter antal steps for hver dag
  async function getSteps() {
    const now = new Date();
    const { startDate, endDate } = dateRange;
    setDailySteps([]);
    setStepsError('');

    if (Platform.OS !== 'ios') {
      setStepsError('Skridthistorik er kun tilgængelig på iPhone.');
      return;
    }
    if (endDate > now) {
      setStepsError('Vælg en slutdato senest i dag.');
      return;
    }
    if (startDate.getTime() < now.getTime() - STEP_HISTORY_MS) {
      setStepsError('Skridt kan kun hentes for de seneste syv døgn. Vælg en nyere startdato.');
      return;
    }

    setIsLoadingSteps(true);
    try {
      if (!(await Pedometer.isAvailableAsync())) {
        setStepsError('Skridttælleren er ikke tilgængelig på denne enhed.');
        return;
      }
      const { granted } = await Pedometer.requestPermissionsAsync();
      if (!granted) {
        setStepsError('Giv adgang til Bevægelse og fitness i Indstillinger for at hente skridt.');
        return;
      }

      const results: DailyStepCount[] = [];
      let day = new Date(startDate);
      while (day <= endDate) {
        const nextDay = new Date(day);
        nextDay.setDate(nextDay.getDate() + 1);
        const until = nextDay < now ? nextDay : now;
        const steps = day < until ? (await Pedometer.getStepCountAsync(day, until)).steps : 0;
        results.push({ date: day, steps });
        day = nextDay;
      }
      setDailySteps(results);
    } catch {
      setStepsError('Kunne ikke hente skridt. Prøv igen.');
    } finally {
      setIsLoadingSteps(false);
    }
  }

//Gemmer postkort
  async function save() {
    if (!canSave || saving.current) return;

    saving.current = true;
    onSavingChange(true);
    setError('');
    try {
      const isRetry = pendingId.current !== undefined;
      const id = pendingId.current ?? reservePostcardId();
      pendingId.current = id;

      await savePostcard(id, ownerId, travelId, {
        title: title.trim(),
        note: note.trim(),
        placeName,
        ...dateRange,
        ...(postcardLocation ? { location: postcardLocation } : {}),
      }, imageUris, isRetry);

      onSaved();
    } catch {
      setError('Kunne ikke gemme postkortet. Dine felter er bevaret. Prøv igen.');
    } finally {
      saving.current = false;
      onSavingChange(false);
    }
  }


//Searchbar in map function
  async function searchPlace() {
    const query = searchText.trim();

    if (!query) return;

    Keyboard.dismiss();
    setSearchError('');

    try {
      const [result] = await Location.geocodeAsync(query);

      if (!result) {
        setSearchError('Stedet blev ikke fundet.');
        return;
      }

      const { latitude, longitude } = result;
      setSelectedLocation({ latitude, longitude });

      mapRef.current?.animateToRegion({
        latitude,
        longitude,
        latitudeDelta: 0.08,
        longitudeDelta: 0.08,
      });
    } catch {
      setSearchError('Kunne ikke søge efter stedet.');
    }
  }

  return (
    <View style={styles.panel}>
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <View style={[styles.formSection, styles.titleBorder, styles.titleBackground, styles.titleSection]}>
          <Text style={formStyles.label}>Titel</Text>

          <TextInput
            accessibilityLabel="Postkortets titel"
            placeholder="Fx Solnedgang på Ko Samui"
            value={title}
            onChangeText={setTitle}
            editable={!isSaving}
            maxLength={120}
            underlineColorAndroid="transparent"
            style={[formStyles.input, styles.borderlessInput, styles.titleBackground]}
          />
        </View>

        <View style={[styles.formSection, styles.stepsBorder, styles.stepsBackground]}>
          <DateRangeFields
            style={{ marginHorizontal: 0 }}
            value={dateRange}
            onChange={(newRange) => {
              setDateRange(newRange);
              setDailySteps([]);
              setStepsError('');
            }}
            disabled={isSaving || isLoadingSteps}
          />

          <Pressable
            style={[formStyles.actionButton, styles.actionButtonWithIcon, styles.stepsBorder]}
            onPress={hasDailySteps ? () => setDailySteps([]) : getSteps}
            disabled={isSaving || isLoadingSteps}
            accessibilityRole="button"
          >
            <Image source={require('../assets/icons/steps.png')} style={styles.actionIcon} accessible={false} />
            <Text style={[formStyles.actionText, styles.actionTextWithIcon]}>
              {isLoadingSteps ? 'Henter skridt…' : hasDailySteps ? 'Skjul skridt' : 'Hent skridt'}
            </Text>
          </Pressable>

          {stepsError !== '' && <Text accessibilityRole="alert" style={formStyles.error}>{stepsError}</Text>}
          {hasDailySteps && (
            <View style={formStyles.field}>
              <Text style={formStyles.label}>Skridt pr. dag</Text>
              {dailySteps.map(({ date, steps }) => (
                <View key={date.toISOString()} style={styles.dailyStepsRow}>
                  <Text>{date.toLocaleDateString('da-DK')}</Text>
                  <Text>{steps.toLocaleString('da-DK')} skridt</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={[styles.formSection, styles.locationBorder, styles.locationBackground]}>
          <Text style={formStyles.label}>Sted</Text>
          {postcardLocation && (
            <>
              <Text style={[{textAlign: 'center'}, {fontWeight: 300, fontSize: 10, color: 'gray'}]}>
                {postcardLocation.latitude.toFixed(5)}, {postcardLocation.longitude.toFixed(5)}
              </Text>
              <Text style={[{textAlign: 'center'}, {fontWeight: 600, fontSize: 15, color: 'green'}]}>
                {locationName}
              </Text>
            </>
          )}

          <Pressable
            style={[formStyles.actionButton, styles.actionButtonWithIcon, styles.locationBorder]}
            onPress={() => {
              setSelectedLocation(postcardLocation);
              setShowMap(true);
            }}
            disabled={isSaving}
            accessibilityRole="button"
          >
            <Image source={require('../assets/icons/location.png')} style={styles.actionIcon} accessible={false} />
            <Text style={[formStyles.actionText, styles.actionTextWithIcon]}>
              {postcardLocation ? 'Ændre sted' : 'Vælg sted'}
            </Text>
          </Pressable>
        </View>

        <Modal
          visible={showMap}
          animationType="slide"
          transparent
          onRequestClose={() => setShowMap(false)}
        >
          <View style={styles.mapModalContainer}>
            <View style={styles.mapModal}>
              <MapView
                ref={mapRef}
                style={{ flex: 1 }}
                initialRegion={{
                  latitude: 55.6761,
                  longitude: 12.5683,
                  latitudeDelta: 100,
                  longitudeDelta: 100,
                }}
                onPress={(event) => setSelectedLocation(event.nativeEvent.coordinate)}
              >
                {selectedLocation && <Marker coordinate={selectedLocation} />}
              </MapView>

              <View style={styles.mapSearchbar}>
                <View>
                  <TextInput
                    style={[formStyles.input, styles.mapSearchInput]}
                    accessibilityLabel="Søg efter et sted"
                    placeholder="Fx Ko Samui, Thailand"
                    value={searchText}
                    onChangeText={setSearchText}
                    returnKeyType="search"
                    onSubmitEditing={searchPlace}
                  />
                  <Pressable
                    style={[styles.mapSearchButton, !searchText.trim() && styles.disabledButton]}
                    onPress={searchPlace}
                    disabled={!searchText.trim()}
                    accessibilityRole="button"
                  >
                    <Text style={styles.mapButtonText}>Søg</Text>
                  </Pressable>
                </View>
                {searchError && <Text style={formStyles.error}>{searchError}</Text>}
              </View>

              <View style={[styles.mapButtons, { bottom: bottom + 12 }]}>
                <Pressable
                  style={[styles.mapButton, styles.confirmMapButton, !selectedLocation && styles.disabledButton]}
                  disabled={!selectedLocation}
                  onPress={pickLocation}
                  accessibilityRole="button"
                >
                  <Text style={styles.mapButtonText}>Brug lokation</Text>
                </Pressable>
                <Pressable
                  style={[styles.mapButton, styles.closeMapButton]}
                  onPress={() => setShowMap(false)}
                  accessibilityRole="button"
                >
                  <Text style={styles.mapButtonText}>Luk</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        <View style={[styles.formSection, styles.imagesBorder, styles.imagesBackground]}>
          <Text style={formStyles.label}>Billeder</Text>

          <Pressable
            style={[formStyles.actionButton, styles.actionButtonWithIcon, styles.imagesBorder]}
            onPress={pickImages}
            disabled={isSaving}
            accessibilityRole="button"
          >
            <Image source={require('../assets/icons/addImages.png')} style={styles.actionIcon} accessible={false} />
            <Text style={[formStyles.actionText, styles.actionTextWithIcon]}>
              {imageUris.length ? `Skift billeder (${imageUris.length}/${MAX_POSTCARD_IMAGES})` : 'Tilføj billeder'}
            </Text>
          </Pressable>

          <View>
            {imageUris.length > 0 && (
              <>
                <PostcardGallery imageUris={imageUris} thumbnailSize={88} />
                <Text style={styles.imageHint}>Det første billede i listen er coverbilledet.</Text>
              </>
            )}
          </View>
        </View>

        <View style={[styles.formSection, styles.recordVoiceBorder, styles.recordVoiceBackground]}>
          <Text style={formStyles.label}>Lyd</Text>
          <Pressable
            style={[formStyles.actionButton, styles.recordVoiceBorder, !hasRecordedAudio && styles.actionButtonWithIcon]}
            onPress={isRecording ? stopRecording : hasRecordedAudio ? deleteRecording : startRecording}
            disabled={isSaving}
            accessibilityRole="button"
          >
            {!hasRecordedAudio && (
              <Image source={require('../assets/icons/recordSound.png')} style={styles.actionIcon} accessible={false} />
            )}
            <Text style={[formStyles.actionText, !hasRecordedAudio && styles.actionTextWithIcon]}>
              {isRecording ? 'Stop optagelse' : hasRecordedAudio ? 'Slet lyd' : 'Optag lyd'}
            </Text>
          </Pressable>
          {isRecording && (
            <View style={styles.recordingIndicator}>
              <View style={styles.recordingDot} />
              <Text style={styles.recordingText}>Optager · {recordingSeconds} sek.</Text>
            </View>
          )}
          {hasRecordedAudio && (
            <Pressable
              style={[formStyles.actionButton, styles.recordVoiceBorder]}
              onPress={togglePlayback}
              disabled={isSaving}
              accessibilityRole="button"
            >
              <Text style={formStyles.actionText}>{audioStatus.playing ? 'Pause' : 'Afspil lyd'}</Text>
            </Pressable>
          )}
        </View>

        <View style={[styles.formSection, styles.noteBorder, styles.noteBackground]}>
          <Text style={formStyles.label}>Hilsen</Text>
          <TextInput
            accessibilityLabel="Hilsen"
            placeholder="Skriv en hilsen fra rejsen"
            value={note}
            onChangeText={setNote}
            editable={!isSaving}
            maxLength={2000}
            multiline
            underlineColorAndroid="transparent"
            style={[formStyles.input, styles.borderlessInput, styles.noteBackground, styles.note]}
          />
        </View>
      </ScrollView>

      <View style={styles.saveActions}>
        {error !== '' && <Text accessibilityRole="alert" style={formStyles.error}>{error}</Text>}
        <Pressable
          style={[styles.saveButton, formStyles.primaryActionButton, { width: width * 0.4, opacity: canSave ? 1 : 0.4 }]}
          onPress={save}
          disabled={!canSave}
          accessibilityRole="button"
        >
          <Text style={[formStyles.actionText, styles.saveButtonText]}>{isSaving ? 'Gemmer…' : 'Gem postkort'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actionButtonWithIcon: {
    flexDirection: 'row',
    gap: 8,
  },
  formSection: {
    marginHorizontal: 16,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderRadius: 14,
  },
  titleBorder: { borderColor: '#DB9B79' },
  titleBackground: { backgroundColor: '#FFE6D7' },
  locationBorder: { borderColor: '#739CC2' },
  locationBackground: { backgroundColor: '#DDEFFF' },
  stepsBorder: { borderColor: '#C2A24D' },
  stepsBackground: { backgroundColor: '#FFF1BF' },
  imagesBorder: { borderColor: '#AD8DC6' },
  imagesBackground: { backgroundColor: '#EEE1FC' },
  noteBorder: { borderColor: '#CF8EA8' },
  noteBackground: { backgroundColor: '#FBE0EB' },
  titleSection: { gap: 2 },
  borderlessInput: { borderWidth: 0 },
  recordVoiceBorder: { borderColor: '#51b588' },
  recordVoiceBackground: { backgroundColor: '#E2F5EB' },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#A12636',
  },
  recordingText: {
    color: '#A12636',
    fontWeight: '600',
  },
  actionTextWithIcon: { paddingRight: 8 },
  actionIcon: {
    width: 20,
    height: 20,
  },
  panel: { flex: 1 },
  dailyStepsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  imageHint: {
    marginTop: 8,
    fontSize: 13,
    color: '#253352',
    textAlign: 'center',
  },
  form: { padding: 16, gap: 12 },
  saveActions: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 2, gap: 8 },
  saveButton: {
    padding: 16,
    borderRadius: 50,
    alignItems: 'center',
    alignSelf: 'center',
  },
  saveButtonText: { fontSize: 16 },
  note: { 
    minHeight: 88, 
    paddingVertical: 10, 
    textAlignVertical: 'top' 
  },
  mapModalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  mapModal: {
    height: '83%',
    backgroundColor: 'transparent',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: 'hidden',
  },
  mapSearchbar: {
    position: 'absolute',
    top: 12,
    left: 16,
    right: 16,
  },
  mapSearchInput: {
    paddingRight: 76,
    borderRadius: 20,
  },
  mapSearchButton: {
    position: 'absolute',
    top: 7,
    right: 7,
    bottom: 7,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#253352',
  },
  mapButtons: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    gap: 12,
  },
  mapButton: {
    flex: 1,
    padding: 14,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmMapButton: {
    backgroundColor: '#17643A',
  },
  closeMapButton: {
    backgroundColor: '#A12636',
  },
  mapButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
});
