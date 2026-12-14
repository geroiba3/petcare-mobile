import { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { apiFetch } from '../../api';

function Dato({ numero, texto }) {
  return (
    <View style={styles.dato}>
      <Text style={styles.numero}>{numero}</Text>
      <Text style={styles.datoTexto}>{texto}</Text>
    </View>
  );
}

export default function AdminScreen() {
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState(null);

  useFocusEffect(
    useCallback(() => {
      apiFetch('/admin/resumen').then(setResumen).catch((e) => setError(e.message));
    }, [])
  );

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.volver} onPress={() => (router.canGoBack() ? router.back() : router.replace('/inicio'))}>
        <Ionicons name="arrow-back" size={24} color="#F97316" />
        <Text style={styles.volverTexto}>Volver</Text>
      </TouchableOpacity>
      <Text style={styles.titulo}>Panel de administración</Text>

      <ScrollView showsVerticalScrollIndicator={false}>
        {error ? (
          <Text style={styles.error}>No se pudo cargar el resumen: {error}</Text>
        ) : !resumen ? (
          <ActivityIndicator size="large" color="#F97316" style={{ marginTop: 30 }} />
        ) : (
          <View style={styles.datos}>
            <Dato numero={resumen.duenos} texto="Dueños" />
            <Dato numero={resumen.veterinarios} texto="Veterinarios" />
            <Dato numero={resumen.veterinarias} texto="Veterinarias" />
            <Dato numero={resumen.admins} texto="Administradores" />
          </View>
        )}

        <TouchableOpacity style={styles.opcion} onPress={() => router.push('/admin/usuarios')}>
          <Ionicons name="people" size={26} color="#F97316" />
          <View style={{ flex: 1 }}>
            <Text style={styles.opcionTitulo}>Usuarios</Text>
            <Text style={styles.opcionDetalle}>Roles, activar o desactivar y asignar veterinaria</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#bbb" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.opcion} onPress={() => router.push('/admin/veterinarias')}>
          <Ionicons name="business" size={26} color="#F97316" />
          <View style={{ flex: 1 }}>
            <Text style={styles.opcionTitulo}>Veterinarias</Text>
            <Text style={styles.opcionDetalle}>Agregar, editar y eliminar</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#bbb" />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fafafa' },
  volver: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  volverTexto: { color: '#F97316', fontSize: 16, marginLeft: 6, fontWeight: '600' },
  titulo: { fontSize: 26, fontWeight: '700', color: '#F97316', marginBottom: 14 },
  error: { color: '#c0392b', marginBottom: 14 },
  datos: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 18 },
  dato: { width: '47.5%', backgroundColor: '#fff', borderRadius: 14, padding: 14, alignItems: 'center' },
  numero: { fontSize: 28, fontWeight: '700', color: '#F97316' },
  datoTexto: { fontSize: 13, color: '#888', marginTop: 2 },
  opcion: {
    flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  opcionTitulo: { fontSize: 16, fontWeight: '700' },
  opcionDetalle: { fontSize: 13, color: '#888', marginTop: 2 },
});
