# Definition of Done

## Funcional
- DoD-1 · Todos los escenarios de `tasks` en este delta tienen evidencia · Evidencia: test de API o, los de pantalla, paso a mano anotado en `verification.md`.
- DoD-2 · Con una búsqueda y los dos filtros puestos, abrir una tarea y borrarla devuelve a la lista con los tres · Evidencia: paso a mano.
- DoD-3 · Los escenarios «No se puede comprobar si coincide» y «La vista cambia mientras se comprueba» se provocan frenando o bloqueando la petición de la lista · Evidencia: pasos a mano; si no se pueden provocar, se anotan como «sin evidencia».

## Calidad
- DoD-4 · `cd backend && npm test && npm run lint && npm run typecheck && npm run openapi:check` termina bien · Evidencia: salida de los cuatro.
- DoD-5 · `cd frontend && npm run lint && npm run build` termina bien · Evidencia: salida de los dos.
- DoD-6 · `search.spec.ts` existe y los demás ficheros de test no cambian · Evidencia: salida de `npm test` y `git diff --stat backend/tests`.
- DoD-7 · `docs/api/openapi.json` trae el parámetro `q` de `GET /tasks`, y el servidor arranca y regenera `.adonisjs/` sin errores · Evidencia: diff del JSON y salida del arranque. Puede que `.adonisjs/` no cambie, porque no hay rutas nuevas.

## Datos
- DoD-8 · No hay migración nueva ni cambios en `database/schema.ts` · Evidencia: `git diff --stat backend/database` vacío.

## Seguridad y autorización
- DoD-9 · Sin sesión, una búsqueda válida, una de 201 y una repetida dan 401 sin tareas · Evidencia: test.
- DoD-10 · La lista buscada trae las mismas claves por tarea y por responsable que hoy, sin email · Evidencia: test que compara las claves exactas.
- DoD-11 · `status=a,b`, `assignee=me,me` y `today=a,b` siguen dando 422 con el parser de comas cambiado · Evidencia: test.

## Documentación
- DoD-12 · Cada fila de la tabla «Documentación» de `design.md` está aplicada · Evidencia: diff de cada documento.

## Dependencias con otros changes
- DoD-13 · Si la descarga de `270102-exportar-tareas` ya existe al implementar o archivar, el contrato cubre la descarga de una lista buscada y está aprobado de nuevo; si no existe, se anota que queda para aquel change · Evidencia: nota en `verification.md`.
- DoD-14 · Al archivar, la spec `tasks` no pierde ningún requisito ni escenario que tuviera en ese momento · Evidencia: diff de la spec.

## Cierre
- DoD-15 · `adversarial-review.md` sin hallazgos abiertos y `verification.md` completo · Evidencia: los dos ficheros.
- DoD-16 · Change archivado, fila del backlog en «hecho», Jira y Confluence actualizados, o una línea que diga por qué no · Evidencia: diff del backlog y resultado de `jira-sync` y `confluence-sync`.
