import { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch } from '../../api';
import { CATEGORIAS, fechaForo, etiquetaRol } from '../../foro-comun';
import { useRefrescar } from '../../refrescar';

export default function ForoScreen() {
  const [categoria, setCategoria] = useState('general');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargar = useCallback(async (cat, silencioso = false) => {
    if (!silencioso) setLoading(true);
    try {
      setError(null);
      const r = await apiFetch(`/foro?categoria=${cat}`);
      setPosts(r.publicaciones || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const refresco = useRefrescar(useCallback(() => cargar(categoria, true), [cargar, categoria]));

  useFocusEffect(
    useCallback(() => {
      cargar(categoria);
    }, [cargar, categoria])
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
        <TouchableOpacity style={styles.volver} onPress={() => (router.canGoBack() ? router.back() : router.replace('/inicio'))}>
          <Ionicons name="arrow-back" size={24} color="#F97316" />
          <Text style={styles.volverTexto}>Volver</Text>
        </TouchableOpacity>
        <View style={styles.encabezado}>
          <Text style={styles.titulo}>Foro</Text>
          <TouchableOpacity style={styles.botonNuevo} onPress={() => router.push({ pathname: '/foro/nuevo', params: { categoria } })}>
            <Ionicons name="add" size={18} color="#fff" />
            <Text style={styles.botonNuevoTexto}>Nueva</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.chips}>
        {CATEGORIAS.map(([clave, texto]) => (
          <TouchableOpacity key={clave} style={[styles.chip, categoria === clave && styles.chipActivo]} onPress={() => setCategoria(clave)}>
            <Text style={[styles.chipTexto, categoria === clave && { color: '#fff' }]}>{texto}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#F97316" style={{ marginTop: 40 }} />
      ) : error ? (
        <Text style={styles.error}>No se pudo cargar el foro: {error}</Text>
      ) : (
        <FlatList
          data={posts}
          refreshControl={refresco}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ padding: 16, paddingTop: 6 }}
          ListEmptyComponent={<Text style={styles.vacio}>Todavía no hay publicaciones en esta categoría. ¡Sé el primero en escribir!</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.tarjeta}
              onPress={() => router.push({ pathname: '/foro/post', params: { categoria, id: item.id } })}
            >
              <Text style={styles.postTitulo}>{item.titulo}</Text>
              <Text style={styles.postTexto} numberOfLines={2}>{item.contenido}</Text>
              <View style={styles.pie}>
                <Text style={styles.meta} numberOfLines={1}>
                  {item.autor_nombre}
                  {etiquetaRol(item.autor_rol) ? ` · ${etiquetaRol(item.autor_rol)}` : ''} · {fechaForo(item.created_at)}
                </Text>
                <View style={styles.respuestas}>
                  <Ionicons name="chatbubble-outline" size={14} color="#888" />
                  <Text style={styles.meta}> {item.respuestas}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  volver: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  volverTexto: { color: '#F97316', fontSize: 16, marginLeft: 6, fontWeight: '600' },
  encabezado: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titulo: { fontSize: 26, fontWeight: '700', color: '#F97316' },
  botonNuevo: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F97316', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8 },
  botonNuevoTexto: { color: '#fff', fontWeight: '700', marginLeft: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  chip: { borderWidth: 1, borderColor: '#F97316', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#fff' },
  chipActivo: { backgroundColor: '#F97316' },
  chipTexto: { color: '#F97316', fontWeight: '600', fontSize: 14 },
  tarjeta: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 12, elevation: 1, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6 },
  postTitulo: { fontSize: 16, fontWeight: '700', color: '#222' },
  postTexto: { color: '#555', marginTop: 4 },
  pie: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  meta: { color: '#888', fontSize: 12, flexShrink: 1 },
  respuestas: { flexDirection: 'row', alignItems: 'center', marginLeft: 8 },
  vacio: { textAlign: 'center', color: '#888', marginTop: 40, paddingHorizontal: 20 },
  error: { color: '#c0392b', padding: 16 },
});
