import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { auth, onAuthStateChanged, type User } from '../lib/firebase';
import { watchProfile } from '../lib/profiles';
import { SessionUser } from '../lib/session';

type Session = { user: User | null; hasProfile: boolean };

export default function RootLayout() {
  const [session, setSession] = useState<Session>();

  useEffect(() => {
    let stopProfile: (() => void) | undefined;
    const stopAuth = onAuthStateChanged(auth, (user) => {
      stopProfile?.();

      if (!user) {
        setSession({ user: null, hasProfile: false });
        return;
      }

      stopProfile = watchProfile(
        user.uid,
        (profile) => setSession({ user, hasProfile: profile !== null }),
        () => setSession({ user, hasProfile: false }),
      );
    });

    return () => {
      stopAuth();
      stopProfile?.();
    };
  }, []);

  if (!session) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <SessionUser.Provider value={session.user}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!session.hasProfile}>
          <Stack.Screen name="login" />
        </Stack.Protected>
        <Stack.Protected guard={session.hasProfile}>
          <Stack.Screen name="(navigation)" />
        </Stack.Protected>
      </Stack>
    </SessionUser.Provider>
  );
}
