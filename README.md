# 🐾 PetCare Mobile

App móvil de **PetCare**, la plataforma de cuidado de mascotas. Está hecha con React Native y Expo, y usa el mismo servidor que la web.

Proyecto de tesis de **Ailén Barbagiovanni** y **Geronimo Ibañez** — Escuela Da Vinci, Buenos Aires (2026).

| | |
|---|---|
| 🌐 Web en producción | https://petcare-gnqq.onrender.com/ |
| 💻 Repositorio de la web y la API | https://github.com/geroiba3/petcare |

> El servidor está en el plan gratuito de Render: **la primera pantalla puede tardar hasta 1 minuto** en responder si estuvo sin uso.

---

## ✨ Qué se puede hacer en la app

Al iniciar sesión se muestra un **Panel principal** que cambia según el rol. Cada rol ve solamente lo que usa.

### Dueño de mascota
- Registrarse, iniciar sesión (correo y contraseña, o Google) y recuperar el acceso.
- Gestionar sus **mascotas**, con foto.
- Ver el **historial médico** de cada mascota, **agregar registros** y descargarlo en PDF.
- Buscar **veterinarias** (llamar, ver el mapa y cómo llegar) y **sacar turno**.
- Ver turnos próximos y anteriores, con la dirección de la veterinaria, y cancelarlos.
- Editar el perfil (datos y foto) y cambiar la contraseña.
- Participar en el **Foro** de la comunidad.

### Veterinario
- **Agenda** con los turnos pendientes y cierre de la consulta.
- **Mis pacientes**: historial de las mascotas que atendió.
- **Agendar turnos** para un paciente, buscando al dueño por nombre.
- **Mi horario** de atención.
- Perfil y Foro.

### Administrador
- Panel con resumen general.
- Gestión de **usuarios** (rol, activar o desactivar, asignar veterinaria) y de **veterinarias**.
- Perfil y Foro (puede moderar publicaciones).

---

## 🧱 Tecnologías

- [Expo](https://expo.dev) (SDK 57) y React Native 0.86
- [Expo Router](https://docs.expo.dev/router/introduction/): navegación basada en archivos (`src/app`)
- Firebase (Authentication y Realtime Database) mediante el SDK `firebase`
- API REST de PetCare (Laravel) para turnos, perfil, historial, veterinarias y foro

### Cómo funciona el inicio de sesión
1. La app envía el correo y la contraseña a `POST /api/login` del servidor.
2. El servidor devuelve un *custom token* de Firebase y la app abre sesión con `signInWithCustomToken`.
3. En cada pedido a la API, la app envía el token de identidad: `Authorization: Bearer <token>`.

La dirección del servidor se define en `src/api.js` (`WEB_BASE`).

---

## 🗂️ Estructura

```
src/
  app/
    (auth)/        Inicio de sesión y registro
    (tabs)/        Pestañas: Inicio, Mascotas, Veterinarias, Turnos/Agenda, Perfil
    mascota/       Alta, edición, historial y registros
    turno/         Sacar turno
    vet/           Pacientes, horario y agendar para un paciente
    admin/         Panel, usuarios y veterinarias
    cuenta/        Editar perfil y cambiar contraseña
    foro/          Foro de la comunidad
  components/      Componentes compartidos (agenda, historial, selector de foto)
  api.js           Cliente de la API y utilidades
  rol.js           Rol del usuario que inició sesión
  firebaseConfig.js
```

---

## 🚀 Puesta en marcha

### Requisitos
- [Node.js](https://nodejs.org) 20 o superior y npm
- Git

### Pasos

```bash
git clone https://github.com/geroiba3/petcare-mobile.git
cd petcare-mobile
npm install
npx expo start
```

Después, en la terminal:

- Presioná **`w`** para abrir la app en el navegador (`http://localhost:8081`). Para verla como celular, abrí las herramientas del navegador (Ctrl+Shift+I) y activá el modo dispositivo (Ctrl+Shift+M).
- O escaneá el código QR con **Expo Go** en tu celular.

> ⚠️ **iPhone:** la versión de Expo Go de la App Store puede ir por detrás del SDK que usa este proyecto. Si Expo Go se cierra al abrir la app, probala en el navegador o con una compilación propia.

### Generar el APK (Android)

La app se compila con [EAS Build](https://docs.expo.dev/build/introduction/) desde la cuenta de Expo del proyecto:

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

Al terminar, Expo entrega un enlace para descargar el APK. Hay que **volver a generarlo cada vez que cambia el código** de la app.

---

## 🔒 Seguridad

La app no contiene claves secretas: la clave de Firebase del cliente es pública por diseño y el acceso a los datos se controla con el token de cada usuario. Las credenciales del servidor viven solo en la web (Render).

---

## 📄 Licencia

Proyecto educativo.
