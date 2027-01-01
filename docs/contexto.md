# Contexto del proyecto

Lo que no se deduce leyendo el código y hace falta para decidir bien.

## Qué es

Un gestor de tareas para un equipo remoto y plano de 3 a 10 personas. Responde a una pregunta: **en qué está cada uno ahora mismo y qué hay libre**, sin interrumpir a nadie. Es un caso de estudio, no un producto con usuarios reales.

## Glosario

| Término | En el producto | En el código |
|---|---|---|
| Espacio | El único que hay: quien se registra queda dentro | no existe como entidad |
| Tarea | Un título, un responsable, un estado y, si acaso, una fecha | `Task` |
| Responsable | Quien la lleva. Toda tarea tiene uno | `assigneeId` |
| Estado | Pendiente, En curso o Hecho. No hay más ni se configuran | `pending`, `in_progress`, `done` |
| Vencida | Tiene fecha anterior a hoy y no está hecha | `isOverdue` |
| Hoy | El día de quien mira, no el del servidor | parámetro `today` |

## Reglas que no se discuten en una historia

- Sin roles ni administrador. Borrar una tarea y cambiar su título o su fecha es cosa solo de su responsable (RF-25); ver, crear, comentar, cambiar el estado y reasignar siguen abiertos a cualquiera: quien se asigna una tarea pasa a poder cambiarla y borrarla.
- No hay histórico ni papelera: lo que se borra no vuelve.
- No hay señales de presencia ni actividad por persona.
- Las hechas salen de la vista por defecto, pero se pueden consultar.

Cambiar una de estas reglas es cambiar el PRD, no implementar una historia.

## Límites técnicos

- SQLite en un fichero. No hay servicios externos, correo, colas ni notificaciones.
- El frontend no tiene runner de tests: la interfaz se comprueba a mano o con un navegador.
