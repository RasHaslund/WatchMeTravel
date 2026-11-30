import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import { watchTravels, type TravelPreview } from '../lib/travels';

export default function TravelList({ ownerId, emptyText }: { ownerId: string; emptyText: string }) {
  const [travels, setTravels] = useState<TravelPreview[]>([]);
  const [status, setStatus] = useState('Henter rejser…');

  useEffect(() => watchTravels(
    ownerId,
    (result) => {
      setTravels(result);
      setStatus(emptyText);
    },
    () => setStatus('Kunne ikke hente rejser.'),
  ), [ownerId, emptyText]);

  return (
    <FlatList
      contentContainerStyle={{ padding: 16, gap: 16 }}
      data={travels}
      keyExtractor={(travel) => travel.id}
      ListEmptyComponent={
  <Text style={[{ textAlign: 'center' }, {color: 'gray'}]}>{status}</Text>}
      renderItem={({ item }) => (
        <Link href={{ pathname: '/travels/[travelId]', params: { travelId: item.id } }} asChild>
          <Pressable accessibilityLabel={item.title}>
            <TravelCard travel={item} />
          </Pressable>
        </Link>
      )}
    />
  );
}

export function TravelCard({ 
  travel, borderRadius = 16, height = 150, fullImageCaption = false
}: { 
  travel: TravelPreview, 
  borderRadius?: number;
  height?: number;
  fullImageCaption?: boolean
}) {

  const imageUrl = /^https?:\/\//i.test(travel.coverImageUrl) ? travel.coverImageUrl : undefined;

  return (
    <ImageBackground
      source={imageUrl ? { uri: imageUrl } : undefined}
      style={[styles.card, {borderRadius}, {height}]}
      resizeMode="cover"
    >
      <View style={[styles.caption, fullImageCaption && styles.fullImageCaption]}>
        <Text style={styles.title}>{travel.title}</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={styles.place}>{travel.place}</Text>
        <Text style={styles.dates}>
          {travel.startDate.toDate().toLocaleDateString('da-DK')}
          {' – '}
          {travel.endDate.toDate().toLocaleDateString('da-DK')}
        </Text>
      </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 150,
    justifyContent: 'flex-end',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#253352',
  },
  caption: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  fullImageCaption: {
    flex: 1,
    justifyContent: 'flex-end',
  },

  title: { color: '#FFFFFF', fontSize: 24, fontWeight: '700' },
  place: { color: '#e7e0c1', fontSize: 15, marginTop: 2 },
  dates: { color: '#76b986', fontSize: 14, marginTop: 4 },
});
