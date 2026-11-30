# Plataforma de talleres municipales

API REST desarrollada como proyecto progresivo del curso Backend II.

La temática elegida es una plataforma de talleres y actividades municipales. En próximas etapas se incorporarán gestión de eventos, inscripciones, cupos y permisos según el rol del usuario.

Actualmente incluye registro de usuarios, autenticación centralizada con Passport, login local, acceso opcional con Google, JWT almacenado en una cookie HTTP Only, consulta del usuario autenticado y cierre de sesión.

## Tecnologías

- Node.js con módulos ESM (`import` / `export`).
- Express.
- MongoDB Atlas y Mongoose.
- dotenv.
- bcrypt.
- jsonwebtoken.
- cookie-parser.
- Passport.
- passport-local.
- passport-jwt.
- passport-google-oauth20.
- Supertest.
- Test runner nativo de Node.js (`node:test`).
- Assertions de Node.js (`node:assert/strict`).

## Funcionalidades implementadas

- Configuración de Express separada del arranque del servidor.
- Conexión a MongoDB antes de iniciar el servidor HTTP.
- Variables de entorno centralizadas y validadas.
- Registro con validación de campos y normalización del email.
- Control de emails duplicados.
- Hash asíncrono de contraseñas con bcrypt y 12 rondas.
- Asignación del rol `user` durante el registro público.
- Estrategias de Passport para registro, login, usuario actual y Google.
- JWT con expiración configurable.
- Cookie de autenticación `currentUser`.
- Logout mediante eliminación de la cookie.
- Acceso con Google y persistencia del usuario en MongoDB.
- Validación de `state` en el flujo de Google.
- Pruebas automatizadas de registro y autenticación local.
- Colección de Postman.

La gestión completa de eventos e inscripciones se desarrollará en próximas etapas.

## Requisitos

- Node.js compatible con las dependencias. Desarrollo y pruebas realizados con Node.js 24.
- npm.
- Acceso a un cluster de MongoDB Atlas.
- Usuario de base de datos con permisos sobre las bases utilizadas.
- Dirección IP habilitada en la configuración de acceso de Atlas.

Para utilizar Google también se necesitan credenciales OAuth de una aplicación web configurada en Google Cloud.

La persistencia utiliza **MongoDB Atlas**. MongoDB Compass es un cliente gráfico opcional; no es necesario para ejecutar el proyecto. Los documentos también pueden consultarse desde la interfaz de Atlas.

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/francodominici90-collab/plataforma-eventos-backend.git
cd plataforma-eventos-backend
```

Instalar las dependencias, incluidas las de desarrollo necesarias para las pruebas:

```bash
npm ci --include=dev
```

Se utiliza `package-lock.json` para reproducir las versiones de las dependencias.

Si npm informa que el script de instalación de bcrypt requiere aprobación, revisar el aviso y autorizar el paquete:

```bash
npm approve-scripts bcrypt
```

Este paso depende de la versión y configuración de npm.

## Variables de entorno

Crear un archivo `.env` en la raíz tomando como referencia `.env.example`.

En PowerShell:

```powershell
Copy-Item .env.example .env
```

En Bash:

```bash
cp .env.example .env
```

Ejemplo de configuración:

```dotenv
PORT=3000
NODE_ENV=development

MONGO_URL=mongodb+srv://USUARIO:CONTRASENA@HOST_DEL_CLUSTER/plataforma_eventos?retryWrites=true&w=majority
MONGO_TEST_URL=mongodb+srv://USUARIO:CONTRASENA@HOST_DEL_CLUSTER/plataforma_eventos_test?retryWrites=true&w=majority

