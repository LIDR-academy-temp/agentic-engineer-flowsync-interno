---
name: spec-review
description: Audita el contrato de un change de OpenSpec (requisito, propuesta, deltas, diseño y tareas) contra el código real antes de que nadie lo implemente, y escribe review.md con un veredicto. Úsala después de proponer y antes de aprobar, o cuando alguien diga «revisa el contrato» o «spec review».
---

# spec-review — auditar el contrato antes de implementar

Un error de enfoque cuesta diez minutos aquí y mucho más después de implementar. Busca lo que haría fracasar la implementación **mientras todavía es texto**.

**Revisa sin el contexto de quien escribió el contrato**: como subagente `revisor` o en una sesión nueva. Si estás en la conversación en la que se escribió la propuesta, no revises tú: lanza el subagente. Quien acaba de escribirlo lee lo que quiso decir, no lo que pone.

## Rondas

Como mucho **5**. La ronda es la del `review.md` anterior más una; sin él, la 1.

- Solo los bloqueantes y los mayores piden otra ronda. Los menores se aplican una vez, sin revisar de nuevo.
- Desde la ronda 2, comprueba primero los hallazgos anteriores. Los nuevos solo salen de lo que cambió, salvo que sean bloqueantes.
- En la ronda 5, basta con no tener bloqueantes; si los hay, el veredicto es REPLANTEAR.

## Qué lees

Todo lo de `openspec/changes/<change>/`, las specs base que toca en `openspec/specs/`, los `AGENTS.md` y el código que el diseño nombra.

## Qué compruebas

1. **Forma:** `openspec validate <change> --strict`. Si falla, es bloqueante.
2. **Fidelidad:** cada decisión del requisito está reflejada, ninguna se reabre y lo que quedó fuera sigue fuera.
3. **Contra el código:** lo que el diseño da por hecho existe con ese nombre; lo que propone crear no está ya hecho.
4. **MODIFIED enteros:** cada uno conserva los escenarios que tenía.
5. **Comprobable:** cada escenario puede ser un test o un paso manual concreto.
6. **Casos que faltan:** quién no puede y qué ve, sin sesión, recurso que no existe, datos que ya existen, dos personas a la vez.
7. **Lo que ya había:** tests y escenarios que el cambio contradice.
8. **Tareas:** cada requisito tiene al menos una, y cada una dice cómo se comprueba.
9. **Definition of Done**, si existe: es de este change, cada punto se puede comprobar y no contradice a las specs.

## Salida

Escribe `openspec/changes/<change>/review.md`, corto: cada hallazgo en 3 a 5 líneas.

```markdown
# Revisión del contrato: <change>

- **Ronda:** N de 5
- **Veredicto:** LISTO PARA APROBAR | CORREGIR ANTES DE APROBAR | REPLANTEAR

## Hallazgos
### BLOQUEANTE
### MAYOR
### MENOR

## Comprobado contra el código
## No se ha podido comprobar
```

- **Bloqueante:** implementarlo así daría un resultado incorrecto, inseguro o imposible.
- **Mayor:** obliga a decidir algo observable durante la implementación.
- **Menor:** claridad, orden, tamaño.

Si no encuentras nada, dilo; no inventes hallazgos.

## Lo que no haces

No editas el contrato ni lo apruebas. Devuelve el veredicto y los hallazgos por título: la sesión del change corrige y, si hace falta, lanza otra ronda sin preguntar. Aprobar lo hace la persona.
