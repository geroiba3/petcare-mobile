import { useLocalSearchParams } from 'expo-router';
import HistorialVista from '../../../components/historial-vista';

export default function HistorialMascotaScreen() {
  const { id } = useLocalSearchParams();
  return (
    <HistorialVista
      rutaHistorial={`/mascotas/${id}/historial`}
      rutaPdfLink={`/mascotas/${id}/historial/pdf-link`}
      rutaAgregar={`/mascota/${id}/registro`}
      rutaVolver="/mascotas"
    />
  );
}
