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
| 4 | **Aprobar** ★ | **a mano** | el commit del contrato |
| 5 | Implementar | skill `openspec-apply-change` | código y casillas de `tasks.md` |
| 6 | **Verificar** ★ | **a mano** | `verification.md` |
| 7 | Archivar | skill `openspec-archive-change` | specs actualizadas, change en `archive/` y la fila en «hecho» |

En Claude Code, cada skill se pide con `/nombre`.

Al archivar, la carpeta del change baja un nivel: revisa sus enlaces relativos.

## Las dos reglas

- **No se implementa sin contrato aprobado.**
- **El contrato no se cambia por el camino.** Si la implementación obliga a tocar `proposal.md`, `design.md` o `specs/`, se para, se corrige, se vuelve a revisar y se vuelve a aprobar. `tasks.md` sí se actualiza al avanzar.

## Aprobar (paso 4)

Lee en este orden `requirement.md`, `proposal.md`, los deltas, `design.md` y `tasks.md`, y comprueba:

- [ ] Cada decisión del requisito aparece, y ninguna se ha reabierto.
- [ ] Lo que el requisito dejó fuera sigue fuera.
- [ ] Cada requisito de los deltas tiene escenarios que se pueden comprobar.
- [ ] Cada `MODIFIED` trae el requisito **entero**, con los escenarios que ya tenía: al archivar sustituye al anterior.
- [ ] El diseño nombra archivos, tablas y rutas que existen, o dice que son nuevos.
- [ ] Cada tarea dice cómo se comprueba.
- [ ] `openspec validate --all --strict` termina bien.

La aprobación es un commit con el contrato y nada de código: `docs(<nombre>): contrato`.

## Verificar (paso 6)

Rellena `openspec/changes/<change>/verification.md`: una fila por criterio del requisito, con su evidencia (test que lo cubre, o pasos y lo que has visto). Lo que no hayas comprobado se escribe como tal. «Los tests pasan» sin haberlos ejecutado ahora no es evidencia.

## El carril corto

No necesitan change las erratas, la documentación, las dependencias sin cambio de comportamiento y los arreglos que **restauran** algo que una spec o un test ya dicen. Van en una rama `fix/*`, `chore/*` o `docs/*`. En caso de duda, es un change.
