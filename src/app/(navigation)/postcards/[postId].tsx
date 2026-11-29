import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import PostCard from '../../../components/PostCard';
import { examplePost, exampleUserPosts } from '../../../data/examples';

import { postcardPreview, watchPostcard, type SavedPostcard } from '../../../lib/postcards';

const allPosts = [examplePost, ...exampleUserPosts];

export default function PostCard_Screen() {
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const router = useRouter();
  const example = allPosts.find((post) => post.id === postId);
  const [savedPost, setSavedPost] = useState<SavedPostcard | null>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (postId && !example) return watchPostcard(postId, setSavedPost, () => setFailed(true));
  }, [postId, example]);

  const post = example ?? (savedPost?.id === postId && savedPost ? postcardPreview(savedPost) : undefined);

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        style={{ alignSelf: 'flex-start', paddingVertical: 8 }}
      >
        <Text style={{ color: '#2563EB' }}>‹ Tilbage</Text>
      </Pressable>

      {post ? (
        <>
          <PostCard post={post} />
          <Text>{post.note}</Text>
        </>
      ) : (
        <Text>{failed ? 'Kunne ikke hente postkortet.' : savedPost === undefined ? 'Henter postkort…' : 'Postkortet blev ikke fundet.'}</Text>
      )}
    </View>
  );
}
