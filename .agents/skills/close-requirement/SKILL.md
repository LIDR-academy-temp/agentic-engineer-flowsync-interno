---
name: close-requirement
description: Cierra las decisiones de un trabajo antes de diseñarlo o programarlo y arranca su change de OpenSpec con un requirement.md. Úsala cuando alguien quiera empezar un trabajo, diga «cerrar el requisito» o «empezar un change», o traiga una idea sin concretar. No escribe código.
---

# Cerrar el requisito

Tu trabajo es que no quede ninguna decisión para después. No diseñas la solución ni escribes código. Hay dos salidas válidas: un change con su `requirement.md` sin huecos, o la explicación de por qué todavía no se puede empezar.

## 1. Sitúate

1. Busca el trabajo en `docs/backlog.md`. Lee su fila y su documento de partida.
2. Si la fila está «en curso», o depende de un trabajo sin hacer, dilo y para.
3. Si ya hay un requisito cerrado en `docs/requisitos/`, no lo vuelvas a abrir: salta al paso 5 y muévelo al change.
4. Lee `docs/contexto.md` y mira en el código lo justo para preguntar con criterio. No preguntes lo que puedas averiguar leyendo.

## 2. Propón todas las decisiones de una vez

Un solo mensaje con una tabla:

| # | Decisión | Recomendación | Por qué | Origen |
|---|---|---|---|---|

- **Origen** dice de dónde sale: un criterio, el código, el PRD o «propuesta mía».
- Cubre, cuando aplique: quién puede, qué entra y qué no, casos límite y errores, datos existentes, qué se ve en pantalla y cómo se comprobará.

Pide que confirmen la tabla o digan qué filas cambian.

## 3. Pregunta solo lo abierto

Como mucho **10 preguntas**, con opciones concretas y la recomendada primero. Si tu herramienta tiene un cuestionario, úsalo. Para cuando una respuesta más no cambiaría lo que se va a construir.

## 4. Decisiones de producto

Las marcadas como `PA-n` no las cierres por tu cuenta: pregunta si quien responde puede decidirlas. Si no puede y el trabajo no se puede acotar para no depender de ellas, **no crees nada**: di qué lo bloquea y termina.

## 5. Arranca el change

Solo cuando no quede nada abierto:

1. El change se llama `<AAMMDD>-<nombre de la fila>`, con la fecha de hoy (`date +%y%m%d`).
2. Crea la rama desde la actual: `git switch -c feature/<change>`.
3. `openspec new change <change>`
4. Escribe `openspec/changes/<change>/requirement.md` (si ya existía en `docs/requisitos/`, muévelo con `git mv` y corrige sus enlaces relativos):

```markdown
# Requisito: <título>

- **Origen:** <fila de docs/backlog.md y documento de partida>
- **Cerrado con:** <quién> · <fecha>

## Problema
## Decisiones cerradas
| # | Decisión | Por qué |
|---|---|---|
## Fuera del alcance
## Criterios de aceptación
- DADO … CUANDO … ENTONCES …
## Dónde toca el código
```

5. En la fila de `docs/backlog.md`, escribe en «Estado» ``en curso · `<change>` ``, en «Lo lleva» el nombre de `git config user.name` y enlaza el requisito en su nueva ruta. Si «Lo lleva» ya tiene otro nombre, dilo y para.
6. No hagas commit: el primero lleva el contrato entero, después de proponer y revisar.

Usa `jira-sync` para que la tarjeta se mueva.

Termina diciendo el paso siguiente: `openspec-explore` si hace falta anclar en el código y después `openspec-propose <change>`, continuando el change que ya existe.

## Lo que no haces

- No escribes propuesta, specs, diseño ni tareas.
- No escribes código de la aplicación.
- No dejas nada «por decidir» en el requisito.
