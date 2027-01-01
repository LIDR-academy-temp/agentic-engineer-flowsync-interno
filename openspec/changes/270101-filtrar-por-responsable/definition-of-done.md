# Definition of Done

## Funcional
- DoD-1 · Todos los escenarios de `tasks` en este delta tienen evidencia · Evidencia: test de API o, los de pantalla, paso a mano anotado en `verification.md`.
- DoD-2 · Lo que en pantalla necesita reasignar (el criterio del requisito de asignar a otra persona y volver con «Mías», y el escenario «Reasignada por otra sesión») · Evidencia: paso a mano si `reasignar-responsable` está en la rama; si no, `verification.md` los anota como pendientes de ese change, excepción a DoD-1, y la regla de la API queda cubierta por test.

## Calidad
- DoD-3 · `cd backend && npm test && npm run lint && npm run typecheck && npm run openapi:check` termina bien · Evidencia: salida de los cuatro.
- DoD-4 · `cd frontend && npm run lint && npm run build` termina bien · Evidencia: salida de los dos.
- DoD-5 · `mine.spec.ts` existe y `filter.spec.ts` pasa sin cambios · Evidencia: salida de `npm test` y `git diff`.
- DoD-6 · `docs/api/openapi.json` trae el parámetro `assignee` de `GET /tasks`, ninguna descripción dice que el estado es la única dimensión y `.adonisjs/` está regenerado · Evidencia: diff.

## Datos
- DoD-7 · No hay migración nueva ni cambios en `database/schema.ts` · Evidencia: `git diff --stat backend/database` vacío.

## Seguridad y autorización
- DoD-8 · La lista filtrada trae las mismas claves por tarea y por responsable que hoy, sin email · Evidencia: test que compara las claves exactas.
- DoD-9 · Con «Mías», la cuenta sale del token: ningún parámetro permite pedir las de otra persona · Evidencia: test con el identificador de otra cuenta (422) y con parámetros añadidos como `assigneeId`, que se ignoran.

## Documentación
- DoD-10 · Cada fila de la tabla «Documentación» de `design.md` está aplicada · Evidencia: diff de cada documento.

## Dependencias con otros changes
- DoD-11 · Al archivar, si `reasignar-responsable` ya se archivó, la spec `tasks` conserva sus requisitos y los de este change; si no, queda avisado quien lo lleva de que le toca refrescar · Evidencia: diff de la spec o comentario en su tarjeta.

## Cierre
- DoD-12 · `adversarial-review.md` sin hallazgos abiertos y `verification.md` completo · Evidencia: los dos ficheros.
- DoD-13 · Change archivado, fila del backlog en «hecho», Jira y Confluence actualizados, o una línea que diga por qué no · Evidencia: diff del backlog y resultado de `jira-sync` y `confluence-sync`.
