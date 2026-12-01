import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { reserveTravelId, saveTravel, updateTravel, type TravelPreview } from '../../lib/travels';
import { formStyles } from '../../styles/formStyles';
import DateRangeFields, { todayDateRange } from '../DateRangeFields';

type Props = {
  ownerId: string;
  travelToEdit?: TravelPreview;
  visible: boolean;
  isSaving: boolean;
  onSaved: () => void;
  onSavingChange: (isSaving: boolean) => void;
};

export default function CreateTravelForm({ ownerId, travelToEdit, visible, isSaving, onSaved, onSavingChange }: Props) {
  const { width } = useWindowDimensions();
  const [travelTitle, setTravelTitle] = useState(travelToEdit?.title ?? '');
  const [travelPlace, setTravelPlace] = useState(travelToEdit?.place ?? '');
  const [dateRange, setDateRange] = useState(() => travelToEdit ? {
    startDate: travelToEdit.startDate.toDate(),
    endDate: travelToEdit.endDate.toDate(),
  } : todayDateRange());
  const [newCoverUri, setNewCoverUri] = useState<string | null>(null);
  const coverImageUri = newCoverUri ?? travelToEdit?.coverImageUrl;
  const [formError, setFormError] = useState('');
  const pendingTravelId = useRef<string | undefined>(undefined);
  const saving = useRef(false);

  const canSaveTravel =
    travelTitle.trim().length > 0 &&
    travelPlace.trim().length > 0 &&
    Boolean(coverImageUri) &&
    dateRange.endDate >= dateRange.startDate;

  async function pickCoverImage() {
    setFormError('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
      if (!result.canceled) setNewCoverUri(result.assets[0].uri);
    } catch {
      setFormError('Kunne ikke vælge et billede. Prøv igen.');
    }
  }

  async function save() {
    if (!canSaveTravel || !coverImageUri || saving.current) return;

    saving.current = true;
    onSavingChange(true);
    setFormError('');

    try {
      const fields = {
        title: travelTitle.trim(),
        place: travelPlace.trim(),
        ...dateRange,
      };
      if (travelToEdit) {
        await updateTravel(travelToEdit, fields, newCoverUri);
      } else {
        const isRetry = pendingTravelId.current !== undefined;
        const travelId = pendingTravelId.current ?? reserveTravelId();
        pendingTravelId.current = travelId;
        await saveTravel(travelId, ownerId, fields, coverImageUri, isRetry);
      }

      pendingTravelId.current = undefined;
      setTravelTitle('');
      setTravelPlace('');
      setDateRange(todayDateRange());
      setNewCoverUri(null);
      onSaved();
    } catch {
      setFormError('Kunne ikke gemme rejsen. Dine felter er bevaret. Prøv igen.');
    } finally {
      saving.current = false;
      onSavingChange(false);
    }
  }

  if (!visible) return null;

  return (
    <View style={styles.form}>
      <View style={formStyles.field}>
        <Text style={formStyles.label}>Land</Text>
        <TextInput
          placeholder="Fx Thailand"
          accessibilityLabel="Land"
          value={travelTitle}
          onChangeText={setTravelTitle}
          editable={!isSaving}
          style={formStyles.input}
        />
      </View>
      <View style={formStyles.field}>
        <Text style={formStyles.label}>Sted</Text>
        <TextInput
          placeholder="Fx Ko Samui"
          accessibilityLabel="Sted"
          value={travelPlace}
          onChangeText={setTravelPlace}
          editable={!isSaving}
          style={formStyles.input}
        />
      </View>

      <DateRangeFields value={dateRange} onChange={setDateRange} disabled={isSaving} />

      <Pressable
        style={[formStyles.actionButton, styles.coverButton]}
        onPress={pickCoverImage}
        disabled={isSaving}
        accessibilityRole="button"
      >
        <Image source={require('../../assets/icons/addImages.png')} style={styles.coverButtonIcon} accessible={false} />
        <Text style={[formStyles.actionText, styles.coverButtonText]}>
          {coverImageUri ? 'Skift billede' : 'Vælg forsidebillede'}
        </Text>
      </Pressable>

      {coverImageUri && <Image source={{ uri: coverImageUri }} style={formStyles.imagePreview} />}
      {formError !== '' && <Text accessibilityRole="alert" style={formStyles.error}>{formError}</Text>}

      <Pressable
        style={[
          formStyles.actionButton,
          formStyles.actionButtonWithIcon,
          formStyles.primaryActionButton,
          styles.createButton,
          { width: width * 0.4, opacity: canSaveTravel && !isSaving ? 1 : 0.4 },
        ]}
        onPress={save}
        disabled={!canSaveTravel || isSaving}
        accessibilityRole="button"
      >
        {!isSaving && (
          <Image
            source={require('../../assets/icons/MyTravels.png')}
            style={[formStyles.actionIcon, styles.createButtonIcon]}
            accessible={false}
          />
        )}
        <Text style={[formStyles.actionText, styles.createButtonText]}>
          {isSaving ? 'Gemmer…' : travelToEdit ? 'Gem ændringer' : 'Opret rejse'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  coverButton: { flexDirection: 'row', gap: 8 },
  coverButtonIcon: { width: 20, height: 20 },
  coverButtonText: { paddingRight: 8 },
  createButton: { padding: 16, paddingHorizontal: 8, borderWidth: 0 },
  createButtonIcon: { tintColor: '#fff' },
  createButtonText: { color: '#fff', fontSize: 16, flexShrink: 1 },
  form: {
    padding: 16,
    gap: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#afb0b2',
  },
});
