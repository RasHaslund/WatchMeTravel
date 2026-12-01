import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import PostcardGallery from '../../../components/createPostcard/postcardImages/PostcardGallery';
import PostcardMap from '../../../components/map/PostcardMap';
import { postcardPreview, watchPostcard, type SavedPostcard } from '../../../lib/postcards';

type PostcardResult = {
  id: string;
  post: SavedPostcard | null;
  failed?: boolean;
};

export default function PostcardScreen() {
  const { postcardId } = useLocalSearchParams<{ postcardId: string }>();
  const [result, setResult] = useState<PostcardResult>();

  useEffect(() => {
    if (!postcardId) return;
    return watchPostcard(
      postcardId,
      (post) => setResult({ id: postcardId, post }),
      () => setResult({ id: postcardId, post: null, failed: true }),
    );
  }, [postcardId]);

  const current = result?.id === postcardId ? result : undefined;

  if (!current?.post) {
    const isLoading = Boolean(postcardId) && !current;
    return (
      <View style={styles.status}>
        {isLoading && <ActivityIndicator color="#436653" />}
        <Text style={styles.statusText} accessibilityLiveRegion="polite">
          {isLoading ? 'Henter postkort…' : current?.failed ? 'Kunne ikke hente postkortet.' : 'Postkortet blev ikke fundet.'}
        </Text>
      </View>
    );
  }

  const savedPost = current.post;
  const post = postcardPreview(savedPost);
  const { location, audioUrl, dailySteps } = savedPost;
  const dateOptions = { dateStyle: 'long' } as const;
  const start = (post.startDate ?? new Date(post.createdAt)).toLocaleDateString('da-DK', dateOptions);
  const end = post.endDate?.toLocaleDateString('da-DK', dateOptions);
  const dates = end && end !== start ? `${start} – ${end}` : start;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.intro}>
        <Text style={styles.place}>{post.placeName}</Text>
        <Text style={styles.title} accessibilityRole="header">{post.title}</Text>
        <Text style={styles.date}>{dates}</Text>
      </View>

      <View style={styles.photoFrame}>
        <PostcardGallery imageUris={post.imageUris} />
        {post.imageUris.length > 1 && (
          <Text style={styles.galleryHint}>Stryg for at se alle {post.imageUris.length} billeder</Text>
        )}
      </View>

      {Boolean(post.note.trim()) && (
        <View style={styles.message}>
          <View style={styles.sectionHeading}>
            <Image source={require('../../../assets/icons/hello.png')} style={styles.sectionIcon} accessible={false} />
            <Text style={styles.messageTitle} accessibilityRole="header">Hilsen</Text>
          </View>
          <Text style={styles.note}>{post.note}</Text>
        </View>
      )}

      {location && (
        <View style={[styles.detailSection, styles.locationSection]}>
          <View style={styles.sectionHeading}>
            <Image source={require('../../../assets/icons/location.png')} style={styles.sectionIcon} accessible={false} />
            <Text style={styles.messageTitle} accessibilityRole="header">Lokation</Text>
          </View>
          {Platform.OS !== 'web' && (
            <PostcardMap points={[{ id: savedPost.id, coordinate: location }]} />
          )}
          <View style={styles.locationCaption}>
            {post.placeLabel ? <Text style={styles.locationName}>{post.placeLabel}</Text> : null}
            <Text style={styles.coordinates}>
              {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
            </Text>
          </View>
        </View>
      )}

      <View style={[styles.detailSection, styles.audioSection]}>
        <View style={styles.sectionHeading}>
          <Image source={require('../../../assets/icons/recordSound.png')} style={styles.sectionIcon} accessible={false} />
          <Text style={styles.messageTitle} accessibilityRole="header">Lyd</Text>
        </View>
        {audioUrl ? <PostcardAudio url={audioUrl} /> : (
          <Text style={styles.date}>Der er ingen lydoptagelse på dette postkort.</Text>
        )}
      </View>

      <View style={[styles.detailSection, styles.stepsSection]}>
        <View style={styles.sectionHeading}>
          <Image source={require('../../../assets/icons/steps.png')} style={styles.sectionIcon} accessible={false} />
          <Text style={styles.messageTitle} accessibilityRole="header">Skridt pr. dag</Text>
        </View>
        {dailySteps?.length ? dailySteps.map(({ date, steps }) => (
          <View style={styles.stepsRow} key={date}>
            <Text style={styles.date}>{new Date(`${date}T00:00:00`).toLocaleDateString('da-DK', dateOptions)}</Text>
            <Text style={styles.stepCount}>{steps.toLocaleString('da-DK')} skridt</Text>
          </View>
        )) : (
          <Text style={styles.date}>Der er ingen gemte skridttal på dette postkort.</Text>
        )}
      </View>
    </ScrollView>
  );
}

