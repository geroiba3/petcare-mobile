import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { API_BASE, avisar } from '../../api';

const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function OlvidePasswordScreen() {
  const [email, setEmail] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState(null);

  async function enviar() {
    setError(null);
    const correo = email.trim();
    let problema = null;
    if (!correo) problema = 'Escribí el correo de tu cuenta.';
    else if (!FORMATO_EMAIL.test(correo)) problema = 'Escribí un correo válido (por ejemplo nombre@correo.com).';
    if (problema) {
      setError(problema);
      avisar(problema);
      return;
    }

    setEnviando(true);
    try {
      const resp = await fetch(`${API_BASE}/olvide-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: correo }),
      });
      if (resp.status === 429) throw new Error('Hiciste muchos intentos. Esperá un minuto y probá de nuevo.');
      if (!resp.ok) throw new Error('No se pudo enviar el correo. Probá de nuevo en un rato.');
      setEnviado(true);
    } catch (err) {
      const msg = err.message === 'Failed to fetch' ? 'No hay conexión con el servidor. Revisá tu internet.' : err.message;
      setError(msg);
      avisar(msg);
    } finally {
      setEnviando(false);
    }
  }

  function volver() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TouchableOpacity style={styles.volver} onPress={volver}>
        <Ionicons name="arrow-back" size={24} color="#F97316" />
        <Text style={styles.volverTexto}>Volver</Text>
      </TouchableOpacity>

      <Text style={styles.titulo}>Recuperá tu contraseña</Text>

      {enviado ? (
        <View style={styles.exito}>
          <Ionicons name="mail-outline" size={34} color="#F97316" />
          <Text style={styles.exitoTitulo}>Revisá tu correo</Text>
          <Text style={styles.exitoTexto}>
            Si {email.trim()} está registrado, te enviamos un enlace para elegir una nueva contraseña. Revisá también la carpeta de spam.
            Después volvé acá e iniciá sesión.
          </Text>
          <TouchableOpacity style={styles.boton} onPress={volver}>
            <Text style={styles.botonTexto}>Volver a iniciar sesión</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <Text style={styles.ayuda}>Escribí el correo de tu cuenta y te enviamos un enlace para elegir una nueva contraseña.</Text>
          {error && <Text style={styles.error}>{error}</Text>}
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoCorrect={false}
          />
          <TouchableOpacity style={styles.boton} onPress={enviar} disabled={enviando}>
            {enviando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botonTexto}>Enviar enlace</Text>}
          </TouchableOpacity>
        </>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa', padding: 24, paddingTop: 60 },
  volver: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  volverTexto: { color: '#F97316', fontSize: 16, marginLeft: 6, fontWeight: '600' },
  titulo: { fontSize: 26, fontWeight: '700', color: '#F97316', marginBottom: 10 },
  ayuda: { color: '#666', marginBottom: 16, lineHeight: 20 },
  error: { color: '#c0392b', marginBottom: 10 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e5e5', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16 },
  boton: { backgroundColor: '#F97316', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 20 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
  exito: { alignItems: 'center', marginTop: 20, backgroundColor: '#fff', borderRadius: 16, padding: 24 },
  exitoTitulo: { fontSize: 20, fontWeight: '700', marginTop: 10 },
  exitoTexto: { color: '#555', textAlign: 'center', marginTop: 10, lineHeight: 20 },
});
