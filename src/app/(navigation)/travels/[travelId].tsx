import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Button, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CreatePostcardForm from '../../../components/CreatePostcardForm';
import PostCard from '../../../components/PostCard';
import { postcardPreview, watchPostcards, type SavedPostcard } from '../../../lib/postcards';
import { useSessionUser } from '../../../lib/session';
import { watchTravel, type TravelPreview } from '../../../lib/travels';

export default function TravelScreen() {
  const { travelId } = useLocalSearchParams<{ travelId: string }>();
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const user = useSessionUser();
  const [travel, setTravel] = useState<TravelPreview | null>();
  const [posts, setPosts] = useState<SavedPostcard[]>([]);
  const [travelError, setTravelError] = useState(false);
  const [postsError, setPostsError] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!travelId) return;
    const stopTravel = watchTravel(travelId, setTravel, () => setTravelError(true));
    const stopPosts = watchPostcards(travelId, setPosts, () => setPostsError(true));
    return () => {
      stopTravel();
      stopPosts();
    };
  }, [travelId]);

  return (
    <View style={{ flex: 1, paddingTop: top }}>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
        style={{ alignSelf: 'flex-start', padding: 16 }}
      >
        <Text style={{ color: '#2563EB' }}>‹ Tilbage</Text>
      </Pressable>

      {travel ? (
        <FlatList
          data={posts.filter((post) => post.travelId === travel.id)}
          keyExtractor={(post) => post.id}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <View style={{ gap: 12 }}>
              <Text accessibilityRole="header" style={styles.title}>{travel.title}</Text>
              <Text>{travel.place}</Text>
              {user?.uid === travel.ownerId && (
                showForm
                  ? <CreatePostcardForm key={travel.id} ownerId={travel.ownerId} travelId={travel.id} placeName={travel.place} onSaved={() => setShowForm(false)} />
                  : <Button title="Nyt postkort" onPress={() => setShowForm(true)} />
              )}
            </View>
          }
          ListEmptyComponent={<Text>{postsError ? 'Kunne ikke hente postkortene.' : 'Der er endnu ingen postkort.'}</Text>}
          renderItem={({ item }) => (
            <Link href={{ pathname: '/postcards/[postId]', params: { postId: item.id } }} asChild>
              <Pressable accessibilityLabel={item.title}>
                <PostCard post={postcardPreview(item)} />
              </Pressable>
            </Link>
          )}
        />
      ) : (
        <Text style={styles.list}>
          {travelError ? 'Kunne ikke hente rejsen.' : travel === undefined ? 'Henter rejsen…' : 'Rejsen blev ikke fundet.'}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 16 },
  title: { color: '#253352', fontSize: 24, fontWeight: '700' },
});
