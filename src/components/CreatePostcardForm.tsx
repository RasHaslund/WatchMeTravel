import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from 'react';
import { Keyboard, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import MapView, { Marker, type LatLng } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MAX_POSTCARD_IMAGES, reservePostcardId, savePostcard } from '../lib/postcards';
import { formStyles } from '../styles/formStyles';
import * as Location from 'expo-location';
import PostcardGallery from './PostcardGallery';

type CreatePostcardFormProps = {
  ownerId: string;
  travelId: string;
  placeName: string;
  isSaving: boolean;
  onSavingChange: (isSaving: boolean) => void;
  onSaved: () => void;
};


export default function CreatePostcardForm({ ownerId, travelId, placeName, isSaving, onSavingChange, onSaved }: CreatePostcardFormProps) {
  
  //Postcard props states
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [imageUris, setImageUris] = useState<string[]>([]);

  //States
  const [error, setError] = useState('');
  const pendingId = useRef<string | undefined>(undefined);
  const saving = useRef(false);
  const canSave = title.trim().length > 0 && imageUris.length > 0 && !isSaving;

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


  async function pickLocation() {
    setPostcardLocation(selectedLocation);
    setShowMap(false);

    if (!selectedLocation) return;

    const [address] = await Location.reverseGeocodeAsync(selectedLocation);
    const city = address?.city ?? address?.subregion;
    const placeLabel = [city, address?.country].filter(Boolean).join(', ');

    setLocationName(placeLabel);
  }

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
    <View style={styles.form}>
      <View style={formStyles.field}>
        <Text style={formStyles.label}>Titel</Text>

        <TextInput
          accessibilityLabel="Postkortets titel"
          placeholder="Fx Solnedgang på Ko Samui"
          value={title}
          onChangeText={setTitle}
          editable={!isSaving}
          maxLength={120}
          style={formStyles.input}
        />
      </View>

      {postcardLocation && (
        <View style={formStyles.field}>
          <Text style={formStyles.label}>Valgt lokation</Text>
          <Text style={[{textAlign: 'center'}, {fontWeight: 300, fontSize: 10, color: 'gray'}]}>
            {postcardLocation.latitude.toFixed(5)}, {postcardLocation.longitude.toFixed(5)} 
          </Text>
          <Text style={[{textAlign: 'center'}, {fontWeight: 600, fontSize: 15, color: 'green'}]}>
            {locationName}
          </Text>
        </View>
      )}

      <Pressable
        style={formStyles.actionButton}
        onPress={() => {
          setSelectedLocation(postcardLocation);
          setShowMap(true);
        }}
        disabled={isSaving}
        accessibilityRole="button"
      >
        <Text style={formStyles.actionText}>{postcardLocation ? 'Ændre sted' : 'Vælg sted'}</Text>
      </Pressable>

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

    


      <View style={formStyles.field}>
        <Text style={formStyles.label}>Hilsen</Text>
        <TextInput
          accessibilityLabel="Hilsen"
          placeholder="Skriv en hilsen fra rejsen"
          value={note}
          onChangeText={setNote}
          editable={!isSaving}
          maxLength={2000}
          multiline
          style={[formStyles.input, styles.note]}
        />
      </View>

      <Pressable
        style={formStyles.actionButton}
        onPress={pickImages}
        disabled={isSaving}
        accessibilityRole="button"
      >
        <Text style={formStyles.actionText}>
          {imageUris.length ? `Skift billeder (${imageUris.length}/${MAX_POSTCARD_IMAGES})` : 'Tilføj billeder'}
        </Text>
      </Pressable>

      <View>
        {imageUris.length > 0 && <PostcardGallery imageUris={imageUris} thumbnailSize={88} />}
        {error !== '' && <Text accessibilityRole="alert" style={formStyles.error}>{error}</Text>}
      </View>

      <Pressable
        style={[formStyles.actionButton, formStyles.primaryActionButton, { opacity: canSave ? 1 : 0.4 }]}
        onPress={save}
        disabled={!canSave}
        accessibilityRole="button"
      >
        <Text style={formStyles.actionText}>{isSaving ? 'Gemmer…' : 'Gem postkort'}</Text>
      </Pressable>

    </View>
  );
}

const styles = StyleSheet.create({
  form: { 
    gap: 12 
  },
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
