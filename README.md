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

## Ejercicio previo a la sesión 1: trabajar sin harness

Antes de construir nada, conviene ver cómo se comporta tu agente cuando solo cuenta con el código y con lo que le escribes en el chat. Lo que anotes aquí es el punto de partida de la sesión.

**El fallo.** Una tarea en «Hecho» cuya fecha de vencimiento ya pasó se sigue mostrando como vencida.

**Reglas**

- Trabaja en tu propia rama: `git checkout -b s1/<tu-nombre>`.
- No añadas archivos de instrucciones, reglas ni configuración para el agente, ni le pidas que los genere.
- Si tienes instrucciones personales configuradas en tu herramienta, desactívalas o anótalo en la bitácora.

**Pasos**

1. Arranca la aplicación y reproduce el fallo.
2. Pide a tu agente que lo corrija, con tus palabras, y que añada un test que falle antes del arreglo y pase después.
3. Revisa el diff y ejecuta las comprobaciones de arriba.
4. Escribe la bitácora en `docs/ejercicios/s1-bitacora.md`:
   - qué herramienta y modelo usaste;
   - qué le pediste, tal cual;
   - qué hizo bien sin que se lo dijeras;
   - qué tuviste que repetir o corregir;
   - qué dio por hecho sin comprobarlo y qué convenciones del proyecto pasó por alto;
   - qué comandos ejecutó y cuáles te pidió permiso para ejecutar.

**Entrega:** un PR con la corrección, el test y la bitácora.
