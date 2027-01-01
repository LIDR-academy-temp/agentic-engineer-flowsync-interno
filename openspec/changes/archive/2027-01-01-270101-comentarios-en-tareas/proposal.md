# Proposal

Fila `comentarios-en-tareas` (E2-11) de [`docs/backlog.md`](../../../../docs/backlog.md). Las decisiones y los criterios de aceptación están en [`requirement.md`](./requirement.md), que es la fuente.

## Why

El contexto de una tarea se pierde en el chat y quien la retoma tiene que preguntar. El equipo necesita dejarlo escrito en la propia tarea y ver desde la lista cuáles tienen algo anotado.

## What Changes

- En la tarea abierta se leen todos sus comentarios, del más antiguo al más reciente, y se escriben nuevos.
- Cualquiera con sesión comenta cualquier tarea. Los comentarios son texto plano, de hasta 2.000 caracteres, y no se editan ni se borran.
- Cada fila de la lista indica cuántos comentarios tiene la tarea, si tiene alguno.
- Borrar una tarea borra también sus comentarios, y la confirmación lo avisa.
- La API gana la lectura y la creación de comentarios, y las respuestas con forma de lista ganan el número de comentarios. No hay cambios **BREAKING**: solo se añade.

## Capabilities

### New Capabilities

Ninguna: los comentarios forman parte de la tarea y viven en `tasks`.

### Modified Capabilities

- `tasks`: requisitos nuevos para leer y escribir comentarios, y cambios en lo que muestra cada fila, en el borrado, en su confirmación y en actuar sobre una tarea borrada.

## Impact

- **Datos:** una tabla nueva para los comentarios. Las tareas existentes no cambian.
- **Backend:** rutas, controlador, validador y transformer de comentarios; modelo de tarea; transformer de la fila; documento OpenAPI y cliente generado.
- **Frontend:** pantalla de la tarea, fila de la lista, confirmación del borrado y capa de API.
- **Documentación:** `docs/capabilities/tasks/README.md` y `docs/architecture.md`.
- **Dependencias:** ninguna nueva.

## Fuera del alcance

Lo que enumera la sección «Fuera del alcance» de [`requirement.md`](./requirement.md): editar y borrar comentarios; formato, enlaces, adjuntos, menciones e hilos; avisos y actualización en vivo (E3-2); comentar o filtrar desde la lista; búsqueda y paginación; borradores; permisos y roles.

Tampoco se arregla el aviso de longitud máxima que empieza en minúscula, anotado en el backlog como arreglo de carril corto, aunque el del comentario lo hereda.
