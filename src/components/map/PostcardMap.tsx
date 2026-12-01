import { useRef, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import MapView, { Marker, type LatLng } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

type MapPoint = { id: string; coordinate: LatLng; title?: string };

type Props = {
  points: MapPoint[];
  title?: string;
  previewStyle?: StyleProp<ViewStyle>;
  showOpenLabel?: boolean;
  onPointPress?: (id: string) => void;
};

export default function PostcardMap({
  points, title = 'Lokation', previewStyle, showOpenLabel = true, onPointPress,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const pendingPoint = useRef<string | null>(null);
  if (points.length === 0) return null;

  const pointsKey = points.map(({ id, coordinate }) => `${id}:${coordinate.latitude},${coordinate.longitude}`).join('|');

  function closeMap() {
    setIsOpen(false);
  }

  function openPostcard(id: string) {
    if (!onPointPress || pendingPoint.current !== null) return;
    if (Platform.OS === 'ios') {
      pendingPoint.current = id;
    }
    closeMap();
    if (Platform.OS !== 'ios') onPointPress(id);
  }

  function openPostcardAfterDismiss() {
    const id = pendingPoint.current;
    pendingPoint.current = null;
    if (id !== null) onPointPress?.(id);
  }

  return (
    <>
      <Pressable
        style={[styles.preview, previewStyle]}
        onPress={() => setIsOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Åbn kort"
      >
        <View
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <LocationsMap key={pointsKey} points={points} />
          {showOpenLabel && <Text style={styles.openLabel}>Åbn kort</Text>}
        </View>
      </Pressable>

      <Modal
        visible={isOpen}
        animationType="slide"
        transparent
        onRequestClose={closeMap}
        onDismiss={openPostcardAfterDismiss}
      >
        <SafeAreaView style={styles.modalContainer}>
          <Pressable
            style={styles.backdrop}
            onPress={closeMap}
            accessibilityRole="button"
            accessibilityLabel="Luk kort"
          />
          <View style={styles.modal} accessibilityViewIsModal>
            <Text style={styles.title} accessibilityRole="header">{title}</Text>
            <LocationsMap
              key={pointsKey}
              points={points}
              interactive
              onPointPress={onPointPress ? openPostcard : undefined}
            />
            <View style={styles.footer}>
              <Pressable style={styles.closeButton} onPress={closeMap} accessibilityRole="button">
                <Text style={styles.closeText}>Luk</Text>
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
}

function LocationsMap({
  points, interactive = false, onPointPress,
}: Pick<Props, 'points' | 'onPointPress'> & { interactive?: boolean }) {
  const map = useRef<MapView>(null);
  const isReady = useRef(false);
  const hasLayout = useRef(false);
  const first = points[0].coordinate;

  function fitLocations() {
    if (!isReady.current || !hasLayout.current) return;
    const coordinates = points.map(({ coordinate }) => coordinate);
    const hasDifferentLocations = coordinates.some(({ latitude, longitude }) =>
      latitude !== first.latitude || longitude !== first.longitude);
    if (hasDifferentLocations) {
      map.current?.fitToCoordinates(coordinates, {
        edgePadding: { top: interactive ? 24 : 12, right: 28, bottom: 24, left: 28 },
        animated: false,
      });
    }
  }

  return (
    <MapView
      ref={map}
      style={interactive ? styles.map : StyleSheet.absoluteFill}
      initialRegion={{ ...first, latitudeDelta: 0.02, longitudeDelta: 0.02 }}
      onMapReady={() => {
        isReady.current = true;
        fitLocations();
      }}
      onLayout={() => {
        hasLayout.current = true;
        fitLocations();
      }}
      scrollEnabled={interactive}
      zoomEnabled={interactive}
      pitchEnabled={interactive}
      rotateEnabled={interactive}
    >
      {points.map(({ id, coordinate, title }) => (
        <Marker
          key={id}
          coordinate={coordinate}
          title={title}
          onPress={onPointPress ? () => onPointPress(id) : undefined}
        />
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({
  preview: { height: 160, borderRadius: 10, overflow: 'hidden', backgroundColor: '#CADCED' },
  openLabel: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    backgroundColor: '#253352',
    color: '#fff',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontWeight: '700',
  },
  modalContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.4)' },
  modal: {
    width: '92%',
    maxWidth: 600,
    height: '80%',
    backgroundColor: '#FAF6EE',
    borderRadius: 20,
    overflow: 'hidden',
  },
  title: {
    color: '#253352',
    fontSize: 18,
    fontWeight: '700',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  footer: { alignItems: 'center', padding: 12 },
  closeButton: {
    backgroundColor: '#A12636',
    borderRadius: 22,
    minHeight: 44,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  closeText: { color: '#fff', fontWeight: '700' },
  map: { flex: 1 },
});
