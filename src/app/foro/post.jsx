import { useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch, avisar, confirmar } from '../../api';
import { useRol } from '../../rol';
import { fechaForo, etiquetaRol } from '../../foro-comun';

export default function PublicacionScreen() {
  const { categoria, id } = useLocalSearchParams();
  const { rol } = useRol();
  const esAdmin = rol === 'admin';
  const [post, setPost] = useState(null);
  const [respuestas, setRespuestas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setError(null);
      const r = await apiFetch(`/foro/${categoria}/${id}`);
      setPost(r.publicacion);
      setRespuestas(r.respuestas || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [categoria, id]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  function volver() {
    if (router.canGoBack()) router.back();
    else router.replace('/foro');
  }

  async function responder() {
    if (!texto.trim()) {
      avisar('Escribí tu respuesta antes de enviarla.');
      return;
    }
    setEnviando(true);
    try {
      await apiFetch(`/foro/${categoria}/${id}/responder`, { method: 'POST', body: JSON.stringify({ contenido: texto.trim() }) });
      setTexto('');
      await cargar();
    } catch (err) {
      avisar(err.message);
    } finally {
      setEnviando(false);
    }
  }

  function eliminarPost() {
    confirmar('¿Eliminar esta publicación y sus respuestas?', async () => {
      try {
        await apiFetch(`/foro/${categoria}/${id}`, { method: 'DELETE' });
        volver();
      } catch (err) {
        avisar(err.message);
      }
    });
  }

  function eliminarRespuesta(rid) {
    confirmar('¿Eliminar esta respuesta?', async () => {
      try {
        await apiFetch(`/foro/${categoria}/${id}/respuesta/${rid}`, { method: 'DELETE' });
        await cargar();
      } catch (err) {
        avisar(err.message);
      }
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.volver} onPress={volver}>
            <Ionicons name="arrow-back" size={24} color="#F97316" />
            <Text style={styles.volverTexto}>Volver</Text>
          </TouchableOpacity>

          {loading ? (
            <ActivityIndicator size="large" color="#F97316" style={{ marginTop: 40 }} />
          ) : error || !post ? (
            <Text style={styles.error}>{error || 'Publicación no encontrada.'}</Text>
          ) : (
            <>
              <View style={styles.tarjeta}>
                <Text style={styles.titulo}>{post.titulo}</Text>
                <Text style={styles.meta}>
                  {post.autor_nombre}
                  {etiquetaRol(post.autor_rol) ? ` · ${etiquetaRol(post.autor_rol)}` : ''} · {fechaForo(post.created_at)}
                </Text>
                <Text style={styles.contenido}>{post.contenido}</Text>
                {esAdmin && (
                  <TouchableOpacity style={styles.eliminar} onPress={eliminarPost}>
                    <Ionicons name="trash-outline" size={16} color="#c0392b" />
                    <Text style={styles.eliminarTexto}> Eliminar publicación</Text>
                  </TouchableOpacity>
                )}
              </View>

              <Text style={styles.seccion}>Respuestas ({respuestas.length})</Text>
              {respuestas.length === 0 && <Text style={styles.vacio}>Todavía no hay respuestas. ¡Escribí la primera!</Text>}
              {respuestas.map((r) => (
                <View key={r.id} style={styles.respuesta}>
                  <Text style={styles.meta}>
                    {r.autor_nombre}
                    {etiquetaRol(r.autor_rol) ? ` · ${etiquetaRol(r.autor_rol)}` : ''} · {fechaForo(r.created_at)}
                  </Text>
                  <Text style={styles.contenido}>{r.contenido}</Text>
                  {esAdmin && (
                    <TouchableOpacity style={styles.eliminar} onPress={() => eliminarRespuesta(r.id)}>
                      <Ionicons name="trash-outline" size={16} color="#c0392b" />
                      <Text style={styles.eliminarTexto}> Eliminar</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}

              <Text style={styles.seccion}>Tu respuesta</Text>
              <TextInput
                style={styles.input}
                value={texto}
                onChangeText={setTexto}
                placeholder="Escribí tu respuesta..."
                multiline
                maxLength={1000}
              />
              <TouchableOpacity style={styles.boton} onPress={responder} disabled={enviando}>
                {enviando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botonTexto}>Responder</Text>}
              </TouchableOpacity>
              <View style={{ height: 30 }} />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  volver: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  volverTexto: { color: '#F97316', fontSize: 16, marginLeft: 6, fontWeight: '600' },
  tarjeta: { backgroundColor: '#fff', borderRadius: 14, padding: 16 },
  titulo: { fontSize: 20, fontWeight: '700', color: '#222' },
  meta: { color: '#888', fontSize: 12, marginTop: 4 },
  contenido: { color: '#333', fontSize: 15, marginTop: 10, lineHeight: 21 },
  seccion: { fontSize: 16, fontWeight: '700', marginTop: 22, marginBottom: 8 },
  respuesta: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 10, borderLeftWidth: 3, borderLeftColor: '#F97316' },
  vacio: { color: '#888' },
  eliminar: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  eliminarTexto: { color: '#c0392b', fontSize: 13 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e5e5', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, height: 90, textAlignVertical: 'top' },
  boton: { backgroundColor: '#F97316', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 12 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
  error: { color: '#c0392b' },
});
