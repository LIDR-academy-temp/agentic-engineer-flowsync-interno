# FlowSync

Gestor de tareas en equipo. `backend/` es la API (AdonisJS 7, SQLite) y `frontend/` la interfaz (React 19 y Vite). No hay `package.json` en la raíz: los comandos se ejecutan dentro de cada carpeta.

## Cómo se trabaja: el contrato es el change

Todo lo que añade o cambia comportamiento es un change de OpenSpec en `openspec/changes/<AAMMDD>-<nombre>/`. El flujo y sus dos revisiones están en `docs/flujo-sdd.md`.

- **No implementes sin el contrato aprobado**: `review.md` en «LISTO PARA APROBAR» y `approval.md`, que escribe `node scripts/sdd/approve.mjs <change>` cuando la persona dice que sí. Si no está, para y dilo.
- Antes de implementar, de archivar y de pedir revisión: `node scripts/sdd/check.mjs`.
- **No cambies el contrato por el camino.** Si hace falta tocar `proposal.md`, `design.md` o `specs/`, para y avisa.
- Las revisiones las hace el subagente `revisor`, no quien escribió. La aprobación la hace la persona: no la des tú por hecha.

## Jira y Confluence van solos

Nadie tiene que pedirlo. El repo manda y los dos se actualizan desde él:

- Después de cualquier paso que cambie `docs/backlog.md` o un change (fila nueva, cerrar el requisito, proponer, aprobar, implementar, revisar, verificar o archivar), usa la skill `jira-sync`.
- Después de archivar un change, usa además `confluence-sync`.
- Sin conexión o sin `docs/harness/atlassian.local.json`, dilo en una línea y sigue.

## Antes de tocar código

- Antes de editar o **crear** archivos en `backend/`, lee `backend/AGENTS.md`; en `frontend/`, `frontend/AGENTS.md`.
- Lee y edita con las herramientas de archivos, no con `cat`, `sed` ni scripts: las reglas de cada carpeta se cargan al abrir sus archivos.
- Antes de empezar un trabajo, busca su fila en `docs/backlog.md`: dice de qué depende y qué está sin decidir. Al terminarlo, actualízala.
- El glosario y las reglas de producto están en `docs/contexto.md`.
- Los criterios de aceptación están en `docs/backlog/`. Las decisiones marcadas como abiertas (`PA-n`) o `[PROPUESTO]` no las cierres tú: di qué has asumido.

## Antes de dar algo por terminado

```bash
cd backend  && npm test && npm run lint && npm run typecheck && npm run openapi:check
cd frontend && npm run lint && npm run build
```

En el resumen final, separa lo que has comprobado de lo que queda por probar a mano.

## Límites

- Haz lo que pide la historia. Si ves otro problema, dilo y no lo arregles.
- No instales dependencias ni abras navegadores sin preguntar.
- No borres ni modifiques datos de la base de desarrollo (`backend/tmp/db.sqlite3`) sin permiso.
- Si arrancas un servidor, páralo tú. No pares procesos que no hayas arrancado.

## Git y redacción

- No hagas commit ni push si no te lo piden. Nunca en `main` ni en una rama `v2/*`.
- Commits en español con prefijo convencional (`feat:`, `fix:`, `docs:`…), explicando el porqué.
- Documentación y comentarios en español; identificadores en inglés.
