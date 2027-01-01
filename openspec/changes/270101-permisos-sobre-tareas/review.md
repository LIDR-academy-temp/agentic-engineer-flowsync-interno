# Revisión del contrato: 270101-permisos-sobre-tareas

- **Ronda:** 2 de 5
- **Veredicto:** LISTO PARA APROBAR

## Hallazgos

### BLOQUEANTE

Ninguno.

### MAYOR

Ninguno.

### MENOR

#### Tres frases seguirían presuponiendo que otra persona cambia el título o la fecha
`us-editar-titulo.md:91` («cuando otro le cambia el título»), `us-fechas-vencimiento.md:152` («Dos personas cambiando la fecha») y PA-8 del PRD («Los roles planos (RF-10, RF-11, RF-12)»).
Las tablas de `design.md` no las nombran y las búsquedas de 3.1 y 3.2 no las detectan. Conviene ajustarlas o dejar dicho que se quedan así.

#### La comprobación de 3.2 no detecta que CA-11 de borrar quede sin reescribir
La búsqueda solo alcanza su motivo (`us-borrar-tarea.md:84`, «roles planos»). El criterio (línea 79, «otra persona ha borrado ya») puede quedar igual y la tarea se daría por hecha.
Bastaría con añadir esa frase al patrón.

## Comprobado contra el código

- `openspec validate 270101-permisos-sobre-tareas --strict` pasa.
- El mayor de la ronda 1 está resuelto: la tabla de `design.md` dice qué pasa con cada criterio y texto que señalaba.
- El menor de la ronda 1 está resuelto: PA-2, PA-10 y la nota en `docs/requisitos/borrar-tarea.md` están en `design.md` y en la tarea 3.1.
- Las búsquedas de 3.1 y 3.2, lanzadas sobre los documentos actuales, encuentran líneas que las tablas mandan cambiar, y ninguna ajena a ellas.
- Los tres controladores hacen `Task.findOrFail` antes de validar y no comprueban responsable.
- `assignee_id` es obligatorio; `assertAssignedTo` y `NotTaskAssigneeException` no existen; no hay `bouncer` en `package.json`.
- `toApiError` no tiene rama 403 y el manejador de excepciones solo delega en el de AdonisJS.
- En `title.spec.ts` y `comments.spec.ts`, el único cambio de título con una cuenta ajena es el caso que el diseño manda quitar.

## No se ha podido comprobar

- No se han ejecutado tests, lint, typecheck ni build: todavía no hay implementación.
- El resultado de las búsquedas de 3.1 y 3.2 después de reescribir los documentos.
