import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signInWithCustomToken } from 'firebase/auth';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { auth } from '../../firebaseConfig';
import { API_BASE, avisar } from '../../api';

async function pedir(ruta, cuerpo) {
  const res = await fetch(`${API_BASE}${ruta}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(cuerpo),
  });
  let data = null;
  try { data = await res.json(); } catch (e) { /* sin cuerpo */ }
  if (!res.ok) {
    // Laravel devuelve los errores de validación en "errors"
    const primero = data?.errors ? Object.values(data.errors)[0]?.[0] : null;
    throw new Error(primero || data?.message || `Error ${res.status}`);
  }
  return data;
}

export default function RegistroScreen() {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  async function registrar() {
    setError(null);
    let problema = null;
    if (!nombre.trim()) problema = 'Escribí tu nombre.';
    else if (!email.trim()) problema = 'Escribí tu email.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) problema = 'El email no es válido. Revisalo (por ejemplo nombre@correo.com).';
    else if (!password) problema = 'Escribí una contraseña.';
    else if (password.length < 8) problema = 'La contraseña debe tener al menos 8 caracteres.';
    else if (password !== confirmacion) problema = 'La confirmación no coincide con la contraseña.';
    if (problema) {
      setError(problema);
      avisar(problema);
      return;
    }

    setGuardando(true);
    try {
      await pedir('/register', {
        name: nombre.trim(),
        email: email.trim(),
        password,
        password_confirmation: confirmacion,
      });
      // Cuenta creada: se inicia sesión directamente.
      const { token } = await pedir('/login', { email: email.trim(), password });
      await signInWithCustomToken(auth, token);
      router.replace('/inicio');
    } catch (err) {
      const mensaje = err.message === 'Failed to fetch'
        ? 'No pudimos conectarnos con PetCare. Revisá tu conexión y probá de nuevo.'
        : err.message;
      setError(mensaje);
      avisar(mensaje);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.volver} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
          <Ionicons name="arrow-back" size={24} color="#F97316" />
          <Text style={styles.volverTexto}>Volver</Text>
        </TouchableOpacity>

        <Text style={styles.titulo}>Crear cuenta</Text>
        {error && <Text style={styles.error}>{error}</Text>}

        <Text style={styles.label}>Nombre</Text>
        <TextInput style={styles.input} value={nombre} onChangeText={setNombre} placeholder="Tu nombre" />

        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="tu@correo.com" autoCapitalize="none" keyboardType="email-address" />

        <Text style={styles.label}>Contraseña (mínimo 8 caracteres)</Text>
        <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" />

        <Text style={styles.label}>Repetir contraseña</Text>
        <TextInput style={styles.input} value={confirmacion} onChangeText={setConfirmacion} secureTextEntry autoCapitalize="none" />

        <TouchableOpacity style={styles.boton} onPress={registrar} disabled={guardando}>
          {guardando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botonTexto}>Registrarme</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  volver: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  volverTexto: { color: '#F97316', fontSize: 16, marginLeft: 6, fontWeight: '600' },
  titulo: { fontSize: 30, fontWeight: '700', color: '#F97316', marginBottom: 10 },
  error: { color: '#c0392b', marginBottom: 8 },
  label: { fontSize: 13, color: '#888', marginBottom: 6, marginTop: 12, fontWeight: '600' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e5e5', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16 },
  boton: { backgroundColor: '#F97316', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 24 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
