import { collection, db, doc, getDocFromServer, onSnapshot, setDoc, uploadImage } from './firebase';
import { compressAvatar } from './images';

export const MAX_DISPLAY_NAME_LENGTH = 30;

export type Profile = {
  uid: string;
  displayName: string;
  avatarUrl?: string;
};

function readProfile(uid: string, data: Record<string, unknown> | undefined): Profile | null {
  if (typeof data?.displayName !== 'string' || !data.displayName.trim()) return null;

  return {
    uid,
    displayName: data.displayName.trim(),
    avatarUrl: typeof data.avatarUrl === 'string' ? data.avatarUrl : undefined,
  };
}

async function uploadAvatar(uid: string, uri: string) {
  const avatarPath = `profile-avatars/${uid}/avatar.jpg`;
  const avatarUrl = await uploadImage(avatarPath, await compressAvatar(uri));
  return { avatarPath, avatarUrl };
}

export async function saveProfile(uid: string, displayName: string, avatarUri?: string) {
  const avatar = avatarUri ? await uploadAvatar(uid, avatarUri) : {};
  await setDoc(doc(db, 'users', uid), { displayName: displayName.trim(), ...avatar });
}

export async function updateAvatar(uid: string, uri: string) {
  const snapshot = await getDocFromServer(doc(db, 'users', uid));
  const profile = readProfile(uid, snapshot.data());
  if (!profile) throw new Error('Kunne ikke finde din profil.');
  await saveProfile(uid, profile.displayName, uri);
}

export function watchProfile(uid: string, onProfile: (profile: Profile | null) => void, onError: () => void) {
  return onSnapshot(doc(db, 'users', uid), { includeMetadataChanges: true }, (snapshot) => {
    if (!snapshot.metadata.hasPendingWrites) onProfile(readProfile(uid, snapshot.data()));
  }, onError);
}

export function watchProfiles(onProfiles: (profiles: Profile[]) => void, onError: () => void) {
  return onSnapshot(collection(db, 'users'), (snapshot) => {
    const profiles = snapshot.docs.flatMap((document) => {
      const profile = readProfile(document.id, document.data());
      return profile ? [profile] : [];
    });
    onProfiles(profiles.sort((a, b) => a.displayName.localeCompare(b.displayName, 'da')));
  }, onError);
}