JWT_SECRET=
JWT_EXPIRES_IN=1h

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:3000/api/sessions/google/callback
```

Las URI son ejemplos. Deben reemplazarse localmente por los datos del cluster.

| Variable | Descripción |
| --- | --- |
| `PORT` | Puerto HTTP, entero entre 1 y 65535. |
| `NODE_ENV` | `development`, `test` o `production`. |
| `MONGO_URL` | URI de MongoDB utilizada por la aplicación. |
| `MONGO_TEST_URL` | URI de la base exclusiva para pruebas automatizadas. |
| `JWT_SECRET` | Secreto para firmar y verificar los JWT. También firma el comprobante temporal de `state`. |
| `JWT_EXPIRES_IN` | Duración del JWT de autenticación, por ejemplo `15m`, `1h` o `1d`. |
| `GOOGLE_CLIENT_ID` | ID del cliente OAuth de Google. |
| `GOOGLE_CLIENT_SECRET` | Secreto del cliente OAuth de Google. |
| `GOOGLE_CALLBACK_URL` | URL de retorno registrada en Google Cloud. |

`MONGO_TEST_URL` es necesaria para ejecutar los tests, pero no para iniciar normalmente la aplicación.

### Clave JWT

`JWT_SECRET` debe tener al menos 32 bytes. Para generar una clave aleatoria:

```bash
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Copiar el resultado únicamente al `.env` local.

### Bases de datos

Las URI deben incluir explícitamente sus respectivos nombres de base:

| Uso | Variable | Base |
| --- | --- | --- |
| Aplicación | `MONGO_URL` | `plataforma_eventos` |
| Pruebas | `MONGO_TEST_URL` | `plataforma_eventos_test` |

Ambas bases pueden estar en el mismo cluster de Atlas, pero deben permanecer separadas.

### Configuración opcional de Google

Si `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` están vacíos, la aplicación funciona con autenticación local y las rutas de Google responden `503`.

Si se completa alguno de esos dos valores, se exige completar también el otro y `GOOGLE_CALLBACK_URL`.

`GOOGLE_ENABLED` se calcula internamente; no es una variable que deba agregarse al `.env`.

La URL de retorno debe ser HTTP o HTTPS, sin credenciales, query params ni fragmentos. En producción debe utilizar HTTPS.

Después de modificar el `.env`, detener y reiniciar el servidor.

El `.env` está excluido de Git. Los secretos, tokens y archivos JSON descargados con credenciales de Google deben permanecer fuera del repositorio.

## Ejecución

Iniciar el servidor:

```bash
npm start
```

Iniciar en modo desarrollo:

```bash
npm run dev
```

Con `PORT=3000`, la dirección base es:

```text
http://localhost:3000
```

El arranque conecta Mongoose a MongoDB y espera la inicialización del modelo User antes de abrir el puerto HTTP.

Si la conexión inicial falla, el servidor no comienza a escuchar solicitudes.

## Arquitectura

La autenticación se centraliza en estrategias de Passport configuradas en `src/config/passport.config.js`.

| Componente | Responsabilidad |
| --- | --- |
| Routes | Define los endpoints y conecta middlewares y controllers. |
| Middlewares | Ejecuta Passport, adapta los resultados a respuestas JSON y controla el `state` de Google. |
| Estrategias de Passport | Valida registro, credenciales, JWT e identidad de Google. |
| Controllers | Construye las respuestas HTTP; genera el JWT y configura o elimina la cookie. |
| Repositories | Expone operaciones de acceso a usuarios. |
| DAO | Ejecuta consultas mediante Mongoose. |
| Models | Define los esquemas e índices de MongoDB. |
| Utils | Contiene helpers de bcrypt, JWT y `state`. |

En el registro y el login local, la estrategia utiliza el repository, que delega en el DAO y el modelo User.

Una autenticación exitosa deja los datos permitidos en `req.user`. El controller utiliza esos datos para responder.

La estrategia `current` verifica el JWT y devuelve sus datos permitidos. No realiza una consulta adicional a MongoDB.

La carpeta `services/` se conserva para las próximas reglas de negocio del proyecto. La lógica de autenticación que antes estaba en `sessions.service.js` se trasladó a las estrategias de Passport, siguiendo el objetivo de esta etapa.

### Organización de archivos

