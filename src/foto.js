import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { avisar } from './api';

// La imagen se guarda en Firebase como texto (data URI), igual que en la web.
// Se limita a ~1,5 MB para no hacer pesada la base de datos.
const MAX_CARACTERES = 1500000;

/**
 * Abre la galería para elegir una foto cuadrada.
 * Devuelve 'data:image/...;base64,...' o null si se canceló o hubo un problema.
 */
export async function elegirFoto() {
  try {
    if (Platform.OS !== 'web') {
      const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permiso.granted) {
        avisar('Necesitamos permiso para acceder a tus fotos. Podés habilitarlo desde los ajustes del teléfono.');
        return null;
      }
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.3,
      base64: true,
    });
    if (resultado.canceled || !resultado.assets || resultado.assets.length === 0) {
      return null;
    }

    const imagen = resultado.assets[0];
    let dato = null;
    if (imagen.base64) {
      dato = `data:${imagen.mimeType || 'image/jpeg'};base64,${imagen.base64}`;
    } else if (imagen.uri && imagen.uri.startsWith('data:')) {
      dato = imagen.uri; // en el navegador
    }

    if (!dato || !/^data:image\/(png|jpe?g|webp);base64,/.test(dato)) {
      avisar('Elegí una imagen en formato JPG, PNG o WEBP.');
      return null;
    }
    if (dato.length > MAX_CARACTERES) {
      avisar('La foto es demasiado pesada. Elegí una más chica.');
      return null;
    }
    return dato;
  } catch (e) {
    avisar(`No se pudo abrir la galería: ${e.message}`);
    return null;
  }
}
