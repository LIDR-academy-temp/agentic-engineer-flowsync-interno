# Oleada: búsqueda y exportación a la vez

Dos changes sobre la spec `tasks`, cada uno en su worktree. Requisitos: [buscar](../openspec/changes/270102-buscar-tareas/requirement.md) y [exportar](../openspec/changes/270102-exportar-tareas/requirement.md).

## Qué chocaría

| Qué | Qué pasaría | ¿Daría un error? | Cómo se evita o se resuelve | Cuándo |
|---|---|---|---|---|
| Puerto del backend | El segundo `npm run dev` se va a un puerto al azar | No | `PORT` propio en cada copia | Al crear el worktree |
| Pantalla de la segunda copia | Su `VITE_API_URL` sigue en `:3333` y usa la API de la otra | No | Cambiarlo junto con `PORT` | Al crear el worktree |
| `.env` y `node_modules` | Git no los lleva al worktree | Sí | `make setup` en cada copia | Al crear el worktree |
| `docs/harness/atlassian.local.json` | La copia no sincroniza | Solo una línea de aviso | Copiarlo | Al crear el worktree |
| Requisitos sin commit | El worktree nuevo no los ve | Tarde | Commit antes de crearlo | Antes |
| Nombre de la rama | Fuera de `feature/<change>`, el hook vigila los dos contratos y uno bloquea al otro | Sí | Ramas `feature/<change>` | Al crear el worktree |
| Navegador | `.mcp.json` solo admite los puertos 5173 y 3333 | Sí | Probar la pantalla por turnos | Al verificar |
| La descarga y la búsqueda | Con una búsqueda puesta se descarga más de lo que se ve | **No** | Quien llegue segundo la cubre (decisiones 15 y 16 de exportar) | Al integrar |
| `index`, el validador, `tasks-page.tsx`, OpenAPI | Conflictos | Sí, en Git | Integrar uno y que el otro traiga la base | Al integrar |

No chocan: las bases de datos (cada copia tiene la suya, que nace vacía) ni `npm test` (pasa con el 3333 ocupado).

## Cómo se trabaja

| | Búsqueda | Exportación |
|---|---|---|
| Rama | `feature/270102-buscar-tareas` | `feature/270102-exportar-tareas` |
| `PORT` y `VITE_API_URL` | 3333 | 3334 |
| Puerto de Vite | 5173 | 5174 |

- **Primero se integra búsqueda.** Su requisito deja la descarga fuera.
- **Exportación, al llegar segunda:** trae la rama integrada, hace que la descarga respete la búsqueda, refresca su delta y vuelve a aprobar.
