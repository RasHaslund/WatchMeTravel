import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text, View, Pressable } from 'react-native';
import Feed_Screen from '../../../screens/TravelsScreen';
import { exampleUserPosts, exampleUsers } from '../../../data/examples';





export default function UserFeedScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();

  const user = exampleUsers.find((user) => user.id === userId);
  const posts = exampleUserPosts.filter((post) => post.authorId === userId);
  const router = useRouter();

  if (!user) {
    return <Text>Brugeren blev ikke fundet.</Text>;
  }

  return (
  <View style={{ flex: 1 }}>
    <Pressable
      accessibilityRole="button"
      onPress={() => router.back()}
      style={{ alignSelf: 'flex-start', padding: 16 }}
    >
      <Text style={{ color: '#2563EB' }}>‹ Tilbage</Text>
    </Pressable>
    <Text style={{ padding: 24 }}>{user.name}s postkort</Text>
    <Feed_Screen posts={posts} />
  </View>
);
}
