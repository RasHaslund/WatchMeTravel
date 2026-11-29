import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from 'react';
import { Button, Image, StyleSheet, Text, TextInput, View } from 'react-native';
import { reservePostcardId, savePostcard } from '../lib/postcards';
import { formStyles } from '../styles/formStyles';

type Props = { ownerId: string; travelId: string; placeName: string; onSaved: () => void };

export default function CreatePostcardForm({ ownerId, travelId, placeName, onSaved }: Props) {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [imageUri, setImageUri] = useState<string>();
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const pendingId = useRef<string | undefined>(undefined);
  const saving = useRef(false);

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
    setIsSaving(true);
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
      setIsSaving(false);
    }
  }

  return (
    <View style={styles.form}>
      <TextInput
        accessibilityLabel="Postkortets titel"
        placeholder="Titel"
        value={title}
        onChangeText={setTitle}
        editable={!isSaving}
        maxLength={120}
        style={formStyles.input}
      />
      <TextInput
        accessibilityLabel="Hilsen"
        placeholder="Hilsen"
        value={note}
        onChangeText={setNote}
        editable={!isSaving}
        maxLength={2000}
        multiline
        style={formStyles.input}
      />
      <Button title={imageUri ? 'Skift billede' : 'Vælg billede'} onPress={pickImage} disabled={isSaving} />
      {imageUri && <Image source={{ uri: imageUri }} style={styles.preview} />}
      {error !== '' && <Text accessibilityRole="alert" style={formStyles.error}>{error}</Text>}
      <Button title={isSaving ? 'Gemmer…' : 'Gem postkort'} onPress={save} disabled={!title.trim() || !imageUri || isSaving} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12 },
  preview: { width: '100%', height: 120, borderRadius: 8 },
});
