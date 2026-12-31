---
name: frontend
description: Procedimiento para añadir o cambiar una acción en la interfaz de FlowSync (llamada a la API, componente, estados de carga y error, teclado y comprobación en navegador). Úsala al implementar o modificar cualquier cosa en frontend/src.
---

# Añadir una acción en una pantalla

Las reglas están en `frontend/AGENTS.md`; esto es el orden en que se hace.

1. **Llamada** en `src/lib/api.ts`. Si el método HTTP es nuevo, añádelo a `RequestOptions`. Una respuesta sin cuerpo (204) no trae JSON.
2. **Tipos** en `src/lib/types.ts`.
3. **Componente** propio en `src/components/` si tiene estado; la página solo lo coloca.
4. **Los cuatro estados**: en reposo, en curso (botón desactivado), error junto a la acción y resultado.
5. **Acciones irreversibles**: confirmación explícita en la propia pantalla, con la alternativa segura enfocada por defecto. Sin `window.confirm`.
6. **Teclado**: se llega con Tab, `Escape` abandona y el foco vuelve a donde estaba.
7. **Comprobar**: `npm run lint && npm run build`. Si tienes un navegador (MCP), recorre la acción con la aplicación arrancada; si no, escribe los pasos para probarla a mano.
