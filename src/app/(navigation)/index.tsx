import { Link } from 'expo-router';
import { useState } from 'react';
import { FlatList, View } from 'react-native';
import Feed_Screen from '../../screens/TravelsScreen';
import { examplePost, exampleUsers } from '../../data/examples.js';


const posts = [examplePost];

export default function FeedScreen() {

  // Husker brugerens valg af sektion i state
  const [activeSection, setActiveSection] = useState<'explore' | 'mine'>('explore');

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>

      <View style={{ flex: 1, alignSelf: 'stretch', paddingTop: 24 }}>
        {activeSection === 'explore' ? (
          <FlatList
            data={exampleUsers}
            keyExtractor={(item) => item.id}
            renderItem={({ item: user }) => (
            <Link
              href={{ pathname: '/users/[userId]', params: { userId: user.id } }}
              style={{ paddingHorizontal: 24, paddingVertical: 12 }}
            >
              {user.name}
            </Link>
          )}
          />
          ) : (
            <Feed_Screen posts={posts} />
        
            )}
      </View>

    </View>
  );
}
