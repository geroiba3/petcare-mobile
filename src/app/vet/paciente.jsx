import { useLocalSearchParams } from 'expo-router';
import HistorialVista from '../../components/historial-vista';

// Historial de un paciente del veterinario con opción de agregar registros.
export default function HistorialPacienteScreen() {
  const { duenoId, mascotaId } = useLocalSearchParams();
  return (
    <HistorialVista
      rutaHistorial={`/vet/pacientes/${duenoId}/${mascotaId}/historial`}
      rutaPdfLink={`/vet/pacientes/${duenoId}/${mascotaId}/historial/pdf-link`}
      rutaAgregar={`/vet/registro?duenoId=${duenoId}&mascotaId=${mascotaId}`}
      rutaVolver="/vet/pacientes"
    />
  );
}
