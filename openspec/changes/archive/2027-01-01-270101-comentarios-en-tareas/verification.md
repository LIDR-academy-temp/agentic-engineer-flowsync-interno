# Verificación: comentarios en las tareas

- **Verificado:** 2027-01-01 · sobre el commit de implementación
- **Resultado:** CON UN HUECO (criterio 22)

Los criterios de pantalla se recorrieron **en el ensayo de la sesión, con un navegador automatizado**, no a mano. En el directo, la persona repasa los que quiera dar por suyos.

## API

Test en `backend/tests/functional/tasks/comments.spec.ts`.

| Criterio | Evidencia |
|---|---|
| 1 | test en la línea 47 |
| 2 | test en la línea 70 |
| 3 | test en la línea 84 |
| 4 | test en la línea 104 |
| 5 | test en la línea 156 |
| 6 | test en la línea 170 |
| 7 | test en la línea 183 |
| 8 | test en la línea 200 y 211 |
| 9 | test en la línea 221 |
| 10 | test en la línea 238 |
| 11 | test en la línea 253 |
| 12 | test en la línea 273 |
| 13 | test en la línea 299 y 338 |
| 14 | test en la línea 351 |

## Pantalla

| Criterio | Resultado | Evidencia |
|---|---|---|
| 15 | cumple | «Todavía no hay comentarios», con el campo y el botón |
| 16 | cumple | Tres comentarios de dos cuentas, en orden, con autor y hora local; comprobado en dos zonas horarias |
| 17 | cumple | Respeta los saltos; las direcciones no son enlaces y el HTML se lee como texto |
| 18 | cumple | Intro salta de línea; envían ⌘+Intro, Ctrl+Intro y Tab hasta el botón |
| 19 | cumple | Con la respuesta retrasada, «Enviando…», botón desactivado y un solo envío |
| 20 | cumple | Aparece al final y el campo queda vacío |
| 21 | cumple | Vacío y 2.001 caracteres muestran el motivo y conservan el texto |
| 22 | **Sin comprobar** | Solo se simuló el rechazo de la conexión; no se paró el backend |
| 23 | cumple | Con la lectura bloqueada, la tarea se ve y «Reintentar» funciona |
| 24 | cumple | Borrada desde otra sesión: «Esta tarea ya no existe» con salida a la lista |
| 25 | cumple | El comentario de otra sesión aparece solo al recargar |
| 26 | cumple | Al volver no hay aviso y el campo está vacío |
| 27 | cumple | Sin controles de editar ni borrar |
| 28 | cumple | El texto coincide con la decisión 9 |
| 29 | cumple | Nada, «1 comentario» y «3 comentarios», también con filtro |
| 30 | cumple | El número incluye el nuevo y se mantiene al cambiar el estado |

## Suites

| Comando | Resultado |
|---|---|
| `npm test` (backend) | 58 de 58 |
| `npm run lint`, `typecheck`, `openapi:check` (backend) | bien |
| `npm run lint`, `build` (frontend) | bien |
| `openspec validate --all --strict` | 2 de 2 |

## Desviaciones respecto al diseño

Ninguna observada.

## Huecos

- Criterio 22: parar el backend, enviar un comentario, comprobar que el texto sigue y reintentar al arrancarlo.
  - 2027-01-01: revisada esta verificación, la persona decide archivar el change con este criterio **sin comprobar**.
- Solo se probó en un navegador y con teclado emulado.
