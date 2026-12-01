import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { postcardPreview, reservePostcardId, savePostcard, updatePostcard, type DailyStepCount, type SavedPostcard } from '../../lib/postcards';
import { formStyles } from '../../styles/formStyles';
import { todayDateRange } from '../DateRangeFields';
import PostcardDateAndSteps from '../createPostcard/PostcardDateAndSteps';
import PostcardImagesField from '../createPostcard/PostcardImagesField';
import PostcardLocationField, { type PostcardLocation } from '../createPostcard/PostcardLocationField';
import PostcardNoteField from '../createPostcard/PostcardNoteField';
import PostcardTitleField from '../createPostcard/PostcardTitleField';
import RecordSound from '../createPostcard/RecordSound';

type CreatePostcardFormProps = {
  ownerId: string;
  travelId: string;
  placeName: string;
  postToEdit?: SavedPostcard;
  isSaving: boolean;
  onSavingChange: (isSaving: boolean) => void;
  onSaved: () => void;
};

export default function CreatePostcardForm({
  ownerId, travelId, placeName, postToEdit, isSaving, onSavingChange, onSaved,
}: CreatePostcardFormProps) {
  const { width } = useWindowDimensions();

  const [title, setTitle] = useState(postToEdit?.title ?? '');
  const [note, setNote] = useState(postToEdit?.note ?? '');
  const [dateRange, setDateRange] = useState(() => {
    if (!postToEdit) return todayDateRange();
    const createdDay = postToEdit.createdAt.toDate();
    createdDay.setHours(0, 0, 0, 0);
    const startDate = postToEdit.startDate?.toDate() ?? createdDay;
    return { startDate, endDate: postToEdit.endDate?.toDate() ?? startDate };
  });
  const [dailySteps, setDailySteps] = useState<DailyStepCount[]>(postToEdit?.dailySteps ?? []);
  const [isLoadingSteps, setIsLoadingSteps] = useState(false);
  const [newImages, setNewImages] = useState<string[] | null>(null);
  const imageUris = newImages ?? (postToEdit ? postcardPreview(postToEdit).imageUris : []);
  const [postcardLocation, setPostcardLocation] = useState<PostcardLocation | null>(
    postToEdit?.location ? { coordinate: postToEdit.location, placeLabel: postToEdit.placeLabel ?? '' } : null,
  );
  const savedAudioUrl = postToEdit?.audioUrl ?? null;
  const [audioUri, setAudioUri] = useState<string | null>(savedAudioUrl);

  const [error, setError] = useState('');
  const pendingId = useRef<string | undefined>(undefined);
  const saving = useRef(false);
  const canSave = title.trim().length > 0 && imageUris.length > 0
    && dateRange.endDate >= dateRange.startDate && !isSaving && !isLoadingSteps;

  async function save() {
    if (!canSave || saving.current) return;

    saving.current = true;
    onSavingChange(true);
    setError('');
    try {
      const fields = {
        title: title.trim(),
        note: note.trim(),
        placeName: postToEdit?.placeName ?? placeName,
        ...dateRange,
        ...(postcardLocation ? { location: postcardLocation.coordinate } : {}),
        ...(postcardLocation?.placeLabel ? { placeLabel: postcardLocation.placeLabel } : {}),
        ...(dailySteps.length > 0 ? { dailySteps } : {}),
      };

      if (postToEdit) {
        await updatePostcard(postToEdit.id, ownerId, travelId, fields, {
          imageUris: newImages ?? undefined,
          audioUri: audioUri === savedAudioUrl ? undefined : audioUri,
        });
      } else {
        const isRetry = pendingId.current !== undefined;
        const id = pendingId.current ?? reservePostcardId();
        pendingId.current = id;
        await savePostcard(id, ownerId, travelId, fields, imageUris, isRetry, audioUri);
      }

      onSaved();
    } catch (error) {
      const code = error instanceof Error && 'code' in error ? error.code : undefined;
      if (code === 'storage/unauthorized') {
        setError('Firebase Storage afviste upload af postkortets medier. Dine felter er bevaret.');
      } else if (code === 'permission-denied') {
        setError('Firestore afviste adgangen til postkortet. Dine felter er bevaret.');
      } else {
        setError('Kunne ikke gemme postkortet. Dine felter er bevaret. Prøv igen.');
      }
    } finally {
      saving.current = false;
      onSavingChange(false);
    }
  }

  return (
    <View style={styles.panel}>
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">

        <PostcardTitleField value={title} onChange={setTitle} disabled={isSaving} />

        <PostcardDateAndSteps
          value={dateRange}
          onChange={setDateRange}
          dailySteps={dailySteps}
          onStepsChange={setDailySteps}
          isLoadingSteps={isLoadingSteps}
          onLoadingChange={setIsLoadingSteps}
          disabled={isSaving}
        />

        <PostcardLocationField value={postcardLocation} onChange={setPostcardLocation} disabled={isSaving} />

        <PostcardImagesField imageUris={imageUris} onChange={setNewImages} onError={setError} disabled={isSaving} />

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
          <Text style={[formStyles.actionText, styles.saveButtonText]}>
            {isSaving ? 'Gemmer…' : postToEdit ? 'Gem ændringer' : 'Gem postkort'}
          </Text>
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
  saveButtonText: { color: '#fff', fontSize: 16 },
});
