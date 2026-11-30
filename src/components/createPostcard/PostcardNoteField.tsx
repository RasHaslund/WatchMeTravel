import { StyleSheet, Text, TextInput, View } from 'react-native';
import { formStyles } from '../../styles/formStyles';

type Props = {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
};

export default function PostcardNoteField({ value, onChange, disabled }: Props) {
  return (
    <View style={[formStyles.formSection, styles.noteBorder, styles.noteBackground]}>
      <Text style={formStyles.label}>Hilsen</Text>
      <TextInput
        accessibilityLabel="Hilsen"
        placeholder="Skriv en hilsen fra rejsen"
        value={value}
        onChangeText={onChange}
        editable={!disabled}
        maxLength={2000}
        multiline
        underlineColorAndroid="transparent"
        style={[formStyles.input, styles.borderlessInput, styles.noteBackground, styles.note]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  noteBorder: { borderColor: '#CF8EA8' },
  noteBackground: { backgroundColor: '#FBE0EB' },
  note: {
    minHeight: 88,
    paddingVertical: 10,
    textAlignVertical: 'top',
  },
  borderlessInput: { borderWidth: 0 },
});
