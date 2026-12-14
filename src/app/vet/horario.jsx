import { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch, avisar } from '../../api';

const DIAS = [
  ['lunes', 'Lun'], ['martes', 'Mar'], ['miercoles', 'Mié'], ['jueves', 'Jue'],
  ['viernes', 'Vie'], ['sabado', 'Sáb'], ['domingo', 'Dom'],
];
const DURACIONES = [15, 20, 30, 45, 60];
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

export default function HorarioScreen() {
  const [dias, setDias] = useState([]);
  const [desde, setDesde] = useState('09:00');
  const [hasta, setHasta] = useState('18:00');
  const [duracion, setDuracion] = useState(30);
  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    apiFetch('/vet/horario')
      .then((h) => {
        if (h) {
          setDias(h.dias || []);
          setDesde(h.hora_inicio || '09:00');
          setHasta(h.hora_fin || '18:00');
          setDuracion(Number(h.duracion_min) || 30);
        }
      })
      .catch((e) => avisar(e.message))
      .finally(() => setLoading(false));
  }, []);

  function alternarDia(d) {
    setDias((actuales) => (actuales.includes(d) ? actuales.filter((x) => x !== d) : [...actuales, d]));
  }

  async function guardar() {
    let problema = null;
    if (dias.length === 0) problema = 'Marcá al menos un día de atención.';
    else if (!HORA.test(desde.trim())) problema = 'La hora "Desde" debe tener el formato HH:MM (por ejemplo 09:00).';
    else if (!HORA.test(hasta.trim())) problema = 'La hora "Hasta" debe tener el formato HH:MM (por ejemplo 18:00).';
    else if (hasta.trim() <= desde.trim()) problema = 'La hora "Hasta" tiene que ser posterior a la hora "Desde".';
    if (problema) {
      avisar(problema);
      return;
    }

    setGuardando(true);
    try {
      await apiFetch('/vet/horario', {
        method: 'PUT',
        body: JSON.stringify({ dias, hora_inicio: desde.trim(), hora_fin: hasta.trim(), duracion_min: duracion }),
      });
      avisar('¡Horario actualizado!');
      (router.canGoBack() ? router.back() : router.replace('/inicio'));
    } catch (err) {
      avisar(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.volver} onPress={() => (router.canGoBack() ? router.back() : router.replace('/inicio'))}>
          <Ionicons name="arrow-back" size={24} color="#F97316" />
          <Text style={styles.volverTexto}>Volver</Text>
        </TouchableOpacity>
        <Text style={styles.titulo}>Mi horario de atención</Text>
        <Text style={styles.ayuda}>Los dueños solo pueden sacar turnos en los días y horarios que cargues acá.</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#F97316" style={{ marginTop: 30 }} />
        ) : (
          <>
            <Text style={styles.label}>Días de atención</Text>
            <View style={styles.fila}>
              {DIAS.map(([clave, texto]) => (
                <TouchableOpacity key={clave} style={[styles.chip, dias.includes(clave) && styles.chipActivo]} onPress={() => alternarDia(clave)}>
                  <Text style={[styles.chipTexto, dias.includes(clave) && { color: '#fff' }]}>{texto}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.horas}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Desde</Text>
                <TextInput style={styles.input} value={desde} onChangeText={setDesde} placeholder="09:00" autoCapitalize="none" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Hasta</Text>
                <TextInput style={styles.input} value={hasta} onChangeText={setHasta} placeholder="18:00" autoCapitalize="none" />
              </View>
            </View>

            <Text style={styles.label}>Duración de cada turno</Text>
            <View style={styles.fila}>
              {DURACIONES.map((d) => (
                <TouchableOpacity key={d} style={[styles.chip, duracion === d && styles.chipActivo]} onPress={() => setDuracion(d)}>
                  <Text style={[styles.chipTexto, duracion === d && { color: '#fff' }]}>{d} min</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.boton} onPress={guardar} disabled={guardando}>
              {guardando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botonTexto}>Guardar horario</Text>}
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  volver: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  volverTexto: { color: '#F97316', fontSize: 16, marginLeft: 6, fontWeight: '600' },
  titulo: { fontSize: 24, fontWeight: '700', marginBottom: 4 },
  ayuda: { fontSize: 13, color: '#888', marginBottom: 8 },
  label: { fontSize: 13, color: '#888', marginBottom: 6, marginTop: 16, fontWeight: '600' },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  horas: { flexDirection: 'row', gap: 12 },
  chip: { borderWidth: 1, borderColor: '#F97316', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#fff' },
  chipActivo: { backgroundColor: '#F97316' },
  chipTexto: { color: '#F97316', fontWeight: '600', fontSize: 14 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e5e5', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16 },
  boton: { backgroundColor: '#F97316', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 28 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
