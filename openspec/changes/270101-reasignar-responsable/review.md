# Revisión del contrato: 270101-reasignar-responsable

- **Ronda:** 2 de 5
- **Veredicto:** LISTO PARA APROBAR

## Hallazgos
### BLOQUEANTE
Ninguno.

### MAYOR
Ninguno.

### MENOR
**1. «Con `null`» no cubre del todo «Guardar sin elegir»**
La spec prohíbe enviar si no se ha elegido a otra persona «que la mostrada»; `design.md` solo frena con la elección a `null`.
Si A elige a B sin guardar y la recarga tras un 403 muestra ya a B, la elección no es `null` y «Guardar» enviaría B.
Basta con que `design.md` diga que tampoco se envía cuando lo elegido coincide con el responsable mostrado.

## Comprobado contra el código
- Los seis hallazgos de la ronda 1 están resueltos: «Guardar» sin elegir, los dos escenarios de pantalla, RNF-3, el foco, «al recargar o al actuar» y las frases de la documentación.
- `openspec validate --strict` y `node scripts/sdd/check.mjs` pasan (avisan de que falta la clave de Jira y `approval.md`).
- `Button` deja pasar `aria-disabled`; el estilo atenuado hay que añadirlo aparte, como ya dice el diseño.
- Con `key` en `TaskTitleEditor`, `TaskDeleteAction` se monta sin `autoFocus`: nada de lo que aparece al reasignar quita el foco a «Guardar».
- El README de `tasks` tiene hoy «Las nueve operaciones» y «Son seis», con seis ficheros de tests; `architecture.md` nombra los grupos `account` y `tasks`.
- `.adonisjs/` está versionado, así que la comprobación de la tarea 1.2 con `git diff` es posible.
- Los patrones de `rg` de las tareas 1.4, 3.1 y 3.2 coinciden con el texto actual.

## No se ha podido comprobar
- No hay `node_modules`: quedan sin confirmar `vine.number({ strict: true })`, la regla `exists` de Lucid y su nombre `database.exists`, y que `save()` sin cambios no toque `updatedAt`.
- No se han ejecutado tests, lint, build ni la pantalla.
