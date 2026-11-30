import { collection, db, doc, getDocFromServer, onSnapshot, query, setDoc, uploadImage, where } from './firebase';
import { compressTravelImage } from './images';

type PostcardFields = {
  title: string;
  note: string;
  placeName: string;
  location?: {
    latitude: number;
    longitude: number;
  };
};

type PostcardDocument = PostcardFields & {
  travelId: string;
  imageUrl: string;
  imagePath: string;
  createdAt: { toDate(): Date };
};

export type SavedPostcard = PostcardDocument & { id: string };

export function watchPostcards(travelId: string, onPosts: (posts: SavedPostcard[]) => void, onError: () => void) {
  return onSnapshot(query(collection(db, 'postcards'), where('travelId', '==', travelId)), (snapshot) => {
    const posts = snapshot.docs.map((document) => ({
      ...(document.data() as PostcardDocument),
      id: document.id,
    }));
    onPosts(posts.sort((a, b) => b.createdAt.toDate().getTime() - a.createdAt.toDate().getTime()));
  }, onError);
}

export function watchPostcard(id: string, onPost: (post: SavedPostcard | null) => void, onError: () => void) {
  return onSnapshot(doc(db, 'postcards', id), (snapshot) => {
    const data = snapshot.data();
    onPost(data ? { ...(data as PostcardDocument), id } : null);
  }, onError);
}

export function reservePostcardId() {
  return doc(collection(db, 'postcards')).id;
}

export async function savePostcard(
  id: string,
  ownerId: string,
  travelId: string,
  fields: PostcardFields,
  imageUri: string,
  isRetry: boolean,
) {
  const postcard = doc(db, 'postcards', id);
  if (isRetry && (await getDocFromServer(postcard)).exists()) return;

  const imagePath = `postcard-images/${ownerId}/${travelId}/${id}.jpg`;
  const imageUrl = await uploadImage(imagePath, await compressTravelImage(imageUri));
  await setDoc(postcard, { ...fields, ownerId, travelId, imagePath, imageUrl, createdAt: new Date() });
}

export function postcardPreview(post: SavedPostcard) {
  return {
    title: post.title,
    note: post.note,
    placeName: post.placeName,
    createdAt: post.createdAt.toDate().toISOString(),
    image: { uri: post.imageUrl },
  };
}
