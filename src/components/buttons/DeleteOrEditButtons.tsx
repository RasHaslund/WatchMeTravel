import { Image, Pressable, StyleSheet, View } from 'react-native';

type Props = {
  itemName: 'rejse' | 'postkort';
  onEdit?: () => void;
  onDelete?: () => void;
};

export default function DeleteOrEditButtons({ itemName, onEdit, onDelete }: Props) {
  return (
    <View style={styles.actions} pointerEvents="box-none">
      <Pressable
        style={[styles.actionButton, styles.editButton]}
        accessibilityRole="button"
        accessibilityLabel={`Redigér ${itemName}`}
        onPress={onEdit}
        disabled={!onEdit}
      >
        <Image source={require('../../assets/icons/edit.png')} style={styles.actionIcon} accessible={false} />
      </Pressable>
      <Pressable
        style={[styles.actionButton, styles.deleteButton]}
        accessibilityRole="button"
        accessibilityLabel={`Slet ${itemName}`}
        onPress={onDelete}
        disabled={!onDelete}
      >
        <Image source={require('../../assets/icons/delete.png')} style={styles.actionIcon} accessible={false} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    position: 'absolute',
    right: 10,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    gap: 20,
  },
  actionButton: {
    width: 34,
    height: 34,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.2,
    borderColor: 'white',
    shadowColor: 'black',
    shadowOpacity: 0.2,
  },
  editButton: { backgroundColor: '#4c7de7' },
  deleteButton: { backgroundColor: '#ab4c59' },
  actionIcon: { width: 20, height: 20, tintColor: '#fff' },
});
