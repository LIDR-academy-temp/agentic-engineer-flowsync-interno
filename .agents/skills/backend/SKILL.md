---
name: backend
description: Procedimiento para añadir o cambiar un endpoint de la API de FlowSync (ruta, controlador, validador, transformer, OpenAPI y tests). Úsala al implementar, modificar o planificar cualquier cosa en backend/app, backend/start o backend/tests, aunque solo te pidan los pasos.
---

# Añadir o cambiar un endpoint

Las reglas están en `backend/AGENTS.md`; esto es el orden en que se hace.

1. **Modelo a copiar.** Abre el controlador más parecido (`task_statuses_controller.ts` para cambiar un dato; `tasks_controller.ts` para leer o crear).
2. **Test primero**, en `tests/functional/<capability>/`. Cubre el caso correcto, sin sesión (401), id que no existe (404) y la entrada inválida (422). Ejecútalo y comprueba que falla.
3. **Validador** en `app/validators/`, reutilizando las reglas del campo que ya existan.
4. **Controlador**, con los decoradores de OpenAPI de cada respuesta.
5. **Ruta** en `start/routes.ts`, dentro del grupo con `middleware.auth()`.
6. **Respuesta** por transformer y `serialize()`. Una respuesta sin cuerpo es `response.noContent()`.
7. **Esquemas** en `app/openapi/schemas.ts` si cambia el cuerpo de entrada o de salida.
8. Termina con la skill `comprobar-antes-de-terminar`.
