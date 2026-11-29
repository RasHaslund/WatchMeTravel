import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';

export {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
export { collection, doc, getDocFromServer, onSnapshot, query, setDoc, where } from 'firebase/firestore';

// web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCJQpUdnMGtw5uW-EZnV1Ia8E3-NnVxBMU",
  authDomain: "watchmetravel.firebaseapp.com",
  projectId: "watchmetravel",
  storageBucket: "watchmetravel.firebasestorage.app",
  messagingSenderId: "513918625290",
  appId: "1:513918625290:web:b3b7de0e8c88d4a51921f3"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);

export async function uploadImage(path: string, uri: string) {
  const response = await fetch(uri);
  if (!response.ok) throw new Error('Kunne ikke læse rejsebilledet.');

  const file = ref(getStorage(app), path);
  await uploadBytes(file, await response.blob(), { contentType: 'image/jpeg' });
  return getDownloadURL(file);
}
