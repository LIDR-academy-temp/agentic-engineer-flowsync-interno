# Revisión del contrato: 270101-filtrar-por-responsable

- **Ronda:** 2 de 5
- **Veredicto:** LISTO PARA APROBAR

Sin hallazgos. Se revisa el refresco sin commit del contrato, tras archivarse `reasignar-responsable` y `en-curso-primero`. La aprobación del 2027-01-01 (`1c26d0b`) no cubre este texto y `approval.md` ya no está: hace falta una nueva.

## Hallazgos
### BLOQUEANTE
Ninguno.

### MAYOR
Ninguno.

### MENOR
Ninguno.

## Hallazgos de la ronda 1
Los cuatro están resueltos:
- `alcance-mvp.md` y el comentario de `index`: en `design.md` y en las tareas 1.3 y 3.1.
- «Reasignada por otra sesión»: ya se puede reasignar desde la pantalla y DoD-2 pide los pasos a mano.
- Cabecera con «Mías»: `design.md` dice que se queda igual.
- Crear con un filtro no válido: `design.md` acepta que no haya aviso.

## Comprobado contra el código
- `openspec validate --strict` pasa; `node scripts/sdd/check.mjs` sin errores (avisa de que falta aprobar y la clave de Jira).
- «Una sola lista compartida» conserva el texto y los dos escenarios de la spec base; el orden coincide con `TasksController.index` (en curso, `createdAt`, `id`). «Filtrar por estado» conserva los suyos.
- Los requisitos añadidos no repiten nombre con los de la base ni contradicen los de reasignación.
- Existen `PATCH /tasks/:id/assignee`, el selector «Responsable» y `order.spec.ts`. No hay todavía filtro por responsable ni `mine.spec.ts`.
- `task-page.tsx` sigue teniendo tres enlaces a `/tasks` y una navegación tras borrar; reasignar no añadió otra salida.
- El riesgo del orden en pantalla es cierto: `tasks-page.tsx` pone arriba la tarea creada y no recoloca la que cambia de estado. Viene de fuera de este change.
- El README de la capability cuenta ocho ficheros de test y hoy hay nueve (falta `order.spec.ts`): tenerlo presente al hacer el recuento de la tarea 1.4.

## No se ha podido comprobar
- No se han ejecutado tests, lint, build ni `openapi:check`.
- Cómo trata VineJS `?assignee=` vacío. Las dependencias ya están instaladas, al contrario de lo que dice `design.md`, pero no se ha ejecutado; el diseño prevé las dos salidas y pide un test.
- No se ha consultado Jira.
