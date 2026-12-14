import { useEffect, useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { apiFetch, avisar, confirmar } from '../../api';

const ROLES = [['user', 'Dueño'], ['vet', 'Veterinario'], ['admin', 'Admin']];
const NOMBRE_ROL = { user: 'Dueño', vet: 'Veterinario', admin: 'Admin' };

export default function AdminUsuariosScreen() {
  const [usuarios, setUsuarios] = useState([]);
  const [veterinarias, setVeterinarias] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [abierto, setAbierto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargar = useCallback(async (q) => {
    try {
      setError(null);
      setUsuarios(await apiFetch(`/admin/usuarios?q=${encodeURIComponent((q || '').trim())}`));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    apiFetch('/veterinarias').then(setVeterinarias).catch(() => {});
  }, []);

  useEffect(() => {
    const espera = setTimeout(() => cargar(busqueda), 350);
    return () => clearTimeout(espera);
  }, [busqueda, cargar]);

  async function accion(ruta, metodo, cuerpo) {
    try {
      const r = await apiFetch(ruta, { method: metodo, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
      if (r?.message) avisar(r.message);
      await cargar(busqueda);
    } catch (e) {
      avisar(e.message);
    }
  }

  function cambiarRol(u, role) {
    if (u.role === role) return;
    confirmar(`¿Cambiar el rol de ${u.name} a ${NOMBRE_ROL[role]}?`, () => accion(`/admin/usuarios/${u.id}/rol`, 'PUT', { role }));
  }

  function alternarActivo(u) {
    confirmar(
      u.activo ? `¿Desactivar a ${u.name}? También se desactivan sus mascotas.` : `¿Activar a ${u.name}? También se activan sus mascotas.`,
      () => accion(`/admin/usuarios/${u.id}/activo`, 'PUT')
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.volver} onPress={() => (router.canGoBack() ? router.back() : router.replace('/admin'))}>
        <Ionicons name="arrow-back" size={24} color="#F97316" />
        <Text style={styles.volverTexto}>Volver</Text>
      </TouchableOpacity>
      <Text style={styles.titulo}>Usuarios</Text>

      <View style={styles.buscador}>
        <Ionicons name="search" size={18} color="#999" />
        <TextInput style={styles.buscadorInput} placeholder="Buscar por nombre o email" value={busqueda} onChangeText={setBusqueda} autoCapitalize="none" />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#F97316" style={{ marginTop: 30 }} />
      ) : error ? (
        <Text style={styles.error}>No se pudo cargar: {error}</Text>
      ) : (
        <FlatList
          data={usuarios}
          keyExtractor={(u) => u.id}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<Text style={styles.vacio}>No hay usuarios con ese criterio.</Text>}
          renderItem={({ item: u }) => {
            const expandido = abierto === u.id;
            const veterinariaActual = veterinarias.find((v) => v.id === u.veterinaria_id);
            return (
              <View style={[styles.card, !u.activo && { opacity: 0.6 }]}>
                <TouchableOpacity onPress={() => setAbierto(expandido ? null : u.id)} style={styles.cardTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.nombre}>{u.name}</Text>
                    <Text style={styles.email}>{u.email}</Text>
                    {u.role === 'vet' && (
                      <Text style={styles.email}>{veterinariaActual ? `Veterinaria: ${veterinariaActual.nombre}` : 'Sin veterinaria asignada'}</Text>
                    )}
                  </View>
                  <View style={[styles.badge, u.role === 'admin' ? styles.badgeAdmin : u.role === 'vet' ? styles.badgeVet : styles.badgeUser]}>
                    <Text style={styles.badgeTexto}>{u.activo ? NOMBRE_ROL[u.role] : 'Inactivo'}</Text>
                  </View>
                </TouchableOpacity>

                {expandido && (
                  <View style={styles.detalle}>
                    <Text style={styles.label}>Rol</Text>
                    <View style={styles.fila}>
                      {ROLES.map(([clave, texto]) => (
                        <TouchableOpacity key={clave} style={[styles.chip, u.role === clave && styles.chipActivo]} onPress={() => cambiarRol(u, clave)}>
                          <Text style={[styles.chipTexto, u.role === clave && { color: '#fff' }]}>{texto}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    {u.role === 'vet' && (
                      <>
                        <Text style={styles.label}>Veterinaria</Text>
                        <View style={styles.fila}>
                          <TouchableOpacity style={[styles.chip, !u.veterinaria_id && styles.chipActivo]} onPress={() => accion(`/admin/usuarios/${u.id}/veterinaria`, 'PUT', { veterinaria_id: null })}>
                            <Text style={[styles.chipTexto, !u.veterinaria_id && { color: '#fff' }]}>Sin asignar</Text>
                          </TouchableOpacity>
                          {veterinarias.map((v) => (
                            <TouchableOpacity key={v.id} style={[styles.chip, u.veterinaria_id === v.id && styles.chipActivo]} onPress={() => accion(`/admin/usuarios/${u.id}/veterinaria`, 'PUT', { veterinaria_id: v.id })}>
                              <Text style={[styles.chipTexto, u.veterinaria_id === v.id && { color: '#fff' }]}>{v.nombre}</Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </>
                    )}

                    <TouchableOpacity style={[styles.botonEstado, u.activo ? styles.botonDesactivar : styles.botonActivar]} onPress={() => alternarActivo(u)}>
                      <Text style={[styles.botonEstadoTexto, { color: u.activo ? '#c0392b' : '#15803D' }]}>
                        {u.activo ? 'Desactivar usuario' : 'Activar usuario'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fafafa' },
  volver: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  volverTexto: { color: '#F97316', fontSize: 16, marginLeft: 6, fontWeight: '600' },
  titulo: { fontSize: 26, fontWeight: '700', color: '#F97316', marginBottom: 12 },
  buscador: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#eee', paddingHorizontal: 12, marginBottom: 14 },
  buscadorInput: { flex: 1, paddingVertical: 12, fontSize: 14 },
  vacio: { fontSize: 14, color: '#999', textAlign: 'center', marginTop: 30 },
  error: { color: '#c0392b', marginTop: 20 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nombre: { fontSize: 16, fontWeight: '700' },
  email: { fontSize: 13, color: '#888', marginTop: 1 },
  badge: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
  badgeUser: { backgroundColor: '#E5E7EB' },
  badgeVet: { backgroundColor: '#DBEAFE' },
  badgeAdmin: { backgroundColor: '#FDE9D7' },
  badgeTexto: { fontSize: 12, fontWeight: '600', color: '#333' },
  detalle: { marginTop: 12, borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 10 },
  label: { fontSize: 13, color: '#888', fontWeight: '600', marginTop: 8, marginBottom: 6 },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#F97316', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#fff' },
  chipActivo: { backgroundColor: '#F97316' },
  chipTexto: { color: '#F97316', fontWeight: '600', fontSize: 13 },
  botonEstado: { borderWidth: 1.5, borderRadius: 10, paddingVertical: 10, alignItems: 'center', marginTop: 14 },
  botonDesactivar: { borderColor: '#c0392b' },
  botonActivar: { borderColor: '#15803D' },
  botonEstadoTexto: { fontWeight: '700' },
});
