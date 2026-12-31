---
name: comprobar-antes-de-terminar
description: Comprueba que un cambio en FlowSync está listo antes de darlo por terminado - pasa las comprobaciones que tocan según los archivos modificados, regenera OpenAPI y el cliente tipado si hace falta y deja un informe. Úsala al terminar de implementar o corregir cualquier cosa en backend/ o frontend/, y antes de decir que un trabajo está hecho.
---

# Comprobar antes de terminar

No arregles nada mientras compruebas, no hagas commit y no vacíes la base de datos.

## 1. Qué ha cambiado

```bash
git status --short
```

Anota si hay cambios en `backend/`, en `frontend/` o en ninguno de los dos.

## 2. Lo generado, solo si cambió un controlador, un validador, un transformer o una ruta

1. `cd backend && npm run openapi:generate`
2. Si añadiste o quitaste rutas: `npm run dev` en `backend/`, espera a que arranque y páralo. Es lo único que regenera `.adonisjs/client/`.
3. Revisa `docs/capabilities/<capability>/README.md`.
4. Si añadiste o quitaste rutas, revisa la tabla de `docs/architecture.md`.

## 3. Comprobaciones

- Si cambió `backend/`: `npm test && npm run lint && npm run typecheck && npm run openapi:check`
- Si cambió `frontend/`: `npm run lint && npm run build`

Ejecuta cada comando aunque falle uno anterior, para informar de todos.

## 4. Informe

| Comprobación | Resultado |
|---|---|
| cada comando | bien / falla (con el mensaje) / no tocaba (por qué) |

Debajo, **Por probar a mano**: los pasos en pantalla que ningún comando cubre. Si no hay, escribe «Nada».
