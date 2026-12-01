import type { ReactNode } from 'react';
import { ImageBackground, StyleSheet, Text, View } from 'react-native';
import type { TravelPreview } from '../../lib/travels';

export function TravelCard({
  travel, borderRadius = 16, height = 150, fullImageCaption = false, hasActions = false, captionAction,
}: {
  travel: TravelPreview,
  borderRadius?: number;
  height?: number;
  fullImageCaption?: boolean;
  hasActions?: boolean;
  captionAction?: ReactNode;
}) {

  const imageUrl = /^https?:\/\//i.test(travel.coverImageUrl) ? travel.coverImageUrl : undefined;

  return (
    <ImageBackground
      source={imageUrl ? { uri: imageUrl } : undefined}
      style={[styles.card, {borderRadius}, {height}]}
      resizeMode="cover"
    >
      <View style={[styles.caption, fullImageCaption && styles.fullImageCaption, hasActions && styles.captionWithActions]}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{travel.title}</Text>
          {captionAction}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={[styles.place, hasActions && styles.placeWithActions]}>{travel.place}</Text>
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
  captionWithActions: { paddingRight: 54 },
  placeWithActions: { flexShrink: 1, marginRight: 8 },

  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { flexShrink: 1, color: '#FFFFFF', fontSize: 24, fontWeight: '700' },
  place: { color: '#e7e0c1', fontSize: 15, marginTop: 2 },
  dates: { color: '#76b986', fontSize: 14, marginTop: 4 },
});
