import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { watchTravels, type TravelPreview } from '../../lib/travels';
import DeleteOrEditButtons from '../buttons/DeleteOrEditButtons';
import { TravelCard } from './TravelCard';

type TravelListProps = {
  ownerId: string;
  emptyText: string;
  onEdit?: (travel: TravelPreview) => void;
  onDelete?: (travel: TravelPreview) => void;
};

export default function TravelList({ ownerId, emptyText, onEdit, onDelete }: TravelListProps) {
  const [travels, setTravels] = useState<TravelPreview[]>([]);
  const [status, setStatus] = useState('Henter rejser…');
  const hasActions = Boolean(onEdit || onDelete);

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
        <View>
          <Link href={{ pathname: '/travels/[travelId]', params: { travelId: item.id } }} asChild>
            <Pressable accessibilityLabel={item.title}>
              <TravelCard travel={item} hasActions={hasActions} />
            </Pressable>
          </Link>
          {hasActions && (
            <DeleteOrEditButtons
              itemName="rejse"
              onEdit={onEdit ? () => onEdit(item) : undefined}
              onDelete={onDelete ? () => onDelete(item) : undefined}
            />
          )}
        </View>
      )}
    />
  );
}
