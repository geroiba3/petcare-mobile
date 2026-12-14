import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch, avisar } from '../../api';
import { CATEGORIAS } from '../../foro-comun';

export default function NuevaPublicacionScreen() {
  const params = useLocalSearchParams();
  const [categoria, setCategoria] = useState(CATEGORIAS.some(([c]) => c === params.categoria) ? params.categoria : 'general');
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  async function publicar() {
    setError(null);
    let problema = null;
    if (!titulo.trim()) problema = 'Escribí un título para la publicación.';
    else if (!contenido.trim()) problema = 'Escribí el contenido de la publicación.';
    if (problema) {
      setError(problema);
      avisar(problema);
      return;
    }
    setGuardando(true);
    try {
      const r = await apiFetch('/foro', {
        method: 'POST',
        body: JSON.stringify({ categoria, titulo: titulo.trim(), contenido: contenido.trim() }),
      });
      router.replace({ pathname: '/foro/post', params: { categoria: r.categoria, id: r.id } });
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
        <TouchableOpacity style={styles.volver} onPress={() => (router.canGoBack() ? router.back() : router.replace('/foro'))}>
          <Ionicons name="arrow-back" size={24} color="#F97316" />
          <Text style={styles.volverTexto}>Volver</Text>
        </TouchableOpacity>

        <Text style={styles.titulo}>Nueva publicación</Text>
        {error && <Text style={styles.error}>{error}</Text>}

        <Text style={styles.label}>Categoría</Text>
        <View style={styles.fila}>
          {CATEGORIAS.map(([clave, texto]) => (
            <TouchableOpacity key={clave} style={[styles.chip, categoria === clave && styles.chipActivo]} onPress={() => setCategoria(clave)}>
              <Text style={[styles.chipTexto, categoria === clave && { color: '#fff' }]}>{texto}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Título</Text>
        <TextInput style={styles.input} value={titulo} onChangeText={setTitulo} placeholder="Ej.: ¿Cada cuánto desparasitar a un cachorro?" maxLength={150} />

        <Text style={styles.label}>Contenido</Text>
        <TextInput
          style={[styles.input, { height: 140, textAlignVertical: 'top' }]}
          value={contenido}
          onChangeText={setContenido}
          placeholder="Contá tu consulta o experiencia..."
          multiline
          maxLength={2000}
        />

        <TouchableOpacity style={styles.boton} onPress={publicar} disabled={guardando}>
          {guardando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botonTexto}>Publicar</Text>}
        </TouchableOpacity>
        <View style={{ height: 30 }} />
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
  label: { fontSize: 13, color: '#888', marginBottom: 6, marginTop: 14, fontWeight: '600' },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#F97316', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#fff' },
  chipActivo: { backgroundColor: '#F97316' },
  chipTexto: { color: '#F97316', fontWeight: '600', fontSize: 14 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e5e5', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16 },
  boton: { backgroundColor: '#F97316', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 24 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
