# Documentación de FlowSync

Cada documento responde una pregunta. Si lo que buscas no está en ninguno, no está decidido: pregunta.

| Pregunta | Documento | Cambia cuando |
|---|---|---|
| ¿Qué hago ahora y de qué depende? | [`backlog.md`](./backlog.md) | empieza o termina un trabajo |
| ¿Cómo se trabaja un cambio? | [`flujo-sdd.md`](./flujo-sdd.md) | cambia el flujo |
| ¿Qué significa cada cosa y qué reglas no se tocan? | [`contexto.md`](./contexto.md) | cambia el dominio |
| ¿Para quién es esto y qué queda fuera? | [`prd/`](./prd/) | cambia el alcance, con fecha |
| ¿Qué se decidió antes de construir algo? | [`requisitos/`](./requisitos/) | se cierra un requisito |
| ¿Qué hace el sistema hoy, regla a regla? | [`../openspec/specs/`](../openspec/specs/) | se archiva un change |
| ¿Cómo sé que una historia está hecha? | [`backlog/`](./backlog/README.md) | se refina la historia |
| ¿Qué piezas hay y cómo se hablan? | [`architecture.md`](./architecture.md) | cambia una ruta, un contenedor o el esquema |
| ¿Qué rutas hay en tareas y cómo se prueban? | [`capabilities/tasks/`](./capabilities/tasks/README.md) | cambia el contrato o una regla |
| ¿Qué acepta y devuelve la API? | [`api/openapi.json`](./api/openapi.json) | se genera: no se edita |
| ¿Qué no puede saltarse el agente? | [`harness/hooks.md`](./harness/hooks.md) | se añade o cambia un hook |
| ¿Qué se refleja en Jira y cuándo? | [`jira.md`](./jira.md) | cambia el tablero |
| ¿Qué se publica en Confluence? | [`confluence.md`](./confluence.md) | cambia lo publicado |
| ¿Con qué herramientas externas cuenta el agente? | [`harness/mcp.md`](./harness/mcp.md) | se añade o actualiza un servidor |
| ¿Qué puede hacer el agente sin preguntar? | [`harness/permisos.md`](./harness/permisos.md) | cambia la configuración de una herramienta |

Las reglas para trabajar en el repo no están aquí: están en `AGENTS.md`, en la raíz y en cada carpeta.
