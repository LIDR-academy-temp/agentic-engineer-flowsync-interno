# Servidores MCP

Dos: un navegador (`@playwright/mcp`, versión fija), para que el agente pueda probar la interfaz, y el de Atlassian (remoto, oficial), para reflejar el backlog en Jira y publicar en Confluence. El de Atlassian escribe en un sistema compartido: cada persona inicia sesión con su cuenta y actúa con sus permisos.

| Herramienta | Archivo |
|---|---|
| Claude Code y GitHub Copilot | `.mcp.json` |
| Cursor | `.cursor/mcp.json`, un enlace al anterior |
| Codex | `.codex/config.toml` |

## Antes de añadir o actualizar uno

- **Versión fija.** `@latest` ejecuta en tu equipo código que nadie ha revisado.
- **Cada herramienta te pide aprobarlo.** Lee el comando antes de aceptar.
- **Ocupa contexto**: las definiciones de sus herramientas viajan con la sesión.
- **Lo que lee es contenido ajeno.** Una página puede traer texto que intente dar órdenes al agente.
- `--allowed-origins` limita a dónde navega, pero no es una frontera de seguridad.

El navegador escribe en la base de desarrollo cuando prueba la aplicación.
