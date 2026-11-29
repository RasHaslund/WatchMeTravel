import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ProfileAvatar from '../../components/ProfileAvatar';
import { watchProfiles, type Profile } from '../../lib/profiles';
import { useSessionUser } from '../../lib/session';

export default function ExploreScreen() {
  const currentUser = useSessionUser();
  const { top } = useSafeAreaInsets();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [status, setStatus] = useState('Henter profiler…');

  useEffect(() => watchProfiles(
    (result) => {
      setProfiles(result);
      setStatus('Der er endnu ingen andre profiler.');
    },
    () => setStatus('Kunne ikke hente profiler.'),
  ), []);

  return (
    <FlatList
      data={profiles.filter((profile) => profile.uid !== currentUser?.uid)}
      keyExtractor={(profile) => profile.uid}
      contentContainerStyle={[styles.list, { paddingTop: top + 16 }]}
      ListEmptyComponent={<Text>{status}</Text>}
      renderItem={({ item }) => (
        <Link href={{ pathname: '/users/[userId]', params: { userId: item.uid } }} asChild>
          <Pressable accessibilityLabel={item.displayName} style={styles.row}>
            <ProfileAvatar name={item.displayName} avatarUrl={item.avatarUrl} />
            <Text style={styles.name}>{item.displayName}</Text>
          </Pressable>
        </Link>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  name: { color: '#253352', fontSize: 16 },
});
