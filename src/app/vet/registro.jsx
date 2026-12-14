import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch, avisar, fechaISO } from '../../api';

const TIPOS = [
  ['vacuna', 'Vacuna'],
  ['consulta', 'Consulta'],
  ['tratamiento', 'Tratamiento'],
  ['desparasitacion', 'Desparasitación'],
  ['enfermedad', 'Enfermedad'],
];

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

function fechaValida(texto) {
  return FORMATO_FECHA.test(texto) && !Number.isNaN(new Date(`${texto}T00:00:00`).getTime());
}

export default function NuevoRegistroPacienteScreen() {
  const { duenoId, mascotaId } = useLocalSearchParams();
  const volverA = { pathname: '/vet/paciente', params: { duenoId, mascotaId } };
  const [tipo, setTipo] = useState('');
  const [nombre, setNombre] = useState('');
  const [fecha, setFecha] = useState(fechaISO(new Date()));
  const [vencimiento, setVencimiento] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  async function guardar() {
    setError(null);
    let problema = null;
    if (!tipo) problema = 'Elegí el tipo de registro.';
    else if (!nombre.trim()) problema = 'Escribí el nombre del registro (por ejemplo "Antirrábica").';
    else if (!fecha.trim()) problema = 'Indicá la fecha del registro.';
    else if (!fechaValida(fecha.trim())) problema = 'La fecha debe tener el formato AAAA-MM-DD (por ejemplo 2026-12-14).';
    else if (fecha.trim() > fechaISO(new Date())) problema = 'La fecha no puede ser futura.';
    else if (vencimiento.trim() && !fechaValida(vencimiento.trim())) problema = 'El próximo vencimiento debe tener el formato AAAA-MM-DD.';
    else if (vencimiento.trim() && vencimiento.trim() < fecha.trim()) problema = 'El próximo vencimiento no puede ser anterior a la fecha del registro.';
    if (problema) {
      setError(problema);
      avisar(problema);
      return;
    }

    setGuardando(true);
    try {
      await apiFetch(`/vet/pacientes/${duenoId}/${mascotaId}/historial`, {
        method: 'POST',
        body: JSON.stringify({
          tipo,
          nombre: nombre.trim(),
          fecha: fecha.trim(),
          proximo_vencimiento: vencimiento.trim() || null,
          descripcion: descripcion.trim(),
        }),
      });
      avisar('¡Registro agregado al historial!');
      (router.canGoBack() ? router.back() : router.replace(volverA));
    } catch (err) {
      setError(err.message);
      avisar(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.volver} onPress={() => (router.canGoBack() ? router.back() : router.replace(volverA))}>
          <Ionicons name="arrow-back" size={24} color="#F97316" />
          <Text style={styles.volverTexto}>Volver</Text>
        </TouchableOpacity>

        <Text style={styles.titulo}>Agregar registro al historial</Text>
        {error && <Text style={styles.error}>{error}</Text>}

        <Text style={styles.label}>Tipo</Text>
        <View style={styles.fila}>
          {TIPOS.map(([clave, texto]) => (
            <TouchableOpacity key={clave} style={[styles.chip, tipo === clave && styles.chipActivo]} onPress={() => setTipo(clave)}>
              <Text style={[styles.chipTexto, tipo === clave && { color: '#fff' }]}>{texto}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Nombre</Text>
        <TextInput style={styles.input} value={nombre} onChangeText={setNombre} placeholder="Ej.: Antirrábica, control anual..." maxLength={255} />

        <Text style={styles.label}>Fecha</Text>
        <TextInput style={styles.input} value={fecha} onChangeText={setFecha} placeholder="AAAA-MM-DD" autoCapitalize="none" />

        <Text style={styles.label}>Próximo vencimiento (opcional, para vacunas y desparasitaciones)</Text>
        <TextInput style={styles.input} value={vencimiento} onChangeText={setVencimiento} placeholder="AAAA-MM-DD" autoCapitalize="none" />

        <Text style={styles.label}>Descripción (opcional)</Text>
        <TextInput
          style={[styles.input, { height: 90, textAlignVertical: 'top' }]}
          value={descripcion}
          onChangeText={setDescripcion}
          placeholder="Detalles, dosis, indicaciones..."
          multiline
          maxLength={500}
        />

        <TouchableOpacity style={styles.boton} onPress={guardar} disabled={guardando}>
          {guardando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botonTexto}>Guardar registro</Text>}
        </TouchableOpacity>
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  volver: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  volverTexto: { color: '#F97316', fontSize: 16, marginLeft: 6, fontWeight: '600' },
  titulo: { fontSize: 24, fontWeight: '700', marginBottom: 8 },
  error: { color: '#c0392b', marginBottom: 8 },
  label: { fontSize: 13, color: '#888', marginBottom: 6, marginTop: 14, fontWeight: '600' },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#F97316', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#fff' },
  chipActivo: { backgroundColor: '#F97316' },
  chipTexto: { color: '#F97316', fontWeight: '600', fontSize: 14 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e5e5', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16 },
  boton: { backgroundColor: '#F97316', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 24 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
