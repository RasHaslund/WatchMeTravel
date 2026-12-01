import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FollowButton from '../../../components/buttons/FollowButton';
import ProfileAvatar from '../../../components/ProfileAvatar';
import TravelList from '../../../components/travel/TravelList';
import TravelStats from '../../../components/user/TravelStats';
import { watchProfile, type Profile } from '../../../lib/profiles';

export default function UserTravelsScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    if (userId) return watchProfile(userId, setProfile, () => setProfile(null));
  }, [userId]);

  const selectedProfile = profile?.uid === userId ? profile : null;
  const displayName = selectedProfile?.displayName ?? 'Rejsende';

  return (
    <View style={[styles.screen, { paddingTop: top }]}>
      
      <View style={styles.profile}>
        <ProfileAvatar name={displayName} avatarUrl={selectedProfile?.avatarUrl} />
        <View style={styles.profileInfo}>
          <Text style={styles.name}>{displayName}</Text>
          {userId && <TravelStats ownerId={userId} />}
        </View>
        {userId && <FollowButton />}
      </View>
      {userId && <TravelList key={userId} ownerId={userId} emptyText="Der er endnu ingen rejser." />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  back: { alignSelf: 'flex-start', padding: 16 },
  backText: { color: '#2563EB' },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 60 },
  profileInfo: { flex: 1, gap: 2 },
  name: { color: '#253352', fontSize: 18, fontWeight: '600' },
});
