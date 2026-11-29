import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

type ProfileAvatarProps = { name: string; avatarUrl?: string };

export default function ProfileAvatar({ name, avatarUrl }: ProfileAvatarProps) {
  const [failedImage, setFailedImage] = useState<string>();
  const initials = name.trim().split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0]).join('').toUpperCase();

  return (
    <View style={styles.avatar}>
      {avatarUrl && avatarUrl !== failedImage
        ? <Image
            accessible={false}
            source={{ uri: avatarUrl }}
            style={styles.image}
            onError={() => setFailedImage(avatarUrl)}
          />
        : <Text style={styles.initials}>{initials || '?'}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E4EAF4',
  },
  image: { width: '100%', height: '100%' },
  initials: { color: '#253352', fontWeight: '600' },
});
