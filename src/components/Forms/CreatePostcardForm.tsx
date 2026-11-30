import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { LatLng } from 'react-native-maps';
import { reservePostcardId, savePostcard } from '../../lib/postcards';
import { formStyles } from '../../styles/formStyles';
import { todayDateRange } from '../DateRangeFields';
import PostcardDateAndSteps from '../createPostcard/PostcardDateAndSteps';
import PostcardImagesField from '../createPostcard/PostcardImagesField';
import PostcardLocationField from '../createPostcard/PostcardLocationField';
import PostcardNoteField from '../createPostcard/PostcardNoteField';
import PostcardTitleField from '../createPostcard/PostcardTitleField';
import RecordSound from '../createPostcard/RecordSound';

type CreatePostcardFormProps = {
  ownerId: string;
  travelId: string;
  placeName: string;
  isSaving: boolean;
  onSavingChange: (isSaving: boolean) => void;
  onSaved: () => void;
};

export default function CreatePostcardForm({ ownerId, travelId, placeName, isSaving, onSavingChange, onSaved }: CreatePostcardFormProps) {
  const { width } = useWindowDimensions();

  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [dateRange, setDateRange] = useState(todayDateRange);
  const [imageUris, setImageUris] = useState<string[]>([]);
  const [postcardLocation, setPostcardLocation] = useState<LatLng | null>(null);
  const [audioUri, setAudioUri] = useState<string | null>(null);

  const [error, setError] = useState('');
  const pendingId = useRef<string | undefined>(undefined);
  const saving = useRef(false);
  const canSave = title.trim().length > 0 && imageUris.length > 0
    && dateRange.endDate >= dateRange.startDate && !isSaving;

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

  return (
    <View style={styles.panel}>
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <PostcardTitleField value={title} onChange={setTitle} disabled={isSaving} />
        <PostcardDateAndSteps value={dateRange} onChange={setDateRange} disabled={isSaving} />
        <PostcardLocationField value={postcardLocation} onChange={setPostcardLocation} disabled={isSaving} />
        <PostcardImagesField imageUris={imageUris} onChange={setImageUris} onError={setError} disabled={isSaving} />
        <RecordSound audioUri={audioUri} onAudioChange={setAudioUri} disabled={isSaving} />
        <PostcardNoteField value={note} onChange={setNote} disabled={isSaving} />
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
  panel: { flex: 1 },
  form: { padding: 16, gap: 12 },
  saveActions: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 2, gap: 8 },
  saveButton: {
    padding: 16,
    borderRadius: 50,
    alignItems: 'center',
    alignSelf: 'center',
  },
  saveButtonText: { fontSize: 16 },
});
