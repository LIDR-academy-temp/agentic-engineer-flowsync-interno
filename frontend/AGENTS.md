# Frontend

React 19, Vite, Tailwind v4 y shadcn/ui. El lint es oxlint y el formato, Prettier.

## Convenciones

- Toda llamada a la API va en `src/lib/api.ts`, que traduce los errores al castellano. Los componentes no usan `fetch`.
- `src/components/ui/` es código generado por shadcn: no lo edites.
- Los errores de un campo se muestran junto a él con `FieldError`, y todo se puede hacer solo con el teclado.
- No pongas `maxLength` en un campo de texto: recorta en silencio lo pegado. Que avise el servidor.
- El frontend no compara fechas: `isOverdue` lo decide el backend.

## Comprobar

No hay runner de tests. Pasa `npm run lint` y `npm run build`, y deja escritos los pasos para probar la pantalla a mano.
