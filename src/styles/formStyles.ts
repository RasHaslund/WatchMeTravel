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
  field: {
    gap: 4,
    marginHorizontal: 16,
  },
  label: {
    color: '#253352',
    fontWeight: '700',
    textAlign: 'left',
    paddingTop: 5,
  },
  actionButton: {
    padding: 10,
    marginBottom: 8,
    borderColor: '#b6c7ef',
    borderWidth: 2,
    borderRadius: 50,
    alignItems: 'center',
    alignSelf: 'center',
    justifyContent: 'center',
    shadowColor: '#262e41',
    shadowOpacity: 0.75,
    shadowRadius: 20,
  },
  primaryActionButton: {
    backgroundColor: '#6d907c',
    borderColor: '#6d907c'
  },
  actionText: {
    color: '#253352',
    fontSize: 14,
    fontWeight: 'bold',
  },
  actionButtonWithIcon: {
    flexDirection: 'row',
    gap: 8,
  },
  formSection: {
    marginHorizontal: 16,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderRadius: 14,
  },
  actionTextWithIcon: { paddingRight: 8 },
  actionIcon: {
    width: 20,
    height: 20,
  },
  imagePreview: {
    width: '80%',
    height: 120,
    alignSelf: 'center',
    borderRadius: 8,
  },
  error: { color: '#A51D2A' },
});
