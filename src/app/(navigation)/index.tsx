import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FollowButton from '../../components/buttons/FollowButton';
import ProfileAvatar from '../../components/ProfileAvatar';
import TravelStats from '../../components/user/TravelStats';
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
    <View style={{ flex: 1 }}>
    <View style={{ backgroundColor: 'rgba(197, 193, 193, 0.2)'}}>
      <Text style={{ textAlign: 'center', marginTop: top + 16, marginBottom: 8, color: '#253352', fontSize: 16 }}>
        Udforsk andre brugere
      </Text>
      <Text style={{ textAlign: 'center', marginBottom: 5, color: '#7f8287', fontSize: 12 }}>
        Klik på en bruger for at se deres rejser.
      </Text>
    </View>
    <FlatList
      data={profiles.filter((profile) => profile.uid !== currentUser?.uid)}
      keyExtractor={(profile) => profile.uid}
      contentContainerStyle={[styles.list, { paddingTop: 15 }]}
      ListEmptyComponent={<Text>{status}</Text>}
      renderItem={({ item }) => <ProfileRow profile={item} />}
    />
    </View>
  );
}

function ProfileRow({ profile }: { profile: Profile }) {
  return (
    <View style={styles.row}>
      <Link href={{ pathname: '/users/[userId]', params: { userId: profile.uid } }} asChild>
        <Pressable style={styles.profileLink}>
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <ProfileAvatar name={profile.displayName} avatarUrl={profile.avatarUrl} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.name}>{profile.displayName}</Text>
            <TravelStats ownerId={profile.uid} />
          </View>
        </Pressable>
      </Link>
      <FollowButton />
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  profileLink: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  profileInfo: { flexShrink: 1, gap: 2 },
  name: { fontSize: 20, fontWeight: '700', color: '#253352' },
});
