---
name: base-de-datos
description: Procedimiento para cambiar el esquema o los datos de FlowSync con migraciones de Lucid sobre SQLite. Úsala cuando haya que añadir, cambiar o quitar una tabla, columna, índice o relación, o rellenar datos existentes, también si solo te piden planificarlo o explicar los pasos. No hace falta para leer o borrar filas desde un controlador.
---

# Cambiar el esquema

1. **Antes de escribir**, di qué cambia y qué pasa con las filas que ya existen. Si se pierde algún dato, para y pregunta.
2. `cd backend && node ace make:migration <nombre>`. Nunca edites una migración ya aplicada.
3. Escribe `up` y `down`. Una columna nueva obligatoria necesita valor por defecto o un paso que la rellene: SQLite no deja añadirla vacía.
4. `node ace migration:run`. Regenera `database/schema.ts`: súbelo en el mismo commit y no lo edites.
5. Añade al modelo solo relaciones y lógica; las columnas ya vienen del esquema.
6. Actualiza las factorías, los transformers que deban mostrarlo y `docs/architecture.md`.
7. `npm test`: la base de tests se migra sola desde cero.

No uses `migration:fresh`, `reset` ni `rollback` sobre la base de desarrollo: pide a la persona que lo haga.
