import { collection, db, doc, getDocFromServer, onSnapshot, query, setDoc, uploadImage, where } from './firebase';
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
  startDate: { toDate(): Date };
  endDate: { toDate(): Date };
};

export type TravelPreview = TravelDocument & { id: string };

export function watchTravels(ownerId: string, onTravels: (travels: TravelPreview[]) => void, onError: () => void) {
  return onSnapshot(query(collection(db, 'travels'), where('ownerId', '==', ownerId)), (snapshot) => {
    onTravels(snapshot.docs.map((document) => ({
      ...(document.data() as TravelDocument),
      id: document.id,
    })));
  }, onError);
}

export function watchTravel(id: string, onTravel: (travel: TravelPreview | null) => void, onError: () => void) {
  return onSnapshot(doc(db, 'travels', id), (snapshot) => {
    const data = snapshot.data();
    onTravel(data ? { ...(data as TravelDocument), id } : null);
  }, onError);
}

export function reserveTravelId() {
  return doc(collection(db, 'travels')).id;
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

  const jpeg = await compressTravelImage(coverImageUri);
  const coverImagePath = `travel-covers/${ownerId}/${travelId}.jpg`;
  const coverImageUrl = await uploadImage(coverImagePath, jpeg);
  await setDoc(travel, { ...fields, ownerId, coverImagePath, coverImageUrl });
}
