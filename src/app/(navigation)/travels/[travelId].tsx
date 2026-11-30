import { Link, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, FlatList, Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import CreatePostcardForm from '../../../components/Forms/CreatePostcardForm';
import PostCard from '../../../components/PostCard';
import { TravelCard } from '../../../components/TravelList';
import { postcardPreview, watchPostcards, type SavedPostcard } from '../../../lib/postcards';
import { useSessionUser } from '../../../lib/session';
import { watchTravel, type TravelPreview } from '../../../lib/travels';
import { formStyles } from '../../../styles/formStyles';

export default function TravelScreen() {
  const { travelId } = useLocalSearchParams<{ travelId: string }>();
  const user = useSessionUser();
  const [chosenTravel, setChosenTravel] = useState<TravelPreview | null>();
  const [posts, setPosts] = useState<SavedPostcard[]>([]);
  const [travelError, setTravelError] = useState(false);
  const [postsError, setPostsError] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [buttonScale] = useState(() => new Animated.Value(1));
  const { width } = useWindowDimensions();
  const [isCreatingPostcard, setIsCreatingPostcard] = useState(false);

  const isOwnTravel = chosenTravel && chosenTravel.ownerId === user?.uid;
  const formOpen = isOwnTravel && showForm;

  useEffect(() => {
    if (!travelId) return;
    const stopTravel = watchTravel(travelId, setChosenTravel, () => setTravelError(true));
    const stopPosts = watchPostcards(travelId, setPosts, () => setPostsError(true));
    return () => {
      stopTravel();
      stopPosts();
    };
  }, [travelId]);
  function animateButtonScale(toValue: number, duration: number) {
    Animated.timing(buttonScale, {
      toValue,
      duration,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.screen}>
        {chosenTravel && (
          <TravelCard travel={chosenTravel} borderRadius={0} height={180} fullImageCaption />
        )}
        {chosenTravel ? (
          <FlatList
            pointerEvents={formOpen ? 'none' : 'auto'}
            data={posts.filter((post) => post.travelId === chosenTravel.id)}
            keyExtractor={(post) => post.id}
            contentContainerStyle={styles.list}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text style={[styles.inset, { textAlign: 'center', color: 'gray' }]}>
                {postsError ? 'Kunne ikke hente postkortene.' : 'Der er endnu ingen postkort.'}
              </Text>
            }
            renderItem={({ item }) => (
              <Link href={{ pathname: '/postcards/[postId]', params: { postId: item.id } }} asChild>
                <Pressable accessibilityLabel={item.title} style={styles.inset}>
                  <PostCard post={postcardPreview(item)} />
                </Pressable>
              </Link>
            )}
          />
        ) : (
          <Text style={[styles.list, styles.inset, { textAlign: 'center' }]}>
            {travelError ? 'Kunne ikke hente rejsen.' : chosenTravel === undefined ? 'Henter rejsen…' : 'Rejsen blev ikke fundet.'}
          </Text>
        )}
        {formOpen && (
          <Pressable
            style={styles.backdrop}
            onPress={() => setShowForm(false)}
            disabled={isCreatingPostcard}
            accessibilityRole="button"
            accessibilityLabel="Luk postkortformular"
          />
        )}
      </View>

      {formOpen && (
        <View style={styles.formPanel}>
          <CreatePostcardForm
            key={chosenTravel.id}
            ownerId={chosenTravel.ownerId}
            travelId={chosenTravel.id}
            placeName={chosenTravel.place}
            isSaving={isCreatingPostcard}
            onSavingChange={setIsCreatingPostcard}
            onSaved={() => setShowForm(false)}
          />
        </View>
      )}

      {isOwnTravel && (
        <View style={showForm && styles.formActions}>
          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <Pressable
              style={({ pressed }) => [
                styles.buttonAddPostcard,
                !showForm && formStyles.actionButtonWithIcon,
                showForm && styles.buttonCancelPostcard,
                { width: width * 0.4, opacity: pressed ? 0.7 : 1 },
              ]}
              onPressIn={() => animateButtonScale(0.94, 90)}
              onPressOut={() => animateButtonScale(1, 140)}
              onPress={() => setShowForm((wasOpen) => !wasOpen)}
              disabled={isCreatingPostcard}
              accessibilityRole="button"
            >
              {!showForm && (
                <Image
                  source={require('../../../assets/icons/postCard.png')}
                  style={[formStyles.actionIcon, styles.addPostcardIcon]}
                  accessible={false}
                />
              )}
              <Text style={styles.buttonAddPostcardText}>
                {showForm ? 'Annuller' : 'Tilføj postkort'}
              </Text>
            </Pressable>
          </Animated.View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { gap: 16, paddingTop: 60, paddingBottom: 16 },
  inset: { paddingHorizontal: 16 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.4)' },
  formPanel: { height: '60%', backgroundColor: '#fff' },
  formActions: { backgroundColor: '#fff' },
  buttonAddPostcard: {
    padding: 16,
    paddingHorizontal: 8,
    backgroundColor: '#6d907c',
    borderRadius: 50,
    alignItems: 'center',
    alignSelf: 'center',
    justifyContent: 'center',
    margin: 16,
    shadowColor: '#262e41',
    shadowOpacity: 0.45,
    shadowRadius: 20,
  },
  buttonCancelPostcard: {
    backgroundColor: '#995d65',
    marginTop: 8,
  },
  addPostcardIcon: { tintColor: '#fff' },
  buttonAddPostcardText: {
    color: '#fff',
    flexShrink: 1,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
