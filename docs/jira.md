# Jira: el tablero como espejo del backlog

La verdad está en [`backlog.md`](./backlog.md) y en los changes. Jira solo la refleja, y lo hace la skill `jira-sync`.

## Conexión

El servidor `atlassian` está en `.mcp.json`. Cada persona inicia sesión una vez (`/mcp` en Claude Code). No hay tokens en el repo. El sitio y el proyecto van en `docs/harness/atlassian.local.json`, que Git ignora: copia `atlassian.example.json` y rellénalo.

## Fase del repo y columna

| Fase | Cuándo | Categoría del estado en Jira |
|---|---|---|
| `pendiente` | la fila no tiene estado | Por hacer |
| `requisito`, `contrato`, `aprobado`, `implementacion`, `revisado`, `verificado` | hay change en curso | En curso |
| `hecho` | el change está archivado | Listo |

Si el tablero tiene una columna con el nombre de la fase, se usa esa; si no, la de su categoría. La fase exacta queda siempre en la etiqueta `sdd-<fase>`.

## Qué gobierna cada lado

- El repo: estado, etiquetas `flowsync`, `change-*` y `sdd-*`, y el alta.
- Jira, libre: sprint, prioridad, estimación, comentarios y asignación.
