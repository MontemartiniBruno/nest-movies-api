# 🎬 Star Wars API

REST API para gestión de películas de Star Wars, construida con NestJS y TypeScript.

## 🚀 Stack

- **Framework:** NestJS + TypeScript
- **Base de datos:** PostgreSQL + TypeORM
- **Autenticación:** JWT + Passport
- **Documentación:** Swagger
- **Testing:** Jest (unit + e2e)
- **Infraestructura:** Docker + docker-compose

## ⚙️ Requisitos

- Node.js v22+
- Docker y Docker Compose

## 🛠️ Instalación local

**1. Cloná el repositorio:**
```bash
git clone https://github.com/tuusuario/star-wars-api.git
cd star-wars-api
```

**2. Instalá dependencias:**
```bash
npm install
```

**3. Configurá las variables de entorno:**
```bash
cp .env.example .env.development
# Editá .env.development con tus valores
```

**4. Levantá la base de datos:**
```bash
docker-compose up db -d
```

**5. Levantá la aplicación:**
```bash
npm run start:dev
```

La API estará disponible en `http://localhost:3000`  
Swagger en `http://localhost:3000/api/docs`

## 🧪 Tests

**Unit tests:**
```bash
npm run test
```

**Unit tests con coverage:**
```bash
npm run test -- --coverage
```

**E2E tests:**
```bash
# Levantá la DB de test primero
docker-compose up db-test -d

npm run test:e2e
```

## 📚 Endpoints

| Método | Ruta | Descripción | Acceso |
|--------|------|-------------|--------|
| POST | `/api/v1/auth/register` | Registro de usuario | Público |
| POST | `/api/v1/auth/login` | Login y obtención de JWT | Público |
| GET | `/api/v1/movies` | Listado paginado de películas | Público |
| GET | `/api/v1/movies/:id` | Detalle de película | USER / ADMIN |
| POST | `/api/v1/movies` | Crear película | ADMIN |
| PATCH | `/api/v1/movies/:id` | Actualizar película | ADMIN |
| DELETE | `/api/v1/movies/:id` | Eliminar película | ADMIN |
| POST | `/api/v1/movies/sync` | Sincronizar desde SWAPI | ADMIN |
| GET | `/api/v1/health` | Health check | Público |

## 🔐 Autenticación

La API usa JWT Bearer tokens. Para endpoints protegidos:

```
Authorization: Bearer <token>
```

Roles disponibles: `admin`, `user`

## 🏗️ Decisiones técnicas

- **TDD:** Todos los módulos fueron desarrollados siguiendo Test Driven Development
- **Arquitectura modular:** Cada dominio (auth, users, movies) es un módulo independiente y encapsulado
- **Conventional Commits:** Enforceado con commitlint + husky
- **Coverage mínimo:** 80% enforceado en el pipeline de tests
- **Response envelope:** Todas las respuestas siguen el formato `{ success, data, timestamp }`
- **Paginación:** El listado de películas soporta paginación y filtro por director
- **SWAPI Sync:** Endpoint admin-only para sincronizar películas desde la API pública de Star Wars

## 📮 Colección Postman

Importá la colección para testear todos los endpoints directamente:

```
docs/postman.json
```

O importala directo en Postman: `File → Import → seleccioná docs/postman.json`

## 🌐 Deploy

- **API:** [link al deploy en Railway]
- **Swagger:** [link al swagger en Railway]