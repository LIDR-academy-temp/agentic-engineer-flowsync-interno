# Arquitectura de FlowSync

## Diagrama de contenedores

El diagrama muestra las piezas de FlowSync que se ejecutan por separado y cómo hablan entre
sí: la SPA de React que corre en el navegador, la API de AdonisJS que escucha en el puerto
3333, el fichero SQLite donde vive todo el estado, y el `localStorage` del navegador, que es
el único sitio donde persiste la sesión. Es un diagrama de contenedores, así que no entra en
los controladores, modelos ni transformers de dentro de la API: eso queda resumido debajo.
Todo lo dibujado está leído del código —`start/routes.ts`, `config/database.ts`,
`config/auth.ts`, `frontend/src/lib/api.ts` y `frontend/src/routes/app-routes.tsx`—; lo que no
se ha podido verificar leyendo ficheros no aparece.

```mermaid
C4Container
    title Diagrama de contenedores de FlowSync

    Person(miembro, "Miembro del equipo", "Se registra inicia sesion y trabaja sobre la lista compartida de tareas")

    System_Boundary(flowsync, "FlowSync") {
        Container(spa, "SPA de FlowSync", "React 19 + react-router + Vite 8 + Tailwind v4 + shadcn/ui", "Pantallas de login registro perfil lista de tareas y tarea suelta. Los guards ProtectedRoute y PublicOnlyRoute deciden a que se llega con sesion y a que sin ella")
        ContainerDb(storage, "localStorage del navegador", "Web Storage API", "Guarda el token de acceso bajo la clave flowsync.token. Al arrancar la SPA lo revalida contra el perfil antes de darlo por bueno")
        Container(api, "API de FlowSync", "AdonisJS 7 sobre Node escuchando en el puerto 3333", "Expone las rutas bajo /api/v1. Valida con VineJS 4 autentica con access tokens opacos y devuelve toda respuesta envuelta en data por el serializer del ApiProvider")
        ContainerDb(db, "Base de datos de FlowSync", "SQLite mediante better-sqlite3 en el fichero backend/tmp/db.sqlite3", "Tablas users auth_access_tokens tasks y task_comments. El esquema se genera desde las migraciones")
    }

    Rel(miembro, spa, "Usa desde el navegador", "HTTP en el puerto 5173")
    Rel(spa, storage, "Lee guarda y borra el token de sesion", "Web Storage API")
    Rel(spa, api, "Llama a /api/v1 con la cabecera Authorization Bearer", "JSON sobre HTTP con fetch desde src/lib/api.ts")
    Rel(api, db, "Lee y escribe", "SQL a traves de Lucid 22")
```

## Qué hay dentro de cada contenedor

**API de FlowSync** — las cuatro capas que atraviesa cada petición, en orden:

- **Rutas** ([`backend/start/routes.ts`](../backend/start/routes.ts)), todas bajo `/api/v1`.
  Referencian a los controladores por el mapa generado en `.adonisjs/server/controllers.ts`,
  no con imports perezosos. `silent_auth_middleware` corre en todas; la protección de acceso es
  `middleware.auth()` sobre los grupos `account`, `tasks` y `users`. Además, borrar una tarea y cambiar
  su título o su fecha exigen ser su responsable: lo comprueba el controlador, con
  `Task.assertAssignedTo`, y responde `403`. Cambiar el responsable no lo exige.

  | Método | Ruta | Controlador | Auth |
  |---|---|---|---|
  | POST | `/api/v1/auth/signup` | `NewAccountController.store` | no |
  | POST | `/api/v1/auth/login` | `AccessTokensController.store` | no |
  | GET | `/api/v1/account/profile` | `ProfileController.show` | sí |
  | POST | `/api/v1/account/logout` | `AccessTokensController.destroy` | sí |
  | GET | `/api/v1/tasks` | `TasksController.index` | sí |
  | POST | `/api/v1/tasks` | `TasksController.store` | sí |
  | GET | `/api/v1/tasks/:id` | `TasksController.show` | sí |
  | PATCH | `/api/v1/tasks/:id/status` | `TaskStatusesController.update` | sí |
  | PATCH | `/api/v1/tasks/:id/title` | `TaskTitlesController.update` | sí |
  | PATCH | `/api/v1/tasks/:id/assignee` | `TaskAssigneesController.update` | sí |
  | PUT | `/api/v1/tasks/:id/due-date` | `TaskDueDatesController.update` | sí |
  | DELETE | `/api/v1/tasks/:id` | `TasksController.destroy` | sí |
  | GET | `/api/v1/tasks/:id/comments` | `TaskCommentsController.index` | sí |
  | POST | `/api/v1/tasks/:id/comments` | `TaskCommentsController.store` | sí |
  | GET | `/api/v1/users` | `UsersController.index` | sí |

