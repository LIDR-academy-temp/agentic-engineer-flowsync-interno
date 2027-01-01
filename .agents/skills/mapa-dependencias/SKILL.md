---
name: mapa-dependencias
description: Dibuja el mapa de dependencias del trabajo pendiente de docs/backlog.md, por oleadas, como artefacto de Claude. Úsala cuando alguien pregunte en qué orden hacer las cosas, qué se puede hacer a la vez, qué bloquea qué, o pida «el mapa».
---

# mapa-dependencias — qué se puede coger ahora

El mapa es una vista del backlog. Las oleadas las calcula un script, no tú: dos personas tienen que ver lo mismo.

## Pasos

1. `node scripts/sdd/mapa.mjs --json`.
2. Publica un artefacto privado, «Mapa de dependencias de FlowSync», con:
   - una columna por oleada y una tarjeta por fila: nombre, fase, quién la lleva y clave de Jira;
   - una flecha por cada dependencia;
   - lo hecho, aparte y atenuado; lo bloqueado, con la condición que falta;
   - los avisos del script, tal cual, encima del mapa.
3. Da el enlace y di en dos frases qué se puede coger ahora y qué aviso importa más.

Si ya publicaste el mapa en esta conversación, actualiza ese artefacto. Si tu herramienta no puede publicar artefactos, dibuja las oleadas en el chat con la salida del script.

No cambies el backlog: si una dependencia parece mal, dilo.
