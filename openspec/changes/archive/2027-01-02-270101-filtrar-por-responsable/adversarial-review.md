# Revisión adversarial: 270101-filtrar-por-responsable

- **Ronda:** 1 de 3
- **Veredicto:** SIN HALLAZGOS ABIERTOS

| # | Gravedad | Hallazgo | Cómo reproducirlo | Estado |
|---|---|---|---|---|
| 1 | BAJO | Crear con un `assignee` no válido y un estado que deja fuera lo pendiente añade el aviso que `design.md` dice que no se añade («Crear con un `assignee` no válido en la dirección no añade aviso»). Sale junto al de filtro no válido. Sin estado, o con `status=pending`, no ocurre. | Entrar en `/tasks?assignee=x&status=done` (o `in_progress`), escribir un título y pulsar «Crear tarea»: aparece «… se ha creado como pendiente, así que no aparece en esta vista.». Deducido del código, no probado en navegador: `handleCreate` (`frontend/src/pages/tasks-page.tsx`, líneas 186-190) solo mira `matchesFilter`, que solo mira el estado, y no `invalidFilter`. | CORREGIDO (test: no hay runner de frontend; recorrido en navegador `invalido-3` e `invalido-4` de [`browser-evidence.md`](./browser-evidence.md): con `assignee=x` y `status=done` o `in_progress`, crear no añade aviso). `handleCreate` ya no avisa si el responsable de la dirección no es `me`. |

## Ataques intentados sin éxito

Comprobado ejecutando:

- `npm test` (107 de 107), `lint`, `typecheck` y `openapi:check` del backend; `lint` y `build` del frontend.
- Valores de `assignee` sobre la API con un test temporal, ya borrado: sin `=`, espacios, `me ` con espacio, `null`, `undefined`, `0`, `false`, `[]`, `[0]`, `[a]`, repetido, `me;assignee=x`. Sin `=` equivale a no filtrar; el resto da 422 con `field: assignee` y sin `data`. El repetido `me&assignee=me` también da 422; la pantalla manda uno solo.
- `assignee=x&status=zzz`: 422 con los dos errores. `assignee=me&status=`: 422 por el estado, como antes. `Assignee=me` se ignora, como cualquier parámetro desconocido.
- `?assignee=me` con un cuerpo JSON que trae `assignee` vacío, nulo o el identificador de otra cuenta: siguen llegando solo las propias.
- Autorización: sin token y con token falso, 401 antes que 422; la cuenta del filtro sale del token; `assigneeId` y `userId` añadidos no cambian nada. No hay otra ruta que devuelva la lista.
- Tests: quitar el acotado, ignorar el estado al poner «Mías» o quitar la normalización del vacío los haría fallar (razonado sobre las aserciones, sin mutar el código).

Revisado solo leyendo el código (la pantalla no se ha probado en navegador):

- Cada filtro conserva el otro; «Volver a la vista por defecto» quita los dos; con un valor no válido no se marca ninguna opción y «Todo el equipo» lo quita.
- Con «Mías», ningún estado vacío habla del equipo y con error de carga no se pinta ninguno; marcar como hecha la única abierta, o recibir un 404, lleva al mensaje propio sin pedir las hechas.
- Las cuatro vueltas desde la tarea (cabecera, «ya no existe», error de carga y borrado) conservan la query; el único enlace a una tarea la lleva; el aviso de borrado no la pierde; recargar con sesión válida no redirige.
- Los botones nuevos son nativos, con `aria-pressed`.

Sospecha sin reproducir, no contada como hallazgo: al cambiar de filtro, el primer render usa todavía la lista anterior hasta que corre el efecto de carga, y con «Mías» podría verse un instante una fila ajena o el mensaje de vacío. El filtro por estado ya cargaba con este mismo patrón.

Fuera del contrato, visto y no contado: con un filtro no válido solo de estado también sale el aviso de creación, y los estados vacíos sin «Mías» ante un error de carga siguen como estaban (`design.md`, Non-Goals).
