// Utilidades compartidas por las pantallas del foro.
export const CATEGORIAS = [
  ['general', 'General'],
  ['salud', 'Salud'],
  ['alimentacion', 'Alimentación'],
  ['comportamiento', 'Comportamiento'],
];

/** "2026-12-14 16:30:00" -> "14/12/2026 16:30" */
export function fechaForo(texto) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?: (\d{2}):(\d{2}))?/.exec(texto || '');
  if (!m) return '';
  return `${m[3]}/${m[2]}/${m[1]}${m[4] ? ` ${m[4]}:${m[5]}` : ''}`;
}

export function etiquetaRol(rol) {
  if (rol === 'vet') return 'Veterinario';
  if (rol === 'admin') return 'Admin';
  return '';
}
