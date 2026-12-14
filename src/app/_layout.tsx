import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebaseConfig';
import { limpiarRol } from '../rol';

export default function RootLayout() {
  const [listo, setListo] = useState(false);
  const [hayUsuario, setHayUsuario] = useState(false);
  const segments = useSegments();
  const router = useRouter();

  // Firebase recupera la sesión de forma asíncrona: hasta que avisa, no se muestran las pantallas.
  useEffect(() => {
    return onAuthStateChanged(auth, (usuario) => {
      if (!usuario) limpiarRol();
      setHayUsuario(!!usuario);
      setListo(true);
    });
  }, []);

  // Sin sesión → login. Con sesión estando en el login → Mascotas.
  useEffect(() => {
    if (!listo) return;
    const enLogin = segments[0] === '(auth)';
    if (!hayUsuario && !enLogin) {
      router.replace('/');
    } else if (hayUsuario && enLogin) {
      router.replace('/inicio');
    }
  }, [listo, hayUsuario, segments]);

  if (!listo) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#F97316" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)"/>
      <Stack.Screen name="turno/nuevo" />
      <Stack.Screen name="mascota/agregar" />
      <Stack.Screen name="mascota/[id]/index" />
      <Stack.Screen name="mascota/[id]/editar" />
      <Stack.Screen name="mascota/[id]/historial" />
      <Stack.Screen name="mascota/[id]/registro" />
      <Stack.Screen name="cuenta/editar" />
      <Stack.Screen name="cuenta/password" />
      <Stack.Screen name="vet/pacientes" />
      <Stack.Screen name="vet/paciente" />
      <Stack.Screen name="vet/registro" />
      <Stack.Screen name="vet/completar" />
      <Stack.Screen name="vet/horario" />
      <Stack.Screen name="vet/agendar" />
      <Stack.Screen name="foro/index" />
      <Stack.Screen name="foro/nuevo" />
      <Stack.Screen name="foro/post" />
      <Stack.Screen name="admin/index" />
      <Stack.Screen name="admin/usuarios" />
      <Stack.Screen name="admin/veterinarias" />
      <Stack.Screen name="admin/veterinaria-form" />
    </Stack>
  );
}
