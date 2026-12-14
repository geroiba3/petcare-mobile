import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useRol } from '../../rol';

export default function TabsLayout() {
  const { cargando, rol } = useRol();

  // Mascotas y turnos son solo para dueños; el veterinario ve su agenda y el admin no usa ninguna de las dos.
  const esDueno = !cargando && rol === 'user';
  const verVeterinarias = !cargando && rol !== 'admin';
  const verTurnos = !cargando && (rol === 'user' || rol === 'vet');

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#F97316',
      }}
    >
      <Tabs.Screen
        name="inicio"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color, size }) => <Ionicons name="home" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="mascotas"
        options={{
          href: esDueno ? '/mascotas' : null,
          title: 'Mascotas',
          tabBarIcon: ({ color, size }) => <Ionicons name="paw" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="veterinarias"
        options={{
          href: verVeterinarias ? '/veterinarias' : null,
          title: 'Veterinarias',
          tabBarIcon: ({ color, size }) => <Ionicons name="location" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="turnos"
        options={{
          href: verTurnos ? '/turnos' : null,
          title: rol === 'vet' ? 'Agenda' : 'Turnos',
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => <Ionicons name="person" color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
