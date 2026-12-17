# CEINZ Educación — Frontend 1.0 (Auth, Cuentas, Materiales)

HTML + CSS + JS vanilla (módulos ES). Compatible con GitHub Pages. Sin dependencias ni build.

## Ejecutar
`python3 -m http.server` en esta carpeta y abrir `http://localhost:8000`.
Usuarios simulados (cualquier contraseña no vacía): `admin.demo`, `presi.demo`, `miembro.demo`, `nuevo.demo` (fuerza cambio de contraseña), `susp.demo` (bloqueada).
Pruebas: `node tests/api.test.mjs`.

## Archivos (todos NUEVOS; no había frontend previo ni contratos en la entrega)
- `index.html`, `css/app.css`
- `js/app.js` (rutas por hash, sesión en memoria, expiración)
- `js/core/api.js` (**punto único de swap al backend real**), `js/core/mock-adapter.js` (**adaptador simulado**), `js/core/ui.js`
- `js/modules/auth.js`, `accounts.js`, `materials.js`
- `tests/api.test.mjs`, `CONTRATOS.md`

## Seguridad
- Sin correo en ningún flujo; identidad = `username`.
- El frontend no guarda contraseñas ni tokens (ni en logs ni en storage). La sesión real debe ser manejada por backend.
- Ocultar botones por rol es solo UX; **la autorización debe aplicarse en backend**.
- El texto dinámico se escapa (`esc`) antes de insertarse.
