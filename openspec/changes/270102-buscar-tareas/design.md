# Design

## Context

Ver [proposal.md](./proposal.md) y [specs/tasks/spec.md](./specs/tasks/spec.md). Hoy `TasksController.index` acota por `status` y `assignee` con `listTasksValidator` y devuelve la lista entera, sin paginar. `pages/tasks-page.tsx` guarda los filtros en la dirección. `components/task-item.tsx` y `pages/task-page.tsx` ya pasan la query entera al ir y volver.

## Goals / Non-Goals

**Goals:** una sola definición de «coincide», en la API; `q` tratado como los otros dos filtros; sin migración, rutas ni dependencias nuevas.

**Non-Goals:** arreglar comportamientos de la lista que no dependen de buscar (entre ellos, qué se pinta hoy sin búsqueda cuando la carga falla), componentes nuevos de shadcn y la descarga.

## Decisions

### Datos

Sin cambios. Se lee `tasks.title`.

### Ruta

| Ruta | Autorización | Query | Respuesta | Errores, por orden |
|---|---|---|---|---|
| `GET /api/v1/tasks` | `middleware.auth()`, sin más | `status` y `assignee` (como hoy) y `q`, todos opcionales | 200, lista en forma `TaskTransformer`, sin cambios | 401, 422 |

```json
422 { "errors": [{ "message": "...", "rule": "maxLength", "field": "q", "meta": { "max": 200 } }] }
```

Si `q` no es un texto, `rule` es `string`.

### Qué coincide

En `models/task.ts`, como única definición:

```ts
const foldForSearch = (text: string) =>
  text.normalize('NFD').replace(/[\u0301\u0308]/g, '').normalize('NFC').toLowerCase()
// Task#titleContains(search): foldForSearch(this.title).includes(foldForSearch(search))
```

