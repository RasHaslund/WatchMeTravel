import { Image, ImageSourcePropType, Text, View, StyleSheet } from 'react-native';

type PostCardProps = {
  post: {
    title: string;
    note: string;
    createdAt: string;
    image: ImageSourcePropType;
    placeName: string;
  };
};

export default function PostCard({ post }: PostCardProps) {

  const formattedDate = new Date(post.createdAt).toLocaleString('da-DK', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

  return (
  <View style={styles.preview}>
    <Image source={post.image} style={styles.image} />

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
    height: 120,
    borderRadius: 12,
    overflow: 'hidden',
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