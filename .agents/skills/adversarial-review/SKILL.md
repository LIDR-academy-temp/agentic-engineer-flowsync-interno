---
name: adversarial-review
description: Intenta romper lo implementado de un change de OpenSpec conociendo solo el contrato y el diff, y escribe adversarial-review.md. Úsala justo después de implementar y antes de verificar, o cuando alguien diga «intenta romperlo» o «revisión adversarial».
---

# adversarial-review — intentar romperlo

No vienes a confirmar que funciona: vienes a encontrar cómo falla.

**Sin el contexto de quien implementó**: como subagente `revisor` o en una sesión nueva. Si estás en la conversación que implementó, no revises tú: lanza el subagente. No des por probado nada que te cuente el autor.

## Entrada

Solo dos cosas:

1. **El contrato:** `specs/` y `design.md` del change.
2. **El diff** desde su aprobación: `git diff $(git log -1 --format=%h -- openspec/changes/<change>/review.md) -- . ':!openspec'`, más los archivos nuevos de `git status --short`.

Puedes leer el repo y ejecutar tests. No escribas en la base de desarrollo.

## Rondas

Por defecto **una**. Otra solo si se corrigió un hallazgo crítico o alto, y nunca más de **3**.

## Dónde atacar

1. Cada escenario: la entrada concreta que lo incumple. Demuéstrala con un test si puedes.
2. Autorización: sin sesión, con otra cuenta, por id directo, y cada ruta que modifica lo mismo por otro camino.
3. Orden de las comprobaciones: qué aprende quien no tiene permiso.
4. Entradas hostiles: vacíos, tipos equivocados, campos no esperados.
5. Estado: doble envío, recurso borrado o cambiado entre medias.
6. La pantalla frente a la API: ofrece algo que fallará, o esconde algo que la API permite.
7. Lo que nadie pidió: comportamiento cambiado sin spec.
8. Tests que pasarían con la implementación rota.

## Salida

`openspec/changes/<change>/adversarial-review.md`:

```markdown
# Revisión adversarial: <change>

- **Ronda:** N de 3
- **Veredicto:** SIN HALLAZGOS ABIERTOS | HALLAZGOS ABIERTOS

| # | Gravedad | Hallazgo | Cómo reproducirlo | Estado |
|---|---|---|---|---|

## Ataques intentados sin éxito
```

Gravedad: CRÍTICO, ALTO, MEDIO o BAJO. Estado inicial: ABIERTO. Una sospecha sin reproducir se marca como tal. Borra los tests temporales que crees.

## Cierre

No corriges. La sesión del change cierra cada hallazgo: `CORREGIDO (test: …)` o `ACEPTADO por <persona>: <motivo>`. Los críticos y altos solo se aceptan si la persona lo dice. No se verifica con hallazgos abiertos.
