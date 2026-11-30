import { collection, db, doc, getDocFromServer, onSnapshot, query, setDoc, uploadImage, where } from './firebase';
import { compressTravelImage } from './images';

export const MAX_POSTCARD_IMAGES = 10;

type PostcardFields = {
  title: string;
  note: string;
  placeName: string;
  startDate: Date;
  endDate: Date;
  location?: {
    latitude: number;
    longitude: number;
  };
};

type PostcardDocument = Omit<PostcardFields, 'startDate' | 'endDate'> & {
  travelId: string;
  imageUrl: string;
  imagePath: string;
  additionalImageUrls?: string[];
  createdAt: { toDate(): Date };
  startDate?: { toDate(): Date };
  endDate?: { toDate(): Date };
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
  imageUris: string[],
  isRetry: boolean,
) {
  if (imageUris.length === 0 || imageUris.length > MAX_POSTCARD_IMAGES) {
    throw new Error('Vælg mellem 1 og 10 billeder.');
  }
  if (!(fields.endDate >= fields.startDate)) {
    throw new Error('Slutdatoen skal være samme dag som eller efter startdatoen.');
  }

  const postcard = doc(db, 'postcards', id);
  if (isRetry && (await getDocFromServer(postcard)).exists()) return;

  const imageFolder = `postcard-images/${ownerId}/${travelId}`;
  const [firstImage, ...otherImages] = imageUris;
  const imagePath = `${imageFolder}/${id}.jpg`;
  const imageUrl = await uploadImage(imagePath, await compressTravelImage(firstImage));

  const additionalImageUrls = [];
  for (const [index, uri] of otherImages.entries()) {
    const path = `${imageFolder}/${id}/${index + 2}.jpg`;
    additionalImageUrls.push(await uploadImage(path, await compressTravelImage(uri)));
  }

  await setDoc(postcard, {
    ...fields, ownerId, travelId, imagePath, imageUrl, createdAt: new Date(),
    ...(additionalImageUrls.length ? { additionalImageUrls } : {}),
  });
}

export function postcardPreview(post: SavedPostcard) {
  return {
    title: post.title,
    note: post.note,
    placeName: post.placeName,
    createdAt: post.createdAt.toDate().toISOString(),
    startDate: post.startDate?.toDate(),
    endDate: post.endDate?.toDate(),
    imageUris: [post.imageUrl, ...(post.additionalImageUrls ?? [])],
  };
}