function PostcardAudio({ url }: { url: string }) {
  const player = useAudioPlayer(url);
  const status = useAudioPlayerStatus(player);
  const [error, setError] = useState(false);

  async function togglePlayback() {
    setError(false);
    try {
      if (status.playing) {
        player.pause();
        return;
      }
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      if (status.didJustFinish || (status.duration > 0 && status.currentTime >= status.duration)) {
        await player.seekTo(0);
      }
      player.play();
    } catch {
      setError(true);
    }
  }

  return (
    <>
      <Pressable style={[styles.playButton, {alignSelf: 'center'}]} onPress={togglePlayback} accessibilityRole="button">
        <Text style={styles.playText}>{status.playing ? 'Sæt på pause' : 'Afspil lyd'}</Text>
      </Pressable>
      {error && <Text style={styles.date} accessibilityRole="alert">Kunne ikke afspille lyden. Prøv igen.</Text>}
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FAF6EE',
  },
  content: {
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    padding: 20,
    paddingBottom: 32,
    gap: 20,
  },

  intro: {
    gap: 6,
    paddingHorizontal: 4,
    paddingTop: 4,
  },
  place: {
    color: '#365844',
    backgroundColor: '#E4EDE1',
    alignSelf: 'flex-start',
    borderRadius: 12,
    paddingVertical: 5,
    paddingHorizontal: 10,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  title: {
    color: '#253352',
    fontSize: 32,
    fontWeight: '800',
  },
  date: {
    color: '#535D70',
    fontSize: 15,
  },

  photoFrame: {
    backgroundColor: '#FFF',
    borderColor: '#E7DED0',
    borderWidth: 1,
    borderRadius: 20,
    padding: 8,
    gap: 8,
  },
  galleryHint: {
    color: '#535D70',
    fontSize: 13,
    textAlign: 'center',
    paddingBottom: 4,
  },

  message: {
    backgroundColor: '#F8E8DE',
    borderColor: '#d4a389',
    borderRadius: 14,
    borderWidth: 1,
    padding: 18,
    gap: 8,
  },
  messageTitle: {
    color: '#253352',
    fontSize: 16,
    fontWeight: '700',
  },
  note: {
    color: '#253352',
    fontSize: 17,
    lineHeight: 27,
  },

  detailSection: {
    padding: 16,
    gap: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  locationSection: {
    backgroundColor: '#EDF5FB',
    borderColor: '#CADCED',
  },
  locationCaption: {
    gap: 4,
  },
  locationName: {
    color: '#253352',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  coordinates: {
    color: '#535D70',
    fontSize: 12,
    textAlign: 'center',
  },
  audioSection: {
    backgroundColor: '#E4EDE1',
    borderColor: '#BFD4BD',
  },
  stepsSection: {
    backgroundColor: '#FAEECF',
    borderColor: '#E9D8AA',
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionIcon: {
    width: 20,
    height: 20,
  },

  playButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#436653',
    borderRadius: 24,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  playText: {
    color: '#fff',
    fontWeight: '700',
  },

  stepsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  stepCount: {
    color: '#253352',
    fontSize: 15,
    fontWeight: '700',
  },

  status: {
    flex: 1,
    backgroundColor: '#FAF6EE',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 20,
  },
  statusText: {
    color: '#535D70',
    textAlign: 'center',
  },
});
