import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Alert, Image } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { makeRedirectUri } from 'expo-auth-session';
import theme from './Theme';
import { useAuth } from './AuthProvider';

WebBrowser.maybeCompleteAuthSession();

export default function SocialButtons() {
  const { signInWithGoogle } = useAuth();

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: '1001049015098-hk5kle7qk7njb0ovaqg4nbp80r7hd9ki.apps.googleusercontent.com',
    // redirectUri will default to a working value in Expo; makeRedirectUri can be used if needed
    redirectUri: makeRedirectUri({ useProxy: true }),
  });

  React.useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      signInWithGoogle(id_token).catch((e) => {
        console.warn('Firebase sign-in error', e);
        Alert.alert('Error', 'No se pudo iniciar sesión con Google. Revisa la consola para más detalles.');
      });
    }
  }, [response]);

  const onGoogle = () => {
    if (!request) {
      Alert.alert('Error', 'No se pudo crear la petición de autenticación. Revisa el Client ID.');
      return;
    }
    promptAsync({ useProxy: true });
  };

  const onFacebook = () => {
    Alert.alert('No disponible', 'Facebook login no está configurado. Si quieres lo dejamos para luego.');
  };

  return (
    <View style={styles.row}>
      <TouchableOpacity style={[styles.btn, styles.google]} onPress={onGoogle} activeOpacity={0.85}>
        <Image source={{ uri: 'https://upload.wikimedia.org/wikipedia/commons/4/4a/Logo_2013_Google.png' }} style={styles.icon} />
        <Text style={styles.text}>Continuar con Google</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, justifyContent: 'center', marginTop: 10 },
  btn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e0e0e0', shadowColor: '#000', shadowOpacity: 0.06, shadowOffset: { width: 0, height: 4 }, shadowRadius: 8, elevation: 2 },
  google: {},
  icon: { width: 22, height: 22, marginRight: 12, borderRadius: 4, backgroundColor: '#fff' },
  text: { color: '#222', fontWeight: '800', fontSize: 15, letterSpacing: 0.2 },
});
