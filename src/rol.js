import { useEffect, useState } from 'react';
import { auth } from './firebaseConfig';
import { apiFetch } from './api';

// Datos básicos del usuario (nombre, rol, foto), guardados en memoria por usuario.
let cache = { uid: null, datos: null };

export function limpiarRol() {
  cache = { uid: null, datos: null };
}

/** Devuelve { cargando, rol, nombre, foto } del usuario que inició sesión. */
export function useRol() {
  const uid = auth.currentUser ? auth.currentUser.uid : null;
  const [datos, setDatos] = useState(cache.uid === uid ? cache.datos : null);

  useEffect(() => {
    if (!uid) return;
    if (cache.uid === uid && cache.datos) {
      setDatos(cache.datos);
      return;
    }
    let activo = true;
    apiFetch('/perfil')
      .then((d) => {
        cache = { uid, datos: d };
        if (activo) setDatos(d);
      })
      .catch(() => activo && setDatos({ role: 'user', name: '', foto: null, error: true }));
    return () => { activo = false; };
  }, [uid]);

  return {
    cargando: !datos,
    rol: datos?.role || 'user',
    nombre: datos?.name || '',
    foto: datos?.foto || null,
  };
}
