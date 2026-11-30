import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { reservePostcardId, savePostcard } from '../lib/postcards';
import { formStyles } from '../styles/formStyles';

type Props = {
  ownerId: string;
  travelId: string;
  placeName: string;
  isSaving: boolean;
  onSavingChange: (isSaving: boolean) => void;
  onSaved: () => void;
};

export default function CreatePostcardForm({ ownerId, travelId, placeName, isSaving, onSavingChange, onSaved }: Props) {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [imageUri, setImageUri] = useState<string>();
  const [error, setError] = useState('');
  const pendingId = useRef<string | undefined>(undefined);
  const saving = useRef(false);
  const canSave = title.trim().length > 0 && !!imageUri && !isSaving;

  async function pickImage() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
      if (!result.canceled) {
        setImageUri(result.assets[0].uri);
        setError('');
      }
    } catch {
      setError('Kunne ikke vælge billede. Prøv igen.');
    }
  }

  async function save() {
    if (!imageUri || !title.trim() || saving.current) return;

    saving.current = true;
    onSavingChange(true);
    setError('');
    try {
      const isRetry = pendingId.current !== undefined;
      const id = pendingId.current ?? reservePostcardId();
      pendingId.current = id;
      await savePostcard(id, ownerId, travelId, { title: title.trim(), note: note.trim(), placeName }, imageUri, isRetry);
      onSaved();
    } catch {
      setError('Kunne ikke gemme postkortet. Dine felter er bevaret. Prøv igen.');
    } finally {
      saving.current = false;
      onSavingChange(false);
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
        onPress={pickImage}
        disabled={isSaving}
        accessibilityRole="button"
      >
        <Text style={formStyles.actionText}>{imageUri ? 'Skift billede' : 'Vælg billede'}</Text>
      </Pressable>
      {imageUri && <Image source={{ uri: imageUri }} style={formStyles.imagePreview} />}
      {error !== '' && <Text accessibilityRole="alert" style={formStyles.error}>{error}</Text>}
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
  form: { gap: 12 },
  note: { minHeight: 88, paddingVertical: 10, textAlignVertical: 'top' },
});
