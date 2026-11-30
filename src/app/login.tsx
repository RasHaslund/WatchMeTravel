import { useState } from 'react';
import {
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import CreateAccountForm from '../components/CreateAccountForm';
import LoginForm from '../components/Forms/LoginForm';
import { confirmLogout } from '../lib/logout';
import { useSessionUser } from '../lib/session';

const logo = require('../assets/images/WatchMeTravelLogo.png');
const bottomImage = require('../assets/images/LoginScreen.png');



export default function LoginScreen() {
  const user = useSessionUser();
  const [showCreateAccount, setShowCreateAccount] = useState(false);

  return (
    <View style={styles.screen}>
      <View style={styles.illustration} pointerEvents="none">
        <Image
          source={bottomImage}
          style={styles.image}
          resizeMode="contain"
          accessible={false}
        />
      </View>

      <KeyboardAvoidingView
        style={styles.formLayer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Image
            source={logo}
            style={styles.logo}
            resizeMode="contain"
            accessible
            accessibilityLabel="WatchMeTravel"
          />

          {user || showCreateAccount ? <CreateAccountForm /> : <LoginForm />}

          <Pressable
            accessibilityRole="button"
            onPress={user ? confirmLogout : () => setShowCreateAccount((isOpen) => !isOpen)}
            style={styles.switchFormButton}
          >
            <Text style={styles.switchFormText}>
              {user ? 'Log ud' : showCreateAccount ? 'Tilbage til login' : 'Ny her? Opret konto'}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  illustration: {
    position: 'absolute',
    bottom: 0,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 560,
    maxHeight: '38%',
    aspectRatio: 1,
  },
  image: {
    width: '100%',
    height: '100%',
    opacity: 0.9,
  },
  formLayer: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'stretch',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 72,
  },
  logo: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 320,
    height: 92,
    marginTop: -100,
    marginBottom: 100,
    opacity: 0.9,
  },
  switchFormButton: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  switchFormText: {
    color: '#253352',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});