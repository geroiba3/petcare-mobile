import { View, Text, TextInput, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Linking } from 'react-native';
import { useState, useCallback, useMemo } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, router } from 'expo-router';
import { apiFetch, urlMapa } from '../../api';
import { useRol } from '../../rol';
import { useRefrescar } from '../../refrescar';

function sinTildes(t) {
  return (t || '').toString().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export default function VeterinariasScreen() {
  const { rol } = useRol();
  const esDueno = rol === 'user';
  const [veterinarias, setVeterinarias] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargar = useCallback(async () => {
    try {
      setError(null);
      setVeterinarias(await apiFetch('/veterinarias'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const refresco = useRefrescar(cargar);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const filtradas = useMemo(() => {
    const q = sinTildes(busqueda.trim());
    if (!q) return veterinarias;
    return veterinarias.filter((v) =>
      sinTildes([v.nombre, v.direccion, ...(v.profesionales || []).map((p) => p.name)].join(' ')).includes(q)
    );
  }, [veterinarias, busqueda]);

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Veterinarias</Text>

      <View style={styles.buscador}>
        <Ionicons name="search" size={18} color="#999" />
        <TextInput
          style={styles.buscadorInput}
          placeholder="Buscar por nombre, zona o veterinario"
          value={busqueda}
          onChangeText={setBusqueda}
          autoCapitalize="none"
        />
        {busqueda.length > 0 && (
          <TouchableOpacity onPress={() => setBusqueda('')}>
            <Ionicons name="close-circle" size={18} color="#bbb" />
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#F97316" style={{ marginTop: 40 }} />
      ) : error ? (
        <View>
          <Text style={styles.error}>No se pudieron cargar las veterinarias: {error}</Text>
          <TouchableOpacity style={styles.boton} onPress={cargar}>
            <Text style={styles.botonTexto}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtradas}
          refreshControl={refresco}
          keyExtractor={(v) => v.id}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<Text style={styles.vacio}>No encontramos veterinarias con ese criterio.</Text>}
          renderItem={({ item: v }) => (
            <View style={styles.card}>
              <Text style={styles.nombre}>{v.nombre}</Text>
              {!!v.direccion && (
                <Text style={styles.detalle}><Ionicons name="location-outline" size={13} color="#888" /> {v.direccion}</Text>
              )}
              {!!v.telefono && (
                <TouchableOpacity onPress={() => Linking.openURL(`tel:${v.telefono}`)}>
                  <Text style={[styles.detalle, { color: '#F97316' }]}><Ionicons name="call-outline" size={13} color="#F97316" /> {v.telefono}</Text>
                </TouchableOpacity>
              )}
              {!!v.horarios && (
                <Text style={styles.detalle}><Ionicons name="time-outline" size={13} color="#888" /> {v.horarios}</Text>
              )}
              {v.profesionales.length > 0 && (
                <Text style={styles.detalle}>
                  <Ionicons name="medkit-outline" size={13} color="#888" /> {v.profesionales.map((p) => p.name).join(', ')}
                </Text>
              )}

              <View style={styles.acciones}>
                {esDueno && (
                  <TouchableOpacity
                    style={[styles.botonChico, styles.botonLleno]}
                    onPress={() => router.push({ pathname: '/turno/nuevo', params: { veterinaria_id: v.id } })}
                  >
                    <Ionicons name="calendar-outline" size={15} color="#fff" />
                    <Text style={[styles.botonChicoTexto, { color: '#fff' }]}>Sacar turno</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.botonChico}
                  onPress={() => Linking.openURL(urlMapa(v))}
                >
                  <Ionicons name="navigate-outline" size={15} color="#F97316" />
                  <Text style={styles.botonChicoTexto}>Cómo llegar</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fafafa' },
  titulo: { fontSize: 28, fontWeight: '700', marginBottom: 14, color: '#F97316' },
  buscador: {
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff',
    borderRadius: 12, borderWidth: 1, borderColor: '#eee', paddingHorizontal: 12, marginBottom: 14,
  },
  buscadorInput: { flex: 1, paddingVertical: 12, fontSize: 14 },
  vacio: { fontSize: 14, color: '#999', textAlign: 'center', marginTop: 30 },
  error: { color: '#c0392b', marginVertical: 14 },
  card: {
    padding: 14, backgroundColor: '#fff', borderRadius: 14, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  nombre: { fontSize: 17, fontWeight: '700', marginBottom: 4 },
  detalle: { fontSize: 13, color: '#888', marginTop: 3 },
  acciones: { flexDirection: 'row', gap: 10, marginTop: 12 },
  botonChico: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderWidth: 1, borderColor: '#F97316', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7,
  },
  botonLleno: { backgroundColor: '#F97316' },
  botonChicoTexto: { fontSize: 13, fontWeight: '600', color: '#F97316' },
  boton: { backgroundColor: '#F97316', borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: 6 },
  botonTexto: { color: '#fff', fontWeight: '700' },
});
