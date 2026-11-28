# Inseption Chat

Aplicación Full Stack de mensajería en tiempo real construida con React, Vite, Zustand, TanStack Query, Node.js, Express, Socket.IO y PostgreSQL (Neon).

## Funcionalidades

- Registro e inicio de sesión con contraseñas cifradas y JWT.
- API protegida mediante middleware JWT.
- Canales persistentes: listar, crear, renombrar y eliminar. El canal `general` está protegido.
- Mensajes persistentes y eventos en tiempo real mediante Socket.IO autenticado.
- Interfaz responsive, temas claro/oscuro y filtro de palabras.

## Requisitos

- Node.js 22.22.2 (ver `.node-version`).
- PostgreSQL; Neon es compatible.

## Configuración local

1. Copia `.env.example` como `.env` en la raíz del repositorio.
2. Configura `DATABASE_URL`, `JWT_SECRET`, `PORT=5001` y `NODE_ENV=development`.
3. Ejecuta `backend/database/schema.sql` en tu base de datos Neon.
4. Instala dependencias del frontend: `npm ci`.
5. Instala dependencias del backend: `npm --prefix backend ci`.
6. Terminal 1: `npm --prefix backend run dev`.
7. Terminal 2: `npm run dev`.
8. Abre la URL local que indique Vite.

En desarrollo, Vite reenvía `/api` y `/socket.io` al backend en `localhost:5001`.

## Variables de entorno

El archivo `.env` debe permanecer en la raíz y nunca debe subirse al repositorio.

- `DATABASE_URL`: cadena de conexión PostgreSQL de Neon.
- `JWT_SECRET`: secreto aleatorio largo (mínimo 32 caracteres; se recomienda 64 bytes aleatorios).
- `PORT`: puerto del backend (local: `5001`; Render asigna el suyo).
- `NODE_ENV`: `development` o `production`.
- `FRONTEND_URL`: opcional, solo si el frontend se aloja en un origen diferente. En Render con frontend servido por Express en el mismo dominio no hace falta.

Genera un secreto localmente con:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

No compartas ni publiques `.env`, contraseñas, cadenas de conexión o tokens. Si alguno se expuso, rótalo en el proveedor correspondiente.

## Comprobaciones

```bash
npm run check
```

Este comando ejecuta ESLint, el build de Vite y la comprobación sintáctica del backend.

## Despliegue en Render

El archivo `render.yaml` configura un único servicio web Node:

- Instala dependencias de frontend y backend.
- Construye `dist`.
- Arranca Express, que sirve `dist`, la API REST y Socket.IO desde el mismo dominio.

En Render configura las variables `DATABASE_URL` y `JWT_SECRET`. No configures `PORT`: Render la asigna automáticamente. Ejecuta `backend/database/schema.sql` en Neon antes de probar producción.

Tras el despliegue, verifica `https://TU-SERVICIO.onrender.com/health`, el registro, el inicio de sesión, canales, mensajes y Socket.IO.

## Notas de entrega

El archivo de entrega no incluye `.env`, `node_modules`, `dist` ni `.git`. Instala dependencias con los comandos anteriores.
