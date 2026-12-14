import { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch, avisar } from '../../api';
import SelectorFoto from '../../components/selector-foto';

export default function EditarPerfilScreen() {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [foto, setFoto] = useState(null);
  const [fotoNueva, setFotoNueva] = useState(null);
  const [quitarFoto, setQuitarFoto] = useState(false);
  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiFetch('/perfil')
      .then((u) => {
        setNombre(u.name || '');
        setEmail(u.email || '');
        setFoto(u.foto || null);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function guardar() {
    setError(null);
    let problema = null;
    if (!nombre.trim()) problema = 'Escribí tu nombre.';
    else if (!email.trim()) problema = 'Escribí tu email.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) problema = 'El email no es válido. Revisalo (por ejemplo nombre@correo.com).';
    if (problema) {
      setError(problema);
      avisar(problema);
      return;
    }

    setGuardando(true);
    try {
      const cuerpo = { name: nombre.trim(), email: email.trim() };
      if (fotoNueva) cuerpo.foto = fotoNueva;
      else if (quitarFoto) cuerpo.quitar_foto = true;
      await apiFetch('/perfil', { method: 'PUT', body: JSON.stringify(cuerpo) });
      avisar('¡Perfil actualizado!');
      (router.canGoBack() ? router.back() : router.replace('/perfil'));
    } catch (err) {
      setError(err.message);
      avisar(err.message);
    } finally {
      setGuardando(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#F97316" />
      </View>
    );
  }

  const fotoMostrada = quitarFoto ? null : fotoNueva || foto;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.volver} onPress={() => (router.canGoBack() ? router.back() : router.replace('/perfil'))}>
          <Ionicons name="arrow-back" size={24} color="#F97316" />
          <Text style={styles.volverTexto}>Volver</Text>
        </TouchableOpacity>

        <Text style={styles.titulo}>Editar perfil</Text>
        {error && <Text style={styles.error}>{error}</Text>}

        <SelectorFoto
          valor={fotoMostrada}
          icono="person"
          texto="Foto de perfil"
          onCambiar={(f) => { setFotoNueva(f); setQuitarFoto(false); }}
          onQuitar={() => { setFotoNueva(null); setQuitarFoto(true); }}
        />

        <Text style={styles.label}>Nombre</Text>
        <TextInput style={styles.input} value={nombre} onChangeText={setNombre} placeholder="Tu nombre" />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="tu@correo.com"
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <TouchableOpacity style={styles.boton} onPress={guardar} disabled={guardando}>
          {guardando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botonTexto}>Guardar cambios</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  centrado: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  volver: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  volverTexto: { color: '#F97316', fontSize: 16, marginLeft: 6, fontWeight: '600' },
  titulo: { fontSize: 24, fontWeight: '700', marginBottom: 8 },
  error: { color: '#c0392b', marginBottom: 8 },
  label: { fontSize: 13, color: '#888', marginBottom: 6, marginTop: 12, fontWeight: '600' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e5e5', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16 },
  boton: { backgroundColor: '#F97316', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 24 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
