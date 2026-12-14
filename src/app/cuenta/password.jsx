import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch, avisar } from '../../api';

export default function CambiarPasswordScreen() {
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  async function guardar() {
    setError(null);
    let problema = null;
    if (!actual) problema = 'Escribí tu contraseña actual.';
    else if (!nueva) problema = 'Escribí la contraseña nueva.';
    else if (nueva.length < 8) problema = 'La contraseña nueva debe tener al menos 8 caracteres.';
    else if (nueva !== confirmacion) problema = 'La confirmación no coincide con la contraseña nueva.';
    else if (nueva === actual) problema = 'La contraseña nueva tiene que ser distinta de la actual.';
    if (problema) {
      setError(problema);
      avisar(problema);
      return;
    }

    setGuardando(true);
    try {
      await apiFetch('/perfil/password', {
        method: 'POST',
        body: JSON.stringify({ password_actual: actual, password: nueva, password_confirmation: confirmacion }),
      });
      avisar('¡Contraseña actualizada!');
      (router.canGoBack() ? router.back() : router.replace('/perfil'));
    } catch (err) {
      setError(err.message);
      avisar(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.volver} onPress={() => (router.canGoBack() ? router.back() : router.replace('/perfil'))}>
          <Ionicons name="arrow-back" size={24} color="#F97316" />
          <Text style={styles.volverTexto}>Volver</Text>
        </TouchableOpacity>

        <Text style={styles.titulo}>Cambiar contraseña</Text>
        {error && <Text style={styles.error}>{error}</Text>}

        <Text style={styles.label}>Contraseña actual</Text>
        <TextInput style={styles.input} value={actual} onChangeText={setActual} secureTextEntry autoCapitalize="none" />

        <Text style={styles.label}>Contraseña nueva (mínimo 8 caracteres)</Text>
        <TextInput style={styles.input} value={nueva} onChangeText={setNueva} secureTextEntry autoCapitalize="none" />

        <Text style={styles.label}>Repetir contraseña nueva</Text>
        <TextInput style={styles.input} value={confirmacion} onChangeText={setConfirmacion} secureTextEntry autoCapitalize="none" />

        <TouchableOpacity style={styles.boton} onPress={guardar} disabled={guardando}>
          {guardando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botonTexto}>Cambiar contraseña</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  volver: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  volverTexto: { color: '#F97316', fontSize: 16, marginLeft: 6, fontWeight: '600' },
  titulo: { fontSize: 24, fontWeight: '700', marginBottom: 8 },
  error: { color: '#c0392b', marginBottom: 8 },
  label: { fontSize: 13, color: '#888', marginBottom: 6, marginTop: 12, fontWeight: '600' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e5e5', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16 },
  boton: { backgroundColor: '#F97316', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 24 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
