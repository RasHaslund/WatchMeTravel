import { useState } from 'react';
import { Button, Text, TextInput, View } from 'react-native';
import { auth, signInWithEmailAndPassword } from '../lib/firebase';
import { formStyles } from '../styles/formStyles';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);

  async function handleLogin() {
    setIsSigningIn(true);
    setError('');

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword('');
    } catch {
      setError('Kunne ikke logge ind. Tjek din e-mail og adgangskode.');
    } finally {
      setIsSigningIn(false);
    }
  }

  return (
    <View style={formStyles.form}>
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
        style={formStyles.input}
      />
      <TextInput
        accessibilityLabel="Adgangskode"
        placeholder="Adgangskode"
        placeholderTextColor="#526074"
        value={password}
        onChangeText={setPassword}
        autoComplete="current-password"
        secureTextEntry
        style={formStyles.input}
      />
      {error !== '' && <Text accessibilityRole="alert" style={formStyles.error}>{error}</Text>}
      <Button
        title={isSigningIn ? 'Logger ind…' : 'Log ind'}
        onPress={handleLogin}
        disabled={!email.trim() || !password || isSigningIn}
      />
    </View>
  );
}
