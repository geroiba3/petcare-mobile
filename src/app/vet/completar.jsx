import { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch, avisar, fechaISO, fechaLinda } from '../../api';

const TIPOS = [
  ['consulta', 'Consulta general'],
  ['vacuna', 'Vacuna'],
  ['enfermedad', 'Enfermedad'],
  ['tratamiento', 'Tratamiento'],
  ['desparasitacion', 'Desparasitación'],
];

export default function CompletarTurnoScreen() {
  const { id } = useLocalSearchParams();
  const [turno, setTurno] = useState(null);
  const [tipo, setTipo] = useState('');
  const [diagnostico, setDiagnostico] = useState('');
  const [vencimiento, setVencimiento] = useState('');
  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiFetch(`/vet/turnos/${id}`)
      .then(setTurno)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function guardar() {
    let problema = null;
    const v = vencimiento.trim();
    if (!tipo) problema = 'Elegí el tipo de consulta.';
    else if (!diagnostico.trim()) problema = 'Escribí el diagnóstico o las notas de la consulta.';
    else if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) problema = 'El próximo vencimiento debe tener el formato AAAA-MM-DD.';
    else if (v && v <= fechaISO(new Date())) problema = 'El próximo vencimiento tiene que ser posterior a hoy.';
    if (problema) {
      avisar(problema);
      return;
    }

    setGuardando(true);
    try {
      await apiFetch(`/vet/turnos/${id}/completar`, {
        method: 'POST',
        body: JSON.stringify({ tipo, diagnostico: diagnostico.trim(), proximo_vencimiento: v || null }),
      });
      avisar('Consulta guardada en el historial.');
      (router.canGoBack() ? router.back() : router.replace('/turnos'));
    } catch (err) {
      avisar(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.volver} onPress={() => (router.canGoBack() ? router.back() : router.replace('/turnos'))}>
          <Ionicons name="arrow-back" size={24} color="#F97316" />
          <Text style={styles.volverTexto}>Volver</Text>
        </TouchableOpacity>
        <Text style={styles.titulo}>Atender turno</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#F97316" style={{ marginTop: 30 }} />
        ) : error ? (
          <Text style={styles.error}>{error}</Text>
        ) : (
          <>
            <View style={styles.resumen}>
              {turno.foto ? (
                <Image source={{ uri: turno.foto }} style={styles.foto} />
              ) : (
                <View style={[styles.foto, styles.fotoVacia]}>
                  <Ionicons name="paw" size={26} color="#F97316" />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.mascota}>{turno.mascota_nombre}</Text>
                <Text style={styles.detalle}>{[turno.especie, turno.raza].filter(Boolean).join(' · ')}</Text>
                <Text style={styles.detalle}>Dueño: {turno.dueno_nombre}</Text>
                <Text style={styles.detalle}>{fechaLinda(turno.fecha)} · {turno.hora}</Text>
                {!!turno.motivo && <Text style={styles.detalle}>Motivo: {turno.motivo}</Text>}
              </View>
            </View>

            <Text style={styles.label}>Tipo de consulta</Text>
            <View style={styles.fila}>
              {TIPOS.map(([clave, texto]) => (
                <TouchableOpacity key={clave} style={[styles.chip, tipo === clave && styles.chipActivo]} onPress={() => setTipo(clave)}>
                  <Text style={[styles.chipTexto, tipo === clave && { color: '#fff' }]}>{texto}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Diagnóstico / notas ({diagnostico.length}/500)</Text>
            <TextInput
              style={[styles.input, { height: 110, textAlignVertical: 'top' }]}
              value={diagnostico}
              onChangeText={setDiagnostico}
              placeholder="Diagnóstico, tratamiento aplicado, observaciones..."
              multiline
              maxLength={500}
            />

            <Text style={styles.label}>Próximo vencimiento (opcional, para vacunas y desparasitaciones)</Text>
            <TextInput style={styles.input} value={vencimiento} onChangeText={setVencimiento} placeholder="AAAA-MM-DD" autoCapitalize="none" />

            <TouchableOpacity style={styles.boton} onPress={guardar} disabled={guardando}>
              {guardando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botonTexto}>Guardar y completar turno</Text>}
            </TouchableOpacity>
          </>
        )}
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  volver: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  volverTexto: { color: '#F97316', fontSize: 16, marginLeft: 6, fontWeight: '600' },
  titulo: { fontSize: 24, fontWeight: '700', marginBottom: 12 },
  error: { color: '#c0392b', marginTop: 20 },
  resumen: { flexDirection: 'row', gap: 12, backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 6 },
  foto: { width: 64, height: 64, borderRadius: 32 },
  fotoVacia: { backgroundColor: '#FDE9D7', alignItems: 'center', justifyContent: 'center' },
  mascota: { fontSize: 18, fontWeight: '700' },
  detalle: { fontSize: 13, color: '#888', marginTop: 1 },
  label: { fontSize: 13, color: '#888', marginBottom: 6, marginTop: 16, fontWeight: '600' },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#F97316', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#fff' },
  chipActivo: { backgroundColor: '#F97316' },
  chipTexto: { color: '#F97316', fontWeight: '600', fontSize: 14 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e5e5', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16 },
  boton: { backgroundColor: '#F97316', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 24 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
