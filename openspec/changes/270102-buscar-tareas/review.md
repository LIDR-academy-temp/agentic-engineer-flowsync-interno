# Revisión del contrato: 270102-buscar-tareas

- **Ronda:** 2 de 5
- **Veredicto:** LISTO PARA APROBAR

## Hallazgos

### BLOQUEANTE

Ninguno.

### MAYOR

Ninguno.

### MENOR

**m-4 · El requisito de crear manda avisar donde los escenarios nuevos dicen que no**
«Crear una tarea con una búsqueda puesta» dice que, si no coincide, SHALL avisar, sin excepciones. Con 201 caracteres ningún título coincide.
«Crear con la búsqueda rechazada» y «Crear con un filtro por responsable no válido y una búsqueda» piden no dar ese aviso, igual que `design.md`.
Acotar el requisito a búsqueda y filtro por responsable válidos, y remitir a esos escenarios para el resto.

## Hallazgos de la ronda 1

- **M-1, resuelto:** `design.md` fija el orden (responsable no válido, estado, comprobación) y tres escenarios dicen qué se lee en cada caso.
- **m-1, resuelto:** el mensaje sin resultados lleva su propio botón, con el mismo efecto y foco que el del campo.
- **m-2, resuelto:** DoD-7 y la tarea 1.3 admiten que `.adonisjs/` no cambie y dicen cómo se comprueba.
- **m-3, resuelto:** la propuesta recoge la condición de la descarga.

## Comprobado contra el código

- `openspec validate 270102-buscar-tareas --strict` pasa; `node scripts/sdd/check.mjs` sin errores (avisa: sin clave de Jira y sin aprobar).
- El orden al crear encaja con `handleCreate` en `tasks-page.tsx` (`unknownAssignee`, `matchesFilter` y el aviso de «pendiente»).
- La carga solo reparte hoy los 422 de `status` y `assignee`, y `q` no existe: el estado propio del 422 de `q` está por hacer, como dice `design.md`.
- La condición de la descarga cuadra con las decisiones 15 y 16 del requisito de `270102-exportar-tareas`.
- Los cinco MODIFIED conservan los escenarios de `openspec/specs/tasks/spec.md`.
- En `backend/tests` no se ha visto ninguna petición que use listas separadas por comas.

## No se ha podido comprobar

- No hay `node_modules`: el valor por defecto de `http.qs.parse.comma`, si una clave `qs` parcial conserva el resto de valores, y el `trim`/`maxLength` de VineJS.
- No se han ejecutado tests, lint, typecheck ni build, ni se ha probado la pantalla.
- El contrato no está en git: lo cambiado desde la ronda 1 se ha deducido de sus hallazgos, no de un diff.
