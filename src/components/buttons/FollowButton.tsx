import { Pressable, StyleSheet, Text } from 'react-native';

export default function FollowButton() {
  return (
    <Pressable style={styles.button} accessibilityRole="button" disabled>
      <Text style={styles.label}>Følg</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  label: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
});
