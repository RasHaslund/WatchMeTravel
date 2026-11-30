import * as ImagePicker from 'expo-image-picker';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { MAX_POSTCARD_IMAGES } from '../../lib/postcards';
import { formStyles } from '../../styles/formStyles';
import PostcardGallery from './postcardImages/PostcardGallery';

type Props = {
  imageUris: string[];
  onChange: (imageUris: string[]) => void;
  onError: (message: string) => void;
  disabled: boolean;
};

export default function PostcardImagesField({ imageUris, onChange, onError, disabled }: Props) {
  async function pickImages() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: MAX_POSTCARD_IMAGES,
      });
      if (result.canceled) return;
      if (result.assets.length > MAX_POSTCARD_IMAGES) {
        onError(`Du kan højst vælge ${MAX_POSTCARD_IMAGES} billeder.`);
        return;
      }

      onChange(result.assets.map((asset) => asset.uri));
      onError('');
    } catch {
      onError('Kunne ikke vælge billeder. Prøv igen.');
    }
  }

  return (
    <View style={[formStyles.formSection, styles.imagesBorder, styles.imagesBackground]}>
      <Text style={formStyles.label}>Billeder</Text>

      <Pressable
        style={[formStyles.actionButton, formStyles.actionButtonWithIcon, styles.imagesBorder]}
        onPress={pickImages}
        disabled={disabled}
        accessibilityRole="button"
      >
        <Image source={require('../../assets/icons/addImages.png')} style={formStyles.actionIcon} accessible={false} />
        <Text style={[formStyles.actionText, formStyles.actionTextWithIcon]}>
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
  );
}

const styles = StyleSheet.create({
  imagesBorder: { borderColor: '#AD8DC6' },
  imagesBackground: { backgroundColor: '#EEE1FC' },
  imageHint: {
    marginTop: 8,
    fontSize: 13,
    color: '#253352',
    textAlign: 'center',
  },
});
