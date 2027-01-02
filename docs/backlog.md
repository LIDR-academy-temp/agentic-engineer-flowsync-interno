# Backlog — qué queda por construir

La cola de trabajo de FlowSync. Cada fila es un **change candidato**: un trabajo que, cuando se coge, pasa por el [flujo de specs](./flujo-sdd.md) y se convierte en un change en `openspec/changes/`. Una fila no es un requisito cerrado: dice qué hay que construir a grandes rasgos, y las decisiones se cierran con `close-requirement`.

## Cómo leerlo

| Columna | Qué dice |
|---|---|
| **Change candidato** | El nombre del trabajo, en kebab-case y sin tildes. El change se llama `AAMMDD-<nombre>` |
| **Qué es** | Una o dos frases |
| **Documento de partida** | La ficha de este archivo, una historia o un requisito. Es material de análisis: si contradice al código, manda el código |
| **Capabilities** | Las specs de `openspec/specs/` que tocará. Dos changes sobre la misma se abren a la vez solo si quien llegue segundo acepta refrescar su delta y volver a aprobar |
| **Depende de** | Filas que tienen que estar hechas antes |
| **Abierto** | Decisiones sin tomar (`PA-n`, del [PRD](./prd/flowsync-mvp.md)) o criterios propuestos |
| **Lo lleva** | La persona que arrancó el change, con su nombre de `git config user.name` |
| **JIRA** | La clave de la incidencia que refleja la fila. La escribe `jira-sync` |
| **Estado** | Vacío, ``en curso · `AAMMDD-nombre` `` o ``hecho · `<change archivado>` `` |

**Quién lo escribe.** Quien va a hacer un trabajo pone su nombre en «Lo lleva» antes de empezar; `close-requirement` anota «en curso» al arrancar; al archivar el change se marca «hecho». Un trabajo nuevo se añade aquí antes de empezarlo.

## Pendiente