- Solo se quitan el acento agudo (la tilde del castellano) y la diéresis. El resto de marcas distingue: ñ, ç, à.
- El `normalize('NFC')` final es obligatorio: descompuesta, «año» es `an` + virgulilla + `o`, y «an» la encontraría. De paso iguala un título guardado descompuesto con lo tecleado compuesto.
- `TasksController.index` filtra en memoria el resultado de la consulta, antes de serializar. `filter` conserva el orden, y `%`, `_` y `\` son texto sin escapar nada.
- Alternativas descartadas: `LIKE` (solo iguala mayúsculas ASCII y tiene comodines); una función SQLite registrada en la conexión (ata la regla al driver); una columna normalizada (migración, relleno y sincronizarla al crear y editar). Filtrar en memoria carga lo mismo que hoy sin buscar, y el techo es de unas 200 tareas (RNF-5).

### API

- `validators/task.ts`: `q: vine.string().trim().maxLength(200).optional()` en `listTasksValidator`. Vacío, o solo espacios, queda en `''` o ausente, y el controlador lo trata como no buscar.
- `config/app.ts`: `http.qs.parse.comma` a `false`, para que `?q=a,b` sea un texto y no dos. Ningún parámetro del API usa listas separadas por comas. **No comprobado:** no había `node_modules` para leer el valor por defecto ni los tipos; se confirma en los `.d.ts` al implementar (`backend/AGENTS.md`). El test de la coma literal fija el comportamiento.
- OpenAPI, en el controlador: `@ApiQuery` de `q`; la descripción de la operación (el «mismo conjunto» es para el mismo alcance y la misma búsqueda), la de `status` (se combina también con `q`) y la del 422. `schemas.ts` no cambia. Se regeneran `docs/api/openapi.json` y `.adonisjs/`.

### Pantalla

- `lib/api.ts`: `listTasks(token, { status, assignee, q })`, que solo añade los que tienen valor. `FIELD_LABELS.q = 'la búsqueda'`; `maxLength` sobre `q` → «La búsqueda no puede superar los 200 caracteres.», con mayúscula.
- `components/task-search.tsx`, nuevo: `<form role="search">` con etiqueta «Buscar por título», `Input` sin `maxLength`, «Buscar», «Quitar búsqueda» si hay una puesta y `FieldError`. Guarda el borrador y lo resincroniza cuando cambia la búsqueda puesta (sin `key`, que perdería el foco). Al enviar, recorta los extremos.
- `pages/tasks-page.tsx`:
  - `const search = (searchParams.get('q') ?? '').trim()`; el efecto de carga depende también de él;
  - enviar pone o borra `q` y conserva `status` y `assignee`. Si coincide con `search`, no navega. «Quitar búsqueda» borra `q` y lleva el foco al campo;
  - el 422 de `q` va a su propio estado, junto a los de filtro no válido (pueden darse a la vez). Con él no se pinta lista ni vacío, aunque se haya creado una tarea;
  - los vacíos de la búsqueda se deciden antes que los de hoy, con los textos de «Lista vacía al buscar»; con error de carga, ninguno;
  - la consulta que cuenta las hechas (en la carga y tras un 404 al cambiar estado) no se lanza con búsqueda.
- El vacío de la búsqueda lleva su propio botón «Quitar búsqueda», como «Ver las hechas», además del que está junto al campo. Los dos hacen lo mismo, foco incluido.
- Crear con búsqueda puesta. La pantalla no compara títulos. Tras el `POST`, con los filtros y la búsqueda de ese momento (leídos de un `ref`, no de la clausura), por este orden:
  1. con un `assignee` no válido, ni aviso ni comprobación, como hoy;
  2. si el estado deja fuera la tarea, el aviso de hoy, sin comprobación;
  3. si no, pide la lista y solo mira si trae el identificador creado. Si lo trae, añade la fila creada sin duplicarla y sin sustituir las demás, para no pisar cambios de estado en vuelo. Si la vista cambia antes de la respuesta, se descarta. El fallo se captura aparte, porque no es un fallo al crear: un 422 (búsqueda rechazada) no añade aviso, porque ya está el del campo; la red o el servidor, el de que no se ha podido comprobar.
- `task-item.tsx` y `task-page.tsx` no cambian: ya conservan la query.

### Documentación

| Documento | Qué cambia |
|---|---|
| `docs/capabilities/tasks/README.md` | `q` en `GET /tasks` y un ejemplo; las reglas y el componente nuevo; el fichero de tests nuevo y su recuento |
| `docs/architecture.md` | Donde enumera lo que cubre `validators/task.ts`, la búsqueda |
| `docs/prd/flowsync-mvp.md` | La aceptación de RF-27, que remite a `requirement.md`, y RF-16: «el mismo conjunto» es sin «Mías» ni búsqueda |

### Dependencias con `270102-exportar-tareas`

Su decisión 15 pide que la descarga acote como la lista, búsqueda incluida, y la 16, que quien llegue segundo refresque su delta. Si al implementar o archivar este change la descarga ya existe, se para: hay que añadir al contrato la descarga de una lista buscada y volver a aprobar. Si llega después, lo cubre aquel.

### Cómo se prueba

- `backend/tests/functional/tasks/search.spec.ts`, nuevo, con dos cuentas y `withGlobalTransaction`: los escenarios de API, incluida la coma sin codificar (escrita en la ruta, no con `.qs()`, que la codificaría) y un título guardado descompuesto (NFD).
- Los demás tests pasan sin cambios.
- La pantalla, a mano; para los dos fallos de red, parando el backend propio o bloqueando la petición desde el navegador. `npm run lint && npm run build`.

## Risks / Trade-offs

- [Filtrar en memoria no escala] → Vale para el techo de RNF-5; si la lista se pagina, la regla tendrá que bajar a la base de datos.
- [Quitar `comma` afecta a todas las rutas] → Ningún validador espera listas; `status=a,b` sigue siendo un 422.
- [La comprobación al crear es una petición más] → Solo con búsqueda puesta.
