import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import PostCard from '../../../components/PostCard';
import { postcardPreview, watchPostcard, type SavedPostcard } from '../../../lib/postcards';

export default function PostCard_Screen() {
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const router = useRouter();
  const [savedPost, setSavedPost] = useState<SavedPostcard | null>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (postId) return watchPostcard(postId, setSavedPost, () => setFailed(true));
  }, [postId]);

  const post = savedPost?.id === postId && savedPost ? postcardPreview(savedPost) : undefined;

  return (
    <ScrollView contentContainerStyle={{ padding: 24, gap: 12 }}>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        style={{ alignSelf: 'flex-start', paddingVertical: 8 }}
      >
        <Text style={{ color: '#2563EB' }}>‹ Tilbage</Text>
      </Pressable>

      {post ? (
        <>
          <PostCard post={post} showGallery />
          <Text>{post.note}</Text>
        </>
      ) : (
        <Text>{failed ? 'Kunne ikke hente postkortet.' : savedPost === undefined ? 'Henter postkort…' : 'Postkortet blev ikke fundet.'}</Text>
      )}
    </ScrollView>
  );
}