```text
src/
├── app.js
├── server.js
├── config/
│   ├── config.js
│   ├── db.config.js
│   └── passport.config.js
├── controllers/
│   ├── health.controller.js
│   ├── events.controller.js
│   └── sessions.controller.js
├── routes/
│   ├── health.router.js
│   ├── events.router.js
│   └── sessions.router.js
├── services/
│   └── .gitkeep
├── repositories/
│   └── users.repository.js
├── dao/
│   └── users.dao.js
├── models/
│   ├── User.js
│   └── Event.js
├── middlewares/
│   ├── passport.middleware.js
│   └── google-state.middleware.js
└── utils/
    ├── hash.js
    ├── jwt.js
    └── oauth-state.js

tests/
├── register.test.js
└── auth.test.js
```

El repositorio también incluye `package.json`, `package-lock.json`, `.env.example`, `.gitignore`, este README y la colección de Postman.

## Estrategias de Passport

### register

Utiliza `passport-local` y se encarga de:

- Validar los datos del registro.
- Normalizar el email.
- Verificar que el email no esté registrado.
- Hashear la contraseña mediante el helper de bcrypt.
- Crear al usuario con rol `user`.
- Entregar al controller los datos públicos del usuario.

El rol y el `googleId` enviados en el body no se incorporan a la cuenta creada.

### login

Utiliza `passport-local`:

- Valida email y contraseña.
- Normaliza el email.
- Busca al usuario incluyendo explícitamente el hash.
- Compara la contraseña con bcrypt.
- Entrega `id`, `email` y `role` al controller.

Las credenciales incorrectas devuelven el mismo mensaje genérico. Una cuenta de Google sin contraseña local también se rechaza mediante este método.

**El controller genera el JWT y configura la cookie; la estrategia no genera el token de autenticación.**

### current

Utiliza `passport-jwt`:

- Extrae el JWT desde la cookie `currentUser`.
- Verifica la firma con `JWT_SECRET`.
- Permite únicamente el algoritmo `HS256`.
- Comprueba el vencimiento y los campos esperados.
- Entrega `id`, `email` y `role` mediante `req.user`.

### google

Utiliza `passport-google-oauth20` y se registra cuando las credenciales de Google están configuradas.

- Busca al usuario por `googleId`.
- Reutiliza la cuenta si ya existe.
- Para crear una cuenta, exige un email verificado por Google.
- Crea al nuevo usuario con rol `user` y sin contraseña local.
- Entrega al controller los datos necesarios para generar nuestro JWT.

Si el email pertenece a otra cuenta, responde `409`. No se vinculan cuentas automáticamente por coincidencia de email.

La integración con Google se incorporó como práctica propuesta por el docente en clase.

### Extensión a otros proveedores

`app.js` inicializa Passport y llama a la configuración central.

La organización permite incorporar estrategias adicionales, como GitHub, desde la configuración sin modificar la inicialización de Passport en `app.js`. Cada proveedor puede requerir nuevas rutas, variables de entorno y campos de identificación.

No se utiliza una sesión persistente de Passport en el servidor: las autenticaciones se ejecutan con `session: false`.

## Modelos

### User

| Campo | Descripción |
| --- | --- |
| `first_name` | Nombre; obligatorio para el registro local. |
| `last_name` | Apellido; obligatorio para el registro local. |
| `email` | Email normalizado y único. |
| `password` | Hash bcrypt; obligatorio para cuentas sin `googleId`. |
| `googleId` | Identificador de Google, opcional y único cuando está presente. |
| `role` | `user`, `organizer` o `admin`; por defecto `user`. |

Los nombres de una cuenta de Google se toman del perfil cuando están disponibles.

El campo `password` tiene `select: false`. El login local lo solicita expresamente para la comparación, pero nunca lo devuelve en la respuesta.

Las cuentas creadas con Google no guardan una contraseña local ni los tokens de acceso de Google.

### Event

Modelo base para las próximas etapas:

- `title`
- `description`
- `date`
- `location`
- `capacity`

El CRUD de eventos todavía no está implementado. El endpoint inicial devuelve una lista vacía.

