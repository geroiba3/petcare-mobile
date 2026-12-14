import { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch, avisar } from '../../api';

export default function VeterinariaFormScreen() {
  const { id } = useLocalSearchParams();
  const editando = !!id;
  const [nombre, setNombre] = useState('');
  const [direccion, setDireccion] = useState('');
  const [telefono, setTelefono] = useState('');
  const [horarios, setHorarios] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [loading, setLoading] = useState(editando);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!editando) return;
    apiFetch('/veterinarias')
      .then((lista) => {
        const v = lista.find((x) => x.id === String(id));
        if (!v) {
          avisar('Veterinaria no encontrada.');
          (router.canGoBack() ? router.back() : router.replace('/admin/veterinarias'));
          return;
        }
        setNombre(v.nombre || '');
        setDireccion(v.direccion || '');
        setTelefono(v.telefono || '');
        setHorarios(v.horarios || '');
        setLat(v.lat != null ? String(v.lat) : '');
        setLng(v.lng != null ? String(v.lng) : '');
      })
      .catch((e) => avisar(e.message))
      .finally(() => setLoading(false));
  }, [id, editando]);

  async function guardar() {
    const la = lat.trim().replace(',', '.');
    const lo = lng.trim().replace(',', '.');
    let problema = null;
    if (!nombre.trim()) problema = 'Escribí el nombre de la veterinaria.';
    else if (!direccion.trim()) problema = 'Escribí la dirección.';
    else if (la && (Number.isNaN(Number(la)) || Number(la) < -90 || Number(la) > 90)) problema = 'La latitud debe ser un número entre -90 y 90.';
    else if (lo && (Number.isNaN(Number(lo)) || Number(lo) < -180 || Number(lo) > 180)) problema = 'La longitud debe ser un número entre -180 y 180.';
    else if ((la && !lo) || (!la && lo)) problema = 'Para ubicarla en el mapa completá la latitud y la longitud (o dejá las dos vacías).';
    if (problema) {
      avisar(problema);
      return;
    }

    setGuardando(true);
    try {
      const r = await apiFetch(editando ? `/admin/veterinarias/${id}` : '/admin/veterinarias', {
        method: editando ? 'PUT' : 'POST',
        body: JSON.stringify({
          nombre: nombre.trim(),
          direccion: direccion.trim(),
          telefono: telefono.trim(),
          horarios: horarios.trim(),
          lat: la ? Number(la) : null,
          lng: lo ? Number(lo) : null,
        }),
      });
      avisar(r.message);
      (router.canGoBack() ? router.back() : router.replace('/admin/veterinarias'));
    } catch (e) {
      avisar(e.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.volver} onPress={() => (router.canGoBack() ? router.back() : router.replace('/admin/veterinarias'))}>
          <Ionicons name="arrow-back" size={24} color="#F97316" />
          <Text style={styles.volverTexto}>Volver</Text>
        </TouchableOpacity>
        <Text style={styles.titulo}>{editando ? 'Editar veterinaria' : 'Agregar veterinaria'}</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#F97316" style={{ marginTop: 30 }} />
        ) : (
          <>
            <Text style={styles.label}>Nombre</Text>
            <TextInput style={styles.input} value={nombre} onChangeText={setNombre} placeholder="Nombre" maxLength={255} />

            <Text style={styles.label}>Dirección</Text>
            <TextInput style={styles.input} value={direccion} onChangeText={setDireccion} placeholder="Calle, número, localidad" maxLength={255} />

            <Text style={styles.label}>Teléfono (opcional)</Text>
            <TextInput style={styles.input} value={telefono} onChangeText={setTelefono} placeholder="011 1234-5678" keyboardType="phone-pad" maxLength={50} />

            <Text style={styles.label}>Horarios de atención (opcional)</Text>
            <TextInput style={styles.input} value={horarios} onChangeText={setHorarios} placeholder="Lun a Vie 9 a 18" maxLength={255} />

            <Text style={styles.label}>Ubicación en el mapa (opcional)</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TextInput style={[styles.input, { flex: 1 }]} value={lat} onChangeText={setLat} placeholder="Latitud -34.60" keyboardType="numbers-and-punctuation" />
              <TextInput style={[styles.input, { flex: 1 }]} value={lng} onChangeText={setLng} placeholder="Longitud -58.38" keyboardType="numbers-and-punctuation" />
            </View>

            <TouchableOpacity style={styles.boton} onPress={guardar} disabled={guardando}>
              {guardando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botonTexto}>Guardar</Text>}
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
  titulo: { fontSize: 24, fontWeight: '700', marginBottom: 8 },
  label: { fontSize: 13, color: '#888', marginBottom: 6, marginTop: 14, fontWeight: '600' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e5e5', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16 },
  boton: { backgroundColor: '#F97316', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 26 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
