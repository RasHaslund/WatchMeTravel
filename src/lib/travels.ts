import { collection, db, doc, getCountFromServer, getDocFromServer, getDocs, onSnapshot, query, setDoc, updateDoc, uploadImage, where } from './firebase';
import { compressTravelImage } from './images';

type TravelFields = {
  title: string;
  place: string;
  startDate: Date;
  endDate: Date;
};

type TravelDocument = Omit<TravelFields, 'startDate' | 'endDate'> & {
  ownerId: string;
  coverImageUrl: string;
  coverImagePath?: string;
  deleted?: boolean;
  startDate: { toDate(): Date };
  endDate: { toDate(): Date };
};

export type TravelPreview = TravelDocument & { id: string };
export type TravelCounts = { travels: number; postcards: number };

function travelsByOwner(ownerId: string) {
  return query(collection(db, 'travels'), where('ownerId', '==', ownerId));
}

export function watchTravels(ownerId: string, onTravels: (travels: TravelPreview[]) => void, onError: () => void) {
  return onSnapshot(travelsByOwner(ownerId), (snapshot) => {
    const travels = snapshot.docs.map((document) => ({
      ...(document.data() as TravelDocument),
      id: document.id,
    }));
    onTravels(travels.filter((travel) => !travel.deleted));
  }, onError);
}

export async function getTravelAndPostcardCounts(ownerId: string): Promise<TravelCounts> {
  const snapshot = await getDocs(travelsByOwner(ownerId));
  const travelIds = snapshot.docs.filter((travel) => !travel.get('deleted')).map((travel) => travel.id);
  const postcardCounts = [];

  // Firestore understøtter op til 30 rejse-ID'er i en enkelt in-forespørgsel.
  for (let start = 0; start < travelIds.length; start += 30) {
    const travelBatch = travelIds.slice(start, start + 30);
    const postcards = query(collection(db, 'postcards'), where('travelId', 'in', travelBatch));
    postcardCounts.push(getCountFromServer(postcards));
  }

  const counts = await Promise.all(postcardCounts);
  return {
    travels: travelIds.length,
    postcards: counts.reduce((total, count) => total + count.data().count, 0),
  };
}

export function watchTravel(id: string, onTravel: (travel: TravelPreview | null) => void, onError: () => void) {
  return onSnapshot(doc(db, 'travels', id), (snapshot) => {
    const data = snapshot.data() as TravelDocument | undefined;
    onTravel(data && !data.deleted ? { ...data, id } : null);
  }, onError);
}

export function reserveTravelId() {
  return doc(collection(db, 'travels')).id;
}

async function uploadTravelCover(coverImagePath: string, coverImageUri: string) {
  const coverImageUrl = await uploadImage(coverImagePath, await compressTravelImage(coverImageUri));
  return { coverImagePath, coverImageUrl };
}

export async function saveTravel(
  travelId: string,
  ownerId: string,
  fields: TravelFields,
  coverImageUri: string,
  isRetry: boolean,
) {
  const travel = doc(db, 'travels', travelId);
  // En tidligere gemning kan være nået frem, selv om klienten mistede forbindelsen.
  if (isRetry && (await getDocFromServer(travel)).exists()) return;

  const cover = await uploadTravelCover(`travel-covers/${ownerId}/${travelId}.jpg`, coverImageUri);
  await setDoc(travel, { ...fields, ownerId, ...cover });
}

export async function updateTravel(travel: TravelPreview, fields: TravelFields, coverImageUri: string | null) {
  const cover = coverImageUri
    ? await uploadTravelCover(
      `travel-covers/${travel.ownerId}/${travel.id}/${reserveTravelId()}.jpg`, coverImageUri,
    )
    : undefined;
  await updateDoc(doc(db, 'travels', travel.id), { ...fields, ...cover });
}

export function deleteTravel(id: string) {
  return updateDoc(doc(db, 'travels', id), { deleted: true });
}
