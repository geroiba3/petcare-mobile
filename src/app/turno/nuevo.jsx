import { View, Text, ScrollView, TextInput, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useState, useEffect, useMemo } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { ref, get } from 'firebase/database';
import { database, auth } from '../../firebaseConfig';
import { apiFetch, avisar, fechaISO, nombreDia, diaCorto, fechaLinda } from '../../api';

const DIAS_A_MOSTRAR = 21;

function Chip({ texto, activo, onPress, deshabilitado }) {
  return (
    <TouchableOpacity
      style={[styles.chip, activo && styles.chipActivo, deshabilitado && styles.chipOff]}
      onPress={onPress}
    >
      <Text style={[styles.chipTexto, activo && { color: '#fff' }, deshabilitado && { color: '#bbb' }]}>{texto}</Text>
    </TouchableOpacity>
  );
}

export default function NuevoTurno() {
  const params = useLocalSearchParams();

  const [mascotas, setMascotas] = useState([]);
  const [veterinarias, setVeterinarias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const reprogramarId = params.reprogramar ? String(params.reprogramar) : null;

  const [mascotaId, setMascotaId] = useState(params.mascota_id ? String(params.mascota_id) : null);
  const [veterinariaId, setVeterinariaId] = useState(params.veterinaria_id ? String(params.veterinaria_id) : null);
  const [vetId, setVetId] = useState(params.vet_id ? String(params.vet_id) : null);
  const [fecha, setFecha] = useState(null);
  const [hora, setHora] = useState(null);
  const [motivo, setMotivo] = useState(params.motivo ? String(params.motivo) : '');

  const [horarios, setHorarios] = useState([]);
  const [cargandoHorarios, setCargandoHorarios] = useState(false);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    async function cargar() {
      try {
        const uid = auth.currentUser.uid;
        const [snap, vets] = await Promise.all([
          get(ref(database, `mascotas/${uid}`)),
          apiFetch('/veterinarias'),
        ]);
        const lista = snap.exists()
          ? Object.entries(snap.val()).map(([id, v]) => ({ id, ...v })).filter((m) => m.activo !== false)
          : [];
        setMascotas(lista);
        if (lista.length === 1) setMascotaId(lista[0].id);
        setVeterinarias(vets);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, []);

  const veterinaria = veterinarias.find((v) => v.id === veterinariaId) || null;
  const profesional = veterinaria?.profesionales.find((p) => p.id === vetId) || null;

  // Próximos días; los que el profesional no atiende quedan deshabilitados.
  const dias = useMemo(() => {
    const lista = [];
    const base = new Date();
    for (let i = 0; i < DIAS_A_MOSTRAR; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      lista.push(d);
    }
    return lista;
  }, []);

  useEffect(() => {
    setHora(null);
    setHorarios([]);
    if (!vetId || !fecha) return;
    let activo = true;
    setCargandoHorarios(true);
    apiFetch(`/turnos/disponibilidad?vet_id=${encodeURIComponent(vetId)}&fecha=${fecha}`)
      .then((h) => {
        if (!activo) return;
        setHorarios(h);
        if (h.length === 0) avisar('No hay horarios disponibles para ese día. Probá con otro.');
      })
      .catch((e) => activo && avisar(e.message))
      .finally(() => activo && setCargandoHorarios(false));
    return () => { activo = false; };
  }, [vetId, fecha]);

  function elegirVeterinaria(id) {
    const v = veterinarias.find((x) => x.id === id);
    if (v && v.profesionales.length === 0) {
      avisar('Esta veterinaria todavía no tiene profesionales cargados. Elegí otra.');
    } else if (v && !v.profesionales.some((p) => p.tiene_horario)) {
      avisar('Los profesionales de esta veterinaria todavía no tienen horarios de atención cargados. Elegí otra.');
    }
    setVeterinariaId(id);
    setVetId(null);
    setFecha(null);
    setHora(null);
  }

  function elegirProfesional(id) {
    const p = veterinaria?.profesionales.find((x) => x.id === id);
    if (p && !p.tiene_horario) {
      avisar(`${p.name} no tiene horarios de atención disponibles. Elegí otro profesional.`);
      return;
    }
    setVetId(id);
    setFecha(null);
    setHora(null);
  }

  async function confirmar() {
    const falta = [];
    if (!mascotaId) falta.push('la mascota');
    if (!veterinariaId) falta.push('la veterinaria');
    if (!vetId) falta.push('el profesional');
    if (!fecha) falta.push('el día');
    if (!hora) falta.push('el horario');
    if (!motivo.trim()) falta.push('el motivo de la consulta');
    if (falta.length > 0) {
      avisar(`Para reservar el turno falta elegir: ${falta.join(', ')}.`);
      return;
    }
    setEnviando(true);
    try {
      await apiFetch('/turnos', {
        method: 'POST',
        body: JSON.stringify({
          mascota_id: mascotaId,
          veterinaria_id: veterinariaId,
          vet_id: vetId,
          fecha,
          hora,
          motivo: motivo.trim(),
          ...(reprogramarId ? { reprogramar_id: reprogramarId } : {}),
        }),
      });
      avisar(reprogramarId ? '¡Turno reprogramado! Te enviamos la nueva confirmación por correo.' : '¡Turno reservado! Te enviamos la confirmación por correo.');
      router.replace('/turnos');
    } catch (err) {
      avisar(err.message);
      // si el horario se ocupó, se refresca la lista
      if (err.status === 409) {
        const f = fecha;
        setFecha(null);
        setTimeout(() => setFecha(f), 0);
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.encabezado}>
        <TouchableOpacity onPress={() => (router.canGoBack() ? router.back() : router.replace('/turnos'))} style={styles.volver}>
          <Ionicons name="arrow-back" size={22} color="#F97316" />
          <Text style={styles.volverTexto}>Volver</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.titulo}>{reprogramarId ? 'Reprogramar turno' : 'Sacar turno'}</Text>

      {cargando ? (
        <ActivityIndicator size="large" color="#F97316" style={{ marginTop: 40 }} />
      ) : error ? (
        <Text style={styles.error}>No se pudo cargar la información: {error}</Text>
      ) : mascotas.length === 0 ? (
        <View>
          <Text style={styles.vacio}>Para sacar un turno primero tenés que cargar una mascota.</Text>
          <TouchableOpacity style={styles.boton} onPress={() => router.replace('/mascota/agregar')}>
            <Text style={styles.botonTexto}>Agregar mascota</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <Text style={styles.paso}>1. ¿Para qué mascota?</Text>
          <View style={styles.fila}>
            {mascotas.map((m) => (
              <Chip key={m.id} texto={m.nombre} activo={mascotaId === m.id} onPress={() => setMascotaId(m.id)} />
            ))}
          </View>

          <Text style={styles.paso}>2. Veterinaria</Text>
          <View style={styles.fila}>
            {veterinarias.map((v) => (
              <Chip key={v.id} texto={v.nombre} activo={veterinariaId === v.id} onPress={() => elegirVeterinaria(v.id)} />
            ))}
          </View>
          {veterinaria && !!veterinaria.direccion && (
            <Text style={styles.ayuda}>
              <Ionicons name="location-outline" size={13} color="#888" /> {veterinaria.direccion}
            </Text>
          )}

          {veterinaria && (
            <>
              <Text style={styles.paso}>3. Profesional</Text>
              {veterinaria.profesionales.length === 0 ? (
                <Text style={styles.ayuda}>Esta veterinaria todavía no tiene profesionales cargados.</Text>
              ) : (
                <View style={styles.fila}>
                  {veterinaria.profesionales.map((p) => (
                    <Chip
                      key={p.id}
                      texto={p.name}
                      activo={vetId === p.id}
                      deshabilitado={!p.tiene_horario}
                      onPress={() => elegirProfesional(p.id)}
                    />
                  ))}
                </View>
              )}
            </>
          )}

          {profesional && (
            <>
              <Text style={styles.paso}>4. Día</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 6 }}>
                {dias.map((d) => {
                  const iso = fechaISO(d);
                  const atiende = (profesional.dias || []).includes(nombreDia(d));
                  return (
                    <TouchableOpacity
                      key={iso}
                      onPress={() => (atiende ? setFecha(iso) : avisar(`${profesional.name} no atiende los días ${nombreDia(d)}. Elegí otro día.`))}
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

          {fecha && (
            <>
              <Text style={styles.paso}>5. Horario</Text>
              {cargandoHorarios ? (
                <ActivityIndicator color="#F97316" />
              ) : horarios.length === 0 ? (
                <Text style={styles.ayuda}>No hay horarios disponibles el {fechaLinda(fecha)}. Probá con otro día.</Text>
              ) : (
                <View style={styles.fila}>
                  {horarios.map((h) => (
                    <Chip key={h} texto={h} activo={hora === h} onPress={() => setHora(h)} />
                  ))}
                </View>
              )}
            </>
          )}

          {!!hora && (
            <>
              <Text style={styles.paso}>6. Motivo de la consulta</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej.: vacuna antirrábica, control, ..."
                value={motivo}
                onChangeText={setMotivo}
                maxLength={255}
              />
            </>
          )}

          <TouchableOpacity style={styles.boton} disabled={enviando} onPress={confirmar}>
            {enviando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botonTexto}>{reprogramarId ? 'Confirmar nuevo horario' : 'Confirmar turno'}</Text>}
          </TouchableOpacity>
          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 20, backgroundColor: '#fafafa' },
  encabezado: { flexDirection: 'row', marginBottom: 6 },
  volver: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  volverTexto: { color: '#F97316', fontWeight: '600', fontSize: 15 },
  titulo: { fontSize: 28, fontWeight: '700', color: '#F97316', marginBottom: 8 },
  paso: { fontSize: 15, fontWeight: '700', color: '#333', marginTop: 16, marginBottom: 8 },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#F97316', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#fff' },
  chipActivo: { backgroundColor: '#F97316', borderColor: '#F97316' },
  chipOff: { borderColor: '#e5e5e5', backgroundColor: '#f5f5f5' },
  chipTexto: { color: '#F97316', fontWeight: '600', fontSize: 14 },
  dia: { width: 64, alignItems: 'center', borderWidth: 1, borderColor: '#F97316', borderRadius: 12, paddingVertical: 8, marginRight: 8, backgroundColor: '#fff' },
  diaCorto: { fontSize: 12, color: '#F97316', fontWeight: '600' },
  diaNumero: { fontSize: 14, fontWeight: '700', color: '#F97316', marginTop: 2 },
  ayuda: { fontSize: 13, color: '#888', marginTop: 6 },
  vacio: { fontSize: 14, color: '#999', textAlign: 'center', marginVertical: 24 },
  error: { color: '#c0392b', marginTop: 20 },
  input: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#eee', padding: 12, fontSize: 14 },
  boton: { backgroundColor: '#F97316', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 24 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
