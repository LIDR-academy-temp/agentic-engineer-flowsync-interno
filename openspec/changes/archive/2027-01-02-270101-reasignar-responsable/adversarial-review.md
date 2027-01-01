# Revisión adversarial: 270101-reasignar-responsable

- **Ronda:** 1 de 3
- **Veredicto:** SIN HALLAZGOS ABIERTOS

No hay ningún hallazgo crítico, alto ni medio. La API cumple los escenarios que se han atacado. La pantalla solo se ha revisado leyendo el código: no hay runner de tests en el frontend ni se ha abierto un navegador, así que sus escenarios siguen sin ejecutar.

| # | Gravedad | Hallazgo | Cómo reproducirlo | Estado |
|---|---|---|---|---|
| 1 | BAJO | El test de orden no distingue el diccionario español de otro idioma: pasaría sin el `'es'` que pide el diseño | Los nombres de `people.spec.ts` salen igual con `localeCompare(..., 'en')`: `['Ñusta','Nuria']` da `Nuria, Ñusta` en `es` y en `en` (comprobado con `node -e`). Con `['Ñandú','Nuria']` sí difieren: `es` da `Nuria, Ñandú` y `en` da `Ñandú, Nuria`. El código actual es correcto; lo flojo es el test | CORREGIDO (test: `people.spec.ts`, «van en orden de diccionario español y sin nombre al final», ahora con `Ñandú`; falla con `'en'` y pasa con `'es'`) |
| 2 | BAJO | Si la tarea vuelve a ser suya entre el 403 y la recarga, la acción se pierde sin mensaje y el borrado se queda en «Borrando…» (sospecha, por lectura) | Con A mirando su tarea: B la reasigna, A actúa y recibe 403, y antes de que conteste el `GET` de `reloadTask` vuelve a ser de A. `reloadTask` devuelve `true` con `isMine` cierto: `saveTitle` resuelve y el editor se cierra descartando lo escrito; la fecha vuelve atrás sin error; y `TaskDeleteAction` (`task-delete-action.tsx`, `confirm`) no repone `isDeleting` porque `onDelete` no ha lanzado, así que quedan los dos botones desactivados y Escape ignorado hasta recargar. La ventana es de milisegundos | CORREGIDO (sin test automático: el frontend no tiene runner. Reproducido en el navegador antes de corregir, reasignando de vuelta antes de contestar el `GET`; después, título, fecha y borrado conservan lo hecho y muestran el error, y los escenarios sin carrera siguen igual) |
| 3 | BAJO | Con un JSON mal formado, la API responde 400 antes de mirar la sesión o si la tarea existe, contra el orden 401, 404, 422 | `PATCH /api/v1/tasks/:id/assignee` sin token, `Content-Type: application/json` y cuerpo `{bad`: responde 400 y no 401 (reproducido con un test temporal). No cambia nada. Lo hace el `bodyparser`, que va antes de `auth` en todas las rutas con cuerpo: no lo introduce este change | ACEPTADO por Antonio Pérez (2027-01-02): es el fallo conocido de `docs/backlog.md` (cuerpo JSON roto o de más de 1 MB). No cambia datos y arreglarlo toca el `bodyparser` de todas las rutas: va por carril corto |
| 4 | BAJO | Los tests nuevos citan una historia que no es | `reassign.spec.ts:15` y `people.spec.ts:6` dicen «historia E2-9»; la historia de reasignar es E2-7 (`us-reasignar-responsable.md` y `docs/backlog.md`) | CORREGIDO (test: `reassign.spec.ts` y `people.spec.ts`, solo comentarios) |

## Ataques intentados sin éxito

**Comprobaciones ejecutadas:** `npm test` (86 de 86), `npm run lint`, `npm run typecheck` y `npm run openapi:check` en `backend/`, y `npm run lint` en `frontend/`. No se ha ejecutado `npm run build` del frontend. El test temporal usó la base de test y está borrado.

**API, con un test temporal:**

- `assigneeId` con `1e400`, `1e308`, `9007199254740993`, `-0`, `[]` como cuerpo y `{"__proto__":{...}}`: 422 y nada cambia.
- `null`, `"x"` y `5` como cuerpo entero: 422 y nada cambia. El mensaje es el genérico del parser, sin `field`.
- `assigneeId` en la query string o como formulario: llega como texto y `strict` lo rechaza con 422.
- `assigneeId: 2.0`: 200; en JSON es el entero 2.
- Ids de tarea `abc`, `1abc`, `%20` y `-1`: 404. `1.0` encuentra la tarea 1, como en el resto de rutas por id.
- Registrarse con el nombre vacío o solo de espacios se guarda como `null`, y los espacios de los extremos se recortan: no hay opciones en blanco ni nombres que se cuelen los primeros en `GET /users`.

**API, por lectura y con la batería:**

- Reasignar sin sesión o con token inválido, y pedir las personas sin sesión: 401 sin datos.
- Ninguna otra ruta escribe `assigneeId`: crear y cambiar el título ignoran el que se envíe.
- Quien deja la tarea recibe 403 en título, fecha y borrado, y nada cambia.
- `GET /users` y la respuesta del `PATCH` no llevan email ni fechas de cuenta.
- Asignar a quien ya la lleva no escribe, y el test lo detectaría si escribiera.
- `User.all()` llega por id descendente, así que el test de desempate por id sí falla si se quita el desempate.

**Pantalla, solo por lectura:**

- «Guardar» sin elegir, tras volver a elegir la mostrada, o con una elección que ya coincide con la actual: no envía nada.
- Doble pulsación mientras guarda: se ignora.
- El selector no se remonta al cambiar `isMine`, así que el foco puede quedarse en «Guardar».
- Reasignar con el editor de título o el panel de borrado abiertos: se retiran al dejar de ser suya.
- 404 al guardar: «Esta tarea ya no existe».
- Fallo al cargar las personas: la tarea se sigue viendo, con «Reintentar».
- Una elección sin guardar sobrevive a la recarga tras un 403 y el selector la muestra en lugar del responsable actual, que sí aparece en la cabecera. Es lo que describe el diseño. El caso más rebuscado (volver a elegir la mostrada durante un guardado que falla, y que después otra sesión reasigne) deja la misma situación: se anota y no se cuenta como hallazgo.
- Al coger una tarea, el título y la fecha pueden ser los de antes de otra sesión, porque solo se copian `assignee` y `updatedAt`. Lo dice el diseño.
