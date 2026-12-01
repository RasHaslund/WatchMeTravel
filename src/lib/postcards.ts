import { collection, db, deleteDoc, deleteField, doc, getDocFromServer, onSnapshot, query, setDoc, updateDoc, uploadImage, uploadPostcardAudio, where } from './firebase';
import { compressTravelImage } from './images';

export const MAX_POSTCARD_IMAGES = 10;
export type DailyStepCount = { date: string; steps: number };

type PostcardFields = {
  title: string;
  note: string;
  placeName: string;
  placeLabel?: string;
  startDate: Date;
  endDate: Date;
  dailySteps?: DailyStepCount[];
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
  audioPath?: string;
  audioUrl?: string;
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

function validatePostcard(fields: PostcardFields, imageUris?: string[]) {
  if (imageUris && (imageUris.length === 0 || imageUris.length > MAX_POSTCARD_IMAGES)) {
    throw new Error('Vælg mellem 1 og 10 billeder.');
  }
  if (!(fields.endDate >= fields.startDate)) {
    throw new Error('Slutdatoen skal være samme dag som eller efter startdatoen.');
  }
}

async function uploadPostcardImages(imagePath: string, folder: string, imageUris: string[]) {
  const [firstImage, ...otherImages] = imageUris;
  const imageUrl = await uploadImage(imagePath, await compressTravelImage(firstImage));
  const additionalImageUrls = [];
  for (const [index, uri] of otherImages.entries()) {
    const path = `${folder}/${index + 2}.jpg`;
    additionalImageUrls.push(await uploadImage(path, await compressTravelImage(uri)));
  }
  return { imagePath, imageUrl, additionalImageUrls };
}

export async function savePostcard(
  id: string,
  ownerId: string,
  travelId: string,
  fields: PostcardFields,
  imageUris: string[],
  isRetry: boolean,
  audioUri: string | null,
) {
  validatePostcard(fields, imageUris);

  const postcard = doc(db, 'postcards', id);
  if (isRetry && (await getDocFromServer(postcard)).exists()) return;

  const imageFolder = `postcard-images/${ownerId}/${travelId}`;
  const { imagePath, imageUrl, additionalImageUrls } = await uploadPostcardImages(
    `${imageFolder}/${id}.jpg`, `${imageFolder}/${id}`, imageUris,
  );

  const audio = audioUri ? await uploadPostcardAudio(`postcard-audio/${ownerId}/${travelId}/${id}`, audioUri) : undefined;
  await setDoc(postcard, {
    ...fields, ...audio, ownerId, travelId, imagePath, imageUrl, createdAt: new Date(),
    ...(additionalImageUrls.length ? { additionalImageUrls } : {}),
  });
}

export async function updatePostcard(
  id: string,
  ownerId: string,
  travelId: string,
  fields: PostcardFields,
  media: { imageUris?: string[]; audioUri?: string | null },
) {
  validatePostcard(fields, media.imageUris);

  // Giv nye filer en ny sti, så de gamle filer fortsat virker, hvis gemning fejler.
  const mediaFolder = `${ownerId}/${travelId}/${id}/${reservePostcardId()}`;
  const imageFolder = `postcard-images/${mediaFolder}`;
  const images = media.imageUris
    ? await uploadPostcardImages(`${imageFolder}/1.jpg`, imageFolder, media.imageUris)
    : undefined;
  let audio;
  if (media.audioUri !== undefined) {
    audio = media.audioUri
      ? await uploadPostcardAudio(`postcard-audio/${mediaFolder}`, media.audioUri)
      : { audioPath: deleteField(), audioUrl: deleteField() };
  }

  await updateDoc(doc(db, 'postcards', id), {
    ...fields,
    placeLabel: fields.placeLabel ?? deleteField(),
    dailySteps: fields.dailySteps ?? deleteField(),
    ...(images && {
      ...images,
      additionalImageUrls: images.additionalImageUrls.length ? images.additionalImageUrls : deleteField(),
    }),
    ...audio,
  });
}

export function deletePostcard(id: string) {
  return deleteDoc(doc(db, 'postcards', id));
}

export function postcardPreview(post: SavedPostcard) {
  return {
    title: post.title,
    note: post.note,
    placeName: post.placeName,
    placeLabel: post.placeLabel,
    createdAt: post.createdAt.toDate().toISOString(),
    startDate: post.startDate?.toDate(),
    endDate: post.endDate?.toDate(),
    imageUris: [post.imageUrl, ...(post.additionalImageUrls ?? [])],
  };
}
