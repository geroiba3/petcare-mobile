import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { elegirFoto } from '../foto';

/**
 * Foto redonda con botones para elegir, cambiar o quitar.
 * valor: data URI o URL actual; onCambiar(dataUri); onQuitar() (opcional).
 */
export default function SelectorFoto({ valor, onCambiar, onQuitar, icono = 'paw', texto = 'Foto' }) {
  async function elegir() {
    const nueva = await elegirFoto();
    if (nueva) onCambiar(nueva);
  }

  return (
    <View style={styles.contenedor}>
      <TouchableOpacity onPress={elegir} accessibilityLabel={`${valor ? 'Cambiar' : 'Agregar'} foto`}>
        {valor ? (
          <Image source={{ uri: valor }} style={styles.foto} />
        ) : (
          <View style={[styles.foto, styles.vacia]}>
            <Ionicons name={icono} size={40} color="#F97316" />
          </View>
        )}
        <View style={styles.camara}>
          <Ionicons name="camera" size={16} color="#fff" />
        </View>
      </TouchableOpacity>
      <TouchableOpacity onPress={elegir}>
        <Text style={styles.link}>{valor ? `Cambiar ${texto.toLowerCase()}` : `Agregar ${texto.toLowerCase()}`}</Text>
      </TouchableOpacity>
      {!!valor && !!onQuitar && (
        <TouchableOpacity onPress={onQuitar}>
          <Text style={[styles.link, { color: '#c0392b' }]}>Quitar {texto.toLowerCase()}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { alignItems: 'center', marginVertical: 12, gap: 6 },
  foto: { width: 110, height: 110, borderRadius: 55 },
  vacia: { backgroundColor: '#FDE9D7', alignItems: 'center', justifyContent: 'center' },
  camara: {
    position: 'absolute', right: 2, bottom: 2, backgroundColor: '#F97316',
    width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#fff',
  },
  link: { color: '#F97316', fontWeight: '600', fontSize: 14 },
});