- **Validadores** ([`backend/app/validators/`](../backend/app/validators/)) — VineJS 4 con
  `vine.create()`, consumidos con `request.validateUsing(...)`. `user.ts` cubre registro y
  login; `task.ts` cubre la creación, la edición del título, el cambio de responsable, el filtro por estado, el filtro por responsable, el cambio de estado, el día de
  referencia, la fecha de vencimiento y el texto de un comentario.

- **Modelos** ([`backend/app/models/`](../backend/app/models/)) — `User`, `Task` y `TaskComment`.
  No declaran columnas: extienden las clases de `database/schema.ts`, que está autogenerado desde
  las migraciones. `Task` aporta la relación `belongsTo` con su responsable, la `hasMany` con sus
  comentarios, la única definición de «vencida» del sistema (`isOverdueOn`) y la de quién puede
  borrarla o cambiar su título y su fecha (`assertAssignedTo`); `TaskComment`, la
  `belongsTo` con su autor; `User` aporta el mixin de auth, el proveedor de access tokens y el
  getter `initials`.

- **Transformers** ([`backend/app/transformers/`](../backend/app/transformers/)) — deciden qué
  sale por el cable. `UserTransformer` para la cuenta propia; `TaskTransformer` para la lista;
  `TaskDetailTransformer` para la tarea suelta, que es la única que lleva fecha de vencimiento
  y condición de vencida; `TaskCommentTransformer` para los comentarios; y
  `TaskAssigneeTransformer`, que recorta el responsable, el autor de un comentario o cada persona de
  `GET /users`, a lo justo para identificarlo. El envoltorio `{ data: ... }` lo pone
  [`providers/api_provider.ts`](../backend/providers/api_provider.ts), que inyecta
  `ctx.serialize()` en cada `HttpContext`.

**Base de datos** — una única conexión SQLite declarada en
[`backend/config/database.ts`](../backend/config/database.ts); los tests apuntan a otro fichero. Cuatro
tablas creadas por las migraciones de [`backend/database/migrations/`](../backend/database/migrations/):
`users`, `auth_access_tokens`, `tasks`, con `assignee_id` apuntando a `users` con
`onDelete CASCADE` y una `due_date` nulable, y `task_comments`, con `task_id` apuntando a `tasks` y
`author_id` a `users`, ambos con `onDelete CASCADE`.

**SPA de FlowSync** — [`frontend/src/lib/api.ts`](../frontend/src/lib/api.ts) es el único punto
de contacto con el backend: envuelve `fetch`, desenvuelve el `{ data }`, adjunta el `Bearer` y
traduce los errores de VineJS a `ApiError` con mensajes en castellano y `fieldErrors` por
campo. También es quien calcula el día de referencia local que exigen las lecturas con
vencimiento. La sesión vive en [`frontend/src/auth/`](../frontend/src/auth/) y las pantallas en
[`frontend/src/pages/`](../frontend/src/pages/), enrutadas por
[`app-routes.tsx`](../frontend/src/routes/app-routes.tsx): `/login`, `/register`, `/tasks`,
`/tasks/:id`, `/profile`, y cualquier otra cosa redirige a `/tasks`.

## Lo que no está dibujado, y por qué

- **No hay sistemas externos.** No se ha encontrado en el código ninguna integración con
  correo, pasarelas, colas ni almacenamiento externo, así que el diagrama no dibuja ninguna.
- **El registro Tuyau de `.adonisjs/client/registry/` no es una dependencia de la SPA.** Está
  pensado para consumo tipado desde el frontend, pero hoy `frontend/src/` no lo referencia en
  ningún sitio: quien lo usa es `backend/tests/bootstrap.ts`, para tipar el `apiClient` de Japa.
  Dibujarlo como un enlace entre SPA y API sería dibujar una intención, no el código.
- **El guard `web` de sesión no se dibuja.** Está configurado en `config/auth.ts` junto al
  guard `api`, pero ninguna ruta lo usa; el `default` es `api` y toda la autenticación real va
  por access tokens opacos.
- **Los tests no son un contenedor.** Las suites de `backend/tests/` no se ejecutan en
  producción, y usan su propio fichero SQLite (`tmp/db.test.sqlite3`).
