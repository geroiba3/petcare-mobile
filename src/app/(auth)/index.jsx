import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, SafeAreaView } from 'react-native';import { signInWithCustomToken } from 'firebase/auth';
import { auth } from '../../firebaseConfig';
import { API_BASE, WEB_BASE, avisar } from '../../api';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';


const API_URL = `${API_BASE}/login`;

// Necesario para que el inicio de sesión con Google termine bien en el navegador.
WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState(null);

 async function handleLogin() {
   setResultado(null);

   // Validaciones básicas antes de llamar al servidor.
   const correo = email.trim();
   if (!correo || !password) {
     avisar(!correo && !password ? 'Completá tu email y tu contraseña.' : !correo ? 'Escribí tu email.' : 'Escribí tu contraseña.');
     return;
   }
   if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
     avisar('El email no es válido. Revisalo (por ejemplo nombre@correo.com).');
     return;
   }
   setLoading(true);

   try {
     const response = await fetch(API_URL, {
       method: 'POST',
       headers: {
         'Content-Type': 'application/json',
       },
       body: JSON.stringify({ email: correo, password }),
     });
     console.log('2. Respuesta recibida, status:', response.status);

     const data = await response.json();
     console.log('3. Data parseada:', data);

     if (!response.ok) {
       const mensajes = {
         401: 'Email o contraseña incorrectos.',
         403: 'Tu usuario está inactivo. Comunicate con PetCare.',
         422: 'Revisá los datos: el email o la contraseña no son válidos.',
       };
       const mensaje = mensajes[response.status] || data.message || 'No se pudo iniciar sesión.';
       setResultado({ tipo: 'error', mensaje });
       avisar(mensaje);
       return;
     }

     console.log('4. Antes de signInWithCustomToken');
     const credencial = await signInWithCustomToken(auth, data.token);
     console.log('5. Logueado en Firebase, UID:', credencial.user.uid);

     router.replace('/inicio');
     console.log('6. Despues de router.push');

   } catch (error) {
     console.log('ERROR CAPTURADO:', error.message);
     const mensaje = error.message === 'Failed to fetch' || error.message === 'Network request failed'
       ? 'No pudimos conectarnos con PetCare. Revisá tu conexión a internet y probá de nuevo (si el servidor estaba dormido puede tardar hasta un minuto).'
       : `Error: ${error.message}`;
     setResultado({ tipo: 'error', mensaje });
     avisar(mensaje);
   } finally {
     setLoading(false);
   }
 }


  // Inicio de sesión con Google: se abre la web de PetCare en el navegador y vuelve a la app con un token.
  async function handleGoogle() {
    setResultado(null);
    setLoading(true);
    try {
      const retorno = Linking.createURL('auth');
      const res = await WebBrowser.openAuthSessionAsync(
        `${WEB_BASE}/auth/google/app?redirect=${encodeURIComponent(retorno)}`,
        retorno
      );
      if (res.type !== 'success' || !res.url) {
        return; // canceló
      }
      const { queryParams } = Linking.parse(res.url);
      if (queryParams?.error === 'inactivo') {
        avisar('Tu usuario está inactivo. Comunicate con PetCare.');
        return;
      }
      if (!queryParams?.token) {
        avisar('No se pudo iniciar sesión con Google. Probá de nuevo.');
        return;
      }
      await signInWithCustomToken(auth, String(queryParams.token));
      router.replace('/inicio');
    } catch (error) {
      avisar(`No se pudo iniciar sesión con Google: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>PetCare</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.boton} onPress={handleLogin} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.botonTexto}>Ingresar</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.botonGoogle} onPress={handleGoogle} disabled={loading}>
        <Text style={styles.botonGoogleTexto}>Continuar con Google</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push('/olvide')} style={{ marginTop: 18 }}>
        <Text style={styles.link}>¿Olvidaste tu contraseña?</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push('/registro')} style={{ marginTop: 14 }}>
        <Text style={styles.link}>¿No tenés cuenta? <Text style={{ fontWeight: '700' }}>Registrate</Text></Text>
      </TouchableOpacity>

      {resultado && (
        <Text style={[styles.resultado, resultado.tipo === 'error' && styles.resultadoError]}>
          {resultado.mensaje}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  botonGoogle: {
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#F97316', borderRadius: 12,
    padding: 14, alignItems: 'center', marginTop: 12,
  },
  botonGoogleTexto: { color: '#F97316', fontWeight: '700', fontSize: 15 },
  link: { color: '#F97316', textAlign: 'center', fontSize: 14 },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#fafafa',
  },
  titulo: {
    fontSize: 34,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 40,
    color: '#F97316',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 14,
    fontSize: 16,
  },
  boton: {
    backgroundColor: '#F97316',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  botonTexto: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  resultado: {
    marginTop: 20,
    padding: 14,
    backgroundColor: '#e6f7e6',
    borderRadius: 12,
    fontSize: 13,
  },
  resultadoError: {
    backgroundColor: '#fce8e8',
    color: '#c0392b',
  },
});
