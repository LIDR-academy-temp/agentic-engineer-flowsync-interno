---
name: verify-evidence
description: Verifica que la implementación de un change cumple cada escenario, con la evidencia real de cada uno, y escribe verification.md. Úsala después de la revisión adversarial y antes de archivar, o cuando alguien diga «verifica el change».
---

# verify-evidence — nada sin evidencia

Nada se da por verificado sin la salida del comando o la observación que lo demuestra. «Debería funcionar» no es evidencia.

Se hace **una vez**, sobre el código ya corregido y preferiblemente sin el contexto de quien implementó.

## Antes

- Todas las casillas de `tasks.md` marcadas.
- `adversarial-review.md` existe y dice SIN HALLAZGOS ABIERTOS. Si no, para.

## Pasos

1. Por cada escenario de los deltas, localiza el test que lo cubre: archivo y línea, **abriéndolo**.
2. Sin test: si es automatizable, es un hueco. Si es de pantalla, compruébalo con el navegador si lo tienes; si no, déjalo como **sin evidencia** con los pasos.
3. Ejecuta ahora las comprobaciones de los `AGENTS.md` y `openspec validate --all --strict`.
4. Compara lo implementado con `design.md`.
5. Recorre `definition-of-done.md` punto por punto, con la misma regla: sin evidencia, es un hueco. Un punto que solo puede cumplir una persona queda como hueco hasta que ella lo confirme.

## Salida

`openspec/changes/<change>/verification.md`:

```markdown
# Verificación: <change>

- **Resultado:** VERIFICADO | CON HUECOS

## Escenarios
| Requisito | Escenario | Evidencia |
|---|---|---|

## Comandos
| Comando | Salida |
|---|---|

## Definition of Done
| Punto | Cumplido | Evidencia |
|---|---|---|

## Desviaciones respecto al diseño
## Huecos
```

No arregles código aquí: informa del hueco.
