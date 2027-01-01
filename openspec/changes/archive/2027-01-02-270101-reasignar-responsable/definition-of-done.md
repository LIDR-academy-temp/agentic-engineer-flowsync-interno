# Definition of Done

## Funcional
- DoD-1 · Todos los escenarios de `tasks` en este delta tienen evidencia · Evidencia: test de API o, los de pantalla, paso a mano anotado en `verification.md`.
- DoD-2 · Reasignar no pide confirmación ni muestra advertencia, también al cogerse una tarea ajena · Evidencia: paso a mano.

## Calidad
- DoD-3 · `cd backend && npm test && npm run lint && npm run typecheck && npm run openapi:check` termina bien · Evidencia: salida de los cuatro.
- DoD-4 · `cd frontend && npm run lint && npm run build` termina bien · Evidencia: salida de los dos.
- DoD-5 · `reassign.spec.ts` y `people.spec.ts` existen y `permissions.spec.ts` pasa sin cambios · Evidencia: salida de `npm test` y `git diff`.
- DoD-6 · `docs/api/openapi.json` trae `PATCH /tasks/{id}/assignee` (200, 401, 404, 422) y `GET /users` (200, 401), y `.adonisjs/` está regenerado · Evidencia: diff.

## Datos
- DoD-7 · No hay migración nueva ni cambios en `database/schema.ts` · Evidencia: `git diff --stat backend/database` vacío.

## Seguridad y autorización
- DoD-8 · Ninguna respuesta nueva incluye el email ni las fechas de una cuenta · Evidencia: test que compara las claves exactas de cada persona.
- DoD-9 · Las dos rutas nuevas responden 401 sin token y con un token inválido · Evidencia: test.
- DoD-10 · `assertAssignedTo` sigue llamándose en borrar, título y fecha, y no en reasignar · Evidencia: `rg assertAssignedTo backend/app`.

## Documentación
- DoD-11 · Cada fila de la tabla «Documentación» de `design.md` está aplicada · Evidencia: diff de cada documento.

## Dependencias con otros changes
- DoD-12 · El delta de `tasks` está fundido en `openspec/specs/tasks/spec.md` al archivar, antes de que `filtrar-por-responsable` abra el suyo · Evidencia: diff de la spec.

## Cierre
- DoD-13 · `adversarial-review.md` sin hallazgos abiertos y `verification.md` completo · Evidencia: los dos ficheros.
- DoD-14 · Change archivado, fila del backlog en «hecho», Jira y Confluence actualizados, o una línea que diga por qué no · Evidencia: diff del backlog y resultado de `jira-sync` y `confluence-sync`.
