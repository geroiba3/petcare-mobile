import { Alert, Platform } from 'react-native';
import { auth } from './firebaseConfig';

// Dirección de la web de PetCare (Laravel). Todas las pantallas usan esta constante.
export const WEB_BASE = 'https://petcare-gnqq.onrender.com';
export const API_BASE = `${WEB_BASE}/api`;

/**
 * Llama a la API de PetCare con la sesión del usuario (ID token de Firebase).
 * Si la respuesta no es exitosa, lanza un Error con el mensaje del servidor.
 */
export async function apiFetch(path, options = {}) {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Tenés que iniciar sesión.');
  }
  const token = await user.getIdToken();

  const res = await fetch(API_BASE + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    // respuesta sin cuerpo JSON
  }

  if (!res.ok) {
    const error = new Error((data && data.message) || `Error ${res.status}`);
    error.status = res.status;
    throw error;
  }
  return data;
}

/** Pregunta de confirmación que funciona en el celular y en el navegador. */
export function confirmar(mensaje, alAceptar) {
  if (Platform.OS === 'web') {
    if (window.confirm(mensaje)) alAceptar();
    return;
  }
  Alert.alert('Confirmar', mensaje, [
    { text: 'No', style: 'cancel' },
    { text: 'Sí', onPress: alAceptar },
  ]);
}

/** Aviso simple que funciona en el celular y en el navegador. */
export function avisar(mensaje) {
  if (Platform.OS === 'web') {
    window.alert(mensaje);
    return;
  }
  Alert.alert('PetCare', mensaje);
}

const DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const DIAS_CORTO = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

/** 'YYYY-MM-DD' de una fecha local. */
export function fechaISO(d) {
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

export function nombreDia(d) {
  return DIAS[d.getDay()];
}

export function diaCorto(d) {
  return DIAS_CORTO[d.getDay()];
}

/** '2026-12-16' → '16/12/2026' */
export function fechaLinda(iso) {
  if (!iso) return '';
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

/** Abre Google Maps con la veterinaria (por coordenadas si las hay, si no por dirección). */
export function urlMapa({ lat, lng, direccion, nombre }) {
  const consulta = lat != null && lng != null ? `${lat},${lng}` : `${direccion || ''} ${nombre || ''}`.trim();
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`;
}

/** Valida los datos de una mascota. Devuelve un texto con el problema, o null si está todo bien. */
export function validarMascota({ nombre, especie, sexo, fechaNacimiento }) {
  if (!nombre || !nombre.trim()) return 'Escribí el nombre de la mascota.';
  if (!especie || !especie.trim()) return 'Indicá la especie (perro, gato, ave...).';
  if (sexo !== 'macho' && sexo !== 'hembra') return 'Elegí el sexo de la mascota.';
  if (fechaNacimiento && fechaNacimiento.trim()) {
    const f = fechaNacimiento.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f) || Number.isNaN(new Date(`${f}T00:00:00`).getTime())) {
      return 'La fecha de nacimiento debe tener el formato AAAA-MM-DD (por ejemplo 2020-05-17).';
    }
    if (new Date(`${f}T00:00:00`) > new Date()) {
      return 'La fecha de nacimiento no puede ser futura.';
    }
  }
  return null;
}
