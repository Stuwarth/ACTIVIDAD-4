import React, { useState } from 'react';
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image } from 'react-native';
import { useAuth } from '../components/AuthProvider';
import theme from '../components/Theme';
import SocialButtons from '../components/SocialButtons';
import UIButton from '../components/UIButton';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return Alert.alert('Error', 'Completa correo y contraseña');
    setLoading(true);
    try {
      await login(email.trim(), password);
      // onAuthStateChanged will handle navigation
    } catch (e) {
      Alert.alert('Error', e.message || 'No se pudo iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        <Image source={require('../assets/icon.png')} style={styles.logo} />
        <Text style={styles.brand}>HYPEE.</Text>
        <Text style={styles.title}>Inicia sesión</Text>
        <TextInput
          style={styles.input}
          placeholder="Correo electrónico"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholderTextColor="#bbb"
        />
        <TextInput
          style={styles.input}
          placeholder="Contraseña"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholderTextColor="#bbb"
        />
        <UIButton style={styles.loginBtn} onPress={handleLogin} disabled={loading}>{loading ? 'Cargando...' : 'Entrar'}</UIButton>
        <View style={{ marginVertical: 18 }}>
          <SocialButtons />
        </View>
        <View style={styles.row}>
          <Text style={styles.small}>¿No tienes cuenta?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.link}> Crear</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  inner: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  logo: { width: 80, height: 80, borderRadius: 20, marginBottom: 10, marginTop: 10 },
  brand: { color: theme.colors.primary, fontSize: 32, fontWeight: '900', marginBottom: 8, letterSpacing: 1 },
  title: { fontSize: 22, color: theme.colors.text, marginBottom: 22, fontWeight: '700' },
  input: { width: '100%', borderWidth: 1, borderColor: '#eee', padding: 14, borderRadius: 14, marginBottom: 14, backgroundColor: '#fafafa', fontSize: 16, color: '#222', fontWeight: '600', shadowColor: '#000', shadowOpacity: 0.03, shadowOffset: { width: 0, height: 2 }, shadowRadius: 6 },
  loginBtn: { width: '100%', marginTop: 8, marginBottom: 8, borderRadius: 14, fontWeight: '800', fontSize: 16 },
  row: { flexDirection: 'row', marginTop: 18, justifyContent: 'center' },
  small: { color: '#666', fontSize: 15 },
  link: { color: theme.colors.primary, fontWeight: '700', fontSize: 15 },
});
