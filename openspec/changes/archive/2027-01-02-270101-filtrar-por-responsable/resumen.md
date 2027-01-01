# Filtrar la lista por responsable

- **Change:** 2027-01-02-270101-filtrar-por-responsable
- **Quién:** Marta Ruiz
- **Integrado:** pendiente

## Qué se hizo

- `GET /api/v1/tasks` admite `assignee=me`, opcional y combinable con `status`. La cuenta sale del token; cualquier otro valor es un 422 y `assignee=` vacío equivale a no ponerlo.
- En la lista, un control «Todo el equipo» / «Mías» junto al filtro por estado, con el filtro en la dirección.
- La tarea abierta conserva los filtros al volver a la lista, también después de borrarla.
- Sin migración ni dependencias nuevas.

## Qué cambia para quien usa FlowSync

Puede ver solo sus tareas, y combinarlo con un estado. Si con «Mías» no hay nada, el mensaje habla de quien mira y no del equipo. No se puede filtrar por otra persona, y entrar en `/tasks` sigue mostrando las de todo el equipo.

## Decisiones que conviene recordar

- Se eligió `assignee=me` y no el identificador de una persona, que permitiría filtrar por otra.
- Sigue habiendo una sola lista: «Mías» la acota, con el mismo orden, y no oculta nada a nadie.
- La pantalla no filtra por responsable por su cuenta: una tarea que otra sesión reasigna sigue a la vista hasta que se vuelve a pedir la lista.

## Cómo se verificó

Tests de API en `backend/tests/functional/tasks/mine.spec.ts` (110 de 110 en la suite), lint, typecheck, `openapi:check` y build. Revisión adversarial con un hallazgo bajo, corregido. Los escenarios de pantalla se recorrieron en navegador con dos sesiones; los observó la sesión que implementó, no el revisor.

## Lo que queda abierto

- Nadie ha revisado el aspecto visual de los dos grupos de botones, tampoco en pantalla estrecha.
- Sin reproducir ni descartar: ver un instante la lista anterior al cambiar de filtro.
- PA-3 y PA-5 del PRD siguen sin decidir.
