import { Image, Text, View, StyleSheet } from 'react-native';
import PostcardGallery from './PostcardGallery';

type PostCardProps = {
  post: {
    title: string;
    note: string;
    createdAt: string;
    imageUris: string[];
    placeName: string;
  };
  showGallery?: boolean;
};

export default function PostCard({ post, showGallery = false }: PostCardProps) {
  const formattedDate = new Date(post.createdAt).toLocaleString('da-DK', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <View style={[styles.preview, !showGallery && styles.cover]}>
      {showGallery
        ? <PostcardGallery imageUris={post.imageUris} />
        : <Image source={{ uri: post.imageUris[0] }} style={styles.image} />}

      <Text style={[styles.label, styles.title]} numberOfLines={1}>
        {post.title}
      </Text>

      <View style={[styles.label, styles.details]}>
        <Text style={styles.detailText}>{formattedDate}</Text>
        <Text style={styles.detailText}>{post.placeName}</Text>
      </View>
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
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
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
  detailText: {
    color: 'white',
    fontSize: 13,
  },
});
