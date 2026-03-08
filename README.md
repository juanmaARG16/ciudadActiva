# CiudadActiva

Aplicacion web para reportar reclamos urbanos, visualizarlos en mapa y hacer seguimiento del estado en tiempo real comunitario.

## Descripcion

CiudadActiva permite a ciudadanos registrar incidencias (baches, luminarias, basura, etc.), votar reclamos existentes y ver respuestas oficiales.

La app esta construida con React + Vite y consume una API REST externa.

## Funcionalidades

- Registro e inicio de sesion de usuarios.
- Creacion de reclamos en 4 pasos: descripcion, foto, ubicacion y confirmacion.
- Geolocalizacion del usuario para adjuntar coordenadas.
- Mapa interactivo con marcadores por estado (Leaflet).
- Filtros por ciudad, categoria y estado.
- Votacion de reclamos.
- Respuestas oficiales y cambio de estado (roles `official`/`admin`).
- Perfil de usuario con edicion basica y listado de reclamos propios.

## Stack Tecnologico

- `React 18`
- `Vite 5`
- `Tailwind CSS 3`
- `React Router 6`
- `Axios`
- `React Leaflet` + `Leaflet`
- `react-hot-toast`
- `date-fns`
- `lucide-react`

## Scripts

```bash
npm run dev      # entorno de desarrollo
npm run build    # build de produccion
npm run preview  # previsualizar build local
```

## Requisitos

- Node.js 18+ (recomendado 20+)
- npm 9+

## Instalacion

```bash
npm install
npm run dev
```

Por defecto Vite levanta en `http://localhost:5173`.

## Backend e Integracion API

Actualmente el frontend usa una API remota hardcodeada en varios archivos:

`https://f3yiag8l79.execute-api.sa-east-1.amazonaws.com/ciudad`

Endpoints consumidos por la app:

- `POST /user_register`
- `POST /user_auth`
- `POST /get_all_requests`
- `POST /get_requests_by_id`
- `POST /new_request`
- `POST /new_vote`
- `POST /update_claim_vote`
- `POST /new_response`
- `POST /update_claim_status`

Tokens de sesion y perfil se guardan en `localStorage` con las claves:

- `ciudadactiva_auth_token`
- `ciudadactiva_auth_profile`

## Base de Datos

El archivo `MYSQL_SETUP.sql` incluye tablas para:

- `profiles`
- `claims`
- `responses`
- `claim_votes`

Nota: el script esta orientado a `MySQL 8+`.

## Rutas Principales

- `/` Inicio
- `/dashboard` Mapa y filtros
- `/reclamo/:id` Detalle de reclamo
- `/reclamo/nuevo` Nuevo reclamo (protegida)
- `/perfil` Perfil (protegida)
- `/login` Ingreso
- `/registro` Registro

## Estructura del Proyecto

```text
src/
	components/   # UI reutilizable (mapa, navbar, cards, badges)
	contexts/     # estado global de autenticacion
	helpers/      # utilidades (ej: base64)
	hooks/        # logica reutilizable (claims, geolocalizacion)
	pages/        # vistas/rutas
```

## Troubleshooting

- Si `npm run dev` falla al inicio:
	- Ejecuta `npm install` para instalar dependencias.
	- Verifica version de Node (`node -v`).
	- Si el puerto 5173 esta ocupado, inicia con `npm run dev -- --port 5174`.
- Si el login/registro falla:
	- Revisar disponibilidad de la API remota.
	- Validar credenciales y formato de payload esperados por backend.
- Si el mapa no muestra tiles:
	- Verificar conexion a internet (se usa OpenStreetMap).

