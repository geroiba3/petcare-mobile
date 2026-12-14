import { useLocalSearchParams } from 'expo-router';
import HistorialVista from '../../components/historial-vista';

// Historial de un paciente del veterinario (solo lectura).
export default function HistorialPacienteScreen() {
  const { duenoId, mascotaId } = useLocalSearchParams();
  return (
    <HistorialVista
      rutaHistorial={`/vet/pacientes/${duenoId}/${mascotaId}/historial`}
      rutaPdfLink={`/vet/pacientes/${duenoId}/${mascotaId}/historial/pdf-link`}
      rutaVolver="/vet/pacientes"
    />
  );
}
