import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import { Platform } from 'react-native';

export {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
export { collection, deleteDoc, deleteField, doc, getCountFromServer, getDocFromServer, getDocs, onSnapshot, query, setDoc, updateDoc, where } from 'firebase/firestore';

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

async function uploadMedia(path: string, data: Blob, contentType: string) {
  const file = ref(getStorage(app), path);
  await uploadBytes(file, data, { contentType });
  return getDownloadURL(file);
}

export async function uploadImage(path: string, uri: string) {
  const response = await fetch(uri);
  if (!response.ok) throw new Error('Kunne ikke læse rejsebilledet.');

  return uploadMedia(path, await response.blob(), 'image/jpeg');
}

export async function uploadPostcardAudio(folder: string, uri: string) {
  const maxBytes = 8 * 1024 * 1024;
  const response = await fetch(uri);
  if (!response.ok) throw new Error('Kunne ikke læse lydfilen.');

  const audio = await response.blob();
  if (!audio.size || audio.size > maxBytes) {
    throw new Error('Lydfilen skal være mellem 1 byte og 8 MB.');
  }

  const isWebm = Platform.OS === 'web' && audio.type.startsWith('audio/webm');
  const contentType = isWebm ? 'audio/webm' : 'audio/mp4';
  const path = `${folder}/audio.${isWebm ? 'webm' : 'm4a'}`;
  const audioUrl = await uploadMedia(path, audio, contentType);
  return { audioPath: path, audioUrl };
}
