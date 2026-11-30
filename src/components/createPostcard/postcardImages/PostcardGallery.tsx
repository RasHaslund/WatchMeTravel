import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

type Props = {
  imageUris: string[];
  thumbnailSize?: number;
};

export default function PostcardGallery({ imageUris, thumbnailSize }: Props) {
  const [width, setWidth] = useState(0);
  const [openedImage, setOpenedImage] = useState<string | null>(null);
  const imageSize = thumbnailSize ?? width;
  const showsThumbnails = thumbnailSize !== undefined;

  function closeImage() {
    setOpenedImage(null);
  }

  return (
    <>
      <View
        style={[styles.gallery, showsThumbnails ? { height: thumbnailSize } : styles.square]}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        {imageSize > 0 && (
          <ScrollView
            horizontal
            pagingEnabled={!showsThumbnails}
            scrollEnabled={imageUris.length > 1}
            contentContainerStyle={showsThumbnails ? styles.thumbnailRow : undefined}
          >
            {imageUris.map((uri, index) => (
              <Pressable
                key={`${index}-${uri}`}
                onPress={() => setOpenedImage(uri)}
                accessibilityRole="button"
                accessibilityLabel={`Åbn billede ${index + 1} af ${imageUris.length}`}
              >
                <Image
                  source={{ uri }}
                  style={[
                    { width: imageSize, height: imageSize },
                    showsThumbnails && styles.thumbnail,
                  ]}
                  resizeMode="cover"
                />
              </Pressable>
            ))}
          </ScrollView>
        )}
      </View>

      <Modal visible={openedImage !== null} animationType="fade" transparent onRequestClose={closeImage}>
        <View style={styles.modalContainer}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeImage} accessible={false} />
          <View style={styles.viewer}>
            {openedImage && (
              <Image
                source={{ uri: openedImage }}
                style={styles.fullImage}
                resizeMode="contain"
                accessibilityLabel="Valgt postkortbillede"
              />
            )}
            <Pressable style={styles.closeButton} onPress={closeImage} accessibilityRole="button">
              <Text style={styles.closeText}>Luk</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  gallery: {
    width: '100%',
  },
  square: {
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#E4EAF4',
  },
  thumbnailRow: {
    gap: 8,
  },
  thumbnail: {
    borderRadius: 8,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  viewer: {
    justifyContent: 'center',
    height: '70%',
    width: '90%',
    padding: 12,
    gap: 12,
    borderRadius: 30,
    boxShadow: '0 0 24px rgba(255, 255, 255, 0.35)',
    backgroundColor: '#252525',
  },
  closeButton: {
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: '#A12636',
  },
  closeText: {
    color: '#fff',
    fontWeight: '600',
  },
  fullImage: {
    flex: 1,
    width: '100%',
  },
});
