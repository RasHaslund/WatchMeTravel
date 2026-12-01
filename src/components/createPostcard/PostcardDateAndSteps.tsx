import { Pedometer } from 'expo-sensors';
import { useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { DailyStepCount } from '../../lib/postcards';
import { formStyles } from '../../styles/formStyles';
import DateRangeFields, { type DateRange } from '../DateRangeFields';

type Props = {
  value: DateRange;
  onChange: (value: DateRange) => void;
  dailySteps: DailyStepCount[];
  onStepsChange: (steps: DailyStepCount[]) => void;
  isLoadingSteps: boolean;
  onLoadingChange: (isLoading: boolean) => void;
  disabled: boolean;
};

const STEP_HISTORY_MS = 7 * 24 * 60 * 60 * 1000;

export default function PostcardDateAndSteps({
  value, onChange, dailySteps, onStepsChange, isLoadingSteps, onLoadingChange, disabled,
}: Props) {
  const [stepsError, setStepsError] = useState('');
  const hasDailySteps = dailySteps.length > 0;

  async function getSteps() {
    const now = new Date();
    const { startDate, endDate } = value;
    onStepsChange([]);
    setStepsError('');

    if (Platform.OS !== 'ios') {
      setStepsError('Skridthistorik er kun tilgængelig på iPhone.');
      return;
    }
    if (endDate > now) {
      setStepsError('Vælg en slutdato senest i dag.');
      return;
    }
    if (startDate.getTime() < now.getTime() - STEP_HISTORY_MS) {
      setStepsError('Skridt kan kun hentes for de seneste syv døgn. Vælg en nyere startdato.');
      return;
    }

    onLoadingChange(true);
    try {
      if (!(await Pedometer.isAvailableAsync())) {
        setStepsError('Skridttælleren er ikke tilgængelig på denne enhed.');
        return;
      }
      const { granted } = await Pedometer.requestPermissionsAsync();
      if (!granted) {
        setStepsError('Giv adgang til Bevægelse og fitness i Indstillinger for at hente skridt.');
        return;
      }

      const results: DailyStepCount[] = [];
      let day = new Date(startDate);
      while (day <= endDate) {
        const nextDay = new Date(day);
        nextDay.setDate(nextDay.getDate() + 1);
        const until = nextDay < now ? nextDay : now;
        const steps = day < until ? (await Pedometer.getStepCountAsync(day, until)).steps : 0;
        const month = String(day.getMonth() + 1).padStart(2, '0');
        const dayOfMonth = String(day.getDate()).padStart(2, '0');
        results.push({ date: `${day.getFullYear()}-${month}-${dayOfMonth}`, steps });
        day = nextDay;
      }
      onStepsChange(results);
    } catch {
      setStepsError('Kunne ikke hente skridt. Prøv igen.');
    } finally {
      onLoadingChange(false);
    }
  }

  return (
    <View style={[formStyles.formSection, styles.stepsBorder, styles.stepsBackground]}>
      <DateRangeFields
        style={{ marginHorizontal: 0 }}
        value={value}
        onChange={(newRange) => {
          onChange(newRange);
          onStepsChange([]);
          setStepsError('');
        }}
        disabled={disabled || isLoadingSteps}
      />

      <Pressable
        style={[formStyles.actionButton, formStyles.actionButtonWithIcon, styles.stepsBorder]}
        onPress={hasDailySteps ? () => onStepsChange([]) : getSteps}
        disabled={disabled || isLoadingSteps}
        accessibilityRole="button"
      >
        <Image source={require('../../assets/icons/steps.png')} style={formStyles.actionIcon} accessible={false} />
        <Text style={[formStyles.actionText, formStyles.actionTextWithIcon]}>
          {isLoadingSteps ? 'Henter skridt…' : hasDailySteps ? 'Skjul skridt' : 'Hent skridt'}
        </Text>
      </Pressable>

      {stepsError !== '' && <Text accessibilityRole="alert" style={formStyles.error}>{stepsError}</Text>}
      {hasDailySteps && (
        <View style={formStyles.field}>
          <Text style={formStyles.label}>Skridt pr. dag</Text>
          {dailySteps.map(({ date, steps }) => (
            <View key={date} style={styles.dailyStepsRow}>
              <Text>{new Date(`${date}T00:00:00`).toLocaleDateString('da-DK')}</Text>
              <Text>{steps.toLocaleString('da-DK')} skridt</Text>
            </View>
          ))}
          <Text>Skridttallene gemmes sammen med postkortet.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stepsBorder: { borderColor: '#C2A24D' },
  stepsBackground: { backgroundColor: '#FFF1BF' },
  dailyStepsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
});
