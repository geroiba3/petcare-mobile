import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useCallback } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { apiFetch, avisar, fechaLinda } from '../api';

const TIPOS = {
  vacuna: { nombre: 'Vacuna', color: '#2563EB' },
  consulta: { nombre: 'Consulta', color: '#16A34A' },
  tratamiento: { nombre: 'Tratamiento', color: '#7C3AED' },
  desparasitacion: { nombre: 'Desparasitación', color: '#0891B2' },
  enfermedad: { nombre: 'Enfermedad', color: '#DC2626' },
};

const FILTROS = [
  ['todos', 'Todos'],
  ['vacuna', 'Vacunas'],
  ['consulta', 'Consultas'],
  ['tratamiento', 'Tratamientos'],
  ['desparasitacion', 'Desparasitación'],
  ['enfermedad', 'Enfermedades'],
];

/** Días hasta una fecha 'YYYY-MM-DD' (negativo si ya pasó). */
function diasHasta(iso) {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const f = new Date(`${iso}T00:00:00`);
  return Math.round((f - hoy) / 86400000);
}

export default function HistorialVista({ rutaHistorial, rutaPdfLink, rutaAgregar = null, rutaVolver = '/mascotas' }) {
  const [datos, setDatos] = useState(null);
  const [filtro, setFiltro] = useState('todos');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [descargando, setDescargando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setError(null);
      setDatos(await apiFetch(rutaHistorial));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [rutaHistorial]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  async function descargarPdf() {
    setDescargando(true);
    try {
      const { url } = await apiFetch(rutaPdfLink);
      await Linking.openURL(url);
    } catch (err) {
      avisar(`No se pudo descargar el historial: ${err.message}`);
    } finally {
      setDescargando(false);
    }
  }

  const registros = (datos?.registros || []).filter((r) => filtro === 'todos' || r.tipo === filtro);

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.volver} onPress={() => (router.canGoBack() ? router.back() : router.replace(rutaVolver))}>
        <Ionicons name="arrow-back" size={24} color="#F97316" />
        <Text style={styles.volverTexto}>Volver</Text>
      </TouchableOpacity>

      <View style={styles.encabezado}>
        <Text style={styles.titulo} numberOfLines={1}>
          Historial{datos?.mascota?.nombre ? ` de ${datos.mascota.nombre}` : ''}
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#F97316" style={{ marginTop: 40 }} />
      ) : error ? (
        <View>
          <Text style={styles.error}>No se pudo cargar el historial: {error}</Text>
          <TouchableOpacity style={styles.boton} onPress={cargar}>
            <Text style={styles.botonTexto}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {!!rutaAgregar && (
            <TouchableOpacity style={styles.botonSecundario} onPress={() => router.push(rutaAgregar)}>
              <Text style={styles.botonSecundarioTexto}>
                <Ionicons name="add-circle-outline" size={16} color="#F97316" /> Agregar registro
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={[styles.boton, { marginTop: 0, marginBottom: 12 }]} onPress={descargarPdf} disabled={descargando}>
            {descargando ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.botonTexto}>
                <Ionicons name="download-outline" size={16} color="#fff" /> Descargar historial en PDF
              </Text>
            )}
          </TouchableOpacity>

          <View style={{ height: 44 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {FILTROS.map(([clave, texto]) => (
                <TouchableOpacity
                  key={clave}
                  style={[styles.chip, filtro === clave && styles.chipActivo]}
                  onPress={() => setFiltro(clave)}
                >
                  <Text style={[styles.chipTexto, filtro === clave && { color: '#fff' }]}>{texto}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {registros.length === 0 ? (
              <Text style={styles.vacio}>
                {datos.registros.length === 0
                  ? 'Esta mascota todavía no tiene registros en su historial.'
                  : 'No hay registros de este tipo.'}
              </Text>
            ) : (
              registros.map((r) => {
                const tipo = TIPOS[r.tipo] || { nombre: r.tipo, color: '#666' };
                const dias = r.proximo_vencimiento ? diasHasta(r.proximo_vencimiento) : null;
                return (
                  <View key={r.id} style={styles.card}>
                    <View style={styles.cardTop}>
                      <View style={[styles.badge, { backgroundColor: tipo.color }]}>
                        <Text style={styles.badgeTexto}>{tipo.nombre}</Text>
                      </View>
                      <Text style={styles.fecha}>{fechaLinda(r.fecha)}</Text>
                    </View>
                    {!!r.nombre && <Text style={styles.nombre}>{r.nombre}</Text>}
                    {!!r.descripcion && <Text style={styles.descripcion}>{r.descripcion}</Text>}
                    {!!r.veterinario_nombre && (
                      <Text style={styles.detalle}>
                        <Ionicons name="medkit-outline" size={13} color="#888" /> {r.veterinario_nombre}
                        {r.veterinaria_nombre ? ` · ${r.veterinaria_nombre}` : ''}
                      </Text>
                    )}
                    {!!r.proximo_vencimiento && (
                      <Text style={[styles.detalle, dias !== null && dias < 0 && { color: '#c0392b' }, dias !== null && dias >= 0 && dias <= 30 && { color: '#D97706' }]}>
                        <Ionicons name="alarm-outline" size={13} color="#888" /> Próximo vencimiento: {fechaLinda(r.proximo_vencimiento)}
                        {dias !== null && dias < 0 ? ' — Vencido' : dias !== null && dias <= 30 ? ' — Vence pronto' : ''}
                      </Text>
                    )}
                  </View>
                );
              })
            )}
            <View style={{ height: 24 }} />
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fafafa' },
  volver: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  volverTexto: { color: '#F97316', fontSize: 16, marginLeft: 6, fontWeight: '600' },
  encabezado: { marginBottom: 12 },
  titulo: { fontSize: 26, fontWeight: '700', color: '#F97316' },
  error: { color: '#c0392b', marginVertical: 14 },
  vacio: { fontSize: 14, color: '#999', textAlign: 'center', marginTop: 30 },
  chip: { borderWidth: 1, borderColor: '#F97316', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#fff', marginRight: 8, height: 36 },
  chipActivo: { backgroundColor: '#F97316' },
  chipTexto: { color: '#F97316', fontWeight: '600', fontSize: 13 },
  card: {
    padding: 14, backgroundColor: '#fff', borderRadius: 14, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  badgeTexto: { color: '#fff', fontSize: 12, fontWeight: '600' },
  fecha: { fontSize: 13, color: '#888' },
  nombre: { fontSize: 16, fontWeight: '700' },
  descripcion: { fontSize: 14, color: '#555', marginTop: 4 },
  detalle: { fontSize: 13, color: '#888', marginTop: 6 },
  boton: { backgroundColor: '#F97316', borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: 6 },
  botonTexto: { color: '#fff', fontWeight: '700' },
  botonSecundario: { borderWidth: 1.5, borderColor: '#F97316', borderRadius: 12, paddingVertical: 11, alignItems: 'center', marginBottom: 10, backgroundColor: '#fff' },
  botonSecundarioTexto: { color: '#F97316', fontWeight: '700' },
});