## Rutas disponibles

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/health` | Comprueba que el servidor HTTP responde. |
| GET | `/api/events` | Devuelve la lista inicial vacía de eventos. |
| GET | `/api/sessions` | Confirma que el recurso sessions está disponible. |
| POST | `/api/sessions/register` | Registra un usuario local. |
| POST | `/api/sessions/login` | Autentica con email y contraseña. |
| GET | `/api/sessions/current` | Consulta el usuario del JWT; requiere cookie válida. |
| POST | `/api/sessions/logout` | Elimina la cookie de autenticación. |
| GET | `/api/sessions/google` | Inicia la autenticación con Google. |
| GET | `/api/sessions/google/callback` | Procesa el retorno de Google. |

Los ejemplos utilizan datos ficticios. MongoDB genera los identificadores reales.

### GET /api/health

```http
GET http://localhost:3000/api/health
```

Respuesta `200`:

```json
{
  "status": "ok",
  "message": "Servidor activo"
}
```

Confirma que HTTP responde. No ejecuta una comprobación de MongoDB en cada solicitud.

### GET /api/events

```http
GET http://localhost:3000/api/events
```

Respuesta `200`:

```json
{
  "status": "success",
  "payload": []
}
```

### GET /api/sessions

```http
GET http://localhost:3000/api/sessions
```

Respuesta `200`:

```json
{
  "status": "success",
  "message": "Recurso de sesiones disponible."
}
```

No comprueba autenticación. Para eso se utiliza `/current`.

### POST /api/sessions/register

```http
POST http://localhost:3000/api/sessions/register
Content-Type: application/json
```

Body:

```json
{
  "first_name": "Ana",
  "last_name": "Pérez",
  "email": "Ana@Mail.com ",
  "password": "Secreta123"
}
```

Respuesta `201`:

```json
{
  "status": "success",
  "payload": {
    "id": "507f1f77bcf86cd799439011",
    "first_name": "Ana",
    "last_name": "Pérez",
    "email": "ana@mail.com",
    "role": "user"
  }
}
```

Validaciones:

- Body de tipo objeto JSON.
- Nombre, apellido, email y contraseña obligatorios y de tipo texto.
- Nombre y apellido sin espacios iniciales o finales.
- Email normalizado con `trim()` y `toLowerCase()`.
- Formato de email válido.
- Contraseña de al menos 8 caracteres y como máximo 72 bytes en UTF-8.
- Email no registrado previamente.

La contraseña no se recorta ni transforma antes de hashearla. El límite máximo se mide en bytes porque algunos caracteres, como los emojis, ocupan varios bytes.

Ejemplo de respuesta `400`:

```json
{
  "status": "error",
  "message": "Faltan campos obligatorios"
}
```

El mensaje depende de la validación que falle.

Respuesta `409` por duplicado:

```json
{
  "status": "error",
  "message": "El email ya está registrado"
}
```

El control de duplicados combina una consulta previa y el manejo del error del índice único de MongoDB.

### POST /api/sessions/login

```http
POST http://localhost:3000/api/sessions/login
Content-Type: application/json
```

Body:

```json
{
  "email": "ana@mail.com",
  "password": "Secreta123"
}
```

Respuesta `200`, junto con la cookie `currentUser`:

```json
{
  "status": "success",
  "message": "Login correcto"
}
```

Credenciales incorrectas o incompletas: `401`.

```json
{
  "status": "error",
  "message": "Credenciales inválidas"
}
```

El mensaje no distingue entre un email inexistente, una contraseña incorrecta o una cuenta sin contraseña local.

### GET /api/sessions/current

```http
GET http://localhost:3000/api/sessions/current
```

No requiere body ni Bearer token. El cliente debe enviar la cookie `currentUser`.

Respuesta `200`:

```json
{
  "status": "success",
  "payload": {
    "id": "507f1f77bcf86cd799439011",
    "email": "ana@mail.com",
    "role": "user"
  }
}
```

Sin cookie o con token inválido, manipulado o vencido: `401`.

```json
{
  "status": "error",
  "message": "No autenticado"
}
```

Los datos provienen del JWT. En esta etapa no se vuelve a consultar al usuario en MongoDB.

### POST /api/sessions/logout

```http
POST http://localhost:3000/api/sessions/logout
```

No requiere body ni una estrategia de Passport.

Respuesta `200`:

```json
{
  "status": "success",
  "message": "Sesión cerrada"
}
```

La respuesta elimina `currentUser` del cliente que realizó la petición. Luego, `/current` debe responder `401` desde ese mismo cliente.

El logout no revoca copias del JWT que pudieran haberse conservado; esas copias siguen siendo válidas hasta su vencimiento.

## JWT y cookie de autenticación

El JWT contiene:

```json
{
  "id": "507f1f77bcf86cd799439011",
  "email": "ana@mail.com",
  "role": "user"
}
```

La biblioteca agrega `iat` y `exp`.

El token se firma con `HS256` y `JWT_SECRET`. Nunca incluye la contraseña ni su hash. La firma permite verificar su integridad; el contenido del JWT no está cifrado.

| Propiedad de la cookie | Valor |
| --- | --- |
| Nombre | `currentUser` |
| `httpOnly` | `true` |
| `sameSite` | `lax` |
| `maxAge` | `3600000` milisegundos, una hora |
| `secure` | `true` en producción |
| `path` | `/` |

La duración de la cookie y la expiración del JWT son independientes. Con `JWT_EXPIRES_IN=1h`, ambas duran una hora.

Si el JWT vence antes que la cookie, el servidor igualmente lo rechaza.

En producción se requiere HTTPS para enviar la cookie marcada como `secure`.

## Configuración y uso de Google

### Configurar el cliente OAuth

1. Crear o seleccionar un proyecto en Google Cloud.
2. Configurar la aplicación en Google Auth Platform.
3. Crear un cliente OAuth de tipo Aplicación web.
4. Registrar esta URI de retorno para el entorno local:

```text
http://localhost:3000/api/sessions/google/callback
```

5. Copiar el ID y el secreto al `.env`.
6. Configurar `GOOGLE_CALLBACK_URL` con la misma URI.
7. Reiniciar el servidor.

La URI debe coincidir exactamente con la registrada en Google, incluido el puerto y el path.

El archivo JSON descargado de Google sirve como respaldo de las credenciales. El proyecto no lo carga automáticamente: utiliza las variables del `.env`.

### Iniciar sesión

Abrir en el navegador:

```text
http://localhost:3000/api/sessions/google
```

La API prepara `state` y responde con una redirección a Google. Se solicitan los permisos `openid`, `profile` y `email`.

Luego de elegir la cuenta y completar el consentimiento, Google redirige al callback.

El callback:

1. Valida `state`.
2. Ejecuta la estrategia `google`.
3. Busca o crea al usuario.
4. Ejecuta el controller de login.
5. Genera nuestro JWT y establece `currentUser`.

Respuesta final `200`:

```json
{
  "status": "success",
  "message": "Login correcto"
}
```

Después, consultar `/api/sessions/current` desde ese mismo navegador.

### Cuenta existente

Un segundo acceso con el mismo `googleId` reutiliza al usuario y conserva su identificador de MongoDB.

Si se intenta crear una cuenta de Google cuyo email ya pertenece a otra cuenta, se devuelve `409`:

```json
{
  "status": "error",
  "message": "Este email ya tiene una cuenta. Iniciá sesión con su método original."
}
```

La vinculación entre una cuenta local y una cuenta de Google no está implementada.

### Protección con state

Antes de redirigir a Google se genera un valor aleatorio.

Se guarda una copia dentro de un JWT temporal firmado, en la cookie `googleOAuthState`, con estas opciones:

- `httpOnly: true`.
- `sameSite: "lax"`.
- `secure: true` en producción.
- Path `/api/sessions/google`.
- Duración de diez minutos.

Al regresar, se verifica la firma, el vencimiento, el propósito del token y la coincidencia con el `state` recibido. La cookie temporal se elimina al procesar el callback.

Este token temporal no autentica al usuario ni reemplaza la cookie `currentUser`.

Un callback sin un `state` válido responde `401`:

```json
{
  "status": "error",
  "message": "La solicitud de autenticación con Google es inválida o venció"
}
```

### Google deshabilitado

Si las credenciales no están configuradas, las rutas de Google responden `503`:

```json
{
  "status": "error",
  "message": "El inicio de sesión con Google no está configurado"
}
```

El registro, login local, current y logout siguen disponibles.

## Códigos HTTP

| Código | Uso |
| --- | --- |
| `200` | Consulta, login o logout exitoso. |
| `201` | Registro local exitoso. |
| `302` | Redirección para iniciar el acceso con Google. |
| `400` | Datos de registro inválidos o parámetros no admitidos en el inicio de Google. |
| `401` | Credenciales, JWT o flujo de autenticación inválidos. |
| `409` | Email duplicado o conflicto entre cuentas. |
| `500` | Error interno inesperado. |
| `503` | Integración con Google no configurada. |

Los errores internos se registran en el servidor y se responden con un mensaje general.

## Pruebas con Postman

El repositorio incluye:

```text
CODER - 95280.postman_collection.json
```

La colección de clase se amplió con los endpoints actuales.

Importarla en Postman y revisar las variables:

| Variable | Ejemplo |
| --- | --- |
| `base_url` | `http://localhost:3000` |
| `user_email` | `prueba-postman@example.com` |
| `user_password` | `Secreta123` |

