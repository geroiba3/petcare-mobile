import { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { auth } from '../../firebaseConfig';
import { apiFetch, avisar, fechaISO, nombreDia, diaCorto, fechaLinda } from '../../api';

export default function AgendarParaPacienteScreen() {
  const [horario, setHorario] = useState(undefined); // undefined = cargando, null = sin horario
  const [busqueda, setBusqueda] = useState('');
  const [resultados, setResultados] = useState([]);
  const [buscando, setBuscando] = useState(false);
  const [paciente, setPaciente] = useState(null);
  const [fecha, setFecha] = useState(null);
  const [hora, setHora] = useState(null);
  const [horarios, setHorarios] = useState([]);
  const [cargandoHoras, setCargandoHoras] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    apiFetch('/vet/horario').then(setHorario).catch((e) => { avisar(e.message); setHorario(null); });
  }, []);

  useEffect(() => {
    const q = busqueda.trim();
    if (paciente || q.length < 2) {
      setResultados([]);
      return;
    }
    let activo = true;
    setBuscando(true);
    const espera = setTimeout(() => {
      apiFetch(`/vet/mascotas?q=${encodeURIComponent(q)}`)
        .then((r) => activo && setResultados(r))
        .catch((e) => activo && avisar(e.message))
        .finally(() => activo && setBuscando(false));
    }, 350);
    return () => { activo = false; clearTimeout(espera); };
  }, [busqueda, paciente]);

  const dias = useMemo(() => {
    const base = new Date();
    return Array.from({ length: 21 }, (_, i) => new Date(base.getFullYear(), base.getMonth(), base.getDate() + i));
  }, []);

  useEffect(() => {
    setHora(null);
    setHorarios([]);
    if (!fecha) return;
    let activo = true;
    setCargandoHoras(true);
    apiFetch(`/turnos/disponibilidad?vet_id=${encodeURIComponent(auth.currentUser.uid)}&fecha=${fecha}`)
      .then((h) => {
        if (!activo) return;
        setHorarios(h);
        if (h.length === 0) avisar('No hay horarios disponibles para ese día. Probá con otro.');
      })
      .catch((e) => activo && avisar(e.message))
      .finally(() => activo && setCargandoHoras(false));
    return () => { activo = false; };
  }, [fecha]);

  async function confirmar() {
    const falta = [];
    if (!paciente) falta.push('el paciente');
    if (!fecha) falta.push('el día');
    if (!hora) falta.push('el horario');
    if (!motivo.trim()) falta.push('el motivo');
    if (falta.length) {
      avisar(`Para agendar el turno falta elegir: ${falta.join(', ')}.`);
      return;
    }
    setEnviando(true);
    try {
      await apiFetch('/vet/turnos', {
        method: 'POST',
        body: JSON.stringify({ dueno_id: paciente.usuario_id, mascota_id: paciente.mascota_id, fecha, hora, motivo: motivo.trim() }),
      });
      avisar('¡Turno agendado! Lo ves en tu agenda y el dueño recibe un correo de confirmación.');
      (router.canGoBack() ? router.back() : router.replace('/turnos'));
    } catch (err) {
      avisar(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.volver} onPress={() => (router.canGoBack() ? router.back() : router.replace('/turnos'))}>
          <Ionicons name="arrow-back" size={24} color="#F97316" />
          <Text style={styles.volverTexto}>Volver</Text>
        </TouchableOpacity>
        <Text style={styles.titulo}>Agendar turno para un paciente</Text>

        {horario === undefined ? (
          <ActivityIndicator size="large" color="#F97316" style={{ marginTop: 30 }} />
        ) : horario === null ? (
          <View style={styles.aviso}>
            <Text style={styles.avisoTexto}>Para agendar turnos primero tenés que cargar tu horario de atención.</Text>
            <TouchableOpacity style={styles.boton} onPress={() => router.replace('/vet/horario')}>
              <Text style={styles.botonTexto}>Cargar mi horario</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Text style={styles.paso}>1. Paciente</Text>
            {paciente ? (
              <View style={styles.elegido}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.nombre}>{paciente.mascota_nombre}</Text>
                  <Text style={styles.detalle}>{paciente.especie} · Dueño: {paciente.dueno_nombre}</Text>
                </View>
                <TouchableOpacity onPress={() => { setPaciente(null); setBusqueda(''); }}>
                  <Text style={styles.link}>Cambiar</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <TextInput style={styles.input} value={busqueda} onChangeText={setBusqueda} placeholder="Buscar por nombre de mascota o dueño (mín. 2 letras)" autoCapitalize="none" />
                {buscando && <ActivityIndicator color="#F97316" style={{ marginTop: 10 }} />}
                {resultados.map((p) => (
                  <TouchableOpacity key={`${p.usuario_id}-${p.mascota_id}`} style={styles.card} onPress={() => setPaciente(p)}>
                    <Text style={styles.nombre}>{p.mascota_nombre}</Text>
                    <Text style={styles.detalle}>{p.especie} · Dueño: {p.dueno_nombre}</Text>
                  </TouchableOpacity>
                ))}
                {!buscando && busqueda.trim().length >= 2 && resultados.length === 0 && (
                  <Text style={styles.ayuda}>No encontramos mascotas con ese criterio.</Text>
                )}
              </>
            )}

            {paciente && (
              <>
                <Text style={styles.paso}>2. Día</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {dias.map((d) => {
                    const iso = fechaISO(d);
                    const atiende = (horario.dias || []).includes(nombreDia(d));
                    return (
                      <TouchableOpacity
                        key={iso}
                        onPress={() => (atiende ? setFecha(iso) : avisar(`No atendés los días ${nombreDia(d)} según tu horario.`))}
                        style={[styles.dia, fecha === iso && styles.chipActivo, !atiende && styles.chipOff]}
                      >
                        <Text style={[styles.diaCorto, fecha === iso && { color: '#fff' }, !atiende && { color: '#bbb' }]}>{diaCorto(d)}</Text>
                        <Text style={[styles.diaNumero, fecha === iso && { color: '#fff' }, !atiende && { color: '#bbb' }]}>
                          {String(d.getDate()).padStart(2, '0')}/{String(d.getMonth() + 1).padStart(2, '0')}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </>
            )}

            {!!fecha && (
              <>
                <Text style={styles.paso}>3. Horario</Text>
                {cargandoHoras ? (
                  <ActivityIndicator color="#F97316" />
                ) : horarios.length === 0 ? (
                  <Text style={styles.ayuda}>No hay horarios disponibles el {fechaLinda(fecha)}.</Text>
                ) : (
                  <View style={styles.fila}>
                    {horarios.map((h) => (
                      <TouchableOpacity key={h} style={[styles.chip, hora === h && styles.chipActivo]} onPress={() => setHora(h)}>
                        <Text style={[styles.chipTexto, hora === h && { color: '#fff' }]}>{h}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </>
            )}

            {!!hora && (
              <>
                <Text style={styles.paso}>4. Motivo</Text>
                <TextInput style={styles.input} value={motivo} onChangeText={setMotivo} placeholder="Ej.: control, vacuna..." maxLength={255} />
              </>
            )}

            <TouchableOpacity style={styles.boton} onPress={confirmar} disabled={enviando}>
              {enviando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botonTexto}>Agendar turno</Text>}
            </TouchableOpacity>
          </>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  volver: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  volverTexto: { color: '#F97316', fontSize: 16, marginLeft: 6, fontWeight: '600' },
  titulo: { fontSize: 24, fontWeight: '700', color: '#F97316', marginBottom: 6 },
  paso: { fontSize: 15, fontWeight: '700', color: '#333', marginTop: 16, marginBottom: 8 },
  ayuda: { fontSize: 13, color: '#888', marginTop: 8 },
  aviso: { backgroundColor: '#FEF3C7', borderRadius: 12, padding: 14, marginTop: 14 },
  avisoTexto: { color: '#92400E', fontSize: 14 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e5e5', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginTop: 8, borderWidth: 1, borderColor: '#eee' },
  elegido: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FDE9D7', borderRadius: 12, padding: 12 },
  nombre: { fontSize: 16, fontWeight: '700' },
  detalle: { fontSize: 13, color: '#666', marginTop: 2 },
  link: { color: '#F97316', fontWeight: '700' },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#F97316', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#fff' },
  chipActivo: { backgroundColor: '#F97316', borderColor: '#F97316' },
  chipOff: { borderColor: '#e5e5e5', backgroundColor: '#f5f5f5' },
  chipTexto: { color: '#F97316', fontWeight: '600', fontSize: 14 },
  dia: { width: 64, alignItems: 'center', borderWidth: 1, borderColor: '#F97316', borderRadius: 12, paddingVertical: 8, marginRight: 8, backgroundColor: '#fff' },
  diaCorto: { fontSize: 12, color: '#F97316', fontWeight: '600' },
  diaNumero: { fontSize: 14, fontWeight: '700', color: '#F97316', marginTop: 2 },
  boton: { backgroundColor: '#F97316', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 24 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
