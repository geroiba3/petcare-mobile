import { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { apiFetch, avisar, confirmar } from '../../api';

export default function AdminVeterinariasScreen() {
  const [veterinarias, setVeterinarias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargar = useCallback(async () => {
    try {
      setError(null);
      setVeterinarias(await apiFetch('/veterinarias'));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  function eliminar(v) {
    confirmar(`¿Eliminar la veterinaria "${v.nombre}"? Esta acción no se puede deshacer.`, async () => {
      try {
        const r = await apiFetch(`/admin/veterinarias/${v.id}`, { method: 'DELETE' });
        avisar(r.message);
        await cargar();
      } catch (e) {
        avisar(e.message);
      }
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.volver} onPress={() => (router.canGoBack() ? router.back() : router.replace('/admin'))}>
        <Ionicons name="arrow-back" size={24} color="#F97316" />
        <Text style={styles.volverTexto}>Volver</Text>
      </TouchableOpacity>
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>Veterinarias</Text>
        <TouchableOpacity onPress={() => router.push('/admin/veterinaria-form')} accessibilityLabel="Agregar veterinaria">
          <Ionicons name="add-circle" size={34} color="#F97316" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#F97316" style={{ marginTop: 30 }} />
      ) : error ? (
        <Text style={styles.error}>No se pudo cargar: {error}</Text>
      ) : (
        <FlatList
          data={veterinarias}
          keyExtractor={(v) => v.id}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<Text style={styles.vacio}>Todavía no hay veterinarias cargadas.</Text>}
          renderItem={({ item: v }) => (
            <View style={styles.card}>
              <Text style={styles.nombre}>{v.nombre}</Text>
              <Text style={styles.detalle}>{v.direccion}</Text>
              {!!v.telefono && <Text style={styles.detalle}>Tel.: {v.telefono}</Text>}
              <Text style={styles.detalle}>
                {v.profesionales.length} profesional{v.profesionales.length === 1 ? '' : 'es'}
                {v.lat != null && v.lng != null ? ' · con ubicación en el mapa' : ' · sin ubicación en el mapa'}
              </Text>
              <View style={styles.acciones}>
                <TouchableOpacity style={styles.botonChico} onPress={() => router.push({ pathname: '/admin/veterinaria-form', params: { id: v.id } })}>
                  <Ionicons name="create-outline" size={15} color="#F97316" />
                  <Text style={styles.botonChicoTexto}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.botonChico, { borderColor: '#c0392b' }]} onPress={() => eliminar(v)}>
                  <Ionicons name="trash-outline" size={15} color="#c0392b" />
                  <Text style={[styles.botonChicoTexto, { color: '#c0392b' }]}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fafafa' },
  volver: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  volverTexto: { color: '#F97316', fontSize: 16, marginLeft: 6, fontWeight: '600' },
  encabezado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  titulo: { fontSize: 26, fontWeight: '700', color: '#F97316' },
  vacio: { fontSize: 14, color: '#999', textAlign: 'center', marginTop: 30 },
  error: { color: '#c0392b', marginTop: 20 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  nombre: { fontSize: 16, fontWeight: '700' },
  detalle: { fontSize: 13, color: '#888', marginTop: 2 },
  acciones: { flexDirection: 'row', gap: 10, marginTop: 12 },
  botonChico: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderColor: '#F97316', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  botonChicoTexto: { fontSize: 13, fontWeight: '600', color: '#F97316' },
});
