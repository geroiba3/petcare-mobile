import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Image, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRol } from '../../rol';

function Tarjeta({ icono, titulo, detalle, onPress }) {
  return (
    <TouchableOpacity style={styles.tarjeta} onPress={onPress}>
      <View style={styles.icono}>
        <Ionicons name={icono} size={30} color="#F97316" />
      </View>
      <Text style={styles.tarjetaTitulo}>{titulo}</Text>
      {!!detalle && <Text style={styles.tarjetaDetalle}>{detalle}</Text>}
    </TouchableOpacity>
  );
}

export default function InicioScreen() {
  const { cargando, rol, nombre, foto } = useRol();

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#F97316" />
      </View>
    );
  }

  const esVet = rol === 'vet';
  const esAdmin = rol === 'admin';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.saludo} activeOpacity={0.7} onPress={() => router.push('/perfil')}>
          {foto ? (
            <Image source={{ uri: foto }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarVacio]}>
              <Text style={styles.inicial}>{(nombre || '?').charAt(0).toUpperCase()}</Text>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.hola}>¡Hola{nombre ? `, ${nombre.split(' ')[0]}` : ''}!</Text>
            <Text style={styles.rol}>
              {esAdmin ? 'Administrador' : esVet ? 'Veterinario' : 'Dueño de mascota'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#bbb" />
        </TouchableOpacity>

        <Text style={styles.titulo}>Panel principal</Text>

        <View style={styles.grilla}>
          {!esVet && !esAdmin && (
            <>
              <Tarjeta icono="paw" titulo="Mis mascotas" onPress={() => router.push('/mascotas')} />
              <Tarjeta icono="calendar" titulo="Turnos" onPress={() => router.push('/turnos')} />
            </>
          )}
          {esVet && (
            <>
              <Tarjeta icono="calendar" titulo="Agenda" detalle="Turnos pendientes" onPress={() => router.push('/turnos')} />
              <Tarjeta icono="folder-open" titulo="Mis pacientes" detalle="Historial" onPress={() => router.push('/vet/pacientes')} />
              <Tarjeta icono="time" titulo="Mi horario" detalle="Días y horas de atención" onPress={() => router.push('/vet/horario')} />
            </>
          )}
          {esAdmin && (
            <>
              <Tarjeta icono="shield-checkmark" titulo="Panel admin" detalle="Resumen" onPress={() => router.push('/admin')} />
              <Tarjeta icono="people" titulo="Usuarios" detalle="Roles y estado" onPress={() => router.push('/admin/usuarios')} />
              <Tarjeta icono="business" titulo="Veterinarias" detalle="Agregar y editar" onPress={() => router.push('/admin/veterinarias')} />
            </>
          )}
          {!esAdmin && <Tarjeta icono="location" titulo="Veterinarias" onPress={() => router.push('/veterinarias')} />}
          <Tarjeta
            icono="chatbubbles"
            titulo="Foro"
            onPress={() => router.push('/foro')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fafafa' },
  centrado: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  saludo: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  avatar: { width: 54, height: 54, borderRadius: 27 },
  avatarVacio: { backgroundColor: '#FDE9D7', alignItems: 'center', justifyContent: 'center' },
  inicial: { fontSize: 24, fontWeight: '700', color: '#F97316' },
  hola: { fontSize: 20, fontWeight: '700', color: '#222' },
  rol: { fontSize: 13, color: '#888', marginTop: 2 },
  titulo: { fontSize: 28, fontWeight: '700', color: '#F97316', marginBottom: 14 },
  grilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tarjeta: {
    width: '47.5%', backgroundColor: '#fff', borderRadius: 16, paddingVertical: 22, paddingHorizontal: 10, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  icono: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#FDE9D7', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  tarjetaTitulo: { fontSize: 15, fontWeight: '700', color: '#222', textAlign: 'center' },
  tarjetaDetalle: { fontSize: 12, color: '#888', marginTop: 3, textAlign: 'center' },
});
