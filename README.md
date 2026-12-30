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
| Producto | [`docs/prd/`](./docs/prd/) |
| Historias y criterios de aceptación | [`docs/backlog/`](./docs/backlog/README.md) |
| Arquitectura | [`docs/architecture.md`](./docs/architecture.md) |
| Tareas: rutas, reglas y cómo probarlas | [`docs/capabilities/tasks/`](./docs/capabilities/tasks/README.md) |
| Contrato de la API | [`docs/api/openapi.json`](./docs/api/openapi.json) |

## Sesión 1: anatomía de un harness

Esta rama es el punto de partida del directo. Trae la aplicación sin ningún archivo de harness: ni instrucciones, ni reglas, ni permisos para el agente. La primera capa se construye durante la sesión y queda en `v2/s1/end`.

No hay ejercicio previo. Solo comprueba antes de la sesión que la aplicación arranca en tu equipo.
