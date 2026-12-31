# Backlog de FlowSync

La cola de trabajo del proyecto, en un solo archivo. Aquí se ve **qué está hecho, qué viene, de qué depende y qué falta por decidir**. Los criterios de aceptación no se repiten: viven en la historia enlazada.

**Cómo se usa.** Antes de empezar un trabajo, busca su fila. Si no está, añádela. Al terminarlo, cambia su estado en el mismo PR.

## Siguiente

| ID | Qué | Historia | Depende de | Abierto antes de empezar |
|---|---|---|---|---|
| E2-11 | Comentarios en las tareas | sin historia ([petición](#peticiones-sin-historia)); [requisito](./requisitos/comentarios-en-tareas.md) | — | Nada: requisito cerrado. PA-8 y PA-10 decididas solo para comentarios |
| E2-7 | Reasignar responsable | [historia](./backlog/E2-gestion-tareas/us-reasignar-responsable.md) | — | CA-6 y CA-11 (propuestos), PA-8 |
| E3-2 | La lista se mantiene fresca sola | [historia](./backlog/E3-actividad-equipo/us-lista-viva.md) | Decidir cómo viaja el cambio | PA-8 |

## Peticiones sin historia

Lo que el equipo ha pedido y nadie ha concretado. Se cierra el requisito antes de diseñar nada.

**E2-11**

> «Necesitamos poder comentar las tareas. Se nos pierde el contexto en el chat y cada vez que alguien retoma una tiene que preguntar.»

## Hecho

| ID | Qué | Historia | Notas |
|---|---|---|---|
| E3-1 | La lista compartida | [historia](./backlog/E3-actividad-equipo/us-lista-compartida.md) | Sin regla de agrupación (PA-3) |
| E2-1 | Crear tarea con solo el título | [historia](./backlog/E2-gestion-tareas/us-crear-tarea.md) | |
| E2-2 | Título obligatorio | [historia](./backlog/E2-gestion-tareas/us-titulo-obligatorio.md) | |
| E2-3 | Nace mía y pendiente | [historia](./backlog/E2-gestion-tareas/us-responsable-y-estado-por-defecto.md) | |
| E2-4 | Cambiar el estado desde la lista | [historia](./backlog/E2-gestion-tareas/us-cambiar-estado.md) | |
| E2-5 | Abrir una tarea | [historia](./backlog/E2-gestion-tareas/us-abrir-tarea.md) | |
| E2-6 | Editar el título | [historia](./backlog/E2-gestion-tareas/us-editar-titulo.md) | |
| E2-10 | Borrar tarea | [historia](./backlog/E2-gestion-tareas/us-borrar-tarea.md) | [Requisito](./requisitos/borrar-tarea.md). PA-8 solo queda decidida para el borrado. Pantalla pendiente de probar a mano |
| FS-118 | Fecha de vencimiento | [historia](./backlog/E2-gestion-tareas/us-fechas-vencimiento.md) | Con un fallo conocido (abajo) |
| FS-142 | Filtrar por estado | [historia](./backlog/E2-gestion-tareas/us-filtrar-por-estado.md) | CA-11 y CA-12 esperan a E3-2; CA-9 y CA-17 se contradicen |

## Fallos conocidos

| Fallo | Dónde | Regla que incumple |
|---|---|---|
| Una tarea hecha con fecha pasada sale como vencida | `backend/app/models/task.ts`, `isOverdueOn` | RF-14 |
| El aviso de título demasiado largo empieza en minúscula | `frontend/src/lib/api.ts`, `translate` | — |

## Decisiones de producto abiertas

Las que condicionan lo pendiente. La lista completa está en [el PRD](./prd/flowsync-mvp.md), sección 10.

| ID | Pregunta | Afecta a |
|---|---|---|
| PA-3 | ¿Cómo se ordena y agrupa la lista? | E3-1 |
| PA-8 | ¿Qué ve quien tiene abierta una tarea que otro cambia o borra? | E2-7, E2-10, E3-2 |
| PA-10 | Cualquiera que se registre puede borrar cualquier tarea | E2-10: aceptado mientras no se publique ([requisito](./requisitos/borrar-tarea.md), decisión 14). Volver a decidirlo antes de publicar |

## Fuera del alcance

Hilos y adjuntos, búsqueda, historial, exportación, permisos, proyectos. El porqué está en [el PRD](./prd/flowsync-mvp.md), sección 4.2. Si algo de esto entra, primero cambia el PRD.
