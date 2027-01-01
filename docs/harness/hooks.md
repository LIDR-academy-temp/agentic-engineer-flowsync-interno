# Hooks

Comprobaciones que se ejecutan solas, sin depender de que el agente haga caso. Los scripts son comunes, en `scripts/hooks/`; cada herramienta tiene un archivo fino que los llama.

| Script | Cuándo | Qué hace |
|---|---|---|
| `contrato.mjs` | antes de editar | Bloquea el código si hay un change sin contrato aprobado, y el contrato una vez aprobado |
| `comandos.mjs` | antes de ejecutar | Bloquea los borrados de la base y `git push` |
| `comprobaciones.mjs` | al terminar el turno | Si ha cambiado código, pasa las comprobaciones y devuelve los fallos |

| Herramienta | Archivo | Estado |
|---|---|---|
| Claude Code | `.claude/settings.json` | probado |
| Codex | `.codex/hooks.json` (hay que aprobarlos con `/hooks`) | sin probar |
| GitHub Copilot en la nube | `.github/hooks/flowsync.json` | sin probar |
| Copilot CLI y Cursor | leen `.claude/settings.json` | sin probar |

No se añade `.cursor/hooks.json`: Cursor ya carga los de Claude Code y se ejecutarían dos veces. Copilot CLI lee los dos primeros archivos de la tabla que le tocan, así que puede ejecutarlos dos veces; los scripts no cambian nada, de modo que repetirlos solo cuesta tiempo.

## Lo que no garantizan

- `contrato.mjs` solo ve las herramientas de edición: un `sed` o un script escriben sin pasar por él. Queda el diff.
- `comandos.mjs` mira el texto del comando: un script propio que borre la base no lo detecta.
- `comprobaciones.mjs` insiste una vez; si sigue fallando, deja terminar.
- Quien puede editar `.claude/settings.json` puede quitar un hook.
