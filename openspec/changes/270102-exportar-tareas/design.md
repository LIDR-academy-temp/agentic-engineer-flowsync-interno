# Design

## Context

Ver [proposal.md](./proposal.md) y [specs/tasks/spec.md](./specs/tasks/spec.md). Hoy `TasksController.index` valida con `listTasksValidator`, consulta, ordena y serializa en el mismo método. `pages/tasks-page.tsx` arma los filtros dentro del efecto de carga, y `request()`, en `lib/api.ts`, solo lee JSON. `270102-buscar-tareas` se construye a la vez y añade `q` a esa lista.

## Goals / Non-Goals

**Goals:** una sola definición de «la lista que se ve», en la API y en la pantalla, a la que buscar añada su parte una vez; el CSV lo genera la API; sin migración ni dependencias.

**Non-Goals:** escribir o anticipar la búsqueda; generar el CSV por trozos; arreglar comportamientos de la lista que no dependen de descargar.

## Decisions

### Datos

Sin cambios.

### Ruta

| Ruta | Autorización | Query | Respuesta | Errores, por orden |
|---|---|---|---|---|
| `GET /api/v1/tasks/export` | `middleware.auth()`, sin más | `status` y `assignee`, los de la lista | 200, CSV | 401, 422 (JSON, como la lista) |

En `start/routes.ts`, dentro del grupo `tasks` y **antes** de `:id`. Cabeceras del 200: `Content-Type: text/csv; charset=utf-8` y `Content-Disposition: attachment`, sin nombre: el día es el de quien descarga y lo pone la pantalla. Se ponen después de validar. No admite `today`.

### Una sola consulta

En `controllers/tasks_controller.ts`, una función del módulo:

```ts
// Lo que se ve en la lista. Todo lo que la acote va aquí, no en las acciones: la descarga la usa.
listTasksFor(filters, userId): Promise<Task[]>
```

- `filters` es **la salida entera** de `listTasksValidator`, con su tipo inferido. Un filtro nuevo en el validador llega a la función sin tocar las dos acciones.
- Lleva dentro lo que hoy hace `index`: `preload`, `withCount`, los filtros, el alcance por defecto y el orden.
- `index` y `export` solo validan, la llaman y presentan: JSON con `serialize()` una, CSV la otra.
- Alternativas descartadas: repetir la consulta (la descarga se desviaría sin dar error); un `?format=csv` en `index` (el requisito pide ruta propia); un scope en el modelo (ataría el modelo al validador).

### El CSV

`app/services/tasks_csv.ts`, nuevo (alias `#services/*`, ya declarado): `tasksToCsv(tasks: Task[]): string`.

- Escribe solo las cuatro columnas, leídas una a una: título, `assignee.fullName ?? 'Sin nombre'`, estado y `$extras.comments_count`. No pasa por `serialize()`, que envuelve en `{ data }`: es la excepción a los transformers.
- Las etiquetas de estado se escriben aquí; las de la pantalla siguen en `lib/types.ts`.
- Por campo de título o nombre, en este orden: apóstrofo si casa `^[=+\-@\t\r\n]`; después, comillas (dobladas) si tiene `;`, `"`, `\r` o `\n`.
- `\uFEFF` al principio y `\r\n` tras cada línea. Los saltos de línea de dentro de un campo no se tocan.
- Sin librería: son cuatro columnas.

### OpenAPI

Decoradores en `export`: operación, `@ApiQuery` de `status` y `assignee`, 200 `text/csv`, 401 y 422. **No comprobado:** no había `node_modules` para ver cómo declara `@foadonis/openapi` un cuerpo que no es JSON, ni si `response` respeta el `Content-Type` puesto a mano; se confirma en los `.d.ts` al implementar y lo fija el test. Se regeneran `docs/api/openapi.json` y `.adonisjs/`.

### Pantalla

- `lib/api.ts`:
  - `type ListFilters = { status?: string; assignee?: string }`, y una sola función que arma la query con los que tienen valor, usada por `listTasks` y `exportTasks`.
  - De `request()` sale la parte que hace `fetch` y traduce errores; `request` sigue leyendo JSON y `exportTasks` lee **`response.blob()`**, no `text()`, que se comería el BOM. Un fallo al leer el cuerpo es también un `ApiError`.
  - `exportTasks(token, filters)` devuelve el archivo y su nombre, con `localToday()`.
