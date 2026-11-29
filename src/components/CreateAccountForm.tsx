import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Button, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { auth, createUserWithEmailAndPassword } from '../lib/firebase';
import { MAX_DISPLAY_NAME_LENGTH, saveProfile } from '../lib/profiles';
import { useSessionUser } from '../lib/session';
import { formStyles } from '../styles/formStyles';

export default function CreateAccountForm() {
  const user = useSessionUser();
  const [username, setUsername] = useState(user?.displayName?.slice(0, MAX_DISPLAY_NAME_LENGTH) ?? '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState<string>();
  const [isPicking, setIsPicking] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const canSave = Boolean(
    username.trim() && (user || (email.trim() && password.length >= 6)) && !isPicking && !isSaving,
  );

  async function pickPhoto() {
    setIsPicking(true);
    setError('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
      if (!result.canceled) setAvatar(result.assets[0].uri);
    } catch {
      setError('Kunne ikke bruge billedet. Vælg et andet, eller fortsæt uden billede.');
    } finally {
      setIsPicking(false);
    }
  }

  async function createAccount() {
    if (!canSave) return;

    setError('');
    setIsSaving(true);

    let account = auth.currentUser;
    try {
      if (!account) {
        const credentials = await createUserWithEmailAndPassword(auth, email.trim(), password);
        account = credentials.user;
      }

      setPassword('');
      await saveProfile(account.uid, username, avatar);
    } catch {
      setError(account
        ? 'Kontoen findes allerede. Kunne ikke gemme profilen. Prøv at gemme igen.'
        : 'Kunne ikke oprette kontoen. Tjek dine oplysninger, eller log ind, hvis e-mailen allerede bruges.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <View style={formStyles.form}>
      {user && <Text style={styles.heading}>Færdiggør din profil</Text>}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={avatar ? 'Skift profilbillede' : 'Vælg profilbillede'}
        disabled={isPicking || isSaving}
        onPress={pickPhoto}
        style={styles.avatarButton}
      >
        {avatar
          ? <Image source={{ uri: avatar }} style={styles.avatar} />
          : <Text style={styles.avatarPlus}>+</Text>}
      </Pressable>
      <Text style={styles.avatarLabel}>
        {isPicking ? 'Behandler billede…' : 'Profilbillede (valgfrit)'}
      </Text>
      {avatar && <Button title="Fjern billede" onPress={() => setAvatar(undefined)} disabled={isSaving || isPicking} />}

      <TextInput
        accessibilityLabel="Brugernavn"
        placeholder="Brugernavn"
        placeholderTextColor="#526074"
        value={username}
        onChangeText={setUsername}
        maxLength={MAX_DISPLAY_NAME_LENGTH}
        editable={!isSaving}
        style={formStyles.input}
      />
      {!user && (
        <>
          <TextInput
            accessibilityLabel="E-mail"
            placeholder="E-mail"
            placeholderTextColor="#526074"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            keyboardType="email-address"
            editable={!isSaving}
            style={formStyles.input}
          />
          <TextInput
            accessibilityLabel="Adgangskode, mindst 6 tegn"
            placeholder="Adgangskode · mindst 6 tegn"
            placeholderTextColor="#526074"
            value={password}
            onChangeText={setPassword}
            autoComplete="new-password"
            secureTextEntry
            editable={!isSaving}
            style={formStyles.input}
          />
        </>
      )}

      {error !== '' && <Text accessibilityRole="alert" style={formStyles.error}>{error}</Text>}
      <Button
        title={isSaving ? 'Gemmer…' : user ? 'Gem profil' : 'Opret konto'}
        disabled={!canSave}
        onPress={createAccount}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { color: '#253352', fontSize: 18, fontWeight: '600', textAlign: 'center' },
  avatarButton: {
    width: 72,
    height: 72,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 36,
    borderWidth: 1,
    borderColor: '#8795AD',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  avatar: { width: '100%', height: '100%' },
  avatarPlus: { color: '#253352', fontSize: 28 },
  avatarLabel: { textAlign: 'center', color: '#253352', fontSize: 13 },
});
