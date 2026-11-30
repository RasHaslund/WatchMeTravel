import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { formStyles } from '../styles/formStyles';

export type DateRange = { startDate: Date; endDate: Date };

type Props = {
  value: DateRange;
  onChange: (value: DateRange) => void;
  disabled: boolean;
  style?: StyleProp<ViewStyle>;
};

function startOfDay(date: Date) {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  return day;
}

export function todayDateRange(): DateRange {
  const today = startOfDay(new Date());
  return { startDate: today, endDate: today };
}

export default function DateRangeFields({ value: { startDate, endDate }, onChange, disabled, style }: Props) {
  return (
    <View style={[formStyles.field, style]}>
      <Text style={formStyles.label}>Dato</Text>
      <View style={styles.dateFields}>
        <DateField
          label="Fra"
          value={startDate}
          disabled={disabled}
          onChange={(date) => onChange({ startDate: date, endDate: date > endDate ? date : endDate })}
        />
        <DateField
          label="Til og med"
          value={endDate}
          minimumDate={startDate}
          disabled={disabled}
          onChange={(date) => {
            if (date >= startDate) onChange({ startDate, endDate: date });
          }}
        />
      </View>
    </View>
  );
}

type DateFieldProps = {
  label: string;
  value: Date;
  minimumDate?: Date;
  disabled: boolean;
  onChange: (date: Date) => void;
};

function DateField({ label, value, minimumDate, disabled, onChange }: DateFieldProps) {
  const pickerOptions = {
    value,
    mode: 'date' as const,
    minimumDate,
    onValueChange: (_event: unknown, date: Date) => {
      if (!disabled) onChange(startOfDay(date));
    },
  };

  return (
    <View style={styles.dateField}>
      <Text>{label}</Text>
      {Platform.OS === 'android' ? (
        <Pressable
          style={styles.androidButton}
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${value.toLocaleDateString('da-DK')}`}
          disabled={disabled}
          onPress={() => DateTimePickerAndroid.open(pickerOptions)}
        >
          <Text>{value.toLocaleDateString('da-DK')}</Text>
        </Pressable>
      ) : (
        <DateTimePicker {...pickerOptions} display="compact" disabled={disabled} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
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
  androidButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
});
