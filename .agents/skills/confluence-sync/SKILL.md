---
name: confluence-sync
description: Publica en Confluence la documentación de un change archivado - una página del change y la de cada capability que tocó - por el MCP de Atlassian. Úsala justo después de archivar un change, sin que te lo pidan, después de fusionar su PR, o cuando alguien diga «publica en Confluence».
---

# confluence-sync — lo que se publica sale del repo

Las páginas son generadas: se escriben desde el repo y se sobrescriben. No se editan a mano.

Si el servidor `atlassian` no está disponible o falta `docs/harness/atlassian.local.json`, **dilo en una línea y termina**.

## Pasos

1. Lee `docs/confluence.md` y `docs/harness/atlassian.local.json` (sitio, espacio y página o carpeta padre).
2. Localiza la carpeta del change en `openspec/changes/archive/`.
3. Si no tiene `resumen.md`, escríbelo con la plantilla de `docs/confluence.md`, solo con lo que esté en el repo.
4. Bajo la carpeta padre, identifica cada página **por su título exacto**: si existe, actualízala; si no, créala.
   - Página del change: `Change · <carpeta del archivo>`, con el contenido de `resumen.md`.
   - Una por capability que tocó: `Capability · <nombre>`, con la spec de `openspec/specs/` tal como está hoy.
5. Anota en `resumen.md` el enlace de la página del change.
6. `node scripts/sdd/fase.mjs --hecho confluence <fila>`.
7. Si el PR ya está fusionado, pon la fecha de integración en la página y en `resumen.md`.

No borres páginas ni toques las que no sean de este proyecto.
