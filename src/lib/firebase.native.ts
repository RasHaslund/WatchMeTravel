import { getApp } from '@react-native-firebase/app';
import { getAuth } from '@react-native-firebase/auth';
import { getFirestore } from '@react-native-firebase/firestore';
import { getDownloadURL, getStorage, putFile, ref } from '@react-native-firebase/storage';

export {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from '@react-native-firebase/auth';
export { collection, doc, getDocFromServer, onSnapshot, query, setDoc, where } from '@react-native-firebase/firestore';

const app = getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);

export async function uploadImage(path: string, uri: string) {
  const file = ref(getStorage(app), path);
  await putFile(file, uri, { contentType: 'image/jpeg' });
  return getDownloadURL(file);
}
