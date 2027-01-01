---
name: jira-sync
description: Lleva al tablero de Jira el estado de docs/backlog.md y de los changes, por el MCP de Atlassian - crea la incidencia de cada fila que no la tiene, la mueve y la etiqueta con su fase. Úsala después de cualquier paso que cambie el backlog o un change (añadir una fila, cerrar el requisito, proponer, aprobar, implementar, revisar, verificar o archivar), sin que te lo pidan, o cuando alguien diga «sincroniza Jira».
---

# jira-sync — Jira es un espejo del repo

**El repo manda.** Calculas el estado desde el repo y aplicas en Jira solo la diferencia. Nada de lo que diga Jira cambia el backlog, un change ni una decisión. Ejecutarla dos veces no hace nada la segunda.

Si el servidor `atlassian` no está disponible o falta `docs/harness/atlassian.local.json`, **dilo en una línea y termina**: el flujo sigue sin Jira.

## Pasos

1. Lee `docs/jira.md` (columnas y reglas) y `docs/harness/atlassian.local.json` (sitio y proyecto).
2. `node scripts/sdd/fase.mjs` te da cada fila, su fase, su clave y lo que falta por sincronizar. No calcules la fase por tu cuenta.
3. Para cada fila pendiente de `jira`:
   - **Sin clave:** busca primero una incidencia con la etiqueta `change-<fila>`. Si no existe, créala. Anota la clave en la columna «JIRA» del backlog.
   - **Con una clave que no existe en tu proyecto** (viene de otra copia del repo): trátala como sin clave.
   - **Estado:** muévela a la columna que corresponde a su fase según `docs/jira.md` (`transitionJiraIssue` con `targetStatus`). Si la columna no existe, consulta las transiciones posibles.
   - **Etiquetas:** `flowsync`, `change-<fila>` y `sdd-<fase>` (quita la `sdd-*` anterior).
   - **Comentario:** uno por cambio de fase, con la fase, el change y el commit (`git log -1 --format=%h`).
4. Al final, un solo comando con todas las que hayan quedado bien: `node scripts/sdd/fase.mjs --hecho jira <fila> <fila>…`.
5. Resume en una línea por fila qué has movido.

Busca las herramientas entre las del servidor `atlassian`. No borres incidencias ni toques las que no lleven la etiqueta `flowsync`.
