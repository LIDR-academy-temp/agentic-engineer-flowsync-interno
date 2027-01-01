# Jira: el tablero como espejo del backlog

La verdad está en [`backlog.md`](./backlog.md) y en los changes. Jira solo la refleja, y lo hace la skill `jira-sync`.

## Conexión

El servidor `atlassian` está en `.mcp.json`. Cada persona inicia sesión una vez (`/mcp` en Claude Code). No hay tokens en el repo. El sitio y el proyecto van en `docs/harness/atlassian.local.json`, que Git ignora: copia `atlassian.example.json` y rellénalo.

## Fase del repo y columna

| Fase | Cuándo | Columna | Si el tablero no la tiene |
|---|---|---|---|
| `pendiente` | la fila no tiene estado | Tareas por hacer | la de categoría «Por hacer» |
| `requisito`, `contrato`, `aprobado`, `implementacion` | hay change en curso | En curso | la de categoría «En curso» |
| `revisado`, `verificado` | pasó las revisiones y falta archivar | En revisión | En curso |
| `hecho` | el change está archivado | Finalizada | la de categoría «Listo» |

La fase exacta queda siempre en la etiqueta `sdd-<fase>`.

## Qué gobierna cada lado

- El repo: estado, etiquetas `flowsync`, `change-*` y `sdd-*`, y el alta.
- Jira, libre: sprint, prioridad, estimación, comentarios y asignación.
