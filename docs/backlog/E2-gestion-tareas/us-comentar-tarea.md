# E2-11 — Comentar una tarea

**Identificador:** pendiente de asignar (etiqueta provisional `E2-11`)
**Épica:** E2 · Gestión de tareas
**Traza:** RF-24 del [PRD](../../prd/flowsync-mvp.md), revisión del 31 de diciembre de 2026

## Historia

> Como miembro del equipo, quiero dejar un comentario en una tarea, para que lo que hace falta saber sobre ella esté junto a ella y no se pierda en el chat.

## Criterios de aceptación

**CA-1 — Comentar**
DADO que tengo abierta una tarea
CUANDO escribo un comentario y lo envío
ENTONCES queda guardado en esa tarea, con quién lo escribió y cuándo.

**CA-2 — Lo ve el equipo**
DADO que una tarea tiene comentarios
CUANDO otra persona la abre
ENTONCES los lee.

**CA-3 — Sin texto no hay comentario**
DADO que estoy comentando
CUANDO intento enviar un comentario vacío o solo con espacios
ENTONCES se rechaza con un mensaje junto al campo y no se guarda nada.

**CA-4 — Comentar no cambia la tarea**
DADO que comento una tarea
CUANDO miro la tarea después
ENTONCES su título, su estado, su responsable y su fecha son los mismos.

**CA-5 — Comentar exige haber entrado**
DADO que no he iniciado sesión
CUANDO intento leer o escribir un comentario
ENTONCES no se muestra ni se guarda nada.

## Fuera del alcance de esta historia

Hilos y respuestas, adjuntos, menciones y avisos.
