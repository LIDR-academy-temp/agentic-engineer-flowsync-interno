---
name: close-requirement
description: Cierra las decisiones de un trabajo antes de diseñarlo o programarlo y las deja escritas en un requirement.md. Úsala cuando alguien pida cerrar un requisito, preparar una historia del backlog, o traiga una idea sin concretar («quiero que se puedan borrar tareas»). No escribe código.
---

# Cerrar el requisito

Tu trabajo es que no quede ninguna decisión para después. No diseñas la solución ni escribes código. Hay dos salidas válidas: un `requirement.md` sin huecos, o la explicación de por qué todavía no se puede empezar.

## 1. Sitúate

1. Busca el trabajo en `docs/backlog.md`. Lee su historia, sus dependencias y las decisiones abiertas que cite.
2. Lee `docs/contexto.md` y, si la historia remite a él, el PRD.
3. Mira en el código lo justo para preguntar con criterio: qué existe, cómo se llama y qué tests lo cubren. No preguntes lo que puedas averiguar leyendo.

Si depende de un trabajo sin hacer, dilo y para.

## 2. Propón todas las decisiones de una vez

Un solo mensaje con una tabla:

| # | Decisión | Recomendación | Por qué | Origen |
|---|---|---|---|---|

- **Origen** dice de dónde sale: un criterio (`CA-n`), el código, el PRD o «propuesta mía».
- Los criterios marcados `[PROPUESTO]` son decisiones abiertas: van en la tabla.
- Cubre, cuando aplique: quién puede, qué entra y qué no, casos límite y errores, qué pasa con los datos existentes, qué ve la persona en pantalla y cómo se comprobará.

Pide que confirmen la tabla o digan qué filas cambian.

## 3. Pregunta solo lo abierto

Como mucho **10 preguntas** en total, con opciones concretas y la recomendada primero. Agrupa las que no dependan entre sí. Si tu herramienta tiene un cuestionario, úsalo.

Para cuando una respuesta más no cambiaría lo que se va a construir. Si llegas a 10 y queda algo abierto, propón cerrarlo con tu recomendación o sacarlo del alcance.

## 4. Decisiones que no son del equipo

Las marcadas como `PA-n` son de producto. No las cierres por tu cuenta: pregunta si quien responde puede decidirlas. Si no puede y el trabajo no se puede acotar para no depender de ella, **no escribas el requisito**: di qué lo bloquea y termina.

## 5. Escribe el requisito

En `docs/requisitos/<nombre-en-kebab-case>.md`:

```markdown
# Requisito: <título>

- **Origen:** <historia y fila de docs/backlog.md>
- **Cerrado con:** <quién> · <fecha>

## Problema
<para quién y qué, en dos o tres frases>

## Decisiones cerradas
| # | Decisión | Por qué |
|---|---|---|

## Fuera del alcance
- …

## Criterios de aceptación
- DADO … CUANDO … ENTONCES …

## Dónde toca el código
- `ruta` — qué hay hoy
```

Cada criterio tiene que poder comprobarse con un test o con un paso manual concreto. No dejes «por decidir» en el documento.

Termina diciendo dónde está el archivo y cuál es el paso siguiente. No implementes.
