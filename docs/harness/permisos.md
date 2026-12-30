# Permisos y modos

La intención es una sola. Cada herramienta la expresa a su manera y ninguna llega igual de lejos.

| Intención | Claude Code | Codex | Cursor | GitHub Copilot |
|---|---|---|---|---|
| Comprobar sin preguntar (tests, lint, typecheck, build) | `allow` | lo cubre el sandbox | `terminalAllowlist` | ajuste personal o `--allow-tool` |
| Preguntar antes de publicar o instalar | `ask` | `prompt` | todo lo que no está permitido | por defecto |
| Impedir el borrado de datos | `deny` | `forbidden` | **no se puede** | `--deny-tool`, por persona |
| Impedir leer `.env` | `deny` | **sin regla equivalente aquí** | **no se puede con este archivo** | **sin archivo de proyecto** |
| Archivo del proyecto | `.claude/settings.json` | `.codex/rules/flowsync.rules` | `.cursor/permissions.json` | ninguno |
| Pensar antes de tocar | modo plan (`Shift+Tab`) | permisos de solo lectura (`/permissions`) | modo plan | modo plan |

## Lo que esto no garantiza

- Una regla sobre un comando no cubre todas las formas de escribirlo: `npx` o una ruta completa la esquivan.
- Negar la lectura de un archivo no impide que un programa lo lea por su cuenta.
- Para una garantía hace falta un hook o un sandbox. Se ve en la sesión 4.
