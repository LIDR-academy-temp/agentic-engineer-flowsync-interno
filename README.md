# FlowSync

Gestor de tareas en equipo: API en AdonisJS 7 (`backend/`) e interfaz en React 19 con Vite (`frontend/`).

Es el banco de pruebas del programa **Agentic Engineer** de LIDR. El objetivo no es programar FlowSync, sino construir pieza a pieza el harness con el que trabaja tu agente y comprobar sobre esta aplicación qué mejora con cada pieza.

Puedes seguir el programa con Claude Code, Cursor, GitHub Copilot o Codex.

## Requisitos

- **Node.js 24** (LTS), con el npm que trae.
- Git y GNU Make. En macOS, Make viene con las Command Line Tools de Xcode; en Linux se instala con el gestor de paquetes.
- En Windows, usa WSL y clona el repo dentro del sistema de archivos de Linux (`~/…`), no en `/mnt/c`.

No necesitas Docker: la base de datos es SQLite.

## Empezar

```bash
git clone https://github.com/LIDR-academy-temp/agentic-engineer-flowsync.git
cd agentic-engineer-flowsync
git checkout v2/s1/start
make setup   # solo la primera vez: instala dependencias, crea los .env y migra
make start   # levanta el backend y el frontend a la vez
```

- Interfaz: <http://localhost:5173>
- API: <http://localhost:3333>, con su documentación en <http://localhost:3333/api>

`Ctrl-C` para los dos servidores. `make help` muestra el resto de atajos.

## Comprobaciones

```bash
cd backend  && npm test && npm run lint && npm run typecheck && npm run openapi:check
cd frontend && npm run lint && npm run build
```

## Documentación del proyecto

| Qué | Dónde |
|---|---|
| Mapa de la documentación | [`docs/README.md`](./docs/README.md) |
| Producto | [`docs/prd/`](./docs/prd/) |
| Qué está hecho y qué viene | [`docs/backlog.md`](./docs/backlog.md) |
| Historias y criterios de aceptación | [`docs/backlog/`](./docs/backlog/README.md) |
| Arquitectura | [`docs/architecture.md`](./docs/architecture.md) |
| Tareas: rutas, reglas y cómo probarlas | [`docs/capabilities/tasks/`](./docs/capabilities/tasks/README.md) |
| Contrato de la API | [`docs/api/openapi.json`](./docs/api/openapi.json) |

## Sesión 5: trabajo en equipo

Esta rama es el punto de partida del directo. Trae los dos requisitos del ejercicio previo y las piezas de equipo que llegan hechas.

Además de los requisitos de arriba, instala la CLI de OpenSpec en la versión del repo y comprueba el flujo:

```bash
npm install -g @fission-ai/openspec@$(cat .openspec-version)
node scripts/sdd/check.mjs
```

| Pieza | Dónde está |
|---|---|
| Schema con Definition of Done | [`openspec/schemas/flowsync-sdd/`](./openspec/schemas/flowsync-sdd/) |
| Comprobación y aprobación | [`scripts/sdd/`](./scripts/sdd/) |
| Jira y Confluence | [`docs/jira.md`](./docs/jira.md), [`docs/confluence.md`](./docs/confluence.md) |
| Cola de trabajo | [`docs/backlog.md`](./docs/backlog.md) |

Para Jira y Confluence necesitas tu propio proyecto: copia `docs/harness/atlassian.example.json` como `atlassian.local.json` y rellénalo. Sin él, el flujo funciona igual.

### Cómo queda al terminar el directo

| Pieza | Qué hace |
|---|---|
| Skill `mapa-dependencias` | dibuja por oleadas lo que queda; las calcula `scripts/sdd/mapa.mjs`. El dibujo, como artefacto, solo en Claude |
| Hooks de `scripts/hooks/` | sin `approval.md` no se toca código; al terminar el turno se exige sincronizar Jira y Confluence |
| Specs | reasignar, filtrar por responsable y el orden «en curso, primero» |

La primera vez que sincronices, el flujo crea en tu proyecto una tarjeta por fila del backlog y publica los changes archivados.

## Sesión 6: escalar y optimizar

Punto de partida del directo. Trae la oleada lista para construirse a la vez, con sus [choques anotados](./docs/oleada.md) y los contratos aprobados, y dos piezas que llegan hechas:

| Pieza | Dónde está |
|---|---|
| Comprobaciones en cada PR | [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) |
| Evals del harness | [`docs/evals.md`](./docs/evals.md) |

Antes de abrir un worktree, ten hecho el commit de lo que quieras llevarte: Git no copia los `.env` ni `node_modules`.
