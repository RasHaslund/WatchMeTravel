import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, FlatList, Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import FollowButton from '../../../components/buttons/FollowButton';
import CreatePostcardForm from '../../../components/Forms/CreatePostcardForm';
import PostcardMap from '../../../components/map/PostcardMap';
import Postcard from '../../../components/postcard/Postcard';
import { TravelCard } from '../../../components/travel/TravelCard';
import { confirmCardAction } from '../../../lib/confirmCardAction';
import { deletePostcard, postcardPreview, watchPostcards, type SavedPostcard } from '../../../lib/postcards';
import { useSessionUser } from '../../../lib/session';
import { watchTravel, type TravelPreview } from '../../../lib/travels';
import { formStyles } from '../../../styles/formStyles';

export default function TravelScreen() {
  const { travelId } = useLocalSearchParams<{ travelId: string }>();
  const router = useRouter();
  const user = useSessionUser();
  const [chosenTravel, setChosenTravel] = useState<TravelPreview | null>();
  const [posts, setPosts] = useState<SavedPostcard[]>([]);
  const [travelError, setTravelError] = useState(false);
  const [postsError, setPostsError] = useState(false);
  const [postcardForm, setPostcardForm] = useState<'create' | SavedPostcard | null>(null);
  const [buttonScale] = useState(() => new Animated.Value(1));
  const { width } = useWindowDimensions();
  const [isSavingPostcard, setIsSavingPostcard] = useState(false);
  const deletingPostcard = useRef(false);
  const [postActionError, setPostActionError] = useState('');

  const isOwnTravel = chosenTravel && chosenTravel.ownerId === user?.uid;
  const showForm = postcardForm !== null;
  const postToEdit = postcardForm === 'create' ? undefined : postcardForm ?? undefined;
  const formOpen = isOwnTravel && showForm;
  const travelPosts = posts.filter((post) => post.travelId === chosenTravel?.id);
  const mapPoints = travelPosts.flatMap(({ id, location, title }) =>
    location ? [{ id, coordinate: location, title }] : []);
  const showMap = Platform.OS !== 'web' && mapPoints.length > 0;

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

  async function removePostcard(id: string) {
    if (deletingPostcard.current) return;
    deletingPostcard.current = true;
    setPostActionError('');
    try {
      await deletePostcard(id);
    } catch {
      setPostActionError('Kunne ikke slette postkortet. Prøv igen.');
    } finally {
      deletingPostcard.current = false;
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.screen}>
        {chosenTravel && (
          <TravelCard
            travel={chosenTravel}
            borderRadius={0}
            height={180}
            fullImageCaption
            captionAction={user && !isOwnTravel ? <FollowButton /> : undefined}
          />
        )}
        {showMap && (
          <View style={[styles.travelMap, styles.travelMapShadow]}>
            <PostcardMap
              points={mapPoints}
              title="Postkortenes lokationer"
              previewStyle={styles.travelMap}
              showOpenLabel={false}
              onPointPress={(postcardId) => router.push({
                pathname: '/postcards/[postcardId]',
                params: { postcardId },
              })}
            />
          </View>
        )}
        {chosenTravel && (
          <Text style={[styles.postcardsHeading, {paddingBottom: 10, paddingTop: 10}]} accessibilityRole="header">Postkort</Text>
        )}
        {postActionError !== '' && (
          <Text style={[styles.inset, formStyles.error]} accessibilityRole="alert">{postActionError}</Text>
        )}
        {chosenTravel ? (
          <FlatList
            pointerEvents={formOpen ? 'none' : 'auto'}
            data={travelPosts}
            keyExtractor={(post) => post.id}
            contentContainerStyle={styles.list}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text style={[styles.inset, { textAlign: 'center', color: 'gray' }]}>
                {postsError ? 'Kunne ikke hente postkortene.' : 'Der er endnu ingen postkort.'}
              </Text>
            }
            renderItem={({ item }) => (
              <View style={styles.inset}>
                <Postcard
                  post={postcardPreview(item)}
                  href={{ pathname: '/postcards/[postcardId]', params: { postcardId: item.id } }}
                  onEdit={isOwnTravel ? () => confirmCardAction(
                    'Vil du redigere dette postkort?', 'Redigér', () => setPostcardForm(item),
                  ) : undefined}
                  onDelete={isOwnTravel ? () => confirmCardAction(
                    'Ønsker du at slette dette postkort?', 'Slet', () => void removePostcard(item.id),
                  ) : undefined}
                />
              </View>
            )}
          />
        ) : (
          <Text style={[styles.inset, styles.travelStatus]}>
            {travelError ? 'Kunne ikke hente rejsen.' : chosenTravel === undefined ? 'Henter rejsen…' : 'Rejsen blev ikke fundet.'}
          </Text>
        )}
        {formOpen && (
          <Pressable
            style={styles.backdrop}
            onPress={() => setPostcardForm(null)}
            disabled={isSavingPostcard}
            accessibilityRole="button"
            accessibilityLabel="Luk postkortformular"
          />
        )}
      </View>

      {formOpen && (
        <View style={styles.formPanel}>
          <CreatePostcardForm
            key={postToEdit?.id ?? chosenTravel.id}
            ownerId={chosenTravel.ownerId}
            travelId={chosenTravel.id}
            placeName={chosenTravel.place}
            postToEdit={postToEdit}
            isSaving={isSavingPostcard}
            onSavingChange={setIsSavingPostcard}
            onSaved={() => setPostcardForm(null)}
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
              onPress={() => setPostcardForm(showForm ? null : 'create')}
              disabled={isSavingPostcard}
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
  travelMap: {
    width: '100%',
    height: 90,
    borderRadius: 0,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  travelMapShadow: { boxShadow: '0 6px 10px -4px rgba(38, 46, 65, 0.35)' },
  list: { gap: 16, paddingTop: 12, paddingBottom: 16 },
  postcardsHeading: { marginTop: 12, textAlign: 'center', fontWeight: '600', fontSize: 18, color: '#666' },
  travelStatus: { paddingTop: 60, textAlign: 'center' },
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
