import * as Location from 'expo-location';
import { useRef, useState } from 'react';
import { Image, Keyboard, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import MapView, { Marker, type LatLng } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formStyles } from '../../styles/formStyles';

type Props = {
  value: LatLng | null;
  onChange: (value: LatLng | null) => void;
  disabled: boolean;
};

export default function PostcardLocationField({ value, onChange, disabled }: Props) {
  const [showMap, setShowMap] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<LatLng | null>(null);
  const [locationName, setLocationName] = useState('');
  const [searchText, setSearchText] = useState('');
  const [searchError, setSearchError] = useState('');
  const mapRef = useRef<MapView>(null);
  const { bottom } = useSafeAreaInsets();

  async function pickLocation() {
    onChange(selectedLocation);
    setShowMap(false);

    if (!selectedLocation) return;

    const [address] = await Location.reverseGeocodeAsync(selectedLocation);
    const city = address?.city ?? address?.subregion;
    const placeLabel = [city, address?.country].filter(Boolean).join(', ');

    setLocationName(placeLabel);
  }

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
    <>
      <View style={[formStyles.formSection, styles.locationBorder, styles.locationBackground]}>
        <Text style={formStyles.label}>Sted</Text>
        {value && (
          <>
            <Text style={[{textAlign: 'center'}, {fontWeight: 300, fontSize: 10, color: 'gray'}]}>
              {value.latitude.toFixed(5)}, {value.longitude.toFixed(5)}
            </Text>
            <Text style={[{textAlign: 'center'}, {fontWeight: 600, fontSize: 15, color: 'green'}]}>
              {locationName}
            </Text>
          </>
        )}

        <Pressable
          style={[formStyles.actionButton, formStyles.actionButtonWithIcon, styles.locationBorder]}
          onPress={() => {
            setSelectedLocation(value);
            setShowMap(true);
          }}
          disabled={disabled}
          accessibilityRole="button"
        >
          <Image source={require('../../assets/icons/location.png')} style={formStyles.actionIcon} accessible={false} />
          <Text style={[formStyles.actionText, formStyles.actionTextWithIcon]}>
            {value ? 'Ændre sted' : 'Vælg sted'}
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
    </>
  );
}

const styles = StyleSheet.create({
  locationBorder: { borderColor: '#739CC2' },
  locationBackground: { backgroundColor: '#DDEFFF' },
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
