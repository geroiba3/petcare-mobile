import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Linking } from 'react-native';
import { useState, useCallback } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, router } from 'expo-router';
import { apiFetch, confirmar, avisar, fechaLinda, urlMapa } from '../../api';
import { useRol } from '../../rol';
import AgendaVet from '../../components/agenda-vet';
import { useRefrescar } from '../../refrescar';

function esProximo(t) {
  if (t.estado !== 'pendiente') return false;
  return new Date(`${t.fecha}T${t.hora}:00`) >= new Date();
}

function Tarjeta({ turno, proximo, onCancelar, onReprogramar }) {
  const atendido = turno.estado === 'completado';
  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <Text style={styles.nombre}>{turno.mascota_nombre}</Text>
        <View style={[styles.badge, atendido ? styles.badgeOk : proximo ? styles.badgePend : styles.badgeGris]}>
          <Text style={styles.badgeTexto}>{atendido ? 'Atendido' : proximo ? 'Pendiente' : 'Vencido'}</Text>
        </View>
      </View>
      <Text style={styles.fecha}>{fechaLinda(turno.fecha)} · {turno.hora}</Text>
      {!!turno.motivo && <Text style={styles.detalle}>Motivo: {turno.motivo}</Text>}
      <Text style={styles.vet}>{turno.veterinaria_nombre}</Text>
      {!!turno.veterinaria_direccion && (
        <Text style={styles.detalle}>
          <Ionicons name="location-outline" size={13} color="#888" /> {turno.veterinaria_direccion}
        </Text>
      )}
      {!!turno.veterinaria_telefono && (
        <Text style={styles.detalle}>
          <Ionicons name="call-outline" size={13} color="#888" /> {turno.veterinaria_telefono}
        </Text>
      )}

      <View style={styles.acciones}>
        {!!turno.veterinaria_direccion && (
          <TouchableOpacity
            style={styles.botonChico}
            onPress={() => Linking.openURL(urlMapa({
              lat: turno.veterinaria_lat,
              lng: turno.veterinaria_lng,
              direccion: turno.veterinaria_direccion,
              nombre: turno.veterinaria_nombre,
            }))}
          >
            <Ionicons name="navigate-outline" size={15} color="#F97316" />
            <Text style={styles.botonChicoTexto}>Cómo llegar</Text>
          </TouchableOpacity>
        )}
        {proximo && (
          <TouchableOpacity style={styles.botonChico} onPress={() => onReprogramar(turno)}>
            <Ionicons name="calendar-outline" size={15} color="#F97316" />
            <Text style={styles.botonChicoTexto}>Reprogramar</Text>
          </TouchableOpacity>
        )}
        {proximo && (
          <TouchableOpacity style={[styles.botonChico, styles.botonCancelar]} onPress={() => onCancelar(turno)}>
            <Ionicons name="close-circle-outline" size={15} color="#c0392b" />
            <Text style={[styles.botonChicoTexto, { color: '#c0392b' }]}>Cancelar</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function TurnosDueno() {
  const [turnos, setTurnos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargar = useCallback(async () => {
    try {
      setError(null);
      setTurnos(await apiFetch('/turnos'));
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

  const refresco = useRefrescar(cargar);

  function reprogramar(turno) {
    router.push({
      pathname: '/turno/nuevo',
      params: {
        reprogramar: turno.id,
        mascota_id: turno.mascota_id || '',
        veterinaria_id: turno.veterinaria_id || '',
        vet_id: turno.vet_id || '',
        motivo: turno.motivo || '',
      },
    });
  }

  function cancelar(turno) {
    confirmar(`¿Cancelar el turno de ${turno.mascota_nombre} del ${fechaLinda(turno.fecha)} a las ${turno.hora}?`, async () => {
      try {
        await apiFetch(`/turnos/${turno.id}`, { method: 'DELETE' });
        await cargar();
      } catch (err) {
        avisar(err.message);
      }
    });
  }

  const proximos = turnos.filter(esProximo);
  const anteriores = turnos.filter((t) => !esProximo(t)).reverse();

  return (
    <View style={styles.container}>
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>Mis Turnos</Text>
        <TouchableOpacity onPress={() => router.push('/turno/nuevo')} accessibilityLabel="Sacar turno">
          <Ionicons name="add-circle" size={32} color="#F97316" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#F97316" style={{ marginTop: 40 }} />
      ) : error ? (
        <View>
          <Text style={styles.error}>No se pudieron cargar los turnos: {error}</Text>
          <TouchableOpacity style={styles.boton} onPress={cargar}>
            <Text style={styles.botonTexto}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} refreshControl={refresco}>
          <Text style={styles.seccion}>Próximos turnos</Text>
          {proximos.length === 0 ? (
            <View>
              <Text style={styles.vacio}>No tenés turnos próximos.</Text>
              <TouchableOpacity style={styles.boton} onPress={() => router.push('/turno/nuevo')}>
                <Text style={styles.botonTexto}>Sacar un turno</Text>
              </TouchableOpacity>
            </View>
          ) : (
            proximos.map((t) => <Tarjeta key={t.id} turno={t} proximo onCancelar={cancelar} onReprogramar={reprogramar} />)
          )}

          <Text style={styles.seccion}>Turnos anteriores</Text>
          {anteriores.length === 0 ? (
            <Text style={styles.vacio}>Todavía no tenés turnos anteriores.</Text>
          ) : (
            anteriores.map((t) => <Tarjeta key={t.id} turno={t} proximo={false} onCancelar={cancelar} onReprogramar={reprogramar} />)
          )}
          <View style={{ height: 24 }} />
        </ScrollView>
      )}
    </View>
  );
}

export default function TurnosScreen() {
  const { cargando, rol } = useRol();
  if (cargando) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#F97316" />
      </View>
    );
  }
  return rol === 'vet' ? <AgendaVet /> : <TurnosDueno />;
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fafafa' },
  encabezado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  titulo: { fontSize: 28, fontWeight: '700', color: '#F97316' },
  seccion: { fontSize: 16, fontWeight: '700', color: '#333', marginTop: 8, marginBottom: 10 },
  vacio: { fontSize: 14, color: '#999', textAlign: 'center', marginVertical: 14 },
  error: { color: '#c0392b', marginVertical: 14 },
  card: {
    padding: 14,
    backgroundColor: '#fff',
    borderRadius: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nombre: { fontSize: 17, fontWeight: '700' },
  fecha: { fontSize: 15, fontWeight: '600', color: '#333', marginTop: 4 },
  vet: { fontSize: 14, fontWeight: '600', color: '#555', marginTop: 6 },
  detalle: { fontSize: 13, color: '#888', marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  badgePend: { backgroundColor: '#FDE9D7' },
  badgeOk: { backgroundColor: '#DDF3E4' },
  badgeGris: { backgroundColor: '#ECECEC' },
  badgeTexto: { fontSize: 12, fontWeight: '600', color: '#444' },
  acciones: { flexDirection: 'row', gap: 10, marginTop: 12 },
  botonChico: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderWidth: 1, borderColor: '#F97316', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6,
  },
  botonCancelar: { borderColor: '#c0392b' },
  botonChicoTexto: { fontSize: 13, fontWeight: '600', color: '#F97316' },
  boton: { backgroundColor: '#F97316', borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: 6 },
  botonTexto: { color: '#fff', fontWeight: '700' },
});
