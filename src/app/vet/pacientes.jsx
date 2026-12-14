import { View, Text, TextInput, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { apiFetch } from '../../api';

export default function PacientesScreen() {
  const [busqueda, setBusqueda] = useState('');
  const [pacientes, setPacientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Se busca en el servidor, esperando un momento después de escribir.
  useEffect(() => {
    let activo = true;
    setLoading(true);
    const espera = setTimeout(() => {
      apiFetch(`/vet/pacientes?q=${encodeURIComponent(busqueda.trim())}`)
        .then((r) => { if (activo) { setPacientes(r); setError(null); } })
        .catch((e) => activo && setError(e.message))
        .finally(() => activo && setLoading(false));
    }, 350);
    return () => { activo = false; clearTimeout(espera); };
  }, [busqueda]);

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.volver} onPress={() => (router.canGoBack() ? router.back() : router.replace('/inicio'))}>
        <Ionicons name="arrow-back" size={24} color="#F97316" />
        <Text style={styles.volverTexto}>Volver</Text>
      </TouchableOpacity>
      <Text style={styles.titulo}>Mis pacientes</Text>
      <Text style={styles.ayuda}>Mascotas con las que tenés un turno asignado o ya atendido. Podés ver su historial.</Text>

      <View style={styles.buscador}>
        <Ionicons name="search" size={18} color="#999" />
        <TextInput
          style={styles.buscadorInput}
          placeholder="Buscar por mascota o dueño"
          value={busqueda}
          onChangeText={setBusqueda}
          autoCapitalize="none"
        />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#F97316" style={{ marginTop: 30 }} />
      ) : error ? (
        <Text style={styles.error}>No se pudo cargar: {error}</Text>
      ) : (
        <FlatList
          data={pacientes}
          keyExtractor={(p) => `${p.usuario_id}-${p.mascota_id}`}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.vacio}>
              {busqueda ? 'No encontramos pacientes con ese criterio.' : 'Todavía no tenés pacientes: aparecen cuando tenés turnos con una mascota.'}
            </Text>
          }
          renderItem={({ item: p }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push({ pathname: '/vet/paciente', params: { duenoId: p.usuario_id, mascotaId: p.mascota_id } })}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.nombre}>{p.mascota_nombre}</Text>
                <Text style={styles.detalle}>{p.especie} · Dueño: {p.dueno_nombre}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#bbb" />
            </TouchableOpacity>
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
  titulo: { fontSize: 26, fontWeight: '700', color: '#F97316', marginBottom: 4 },
  ayuda: { fontSize: 13, color: '#888', marginBottom: 12 },
  buscador: {
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderRadius: 12,
    borderWidth: 1, borderColor: '#eee', paddingHorizontal: 12, marginBottom: 14,
  },
  buscadorInput: { flex: 1, paddingVertical: 12, fontSize: 14 },
  vacio: { fontSize: 14, color: '#999', textAlign: 'center', marginTop: 30 },
  error: { color: '#c0392b', marginTop: 20 },
  card: {
    flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: '#fff', borderRadius: 14, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  nombre: { fontSize: 16, fontWeight: '700' },
  detalle: { fontSize: 13, color: '#888', marginTop: 2 },
});
