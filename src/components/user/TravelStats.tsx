import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { getTravelAndPostcardCounts, type TravelCounts } from '../../lib/travels';

export default function TravelStats({ ownerId }: { ownerId: string }) {
  const [result, setResult] = useState<{ ownerId: string; counts: TravelCounts | null }>();

  useFocusEffect(useCallback(() => {
    let active = true;
    getTravelAndPostcardCounts(ownerId).then(
      (counts) => { if (active) setResult({ ownerId, counts }); },
      () => { if (active) setResult({ ownerId, counts: null }); },
    );
    return () => { active = false; };
  }, [ownerId]));

  const counts = result?.ownerId === ownerId ? result.counts : undefined;
  const stats = counts
    ? `${counts.travels} ${counts.travels === 1 ? 'rejse' : 'rejser'} · ${counts.postcards} postkort`
    : counts === null ? 'Antal er ikke tilgængelige' : 'Henter antal…';

  return <Text style={styles.counts}>{stats}</Text>;
}

const styles = StyleSheet.create({
  counts: { fontSize: 13, color: '#606672' },
});
