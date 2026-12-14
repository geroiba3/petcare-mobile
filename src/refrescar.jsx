import { useState, useCallback } from 'react';
import { RefreshControl } from 'react-native';

/**
 * "Deslizar para actualizar": devuelve el control para poner en una lista (FlatList o ScrollView).
 * `cargar` es la función que vuelve a pedir los datos.
 */
export function useRefrescar(cargar) {
  const [refrescando, setRefrescando] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefrescando(true);
    try {
      await cargar();
    } finally {
      setRefrescando(false);
    }
  }, [cargar]);

  return (
    <RefreshControl refreshing={refrescando} onRefresh={onRefresh} colors={['#F97316']} tintColor="#F97316" />
  );
}
