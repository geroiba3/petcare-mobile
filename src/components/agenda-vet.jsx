import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useState, useCallback } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, router } from 'expo-router';
import { useRefrescar } from '../refrescar';
import { apiFetch, fechaLinda, fechaISO } from '../api';

const DIAS = { lunes: 'Lun', martes: 'Mar', miercoles: 'Mié', jueves: 'Jue', viernes: 'Vie', sabado: 'Sáb', domingo: 'Dom' };

/** Agenda del veterinario: turnos pendientes agrupados por día. */
export default function AgendaVet() {
  const [datos, setDatos] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargar = useCallback(async () => {
    try {
      setError(null);
      setDatos(await apiFetch('/vet/agenda'));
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

  const hoy = fechaISO(new Date());
  const turnos = datos?.turnos || [];
  const grupos = {};
  turnos.forEach((t) => {
    (grupos[t.fecha] = grupos[t.fecha] || []).push(t);
  });
  const fechas = Object.keys(grupos).sort();
  const horario = datos?.horario;

  return (
    <View style={styles.container}>
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>Mi agenda</Text>
        <View style={{ flexDirection: 'row', gap: 16 }}>
          <TouchableOpacity onPress={() => router.push('/vet/pacientes')} accessibilityLabel="Mis pacientes">
            <Ionicons name="folder-open-outline" size={28} color="#F97316" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/vet/agendar')} accessibilityLabel="Agendar turno para un paciente">
            <Ionicons name="add-circle" size={32} color="#F97316" />
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#F97316" style={{ marginTop: 40 }} />
      ) : error ? (
        <View>
          <Text style={styles.error}>No se pudo cargar la agenda: {error}</Text>
          <TouchableOpacity style={styles.boton} onPress={cargar}>
            <Text style={styles.botonTexto}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} refreshControl={refresco}>
          {!horario ? (
            <TouchableOpacity style={styles.aviso} onPress={() => router.push('/vet/horario')}>
              <Ionicons name="warning-outline" size={18} color="#B45309" />
              <Text style={styles.avisoTexto}>
                Todavía no cargaste tu horario de atención, así que los dueños no pueden sacar turnos con vos. Tocá acá para cargarlo.
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.horario} onPress={() => router.push('/vet/horario')}>
              <Ionicons name="time-outline" size={16} color="#888" />
              <Text style={styles.horarioTexto}>
                {(horario.dias || []).map((d) => DIAS[d] || d).join(', ')} · {horario.hora_inicio} a {horario.hora_fin} · turnos de {horario.duracion_min} min
              </Text>
              <Text style={styles.link}>Editar</Text>
            </TouchableOpacity>
          )}

          {fechas.length === 0 ? (
            <Text style={styles.vacio}>No tenés turnos pendientes.</Text>
          ) : (
            fechas.map((fecha) => (
              <View key={fecha}>
                <Text style={styles.dia}>
                  {fecha === hoy ? 'Hoy · ' : ''}{fechaLinda(fecha)}
                </Text>
                {grupos[fecha].map((t) => (
                  <View key={t.id} style={styles.card}>
                    <View style={styles.hora}>
                      <Text style={styles.horaTexto}>{t.hora}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.mascota}>{t.mascota_nombre}</Text>
                      <Text style={styles.detalle}>Dueño: {t.dueno_nombre}</Text>
                      {!!t.motivo && <Text style={styles.detalle}>Motivo: {t.motivo}</Text>}
                      {t.agendado_por_vet && <Text style={[styles.detalle, { color: '#F97316' }]}>Agendado por vos</Text>}
                    </View>
                    <TouchableOpacity style={styles.completar} onPress={() => router.push({ pathname: '/vet/completar', params: { id: t.id } })}>
                      <Text style={styles.completarTexto}>Atender</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ))
          )}
          <View style={{ height: 24 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 24, backgroundColor: '#fafafa' },
  encabezado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  titulo: { fontSize: 28, fontWeight: '700', color: '#F97316' },
  error: { color: '#c0392b', marginVertical: 14 },
  vacio: { fontSize: 14, color: '#999', textAlign: 'center', marginTop: 30 },
  aviso: { flexDirection: 'row', gap: 8, backgroundColor: '#FEF3C7', borderRadius: 12, padding: 12, marginBottom: 12 },
  avisoTexto: { flex: 1, color: '#92400E', fontSize: 13 },
  horario: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  horarioTexto: { flex: 1, fontSize: 12, color: '#888' },
  link: { color: '#F97316', fontWeight: '600', fontSize: 13 },
  dia: { fontSize: 15, fontWeight: '700', color: '#333', marginTop: 10, marginBottom: 8 },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, backgroundColor: '#fff', borderRadius: 14, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  hora: { backgroundColor: '#FDE9D7', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
  horaTexto: { color: '#C2540A', fontWeight: '700' },
  mascota: { fontSize: 16, fontWeight: '700' },
  detalle: { fontSize: 13, color: '#888', marginTop: 1 },
  completar: { backgroundColor: '#F97316', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  completarTexto: { color: '#fff', fontWeight: '700', fontSize: 13 },
  boton: { backgroundColor: '#F97316', borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: 6 },
  botonTexto: { color: '#fff', fontWeight: '700' },
});
