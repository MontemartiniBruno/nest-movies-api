# Star Wars API

REST API para gestión de películas de Star Wars, construida con NestJS y TypeScript.

## Stack

- **Framework:** NestJS + TypeScript
- **Base de datos:** PostgreSQL + TypeORM
- **Autenticación:** JWT + Passport
- **Documentación:** Swagger
- **Testing:** Jest (unit + e2e)
- **Infraestructura:** Docker + docker-compose

## Requisitos

- Node.js v22+
- Docker y Docker Compose

## Instalación local

**1. Cloná el repositorio:**
```bash
git clone https://github.com/MontemartiniBruno/nest-movies-api
cd nest-movies-api
```

**2. Instalá dependencias:**
```bash
npm install
```

**3. Configurá las variables de entorno:**
```bash
cp .env.example .env.development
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

## Tests

**Unit tests:**
```bash
npm run test
```

**Unit tests con coverage:**
```bash
npm run test:cov
```

**E2E tests:**
```bash
# Levantá la DB de test primero
docker-compose up db-test -d

npm run test:e2e
```

## Endpoints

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

## Autenticación

La API usa JWT Bearer tokens. Para endpoints protegidos:

```
Authorization: Bearer <token>
```

Roles disponibles: `admin`, `user`

## Nota sobre creación de usuarios admin

El campo `role` está disponible en el endpoint de registro por conveniencia para evaluar el proyecto, lo que permite crear usuarios admin directamente desde el POST `/auth/register`. En un entorno productivo con datos sensibles, este campo se eliminaría del DTO y la creación de administradores se haría mediante un seed script o un endpoint protegido que requiera autenticación previa de otro admin.

## Casos de prueba

### Unit tests

**AuthService**
- Hashea la contraseña y crea el usuario al registrar
- Retorna access token con credenciales válidas al hacer login
- Lanza `UnauthorizedException` si el email no existe
- Lanza `UnauthorizedException` si la contraseña es incorrecta

**AuthController**
- Delega correctamente el registro al servicio
- Delega correctamente el login al servicio

**UsersService**
- Crea un usuario exitosamente
- Lanza `ConflictException` si el email ya existe
- Retorna usuario por email
- Retorna `null` si el email no existe
- Retorna usuario por id
- Lanza `NotFoundException` si el id no existe

**MoviesService**
- Retorna lista paginada con metadata correcta
- Retorna película por id
- Lanza `NotFoundException` si la película no existe
- Crea película exitosamente
- Lanza `ConflictException` si el `episodeId` ya existe
- Actualiza película exitosamente
- Lanza `NotFoundException` al actualizar si la película no existe
- Elimina película exitosamente
- Lanza `NotFoundException` al eliminar si la película no existe

**MoviesController**
- Delega y retorna lista paginada
- Delega y retorna película por id
- Delega y retorna película creada
- Delega y retorna película actualizada
- Delega eliminación sin errores
- Delega sincronización al SwapiService

**SwapiService**
- Sincroniza películas nuevas desde SWAPI
- Omite películas que ya existen en la base de datos
- Retorna `{ synced: 0, skipped: 0, syncedEpisodes: [] }` si SWAPI devuelve lista vacía
- Lanza `ServiceUnavailableException` si la llamada HTTP a SWAPI falla
- Sincroniza y omite correctamente con múltiples películas (parcial)

### E2E tests

**Auth**
- `POST /auth/register` — registra admin con role explícito (201)
- `POST /auth/register` — registra usuario sin role, asigna `user` por defecto (201)
- `POST /auth/register` — retorna 409 si el email ya existe
- `POST /auth/login` — retorna JWT para admin con credenciales válidas
- `POST /auth/login` — retorna JWT para user con credenciales válidas
- `POST /auth/login` — retorna 401 con credenciales inválidas

**Movies — autorización**
- `GET /movies/:id` — retorna 401 sin token
- `GET /movies` — retorna 200 con token válido
- `POST /movies` — retorna 403 si el rol es USER
- `POST /movies/sync` — retorna 403 si el rol es USER

**Movies — CRUD**
- `POST /movies` — ADMIN crea película exitosamente (201)
- `POST /movies` — retorna 409 si el `episodeId` ya existe
- `GET /movies?page=1&limit=10` — retorna listado paginado con metadata correcta
- `GET /movies/:id` — USER puede ver el detalle de una película (200)
- `PATCH /movies/:id` — USER no puede actualizar (403)
- `DELETE /movies/:id` — USER no puede eliminar (403)
- `PATCH /movies/:id` — ADMIN actualiza película exitosamente (200)
- `DELETE /movies/:id` — ADMIN elimina película exitosamente (200)
- `GET /movies/:id` — retorna 404 después de eliminar

## Decisiones técnicas

- **TDD:** Todos los módulos fueron desarrollados siguiendo Test Driven Development
- **Arquitectura modular:** Cada dominio (auth, users, movies) es un módulo independiente y encapsulado
- **Conventional Commits:** Enforceado con commitlint + husky
- **Coverage mínimo:** 80% enforceado en el pipeline de tests
- **Response envelope:** Todas las respuestas siguen el formato `{ success, data, timestamp }`
- **Paginación:** El listado de películas soporta paginación y filtro por director
- **SWAPI Sync:** Endpoint admin-only idempotente — verifica `episodeId` antes de insertar, por lo que puede ejecutarse múltiples veces sin crear duplicados. Las inserciones se realizan en una única transacción (rollback completo si algo falla) y en batch (un solo `save` para todas las películas nuevas). Si SWAPI no está disponible, responde `503` en lugar de exponer el error interno. La respuesta incluye `syncedEpisodes` con los IDs de los episodios efectivamente sincronizados.

## Colección Postman

Importá la colección para testear todos los endpoints directamente:

```
docs/postman.json
```

O importala directo en Postman: `File → Import → seleccioná docs/postman.json`

## Deploy

- **API:** [https://nest-movies-api-production.up.railway.app/]
- **Swagger:** [https://nest-movies-api-production.up.railway.app/api/docs]
