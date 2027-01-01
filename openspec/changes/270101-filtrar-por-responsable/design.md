# Design

## Context

Ver [proposal.md](./proposal.md) y [specs/tasks/spec.md](./specs/tasks/spec.md). Hoy `TasksController.index` acota solo por `status` con `listTasksValidator`, y `tasks-page.tsx` guarda ese filtro en la dirección. La tarea abierta vuelve siempre a `/tasks` sin parámetros.

## Goals / Non-Goals

**Goals:** el mismo trato que el filtro por estado (en la API y en la dirección); sin migración, rutas ni dependencias nuevas.

**Non-Goals:** actualizar la lista sola, componentes nuevos de shadcn, arreglar comportamientos de la vista actual que no dependen de «Mías», y lo que deja fuera `requirement.md`.

## Decisions

### Datos

Sin cambios. Se lee `tasks.assignee_id`.

### Ruta

| Ruta | Autorización | Query | Respuesta | Errores, por orden |
|---|---|---|---|---|
| `GET /api/v1/tasks` | `middleware.auth()`, sin más | `status` (como hoy) y `assignee=me`, los dos opcionales | 200, lista en forma `TaskTransformer`, sin cambios | 401, 422 |

```json
422 { "errors": [{ "message": "...", "rule": "enum", "field": "assignee" }] }
```

Se eligió `assignee=me`. Se descartó `assignee=<id>`, que permitiría filtrar por otra persona (decisión 1), y `mine=true`, que obliga a decidir qué significan `false`, `0` o `1`.

### API

- `models/task.ts`: `TASK_ASSIGNEE_FILTERS = ['me'] as const`, junto a `TASK_STATUSES`.
- `validators/task.ts`: `assignee: vine.enum(TASK_ASSIGNEE_FILTERS).optional()` en `listTasksValidator`.
- `?assignee=` vacío equivale a no ponerlo, y lo fija un test. No está comprobado si VineJS ya convierte `''` en ausente (las dependencias no están instaladas): si no, se normaliza en `listTasksValidator`, sin cambiar el trato de `status`.
- `TasksController.index` recibe `auth` y, con `assignee`, añade `where('assigneeId', auth.getUserOrFail().id)`. La rama de estado y el orden no cambian.
- El comentario de `index` deja de decir que la lista no se filtra por quién la pide.
- OpenAPI, en el mismo controlador: `@ApiQuery` de `assignee`; reescribir la descripción de la operación, la de `status` (ya no es «la única dimensión») y la del 422. `schemas.ts` no cambia. Se regenera `docs/api/openapi.json`, y `.adonisjs/` arrancando el servidor.

### Pantalla

- `lib/api.ts`: `listTasks(token, { status, assignee })`, que solo añade a la query los que tienen valor. En `translate`, `enum` sobre `assignee` → «El filtro por responsable que has pedido no es válido.», sin enseñar los valores. Actualizar el comentario de la función.
- `components/task-assignee-filter.tsx`, nuevo, con el patrón de `task-filter.tsx`: grupo «Filtrar por responsable», botones nativos «Todo el equipo» y «Mías» con `aria-pressed`. Sin valor o vacío marca «Todo el equipo»; con un valor no válido, ninguno.
- `pages/tasks-page.tsx`:
  - lee `assignee` de la dirección; el efecto de carga depende también de él;
  - cada filtro cambia solo su parámetro y conserva el otro. «Volver a la vista por defecto» quita los dos;
  - filtro no válido: se mira `fieldErrors.status` y `fieldErrors.assignee`, y se muestran los que haya. Con error de `assignee`, la frase que sigue es «Por eso no ves ninguna tarea: no significa que no haya ninguna.»; si solo falla el estado, la de hoy;
  - la consulta que cuenta las hechas (en la carga y tras un 404 al cambiar estado) solo se hace sin ningún parámetro de filtro;
  - con `assignee=me` y error de carga no se pinta ningún estado vacío;
  - los estados vacíos de «Mías» se deciden antes que los de hoy:

| Caso | Título | Texto |
|---|---|---|
| «Mías», sin estado | No tienes ninguna tarea pendiente ni en curso | Lo ves así por el filtro «Mías». Elige «Todo el equipo» para quitarlo. |
| «Mías» y estado | No tienes ninguna tarea en «{estado}» | Lo ves así por los filtros puestos. Prueba con otro estado o elige «Todo el equipo». |

- La cabecera «Tareas del equipo» y su texto se quedan como están también con «Mías»: la decisión 7 habla del mensaje de lista vacía.
- Crear con un `assignee` no válido en la dirección no añade aviso: la tarea se crea, sigue el de filtro no válido y se ve al volver a la vista por defecto.
- La pantalla no filtra por responsable por su cuenta: lo hace la API (decisión 5). Crear da siempre una tarea propia, así que `matchesFilter` sigue mirando solo el estado. Una fila cuyo estado se cambia tras reasignarla otra sesión muestra al nuevo responsable y sigue a la vista.
- `components/task-item.tsx`: el enlace a la tarea lleva la query de la lista (`/tasks/12?status=done&assignee=me`).
- `pages/task-page.tsx`: los tres enlaces de vuelta y la navegación tras borrar van a `/tasks` con la query de su propia dirección. La petición de la tarea no cambia. Se descartó pasarla en el `state` de la navegación, que se pierde al abrir en otra pestaña.

### Documentación

| Documento | Qué cambia |
|---|---|
| `docs/capabilities/tasks/README.md` | La query de `GET /tasks` y un ejemplo; las reglas y el componente nuevo; el fichero de tests nuevo y su recuento |
| `docs/architecture.md` | Donde enumera lo que cubre `validators/task.ts`, el filtro por responsable |
| `docs/prd/flowsync-mvp.md` | Punto 6 del alcance, E2, RF-16 («idéntica» sin «Mías»), RF-20 (el estado ya no es la única dimensión) y la aceptación de RF-26; en PA-3 y PA-5, que el filtro «Mías» existe, sin cerrarlas |
| `docs/prd/alcance-mvp.md` | La fila 6 (el filtro por estado ya no es la única dimensión) y la exclusión «Vista «lo mío» / filtro por responsable»: fuera queda solo la vista aparte |
| `us-filtrar-por-estado.md` | CA-15 |
| `us-lista-compartida.md` | «El mismo conjunto» vale sin «Mías» |

### Cómo se prueba

- `backend/tests/functional/tasks/mine.spec.ts`, nuevo, con dos cuentas y `withGlobalTransaction`; el responsable ajeno se fija en el modelo, sin depender de reasignar. No se llama `…assignee.spec.ts` para no mezclarse con `--files=assignee`.
- `filter.spec.ts` y el resto pasan sin cambios.
- La pantalla, a mano con dos sesiones; `npm run lint && npm run build`.

## Risks / Trade-offs

- [`reasignar-responsable` toca a la vez la spec `tasks`, `task-page.tsx`, el README, `openapi.json` y `.adonisjs/`] → Los dos deltas no modifican el mismo requisito. Quien llegue segundo trae lo del primero, regenera lo generado, refresca el delta y vuelve a aprobar.
- [Reasignar desde la pantalla y ver que desaparece de «Mías» necesita `reasignar-responsable` implementado] → La regla se prueba ya por API; el recorrido en pantalla, cuando los dos estén en la rama.
- [La propuesta de `reasignar-responsable` dice que este change espera] → Quedó anticuada por el acuerdo; no se edita desde aquí.
- [Un enlace con `assignee=me` enseña a quien lo abre sus tareas, no las de quien lo envía] → Es lo que significa «Mías».
