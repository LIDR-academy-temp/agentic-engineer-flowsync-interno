# Confluence: la documentación publicada

Al archivar un change, la skill `confluence-sync` publica lo que se hizo. Las páginas son generadas desde el repo.

| Página | Contenido | Cuándo se escribe |
|---|---|---|
| `Change · <archivo>` | su `resumen.md` | al archivar |
| `Capability · <nombre>` | la spec actual | al archivar un change que la toca |

## Plantilla de `resumen.md`

```markdown
# <título del change>

- **Change:** <carpeta del archivo>
- **Quién:** <persona>
- **Integrado:** pendiente

## Qué se hizo
## Qué cambia para quien usa FlowSync
## Decisiones que conviene recordar
## Cómo se verificó
## Lo que queda abierto
```
