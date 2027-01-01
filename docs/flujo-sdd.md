# Cómo trabajamos: primero el acuerdo, después el código

La mayor parte del código la escriben agentes. Lo que mantiene ese trabajo ordenado es que **antes de escribir código se acuerda por escrito qué se va a construir**. La herramienta es OpenSpec:

- `openspec/specs/<capability>/spec.md` dice **qué hace el sistema hoy**.
- `openspec/changes/<AAMMDD>-<nombre>/` es **un trabajo en curso**. Al terminar se archiva y sus deltas se funden en las specs.

## El flujo

| # | Paso | Cómo se pide | Deja |
|---|---|---|---|
| 0 | Análisis | a mano | su fila en [`backlog.md`](./backlog.md) |
| 1 | Cerrar el requisito | skill `close-requirement` | rama `feature/<change>`, `requirement.md` y la fila en «en curso» |
| 2 | Anclar en el código | skill `openspec-explore` | nada |
| 3 | Proponer | skill `openspec-propose` | `proposal.md`, `specs/`, `design.md`, `tasks.md` |
| 4 | Revisar el contrato | skill `spec-review`, en el subagente `revisor` | `review.md` |
| 5 | **Aprobar** ★ | la persona, con `approve.mjs` | el commit del contrato y `approval.md` |
| 6 | Implementar | skill `openspec-apply-change` | código y casillas de `tasks.md` |
| 7 | Intentar romperlo | skill `adversarial-review`, en el subagente | `adversarial-review.md` |
| 8 | Verificar | skill `verify-evidence` | `verification.md` |
| 9 | Archivar | skill `openspec-archive-change` | specs actualizadas, change en `archive/` y la fila en «hecho» |

En Claude Code, cada skill se pide con `/nombre`.

Al archivar, la carpeta del change baja un nivel: revisa sus enlaces relativos.

## El tablero y la documentación

No son pasos que haya que pedir. Tras cada paso, `jira-sync` mueve la tarjeta de la fila; al archivar, `confluence-sync` publica el change y la spec.

| Pieza | Qué hace | Por qué ahí |
|---|---|---|
| `AGENTS.md` y `openspec/config.yaml` | dicen cuándo | la instrucción llega a cualquier herramienta |
| las dos skills | calculan desde el repo y aplican la diferencia | repetirlo no duplica nada |
| `scripts/hooks/sincronizacion.mjs` | al terminar el turno, lo exige si se olvidó | una instrucción se puede olvidar |
| `docs/harness/atlassian.local.json` | tu sitio, proyecto y carpeta | cada persona el suyo, fuera de Git |

## Las dos reglas

- **No se implementa sin contrato aprobado.**
- **El contrato no se cambia por el camino.** Si la implementación obliga a tocar `proposal.md`, `design.md` o `specs/`, se para, se corrige, se vuelve a revisar y se vuelve a aprobar. `tasks.md` sí se actualiza al avanzar.

## Las revisiones

Las hace el subagente `revisor`, que no ha visto la conversación: quien escribe algo lee lo que quiso decir, no lo que pone.

- **`spec-review`**: hasta 5 rondas. La sesión del change corrige bloqueantes y mayores y lanza la siguiente sin preguntar.
- **`adversarial-review`**: una ronda; otra solo si se corrigió algo crítico o alto, y nunca más de 3.
- **`verify-evidence`**: una vez, sobre el código ya corregido.

## Aprobar (paso 5)

La decisión sigue siendo de la persona. Con `review.md` en **LISTO PARA APROBAR**, lee el contrato y, si estás de acuerdo:

```bash
node scripts/sdd/approve.mjs <change>
```

Hace el commit del contrato y escribe `approval.md`: quién aprobó y sobre qué commit. Si el contrato cambia después, `sdd-check` lo dice. Para reabrirlo se borra `approval.md`, se corrige, se revisa y se aprueba otra vez.

`node scripts/sdd/check.mjs` comprueba el conjunto antes de implementar, de archivar y de pedir revisión: forma, quién lo lleva, aprobación y specs que otro haya cambiado.

## Verificar (paso 8)

Lee `verification.md`. Lo que diga «sin evidencia» es trabajo pendiente, no un trámite.

## El carril corto

No necesitan change las erratas, la documentación, las dependencias sin cambio de comportamiento y los arreglos que **restauran** algo que una spec o un test ya dicen. Van en una rama `fix/*`, `chore/*` o `docs/*`. En caso de duda, es un change.
