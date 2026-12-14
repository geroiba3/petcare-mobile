import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signOut } from 'firebase/auth';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { auth } from '../../firebaseConfig';
import { apiFetch } from '../../api';

const ROLES = { user: 'Dueño de mascota', vet: 'Veterinario', admin: 'Administrador' };

export default function PerfilScreen() {
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargar = useCallback(async () => {
    try {
      setError(null);
      setUsuario(await apiFetch('/perfil'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  async function handleLogout() {
    await signOut(auth);
    router.replace('/');
  }

  if (loading) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#F97316" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.titulo}>Mi Perfil</Text>

      {error && (
        <View>
          <Text style={styles.error}>No se pudo cargar el perfil: {error}</Text>
          <TouchableOpacity style={styles.botonPrimario} onPress={cargar}>
            <Text style={styles.botonPrimarioTexto}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      )}

      {usuario && (
        <View style={styles.card}>
          {usuario.foto ? (
            <Image source={{ uri: usuario.foto }} style={styles.foto} />
          ) : (
            <View style={[styles.foto, styles.fotoVacia]}>
              <Text style={styles.inicial}>{(usuario.name || '?').charAt(0).toUpperCase()}</Text>
            </View>
          )}
          <Text style={styles.nombre}>{usuario.name}</Text>
          <Text style={styles.email}>{usuario.email}</Text>
          <View style={styles.rol}>
            <Text style={styles.rolTexto}>{ROLES[usuario.role] || usuario.role}</Text>
          </View>
        </View>
      )}

      {usuario && (
        <>
          <TouchableOpacity style={styles.botonPrimario} onPress={() => router.push('/cuenta/editar')}>
            <Ionicons name="create-outline" size={18} color="#fff" />
            <Text style={styles.botonPrimarioTexto}>Editar perfil</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.botonSecundario} onPress={() => router.push('/cuenta/password')}>
            <Ionicons name="lock-closed-outline" size={18} color="#F97316" />
            <Text style={styles.botonSecundarioTexto}>Cambiar contraseña</Text>
          </TouchableOpacity>
        </>
      )}

      <TouchableOpacity style={styles.boton} onPress={handleLogout}>
        <Text style={styles.botonTexto}>Cerrar sesión</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fafafa' },
  centrado: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  titulo: { fontSize: 28, fontWeight: '700', marginBottom: 20, color: '#F97316' },
  error: { color: '#c0392b', marginBottom: 12 },
  card: {
    backgroundColor: '#fff', borderRadius: 14, padding: 20, alignItems: 'center', marginBottom: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  foto: { width: 96, height: 96, borderRadius: 48, marginBottom: 14 },
  fotoVacia: { backgroundColor: '#FDE9D7', alignItems: 'center', justifyContent: 'center' },
  inicial: { fontSize: 40, fontWeight: '700', color: '#F97316' },
  nombre: { fontSize: 18, fontWeight: '700' },
  email: { fontSize: 14, color: '#888', marginTop: 4 },
  rol: { backgroundColor: '#FDE9D7', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 3, marginTop: 10 },
  rolTexto: { color: '#C2540A', fontSize: 12, fontWeight: '600' },
  botonPrimario: {
    flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center',
    backgroundColor: '#F97316', borderRadius: 12, padding: 14, marginBottom: 10,
  },
  botonPrimarioTexto: { color: '#fff', fontWeight: '700', fontSize: 15 },
  botonSecundario: {
    flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#F97316', borderRadius: 12, padding: 14, marginBottom: 10, backgroundColor: '#fff',
  },
  botonSecundarioTexto: { color: '#F97316', fontWeight: '700', fontSize: 15 },
  boton: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#c0392b', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 6 },
  botonTexto: { color: '#c0392b', fontWeight: '700', fontSize: 15 },
});
