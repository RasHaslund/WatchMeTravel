import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { reserveTravelId, saveTravel } from '../lib/travels';
import { formStyles } from '../styles/formStyles';

type Props = {
  ownerId: string;
  visible: boolean;
  isSaving: boolean;
  onSaved: () => void;
  onSavingChange: (isSaving: boolean) => void;
};

function today() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

export default function CreateTravelForm({ ownerId, visible, isSaving, onSaved, onSavingChange }: Props) {
  const [travelTitle, setTravelTitle] = useState('');
  const [travelPlace, setTravelPlace] = useState('');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [coverImageUri, setCoverImageUri] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const pendingTravelId = useRef<string | undefined>(undefined);
  const saving = useRef(false);

  const canCreateTravel =
    travelTitle.trim().length > 0 &&
    travelPlace.trim().length > 0 &&
    coverImageUri !== null &&
    endDate >= startDate;

  async function pickCoverImage() {
    setFormError('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
      if (!result.canceled) setCoverImageUri(result.assets[0].uri);
    } catch {
      setFormError('Kunne ikke vælge et billede. Prøv igen.');
    }
  }

  async function createTravel() {
    if (!canCreateTravel || !coverImageUri || saving.current) return;

    saving.current = true;
    onSavingChange(true);
    setFormError('');

    try {
      const isRetry = pendingTravelId.current !== undefined;
      const travelId = pendingTravelId.current ?? reserveTravelId();
      pendingTravelId.current = travelId;

      await saveTravel(travelId, ownerId, {
        title: travelTitle.trim(),
        place: travelPlace.trim(),
        startDate,
        endDate,
      }, coverImageUri, isRetry);

      pendingTravelId.current = undefined;
      setTravelTitle('');
      setTravelPlace('');
      setStartDate(today());
      setEndDate(today());
      setCoverImageUri(null);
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

      <View style={formStyles.field}>
        <Text style={formStyles.label}>Dato</Text>
        <View style={styles.dateFields}>
          <View style={styles.dateField}>
            <Text>Fra</Text>
            <DateTimePicker
              value={startDate}
              mode="date"
              display="compact"
              onChange={(event, date) => {
                if (event.type !== 'set' || !date || saving.current) return;
                setStartDate(date);
                if (date > endDate) setEndDate(date);
              }}
            />
          </View>
          <View style={styles.dateField}>
            <Text>Til og med</Text>
            <DateTimePicker
              value={endDate}
              mode="date"
              display="compact"
              minimumDate={startDate}
              onChange={(event, date) => {
                if (event.type === 'set' && date && !saving.current) setEndDate(date);
              }}
            />
          </View>
        </View>
      </View>

      <Pressable
        style={formStyles.actionButton}
        onPress={pickCoverImage}
        disabled={isSaving}
        accessibilityRole="button"
      >
        <Text style={formStyles.actionText}>
          {coverImageUri ? 'Skift billede' : 'Vælg forsidebillede'}
        </Text>
      </Pressable>

      {coverImageUri && <Image source={{ uri: coverImageUri }} style={formStyles.imagePreview} />}
      {formError !== '' && <Text accessibilityRole="alert" style={formStyles.error}>{formError}</Text>}

      <Pressable
        style={[formStyles.actionButton, formStyles.primaryActionButton, { opacity: canCreateTravel && !isSaving ? 1 : 0.4 }]}
        onPress={createTravel}
        disabled={!canCreateTravel || isSaving}
        accessibilityRole="button"
      >
        <Text style={formStyles.actionText}>{isSaving ? 'Gemmer…' : 'Opret rejse'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    padding: 16,
    gap: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#afb0b2',
  },
  dateFields: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  dateField: {
    alignItems: 'flex-start',
    gap: 4,
  },
});