- `pages/tasks-page.tsx`:
  - un único `filters`, memorizado a partir de la dirección, que usan el efecto de carga y la descarga;
  - `loadedFilters` solo se fija cuando la carga va bien. La descarga está disponible si `loadedFilters === filters`: cargando, con fallo o con cualquier 422 no lo está, sin enumerar los casos.
- `components/task-download.tsx`, nuevo, con `token`, `filters` y `available`: bajo los filtros y encima de la lista.
  - Siempre montado, para no perder «Preparando…» al ocultarse; sin `available` no pinta el botón.
  - Mientras prepara usa `aria-disabled` y descarta el clic, como el «Guardar» de `task-assignee-select.tsx`, para no perder el foco.
  - Descarga con un enlace temporal (`URL.createObjectURL` y `download`).
  - Su fallo, «No se ha podido descargar la lista. {motivo}», en un `Alert` propio, también sin `available`. El que ya está a la vista se borra al reintentar y al cambiar de filtros; el que llega después del cambio se muestra.
  - Salir de la lista no cancela la petición, y al volver el componente empieza de cero.

### Documentación

| Documento | Qué cambia |
|---|---|
| `docs/capabilities/tasks/README.md` | La ruta y un ejemplo; el formato; dónde está cada regla; el componente, el módulo y el fichero de tests nuevos; el alcance y orden de la lista pasan a `listTasksFor`. Dejan de ser ciertos «toda respuesta con cuerpo va envuelta» (el CSV no) y los recuentos de operaciones y de ficheros de test |
| `docs/architecture.md` | La fila de la ruta y los servicios. En el diagrama y su texto, el CSV es la excepción a «toda respuesta envuelta en data» y a «JSON sobre HTTP» |
| `docs/prd/flowsync-mvp.md` | La aceptación de RF-28, que remite a `requirement.md` |

### Dependencias con `270102-buscar-tareas`

El filtrado de la búsqueda se escribe **una vez**, dentro de `listTasksFor`.

**Si este change llega segundo** (el orden de [`docs/oleada.md`](../../../docs/oleada.md)), al traer la búsqueda:

1. Su `q` queda en el validador y su filtrado, que estará en `index`, **se mueve** a `listTasksFor`.
2. En la pantalla, `q` entra en `ListFilters` y en `filters`. Con eso lo mandan la lista y la descarga.
3. `export` gana su `@ApiQuery` de `q`.
4. Se para: el delta suma la descarga de una lista buscada, con su test y su paso a mano, y se revisa y aprueba otra vez.

**Si llega primero**, el diseño de la búsqueda ya le manda parar, cubrir la descarga buscada y volver a aprobar, pero sitúa su filtrado en `index` y no conoce `listTasksFor` ni `ListFilters`. Al corregir su contrato tendrá que llevar el filtrado a `listTasksFor`, y `q` a `ListFilters` y a `filters`. Este change no toca el suyo.

### Cómo se prueba

- `backend/tests/functional/tasks/export.spec.ts`, nuevo, con dos cuentas y `withGlobalTransaction`: los escenarios de API, comparando el texto exacto del CSV.
- Uno de ellos compara, para cada combinación de `status` y `assignee`, los títulos de la descarga con los de la lista.
- Los demás tests pasan sin cambios: son la prueba de que sacar la consulta no cambia la lista.
- La pantalla, a mano, abriendo el archivo en una hoja de cálculo. `npm run lint && npm run build`.

## Risks / Trade-offs

- [Un filtro nuevo puesto en `index` en vez de en `listTasksFor` no da ningún error] → Comentario en la función, DoD y test de paridad, que hay que ampliar con cada filtro.
- [Con separador de coma, como en una hoja en inglés, un `,=…` en medio de un título abre una celda que empieza por `=`] → El formato y la neutralización cerrados son para `;` (decisiones 7 y 8). Se acepta.
- [El apóstrofo altera el texto] → Coste aceptado en la decisión 8.
- [Etiquetas de estado repetidas en backend y frontend] → Son fijas; un test las comprueba.
