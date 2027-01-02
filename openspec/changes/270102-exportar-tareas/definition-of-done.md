# Definition of Done

## Funcional
- DoD-1 · Todos los escenarios de `tasks` en este delta tienen evidencia · Evidencia: test de API o, los de pantalla, paso a mano anotado en `verification.md`.
- DoD-2 · Un archivo descargado con el botón, con tildes, ñ, `;`, comillas, saltos de línea y títulos que empiezan por `=`, `+`, `-` y `@`, se abre bien en una hoja de cálculo en castellano, sin ejecutar ninguno · Evidencia: paso a mano, anotando el programa.
- DoD-3 · Ese mismo archivo conserva el BOM después de pasar por la pantalla · Evidencia: sus tres primeros bytes son `EF BB BF`.

## Calidad
- DoD-4 · `cd backend && npm test && npm run lint && npm run typecheck && npm run openapi:check` termina bien · Evidencia: salida de los cuatro.
- DoD-5 · `cd frontend && npm run lint && npm run build` termina bien · Evidencia: salida de los dos.
- DoD-6 · `export.spec.ts` existe y este change no modifica los demás ficheros de test · Evidencia: salida de `npm test` y `git diff --stat <base> -- backend/tests`, donde `<base>` es el SHA de `approval.md` o, si ya se ha traído la búsqueda, la rama integrada.
- DoD-7 · `index` y `export` obtienen las tareas solo de `listTasksFor`, sin consulta ni filtrado propios · Evidencia: diff del controlador.
- DoD-8 · La pantalla arma la query de la lista y la de la descarga con la misma función y los mismos `filters` · Evidencia: diff de `lib/api.ts` y `tasks-page.tsx`.
- DoD-9 · `docs/api/openapi.json` trae `GET /tasks/export` y `.adonisjs/` regenerado conoce la ruta · Evidencia: diff de los dos.

## Datos
- DoD-10 · Sin migración, sin cambios en `database/schema.ts` y sin dependencias nuevas · Evidencia: `git diff --stat <base> -- backend/database backend/package.json frontend/package.json` vacío, con el `<base>` de DoD-6.

## Seguridad y autorización
- DoD-11 · Sin sesión, la descarga da 401 también con filtros no válidos · Evidencia: test.
- DoD-12 · El archivo no contiene el email de ninguna cuenta, tampoco de las que no tienen nombre · Evidencia: test.
- DoD-13 · Título y nombre se neutralizan con cada uno de los comienzos de la decisión 8 · Evidencia: test.

## Documentación
- DoD-14 · Cada fila de la tabla «Documentación» de `design.md` está aplicada · Evidencia: diff de cada documento.

## Dependencias con otros changes
- DoD-15 · Si la búsqueda ya está en la rama al implementar o archivar, su filtrado está en `listTasksFor`, el contrato cubre la descarga de una lista buscada y está aprobado de nuevo; si no está, se anota que le toca a la búsqueda · Evidencia: nota en `verification.md`.
- DoD-16 · Al archivar, la spec `tasks` no pierde ningún requisito ni escenario que tuviera en ese momento · Evidencia: diff de la spec.

## Cierre
- DoD-17 · `adversarial-review.md` sin hallazgos abiertos y `verification.md` completo · Evidencia: los dos ficheros.
- DoD-18 · Change archivado, fila del backlog en «hecho», Jira y Confluence actualizados, o una línea que diga por qué no · Evidencia: diff del backlog y resultado de `jira-sync` y `confluence-sync`.
