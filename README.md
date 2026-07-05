# Liga de Baloncesto Juvenil — Full Stack

API REST + Frontend desarrollados con **Node.js + Express + MongoDB** y **React + Vite**.

---

## Stack

### Backend
| Tecnología | Uso |
|---|---|
| Node.js + Express | Servidor HTTP y enrutamiento |
| MongoDB Atlas | Base de datos NoSQL |
| Mongoose | ODM y definición de esquemas |
| JWT (jsonwebtoken) | Autenticación de administradores |
| bcryptjs | Hash de contraseñas |
| express-validator | Validación de datos en backend |
| dotenv | Variables de entorno |
| morgan | Logging de requests |
| nodemon | Reinicio automático en desarrollo |

### Frontend
| Tecnología | Uso |
|---|---|
| React | Librería de UI |
| Vite | Bundler y servidor de desarrollo |
| React Router | Navegación SPA |

---

## Estructura del proyecto

```
Servidor/
├── server.js                        # Punto de entrada
├── .env                             # Variables de entorno (no subir a git)
├── src/
│   ├── config/
│   │   └── db.js
│   ├── modelos/
│   │   ├── Admin.model.js
│   │   ├── Temporada.model.js
│   │   ├── Equipo.model.js
│   │   ├── Jugador.model.js
│   │   └── Partido.model.js
│   ├── servicios/                   # Lógica de negocio
│   ├── controladores/               # Manejo de request/response
│   ├── middlewares/
│   │   ├── auth.js                  # Verificación JWT
│   │   └── validar.js
│   └── rutas/
│       ├── api.js
│       └── api/
│           ├── auth.route.js
│           ├── temporada.route.js
│           ├── equipo.route.js
│           ├── jugador.route.js
│           ├── partido.route.js
│           └── clasificacion.route.js
└── frontend/
    ├── src/
    │   ├── pages/                   # Inicio, Equipos, Jugadores, Partidos, Clasificacion
    │   │   └── admin/               # Login, Dashboard
    │   ├── components/
    │   │   └── Navbar.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   └── services/
    │       └── api.js
    └── dist/                        # Build de producción
```

---

## Instalación y configuración

### 1. Instalar dependencias

```bash
# Backend
npm install

# Frontend
cd frontend && npm install
```

### 2. Crear el archivo `.env`

```env
PORT=5000
MONGODB_URI=mongodb+srv://<usuario>:<password>@cluster.mongodb.net/liga_baloncesto
JWT_SECRET=clave_secreta_minimo_32_caracteres
JWT_EXPIRES_IN=8h
```

### 3. Crear admin y datos de prueba

```bash
node src/scripts/reset.js
```

Borra la base de datos y crea:
- Usuario admin (leído desde `.env`)
- Temporada, equipos y jugadores de prueba

### 4. Iniciar

```bash
# Backend
npm run dev    # desarrollo (nodemon)
npm start      # producción

# Frontend
cd frontend && npm run dev
```

Backend disponible en `http://localhost:5000`

---

## Modelos de datos

### Temporada
```
nombre  String   required  trim
anio    Number   required  min: 2000  max: 2100
activa  Boolean  default: false
date    Date
```

### Equipo
```
nombre      String    required  trim
entrenador  String    required  trim
temporada   ObjectId  ref: Temporada  required
date        Date
```

### Jugador
```
nombre    String    required  trim
apellido  String    required  trim
categoria String    required  enum: [Sub-12, Sub-14, Sub-16, Sub-18, Sub-21]
equipo    ObjectId  ref: Equipo  default: null
date      Date
```

### Partido
```
equipoLocal      ObjectId  ref: Equipo     required
equipoVisitante  ObjectId  ref: Equipo     required
temporada        ObjectId  ref: Temporada  required
fecha            Date      required
horario          String    required  (formato HH:MM)
lugar            String    required
estado           String    enum: [programado, jugado]  default: programado
resultado: {
  puntosLocal      Number
  puntosVisitante  Number
}
date  Date
```

---

## Endpoints

### Autenticación

| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| POST | `/api/auth/login` | Público | Devuelve token JWT |

```json
{ "usuario": "admin_liga", "password": "Admin2026!" }
```

**Header para rutas protegidas:**
```
x-access-token: <token>
```

---

### Temporadas

| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| GET | `/api/temporadas` | Público | Lista todas las temporadas |
| GET | `/api/temporadas/activa` | Público | Temporada activa actual |
| POST | `/api/temporadas` | Admin | Crea una temporada |
| PUT | `/api/temporadas/:id/activar` | Admin | Activa una temporada |

---

### Equipos

| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| GET | `/api/equipos` | Público | Lista equipos de la temporada activa |
| GET | `/api/equipos/:id` | Público | Equipo + jugadores + partidos |
| POST | `/api/equipos` | Admin | Crea equipo en temporada activa |
| PUT | `/api/equipos/:id` | Admin | Edita nombre y entrenador |
| DELETE | `/api/equipos/:id` | Admin | Elimina equipo (jugadores quedan sin equipo) |

---

### Jugadores

| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| GET | `/api/jugadores` | Público | Lista todos los jugadores |
| GET | `/api/jugadores?equipo=:id` | Público | Filtra por equipo |
| GET | `/api/jugadores/:id` | Público | Detalle de un jugador |
| POST | `/api/jugadores` | Admin | Crea jugador |
| PUT | `/api/jugadores/:id` | Admin | Edita nombre, apellido, categoría o equipo |
| DELETE | `/api/jugadores/:id` | Admin | Elimina jugador |

---

### Partidos

| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| GET | `/api/partidos` | Público | Lista todos los partidos |
| GET | `/api/partidos?estado=programado` | Público | Partidos pendientes |
| GET | `/api/partidos?estado=jugado` | Público | Resultados |
| GET | `/api/partidos/:id` | Público | Detalle de un partido |
| POST | `/api/partidos` | Admin | Crea partido |
| PUT | `/api/partidos/:id` | Admin | Edita fecha, horario, lugar |
| PUT | `/api/partidos/:id/resultado` | Admin | Carga resultado |
| DELETE | `/api/partidos/:id` | Admin | Elimina partido |

**Body para crear partido:**
```json
{
  "equipoLocal": "<objectId>",
  "equipoVisitante": "<objectId>",
  "fecha": "2026-06-15",
  "horario": "18:00",
  "lugar": "Gimnasio Municipal"
}
```

---

### Clasificación

| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| GET | `/api/clasificacion` | Público | Tabla calculada en tiempo real |

---

## Lógica de negocio

### Clasificación

Calculada en runtime sobre partidos `jugado` de la temporada activa.

```
Ganado  → 3 puntos
Empate  → 1 punto
Perdido → 0 puntos
```

**Desempate:** diferencia de tantos → tantos a favor

### Validaciones de negocio

- No se puede crear un equipo con el mismo nombre en la misma temporada
- No se puede crear una temporada duplicada por año
- No se pueden cargar resultados a partidos que no estén en `programado`
- Un partido no puede tener el mismo equipo como local y visitante
- Al crear o actualizar un jugador/partido se verifica que los equipos existan

### Gestión de temporadas

- Solo puede haber una temporada activa a la vez
- Al activar una temporada, el sistema desactiva todas las demás automáticamente
- Equipos y partidos se asocian a la temporada activa al momento de creación

### Eliminación de equipo

Al eliminar un equipo, sus jugadores **no se eliminan** — quedan con `equipo: null` y pueden reasignarse.

---

## Validaciones (express-validator)

```json
{
  "errores": [
    { "msg": "El nombre del equipo es obligatorio", "path": "nombre" }
  ]
}
```

| Entidad | Validaciones |
|---------|-------------|
| Temporada | nombre no vacío · año numérico entre 2000 y 2100 |
| Equipo | nombre y entrenador no vacíos |
| Jugador | nombre, apellido no vacíos · categoría dentro del enum |
| Partido | equipos válidos · fecha ISO · horario HH:MM · lugar no vacío |
| Resultado | puntosLocal y puntosVisitante enteros ≥ 0 |

---

## Seguridad

- Contraseñas con hash `bcrypt` (salt rounds: 10)
- Autenticación stateless con JWT
- Token en header `x-access-token`
- Rutas de escritura protegidas por middleware `authorization`
- No existe registro público de administradores

---

## Scripts útiles

```bash
node src/scripts/reset.js     # Vacía la base de datos y crea datos de prueba (solo desarrollo)
```

---

## Credenciales de prueba

Definidas en `.env` (`ADMIN_USUARIO`, `ADMIN_PASSWORD`, `ADMIN_EMAIL`) y creadas al ejecutar `node src/scripts/reset.js`.
