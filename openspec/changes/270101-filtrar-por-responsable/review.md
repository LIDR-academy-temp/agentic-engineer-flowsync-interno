# Revisión del contrato: 270101-filtrar-por-responsable

- **Ronda:** 1 de 5
- **Veredicto:** LISTO PARA APROBAR

Sin bloqueantes ni mayores. Los menores se aplican una vez, sin otra ronda.

## Hallazgos
### BLOQUEANTE
Ninguno.

### MAYOR
Ninguno.

### MENOR

**`alcance-mvp.md` seguiría dejando fuera el filtro por responsable**
La tabla de «Documentación» y la tarea 3.1 solo tratan «el estado ya no es la única dimensión» (línea 92). La línea 122 mantiene «Vista «lo mío» / filtro por responsable» como excluido, con «Una sola dimensión de filtro», y el `rg` de 3.1 no la encuentra.
Tampoco se nombra el comentario de `index` (`tasks_controller.ts:30-31`, «sin filtrar por quién la pide»). Añadir los dos.

**«Reasignada por otra sesión» no se puede probar sin `reasignar-responsable`**
Es un escenario de pantalla y hoy ninguna ruta cambia el responsable. DoD-1 exige evidencia de todos, y DoD-2 solo exceptúa el criterio de reasignar desde la tarea abierta.
Extender a este escenario la salida de DoD-2 (anotado como pendiente en `verification.md`).

**Con «Mías», la cabecera sigue diciendo que se ve todo lo del equipo**
`tasks-page.tsx:281-287` muestra fijo «Tareas del equipo. Todo lo que tiene el equipo entre manos…», también encima de «No tienes ninguna tarea…».
El diseño no dice si ese texto se queda. Decirlo (dejarlo tal cual vale, porque la decisión 7 habla del mensaje).

**Crear con un filtro por responsable no válido no avisa de nada**
`matchesFilter` mira solo el estado: con `?assignee=otro` la tarea se crea, el aviso de filtro no válido tapa la lista y no sale ningún mensaje. Con un estado no válido, hoy sí se avisa (`tasks-page.tsx:166-170`).
Decidir en el diseño si se avisa o se acepta.

## Comprobado contra el código
- `openspec validate --strict` pasa; `node scripts/sdd/check.mjs` sin errores (solo avisa de que falta aprobar).
- Las 12 decisiones y los 17 criterios del requisito están reflejados; lo de fuera del alcance sigue fuera.
- Existen con ese nombre `listTasksValidator`, `TasksController.index`, `TASK_STATUSES`, `DEFAULT_LIST_STATUSES`, `assigneeId`, `listTasks`, `translate`, `matchesFilter`, `task-filter.tsx` y `filter.spec.ts`. No hay filtro por responsable ni `mine.spec.ts`.
- `task-page.tsx` tiene tres enlaces a `/tasks` y una navegación tras borrar; el enlace de la fila está en `task-item.tsx`.
- Los dos MODIFIED conservan sus escenarios y el delta de `reasignar-responsable` no modifica ninguno de esos dos requisitos.
- La ruta ya está bajo `middleware.auth()`: el 401 sale antes que el 422.

## No se ha podido comprobar
- Sin `node_modules` no se ha ejecutado nada: ni tests, lint, build u `openapi:check`, ni cómo trata VineJS `?assignee=` vacío (el diseño ya prevé las dos salidas).
- No se ha consultado Jira.