| Change candidato | Qué es | Documento de partida | Capabilities | Depende de | Abierto | Lo lleva | JIRA | Estado |
|---|---|---|---|---|---|---|---|---|
| `comentarios-en-tareas` | Dejar comentarios en una tarea y ver en la lista cuántos tiene | [Ficha](#comentarios-en-tareas) | `tasks` | — | Nada: [requisito cerrado](../openspec/changes/archive/2027-01-01-270101-comentarios-en-tareas/requirement.md) | | | hecho · `2027-01-01-270101-comentarios-en-tareas`. Criterio 22 (enviar con el backend parado) sin comprobar |
| `permisos-sobre-tareas` | Controlar quién puede tocar cada tarea | [Ficha](#permisos-sobre-tareas) | `tasks` | — | Nada: [requisito cerrado](../openspec/changes/archive/2027-01-01-270101-permisos-sobre-tareas/requirement.md) | | | hecho · `2027-01-01-270101-permisos-sobre-tareas` |
| `reasignar-responsable` | Cambiar quién lleva una tarea, para que las de quien está ausente no se queden bloqueadas | [Ficha](#reasignar-responsable) · [Historia E2-7](./backlog/E2-gestion-tareas/us-reasignar-responsable.md) | `tasks` | `permisos-sobre-tareas` (hecho) | Nada: [requisito cerrado](../openspec/changes/archive/2027-01-02-270101-reasignar-responsable/requirement.md) | Antonio Pérez | | hecho · `2027-01-02-270101-reasignar-responsable` |
| `filtrar-por-responsable` | Acotar la lista por quién lleva cada tarea, para encontrar las propias | [Ficha](#filtrar-por-responsable) · RF-26 del [PRD](./prd/flowsync-mvp.md) | `tasks` | `reasignar-responsable` | Nada: [requisito cerrado](../openspec/changes/archive/2027-01-02-270101-filtrar-por-responsable/requirement.md) | Marta Ruiz | | hecho · `2027-01-02-270101-filtrar-por-responsable` |
| `lista-viva` | Que la lista se actualice sola | [Historia E3-2](./backlog/E3-actividad-equipo/us-lista-viva.md) | `tasks` | Decidir cómo viaja el cambio | PA-8 | | | |
| `buscar-tareas` | Encontrar una tarea por su título | [Ficha](#buscar-tareas) · RF-27 del [PRD](./prd/flowsync-mvp.md) | `tasks` | — | Nada: [requisito cerrado](../openspec/changes/270102-buscar-tareas/requirement.md) | Antonio Pérez | | en curso · `270102-buscar-tareas` |
| `historial-de-tarea` | Ver qué ha cambiado en una tarea y quién | [Ficha](#historial-de-tarea) · RF-29 del [PRD](./prd/flowsync-mvp.md) | `tasks` | `reasignar-responsable` | Por cerrar |  |  |  |
| `exportar-tareas` | Descargar la lista que se está viendo | [Ficha](#exportar-tareas) · RF-28 del [PRD](./prd/flowsync-mvp.md) | `tasks` | `filtrar-por-responsable` | Nada: [requisito cerrado](../openspec/changes/270102-exportar-tareas/requirement.md) | Marta Ruiz | | en curso · `270102-exportar-tareas` |

## Fichas

### comentarios-en-tareas

**ID:** E2-11. **Objetivo.** Que el contexto de una tarea quede junto a ella y no en el chat.

> «Necesitamos poder comentar las tareas. Se nos pierde el contexto en el chat y cada vez que alguien retoma una tiene que preguntar.»

**Entra:** escribir y leer comentarios en la tarea abierta, y ver en la lista cuántos hay.
**No entra:** editar o borrar comentarios, hilos, adjuntos, menciones y avisos.

### permisos-sobre-tareas

**ID:** E2-12. **Objetivo.** Que una persona no pueda estropear por error el trabajo de otra.

> «Ayer alguien me borró una tarea. Deberíamos controlar quién puede tocar qué.»

**Entra:** decidir y aplicar quién puede hacer qué sobre una tarea.
**No entra:** roles de administrador, equipos, invitaciones y proyectos.

### reasignar-responsable

**ID:** E2-7 (provisional), RF-10. **Objetivo.** Que una ausencia no deje tareas que nadie puede mover.

> «Me voy de vacaciones y mis tareas se quedan bloqueadas: nadie puede tocarlas.»

**Hoy:** cualquiera puede cambiar el estado de esas tareas y comentarlas. El título, la fecha y el borrado son solo del responsable (RF-25), y el responsable no se puede cambiar.

**Entra:** cambiar el responsable de una tarea, eligiendo entre las personas registradas, y decidir quién puede hacerlo.
**No entra:** roles de administrador, notificaciones e histórico.

### filtrar-por-responsable

**ID:** RF-26. **Objetivo.** Que cada persona encuentre sus tareas sin recorrer la lista entera.

> «Con tantas tareas ya no encuentro las mías.»

**Hoy:** la lista se acota por estado y con «Mías» a las tareas de quien mira, combinados. No se puede filtrar por otra persona.

**Entra:** elegir entre «Todo el equipo» y «Mías», combinado con el filtro por estado, y conservar los filtros al volver de una tarea.
**No entra:** filtrar por otra persona, una vista «lo mío» aparte de la lista, agrupar u ordenar por persona (PA-3) y la búsqueda.

**Depende de** `reasignar-responsable`: los dos tocan la spec `tasks`.

### buscar-tareas

**Objetivo.** Encontrar una tarea sin recorrer la lista. **Entra:** buscar por título. **No entra:** buscar en comentarios.

### historial-de-tarea

**Objetivo.** Saber quién cambió qué. Depende de reasignar, que es el cambio que más se querrá rastrear.

### exportar-tareas

**Objetivo.** Llevarse la lista fuera. Depende del filtro: se exporta lo que se está viendo.

## Hecho

| Trabajo | Documento | Estado |
|---|---|---|
| E3-1 · Lista compartida | [historia](./backlog/E3-actividad-equipo/us-lista-compartida.md) | hecho · sin change |
| E2-1 · Crear tarea con solo el título | [historia](./backlog/E2-gestion-tareas/us-crear-tarea.md) | hecho · sin change |
| E2-2 · Título obligatorio | [historia](./backlog/E2-gestion-tareas/us-titulo-obligatorio.md) | hecho · sin change |
| E2-3 · Nace mía y pendiente | [historia](./backlog/E2-gestion-tareas/us-responsable-y-estado-por-defecto.md) | hecho · sin change |
| E2-4 · Cambiar el estado | [historia](./backlog/E2-gestion-tareas/us-cambiar-estado.md) | hecho · sin change |
| E2-5 · Abrir una tarea | [historia](./backlog/E2-gestion-tareas/us-abrir-tarea.md) | hecho · sin change |
| E2-6 · Editar el título | [historia](./backlog/E2-gestion-tareas/us-editar-titulo.md) | hecho · sin change |
| E2-10 · Borrar tarea | [historia](./backlog/E2-gestion-tareas/us-borrar-tarea.md) · [requisito](./requisitos/borrar-tarea.md) | hecho · sin change. Pantalla pendiente de probar a mano |
| FS-118 · Fecha de vencimiento | [historia](./backlog/E2-gestion-tareas/us-fechas-vencimiento.md) | hecho · sin change |
| FS-142 · Filtrar por estado | [historia](./backlog/E2-gestion-tareas/us-filtrar-por-estado.md) | hecho · sin change. CA-11 y CA-12 esperan a `lista-viva`; CA-9 y CA-17 se contradicen |
| En curso, primero (Luis Ortega) | [change](../openspec/changes/archive/2027-01-02-270102-en-curso-primero/proposal.md) | hecho · `2027-01-02-270102-en-curso-primero` |

## No son changes: carril corto

Arreglos que devuelven el comportamiento a lo que una spec, un test o una regla ya dicen. Van por una rama `fix/*`.

| Arreglo | Dónde | Regla que restaura |
|---|---|---|
| Una tarea hecha con fecha pasada sale como vencida | `backend/app/models/task.ts`, `isOverdueOn` | spec `tasks`, «Cuándo una tarea está vencida» |
| El aviso de título demasiado largo empieza en minúscula | `frontend/src/lib/api.ts`, `translate` | — |
| Fallo conocido: con un cuerpo JSON roto o de más de 1 MB, la API responde 400 o 413 antes de comprobar la sesión, que la tarea existe y quién es su responsable. No cambia datos | `backend/start/kernel.ts`, `bodyparser` | spec `tasks`, «Orden de las comprobaciones de un cambio restringido» |

## Fuera del alcance

Hilos y adjuntos, roles, jerarquía y proyectos. El porqué está en [el PRD](./prd/flowsync-mvp.md), sección 4.2. Si algo de esto entra, primero cambia el PRD.
