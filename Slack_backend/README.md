# Slack Backend

API REST construida con Express y MongoDB (Mongoose) para autenticación de usuarios, gestión de espacios de trabajo y membresías.

## Scripts

- `npm start`: inicia el servidor (`node ./src/main.js`).
- `npm run dev`: inicia el servidor en modo watch (`node --watch ./src/main.js`).

## Estructura de rutas base (`src/main.js`)

- `/api/auth` → `auth.routers.js` (público)
- `/api/usuarios` → `usuarios.routers.js` (público)
- `/api/workspaces` → `workspaces.routers.js` (protegido por `authMiddleware`)

---

## Endpoints

### 1. Autenticación (`/api/auth`)

| Método | Endpoint | Controlador | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/registro` | `registrarse` | Registra un nuevo usuario (`nombre`, `contraseña`, `email`), hashea la contraseña, lo guarda en MongoDB y envía un correo con un token JWT de verificación válido por 7 días. |
| `POST` | `/api/auth/login` | `login` | Verifica `email`, `contraseña` y que `email_verificado` sea `true`. Devuelve `data.credencial_token` (JWT con `id`, `nombre`, `email`). |
| `GET` | `/api/auth/verifica_email/:token_verificar_email` | `verificarEmail` | Decodifica el JWT de verificación, valida que el usuario exista, esté activo y no verificado, y actualiza `email_verificado: true`. |
| `GET` | `/api/auth/verifica-email/:email/resend` | `resendVerificarEmail` | Reenvía el correo de verificación si el usuario existe, está activo y aún no verificó su email. Responde siempre con éxito genérico para no exponer si el correo existe. |
| `POST` | `/api/auth/forgot-password` | `solicitarResetContraseña` | Recibe `{ email }`. Si la cuenta existe y está activa, genera un `reset_token` con expiración de 1 hora y envía el correo de restablecimiento (respuesta genérica). |
| `POST` | `/api/auth/reset-password` | `resetearContraseña` | Recibe `{ token, nuevaContraseña }` (mínimo 6 caracteres), valida el token y su expiración, actualiza la contraseña hasheada y limpia `reset_token` y `reset_token_expira`. |

---

### 2. Usuarios (`/api/usuarios`)

| Método | Endpoint | Controlador | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/usuarios/lista` | `obtener_usuarios` | Devuelve la lista de usuarios registrados en `data.Usuarios`. |
| `GET` | `/api/usuarios/:users_id` | `usuario_X_ID` | Busca un usuario por ID y devuelve `data.User` (o `404` si no existe). *(Nota: en la ruta figura `:users_id` y en el controlador se lee `request.params.user_id`.)* |

---

### 3. Espacios de trabajo (`/api/workspaces`)

Todos estos endpoints requieren el header `Authorization: Bearer <credencial_token>` validado por `authMiddleware`. Los endpoints con `:workspace_id` además pasan por `workspaceMiddleware(roles)`, que verifica que el espacio exista y que el usuario sea miembro activo.

| Método | Endpoint | Roles permitidos | Controlador / Handler | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/workspaces/` | Usuario autenticado | `Crear_Espacio_Trabajo` | Crea un nuevo espacio de trabajo (`nombre` máx. 30 caracteres, `descripcion` máx. 200 caracteres) y registra al creador como miembro con rol `owner`. |
| `GET` | `/api/workspaces/` | Usuario autenticado | `obtener_espacios_trabajos` | Obtiene todos los espacios de trabajo activos del usuario autenticado (`data.Workspaces`), incluyendo la lista de miembros de cada uno. |
| `GET` | `/api/workspaces/:workspace_id` | Cualquier miembro (`[]`) | Handler inline | Verifica que el usuario pertenezca al espacio y devuelve los detalles del espacio de trabajo en `data.Workspace`. |
| `GET` | `/api/workspaces/:workspace_id/members` | Cualquier miembro (`[]`) | `obtener_miembros_espacio_trabajo` | Devuelve la lista de miembros activos del espacio (`miembro_id`, `usuario_id`, `nombre`, `email`, `rol`, `activo`) en `data.members`. |
| `PUT` | `/api/workspaces/:workspace_id` | `owner`, `admin` | `actualizar_espacio_trabajo` | Actualiza `nombre` y/o `descripcion` del espacio de trabajo validando longitudes máximas (30 y 200 caracteres). |
| `DELETE` | `/api/workspaces/:workspace_id` | `owner` | `EliminarEspacioTrabajo` | Elimina el espacio de trabajo y todas sus membresías asociadas. |
