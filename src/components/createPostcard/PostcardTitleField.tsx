import { StyleSheet, Text, TextInput, View } from 'react-native';
import { formStyles } from '../../styles/formStyles';

type Props = {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
};

export default function PostcardTitleField({ value, onChange, disabled }: Props) {
  return (
    <View style={[formStyles.formSection, styles.titleBorder, styles.titleBackground, styles.titleSection]}>
      <Text style={formStyles.label}>Titel</Text>

      <TextInput
        accessibilityLabel="Postkortets titel"
        placeholder="Fx Solnedgang på Ko Samui"
        value={value}
        onChangeText={onChange}
        editable={!disabled}
        maxLength={120}
        underlineColorAndroid="transparent"
        style={[formStyles.input, styles.borderlessInput, styles.titleBackground]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  titleBorder: { borderColor: '#DB9B79' },
  titleBackground: { backgroundColor: '#FFE6D7' },
  titleSection: { gap: 2 },
  borderlessInput: { borderWidth: 0 },
});
