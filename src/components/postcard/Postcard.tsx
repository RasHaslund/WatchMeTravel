import { Link, type Href } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import DeleteOrEditButtons from '../buttons/DeleteOrEditButtons';
import PostcardGallery from '../createPostcard/postcardImages/PostcardGallery';

type PostcardProps = {
  post: {
    title: string;
    note: string;
    createdAt: string;
    startDate?: Date;
    endDate?: Date;
    imageUris: string[];
    placeName: string;
    placeLabel?: string;
  };
  showGallery?: boolean;
  href?: Href;
  onEdit?: () => void;
  onDelete?: () => void;
};

export default function Postcard({ post, showGallery = false, href, onEdit, onDelete }: PostcardProps) {
  let formattedDate = new Date(post.createdAt).toLocaleString('da-DK', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  if (post.startDate && post.endDate) {
    const start = post.startDate.toLocaleDateString('da-DK', { dateStyle: 'medium' });
    const end = post.endDate.toLocaleDateString('da-DK', { dateStyle: 'medium' });
    formattedDate = start === end ? start : `${start} – ${end}`;
  }

  const card = (
    <View style={[styles.preview, !showGallery && styles.cover]}>
      {showGallery
        ? <PostcardGallery imageUris={post.imageUris} />
        : <Image source={{ uri: post.imageUris[0] }} style={styles.image} />}

      <Text style={[styles.label, styles.title, onEdit && styles.labelWithActions]} numberOfLines={1}>
        {post.title}
      </Text>

      <View style={[styles.label, styles.details, onEdit && styles.labelWithActions]}>
        <Text style={styles.detailText}>{formattedDate}</Text>
        <Text style={styles.detailText}>{post.placeLabel || post.placeName}</Text>
      </View>
    </View>
  );

  return (
    <View>
      {href ? (
        <Link href={href} asChild>
          <Pressable accessibilityLabel={post.title}>
            {card}
          </Pressable>
        </Link>
      ) : card}
      {onEdit && <DeleteOrEditButtons itemName="postkort" onEdit={onEdit} onDelete={onDelete} />}
    </View>
  );
}

const styles = StyleSheet.create({
  preview: {
    position: 'relative',
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
  },
  cover: {
    height: 120,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  label: {
    position: 'absolute',
    left: 12,
    backgroundColor: 'rgba(15, 14, 14, 0.55)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  title: {
    top: 12,
    maxWidth: '85%',
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  details: {
    bottom: 12,
  },
  labelWithActions: {
    maxWidth: '74%',
  },
  detailText: {
    color: 'white',
    fontSize: 13,
  },
});
