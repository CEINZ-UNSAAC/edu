# Módulo Credenciales (carnets digitales)

| Campo | Valor |
|---|---|
| Estado | Beta visual v0.1 (demo, sin persistencia) |
| Origen del código | Copia `CEINZ_Educacion_Web/js/credenciales.js` (trabajo no commiteado en esa copia) |
| Integrado en repo principal | 2026-12-17 |
| Requisitos SRS | RF-030 a RF-036 (`document_srs.md` v0.3) |

## 1. Qué es

Interfaz de **carnets digitales institucionales** para integrantes de CEINZ Educación.
Muestra anverso (foto/iniciales, nombre, código, área, cargo, fechas, estado) y reverso
(código institucional y QR ilustrativo), con la identidad visual monocroma del proyecto.

**No es una credencial de acceso.** No autentica, no verifica identidad y no guarda datos.

## 2. Archivos involucrados

| Archivo | Rol |
|---|---|
| `frontend/js/credenciales.js` | Módulo UI (datos mock + render + eventos). Expone `window.CEINZCredencialesUI.init()`. |
| `frontend/css/panel.css` | Bloque `/* ===== Credenciales (demo) ===== */` al final del archivo. |
| `frontend/panel.html` | Opción de navegación `credenciales`, sección `#sec-credenciales` con `#credRoot` y carga del script. |
| `frontend/js/app.js` | Llama a `CEINZCredencialesUI.init()` al entrar a la sección. |
| `frontend-apps-script/JsCredenciales.html` | Copia del JS para HtmlService (parcial incluido en `Index.html`). |
| `frontend-apps-script/CssPanel.html` | Copia del CSS con el bloque de Credenciales. |
| `frontend-apps-script/Index.html` | Misma sección/navegación/include adaptados a HtmlService. |

Regla de mantenimiento: si se cambia `frontend/js/credenciales.js` o el bloque CSS,
replicar el cambio en los parciales `frontend-apps-script/` (son copias deliberadas,
igual que ocurre con los demás módulos).

## 3. Datos de la demo

Registro de ejemplo (`window.CEINZ_MOCK_CREDENCIALES`):

| Campo | Descripción |
|---|---|
| `id` | Identificador local del registro (`cr-001`, ...). |
| `codigo` | Código institucional con formato `CEINZ-EDU-NNN`. |
| `nombres`, `apellidos` | Persona titular (ficticia). |
| `area`, `cargo` | Área y cargo descriptivos (no otorgan permisos; ver SRS §4.3). |
| `estado` | `activa` / `suspendida` / `vencida`. |
| `emision`, `vencimiento` | Fechas ISO `AAAA-MM-DD`. |
| `foto` | Actualmente `null`; la UI muestra iniciales. |
| `nota` | Nota interna de demostración. |

Acciones disponibles solo en memoria: listar, buscar, filtrar (área/cargo/estado),
ver anverso/reverso, crear/editar integrante, suspender/reactivar/revocar, copiar código
e imprimir/guardar PDF desde el navegador.

## 4. Límites y seguridad

- Los datos son **ficticios**; no se usan personas reales.
- No hay `localStorage`/`sessionStorage`, backend ni persistencia: al recargar se pierde todo.
- El QR se genera como SVG a partir de una semilla del código: es **ilustrativo y no verificable**.
- Los botones de estado y edición son demostrativos: **no otorgan autorización real**.
- La impresión abre una ventana nueva con los CSS del panel; depende de que el navegador
  permita ventanas emergentes.
- En HtmlService las rutas `assets/img/CEINZ.png` y `CEINZ_blanco.png` no se sirven
  automáticamente: el carnet puede mostrar el logo roto hasta definir Drive/URLs (igual
  que el resto de imágenes; ver `frontend-apps-script/README.md`).

## 5. Contrato futuro (propuesta, NO implementada)

No se inventan endpoints. Antes de conectar este módulo hace falta una decisión aprobada
que defina, como mínimo:

- Acciones de backend para listar/obtener/emitir/actualizar credenciales.
- Reglas de quién puede emitir, suspender, reactivar y revocar (SRS §4 y RF-034).
- Formato del código y mecanismo de verificación real (RF-036), sin secretos en el frontend.
- Manejo de fotos y datos personales (sesión real, permisos y auditoría).
- Política de vencimiento y roleos con cuentas (Módulo 1).

Hasta entonces, la UI debe seguir etiquetada como **Demo** y no presentarse como operativa.

## 6. Origen del código y reconciliación

El módulo fue desarrollado originalmente en la copia pública `CEINZ_Educacion_Web/`
(frontend estático publicado en GitHub Pages), donde aparecía como archivo no commiteado.
Se integró al repo principal sin modificar esa copia. Ver `docs/repositorios.md`.