Los datos de ejemplo son ficticios.

### Flujo local

1. Registrar un usuario: `201`.
2. Iniciar sesión: `200`.
3. Comprobar la cookie `currentUser`.
4. Consultar `/current`: `200`.
5. Ejecutar logout: `200`.
6. Consultar nuevamente `/current`: `401`.

Postman debe conservar las cookies entre solicitudes.

Para repetir un registro exitoso, cambiar `user_email`. Registrar otra vez el mismo email debe devolver `409`.

### Flujo de Google

El acceso interactivo se prueba en el navegador.

Las cookies del navegador y de Postman son independientes. Iniciar sesión en Brave no autentica automáticamente una solicitud enviada desde Postman.

Comprobaciones manuales realizadas:

- Acceso con Google y respuesta `Login correcto`.
- Consulta de `/current` con `id`, `email` y rol `user`.
- Documento en Atlas con `googleId` y sin contraseña local.
- Segundo acceso conservando el mismo usuario, sin duplicarlo.
- Intento de login local de esa cuenta rechazado con `401`.
- Callback directo sin iniciar el flujo rechazado con `401`.
- Logout desde el navegador y posterior rechazo de `/current`.

Para cerrar la sesión desde la consola del navegador, estando en una página de la API local:

```js
fetch("/api/sessions/logout", {
  method: "POST",
  credentials: "same-origin"
})
  .then((response) => response.json())
  .then(console.log);
```

