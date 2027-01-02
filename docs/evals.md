# Evals: qué aporta cada pieza del harness

El mismo encargo, con una pieza y sin ella, comprobado con un test que el agente no ve.

```bash
node scripts/evals.mjs contar-comentarios --comprobar      # sin agente: tiene que fallar
node scripts/evals.mjs contar-comentarios completo
node scripts/evals.mjs contar-comentarios sin-reglas
node scripts/evals.mjs --informe
```

| Caso | Qué mide |
|---|---|
| `vencida-hecha` | restaurar una regla que ya está en la spec |
| `contar-comentarios` | un endpoint nuevo y las convenciones que lo acompañan |
| `cuerpo-roto` | un fallo de orden que no está donde parece |

- Cada pasada usa tu suscripción o tu clave, con un tope de 2 USD.
- Con tres pasadas solo se ven diferencias grandes: las pequeñas son ruido.
- Cambia **una** pieza cada vez. Las variantes están en `evals/variantes.json`.
