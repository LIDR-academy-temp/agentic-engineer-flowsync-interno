# Revisión del contrato: 270102-exportar-tareas

- **Ronda:** 1 de 5
- **Veredicto:** LISTO PARA APROBAR

## Hallazgos

### BLOQUEANTE

Ninguno.

### MAYOR

Ninguno.

### MENOR

**m-1. La evidencia de DoD-6 y DoD-10 no puede suspender.**
`git diff --stat`, sin punto de partida, sale vacío en cuanto se hace commit, aunque se haya tocado una migración, un `package.json` o un test antiguo.
Comparar contra el SHA de `approval.md` (o la base de la rama).

**m-2. La tabla «Documentación» deja frases que pasarán a ser falsas.**
`docs/architecture.md` dice que la API «devuelve toda respuesta envuelta en data» y que con la SPA habla «JSON sobre HTTP». El README de la capability dice «Toda respuesta con cuerpo va envuelta», «Las once operaciones» y «Son diez» ficheros de test.
Añadir esas correcciones a su fila de la tabla (las tareas 1.5 y DoD-14 remiten a ella).

**m-3. La parte de hoja de cálculo de «Comienzos de fórmula» no está en ninguna tarea.**
La lista «A mano» de 2.2 no incluye ese escenario, 4.3 solo recoge los de pantalla y DoD-2 prueba solo `=`.
Añadirlo a 2.2, con `+`, `-`, `@`, tabulador y salto de línea (estos dos, en un nombre: el título llega recortado).

**m-4. La tarea 1.1 espera un fallo que no es el que se verá.**
Sin la ruta, `/tasks/export` entra por `:id`: sin sesión responde 401 (esos casos ya pasan) y con sesión, 422 de `show` porque falta `today`.
Escribir «fallan los casos con sesión porque la ruta no existe».

**m-5. Descarga en vuelo cuando la vista cambia: parte solo está en el diseño o no está.**
Que el aviso de fallo se borre al cambiar de filtros y que salir de la lista no cancele la petición no aparecen en la spec. Al salir y volver, el componente se monta de nuevo y admite otra petición, contra «MUST NOT admitir otra petición».
Acotar el requisito a la lista abierta y decir si un fallo que llega tras cambiar de filtro se muestra.

**m-6. «Si llega primero» atribuye al diseño de la búsqueda lo que no dice.**
«Dependencias» de `270102-buscar-tareas` solo manda parar, cubrir la descarga buscada y volver a aprobar: no menciona `listTasksFor` ni `ListFilters`, y su filtrado lo sitúa en `index`.
Redactarlo como lo que ese change tendrá que hacer (también meter `q` en `ListFilters` y en `filters`), no como algo ya recogido.

## Comprobado contra el código

- `openspec validate 270102-exportar-tareas --strict`: válido.
- Las decisiones 1 a 17 y los criterios de aceptación del requisito están en el delta, el diseño o las tareas; lo de fuera del alcance sigue fuera.
- El delta solo añade requisitos; no he visto que contradiga ninguno de `openspec/specs/tasks/spec.md`.
- `TasksController.index` valida, consulta, ordena y serializa como dice el diseño; no existen `listTasksFor`, `tasks_csv.ts`, `export`, `task-download.tsx` ni `exportTasks`.
- `listTasksValidator` solo tiene `status` y `assignee`; `q` todavía no está en el código.
- `#services/*` está declarado en `package.json`; `localToday()`, `request()` y el patrón `aria-disabled` de `task-assignee-select.tsx` existen.
- La pantalla dice «Sin nombre» con `fullName ?? …`, igual que lo previsto para el CSV.
- El `Content-Disposition` no necesita exponerse por CORS: el nombre lo pone la pantalla.
- `.adonisjs/` está versionado, así que DoD-9 tiene diff que mirar.
- `filter.spec.ts`, `mine.spec.ts` y `order.spec.ts` existen.

## No se ha podido comprobar

- No hay `node_modules` en `backend/`: ni cómo declara `@foadonis/openapi` un cuerpo `text/csv`, ni si `response` respeta el `Content-Type` puesto a mano, ni cómo lee el BOM el cliente de Japa.
- No he ejecutado tests, lint ni build; tampoco se ha abierto ningún CSV en una hoja de cálculo.
- El requisito dice que las recomendaciones se aceptaron sin revisar la tabla fila a fila: conviene que quien apruebe lea las decisiones.
