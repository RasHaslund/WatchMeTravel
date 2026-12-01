import { Image, Pressable, StyleSheet } from 'react-native';

export default function NotificationButton() {
  return (
    <Pressable
      style={styles.button}
      accessibilityRole="button"
      accessibilityLabel="Notifikationer"
      disabled
    >
      <Image source={require('../../assets/icons/notification.png')} style={styles.icon} accessible={false} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 18,
  },
  icon: { width: 20, height: 20, tintColor: '#fff' },
});
