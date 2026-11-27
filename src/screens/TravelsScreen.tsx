import { Link } from 'expo-router';
import { FlatList, Pressable, Text } from 'react-native';
import type { examplePost } from '../data/examples';
import PostCard from '../components/PostCard';

type FeedScreenProps = {
  posts: (typeof examplePost)[];
};

export default function Feed_Screen({ posts }: FeedScreenProps) {
  return (
    <FlatList
      data={posts}
      keyExtractor={(post) => post.id}
      renderItem={({ item: post }) => (
        <Link
          href={{
            pathname: '/postcards/[postId]',
            params: { postId: post.id },
          }}
          asChild
        >
          <Pressable>
            <PostCard post={post} />
          </Pressable>
        </Link>
      )}
      contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24 }}
      ListEmptyComponent={<Text>Ingen postkort endnu.</Text>}
    />
  );
}
