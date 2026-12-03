# Slack Frontend

Aplicación React + Vite para la gestión de cuentas y espacios de trabajo estilo Slack.

## Scripts

- `npm run dev`: inicia el servidor de desarrollo con Vite.
- `npm run build`: genera el bundle de producción en `dist/`.
- `npm run preview`: previsualiza el build de producción.

## Configuración

Usa la variable de entorno `VITE_APP_URL_BACKEND` (en `.env`) como URL base del backend para todas las peticiones `fetch`.

---

## Rutas de la aplicación (`src/App.jsx`)

### Rutas protegidas (`AuthMiddleware` — requieren `credencial_token` en `localStorage`)

| Ruta | Pantalla | Qué hace |
| :--- | :--- | :--- |
| `/` | `HomeScreen` | Lista los espacios de trabajo a los que pertenece el usuario y permite crear uno nuevo. |
| `/crear-ET` | `CrearEspacioTrabajoScreen` | Formulario para crear un nuevo espacio de trabajo (`nombre` y `descripcion`). |
| `/workspace/:workspace_id` | `WorkspaceContextProvider` + `WorkspaceScreen` | Carga los datos del espacio y sus miembros en un contexto a nivel de ruta (`WorkspaceContext`). Muestra el header con botón de volver al inicio, acciones de renombrar/eliminar según rol, lista lateral de miembros con el perfil del usuario abajo y chat estilo WhatsApp guardado en `localStorage` por espacio. |

### Rutas públicas

| Ruta | Pantalla | Qué hace |
| :--- | :--- | :--- |
| `/login` | `LoginScreen` | Inicio de sesión; guarda `credencial_token` en `localStorage` y redirige a `/`. |
| `/registrarse` | `RegistroScreen` | Registro de una nueva cuenta de usuario. |
| `/verify-email` | `VerifyEmailScreen` | Verifica el email mediante el token recibido en la query/URL. |
| `/resend-verificar-email` | `ResendVerifyEmailScreen` | Solicita el reenvío del correo de verificación. |
| `/forgot-password` | `OlvideContraseñaScreen` | Solicita el envío del correo para restablecer la contraseña. |
| `/reset-password` | `ResetearContraseñaScreen` | Permite ingresar la nueva contraseña usando el token de recuperación. |

---

## Endpoints consumidos por el Frontend

### 1. Autenticación y cuenta (`src/services/auth.services.js`)

| Función | Método y Endpoint | Qué hace |
| :--- | :--- | :--- |
| `login(email, password)` | `POST /api/auth/login` | Envía `email` y `contraseña`; devuelve `credencial_token` para autenticar las siguientes peticiones. |
| `registro(name, email, password)` | `POST /api/auth/registro` | Crea un usuario enviando `nombre`, `email` y `contraseña`, disparando el correo de verificación. |
| `verificarEmail(token)` | `GET /api/auth/verifica_email/:token` | Confirma la cuenta validando el token de verificación en el backend. |
| `resendVerificarEmail(email)` | `GET /api/auth/verifica-email/:email/resend` | Reenvía el correo de verificación de cuenta al email indicado. |
| `solicitarResetContraseña(email)` | `POST /api/auth/forgot-password` | Solicita un enlace de restablecimiento de contraseña para el email ingresado. |
| `resetearContraseña(token, nuevaContraseña)` | `POST /api/auth/reset-password` | Envía el token de recuperación y la nueva contraseña para actualizar las credenciales. |

### 2. Espacios de trabajo (`src/services/workspace.js`)

Todas estas funciones envían el header `Authorization: bearer <credencial_token>`.

| Función | Método y Endpoint | Qué hace |
| :--- | :--- | :--- |
| `traerLosEspaciosTrabajos()` | `GET /api/workspaces` | Obtiene la lista de espacios de trabajo del usuario y sus miembros (`Workspacelist`). |
| `crearEspacioTrabajo({ nombre, descripcion })` | `POST /api/workspaces` | Crea un nuevo espacio de trabajo desde `CrearEspacioTrabajoScreen`. |
| `traerEspacioTrabajoPorId(workspace_id)` | `GET /api/workspaces/:workspace_id` | Obtiene el detalle del espacio de trabajo actual desde `WorkspaceContext`. |
| `traerMiembrosEspacioTrabajo(workspace_id)` | `GET /api/workspaces/:workspace_id/members` | Obtiene la lista de miembros activos del espacio desde `WorkspaceContext`. |
| `actualizarEspacioTrabajo(workspace_id, { nombre, descripcion })` | `PUT /api/workspaces/:workspace_id` | Actualiza el nombre y la descripción del espacio de trabajo desde el modal **Renombrar espacio de trabajo** (`owner` y `admin`). |
| `eliminarEspacioTrabajo(workspace_id)` | `DELETE /api/workspaces/:workspace_id` | Elimina el espacio de trabajo actual desde el modal de confirmación (`owner`). |
