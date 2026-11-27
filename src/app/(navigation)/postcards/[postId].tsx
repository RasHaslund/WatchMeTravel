import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import PostCard from '../../../components/PostCard';
import { examplePost, exampleUserPosts } from '../../../data/examples';

const allPosts = [examplePost, ...exampleUserPosts];

export default function PostCard_Screen() {
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const router = useRouter();
  const post = allPosts.find((post) => post.id === postId);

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
        <Text>Postkortet blev ikke fundet.</Text>
      )}
    </View>
  );
}