La colección documenta el inicio de Google e incluye la prueba negativa del callback.

## Pruebas automatizadas

Se incorporaron a partir de la devolución docente de la preentrega 2 y se conservaron para comprobar el comportamiento después del refactor a Passport.

Herramientas:

- `node:test`: organiza y ejecuta las pruebas.
- Supertest: envía solicitudes HTTP a Express.
- `node:assert/strict`: comprueba los resultados.

Archivos:

- `tests/register.test.js`.
- `tests/auth.test.js`.

### Base exclusiva para pruebas

Los tests utilizan `plataforma_eventos_test`, configurada mediante `MONGO_TEST_URL`.

Comprueban que:

- La URI de prueba indique exactamente esa base.
- `MONGO_URL` no apunte a la base de pruebas.
- La conexión activa utilice la base esperada.

Cada ejecución genera emails únicos y elimina únicamente los usuarios creados por esa ejecución. No se vacían colecciones ni se elimina la base.

Los cambios de variables de entorno se realizan dentro del proceso de pruebas y no modifican el archivo `.env`.

### Ejecutar

Instalar también las dependencias de desarrollo:

```bash
npm ci --include=dev
```

Ejecutar:

```bash
npm test
```

Supertest utiliza directamente la aplicación Express. No es necesario iniciar otro servidor con `npm start` o `npm run dev`.

