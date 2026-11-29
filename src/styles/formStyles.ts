import { StyleSheet } from 'react-native';

export const formStyles = StyleSheet.create({
  form: { width: '100%', maxWidth: 360, alignSelf: 'center', gap: 12 },
  input: {
    minHeight: 50,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#687995',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    color: '#18243C',
    fontSize: 16,
  },
  error: { color: '#A51D2A' },
});