Sí se necesita acceso a la base de pruebas en MongoDB Atlas.

### Registro: ocho pruebas

1. Registro exitoso, normalización del email, protección del rol y contraseña hasheada.
2. Email duplicado con diferencias de mayúsculas y espacios.
3. Campos obligatorios faltantes.
4. Email inválido.
5. Contraseña demasiado corta.
6. Contraseña de 73 bytes.
7. Contraseña con emojis que supera los 72 bytes.
8. Contraseña con tipo incorrecto.

También se comprueba que los datos inválidos no generen usuarios.

La prueba exitosa verifica que la respuesta no incluya contraseña, que el hash tenga 12 rondas y que `bcrypt.compare()` reconozca la contraseña original.

### Autenticación: ocho pruebas

1. Login → current → logout → current rechazado, junto con los atributos de la cookie y el contenido del JWT.
2. Login con email inexistente.
3. Login con contraseña incorrecta.
4. Login sin contraseña.
5. Current sin cookie.
6. Current con un valor que no es un JWT.
7. Current con el rol del JWT manipulado sin actualizar su firma.
8. Current con JWT correctamente firmado pero vencido.

Se utiliza `request.agent(app)` para conservar cookies durante el flujo completo.

El archivo de autenticación genera un secreto JWT aleatorio para su proceso y configura una expiración de una hora.

La prueba de vencimiento utiliza un token ya expirado, sin esperas ni cambios en el servidor de desarrollo.

### Resultado comprobado

Después del refactor a Passport y de incorporar Google:

```text
tests 16
pass 16
fail 0
```

Estas 16 pruebas cubren registro local, login local, JWT, cookies, current y logout.

La interacción con Google y la protección del callback se comprobaron manualmente. La suite actual no automatiza el consentimiento ni las respuestas del proveedor externo.

Las pruebas automatizadas se ejecutan con `NODE_ENV=test`; no verifican un despliegue HTTPS de producción.

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm start` | Inicia el servidor. |
| `npm run dev` | Inicia el servidor con seguimiento de cambios. |
| `npm test` | Ejecuta las pruebas automatizadas. |

## Alcance y próximas etapas

La API conserva los contratos de registro, login, current y logout de la etapa anterior.

Todavía no incluye:

- Autorización de endpoints por rol.
- Vinculación de cuentas entre proveedores.
- Recuperación de contraseñas.
- Refresh tokens o revocación de JWT.
- CRUD completo de eventos.
- Inscripciones y control de cupos.

Los roles existen en el modelo y en el JWT, pero los permisos por rol se incorporarán posteriormente.

## Documentación de referencia

- [Passport](https://www.passportjs.org/)
- [passport-local](https://www.passportjs.org/packages/passport-local/)
- [passport-jwt](https://www.passportjs.org/packages/passport-jwt/)
- [passport-google-oauth20](https://www.passportjs.org/packages/passport-google-oauth20/)
- [OAuth 2.0 para aplicaciones web de Google](https://developers.google.com/identity/protocols/oauth2/web-server)
- [Supertest](https://github.com/forwardemail/supertest)
- [Test runner de Node.js](https://nodejs.org/api/test.html)
- [Assertions de Node.js](https://nodejs.org/api/assert.html)
- [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken)
- [bcrypt](https://github.com/kelektiv/node.bcrypt.js)
- [Mongoose](https://mongoosejs.com/docs/)

## Base de clase

El proyecto comenzó a partir del repositorio proporcionado por el profesor:

https://github.com/pablobianchi/coder-95280

Sobre esa base se adaptó la temática a talleres municipales y se incorporaron modelos, conexión a Atlas, registro seguro, JWT, cookies, estrategias de Passport, acceso con Google y pruebas automatizadas.

## Autor

Franco Dominici