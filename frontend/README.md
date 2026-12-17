# frontend/ (publico)

Codigo de interfaz (HTML/CSS/JS) publico. No colocar logica propietaria del backend ni secretos.

## Identidad visual (monocroma)
- Paleta exclusiva: **negro puro (#000000)**, **blanco puro (#FFFFFF)** y **transparencias/opacidades** (sin otros colores/acentos, sin degradados decorativos).
- Modos **claro** y **oscuro** mediante `data-tema` en `<html>` (`claro` / `oscuro`). Preferencia inicial: valor guardado en `localStorage` (`ceinz_tema`) o `prefers-color-scheme`, por defecto claro.
- Toggle de tema en el panel (`Modo oscuro` / `Modo claro`). El login aplica el mismo tema al cargar `js/app.js`.
- Logotipo: marca textual "CEINZ" + isotipo **SVG monocromo** embebido (usa `currentColor`), preparado para fondos claros y oscuros.

## Estructura actual
- `index.html`: portada/acceso informativo (enlace al panel). Sin autenticacion real.
- `panel.html`: panel con navegacion lateral y las siete secciones: **Inicio, Materiales, Documentos, Enlaces, Galería, Catálogo (insectos), Credenciales**.
- `css/base.css`: variables y componentes base monocromos (botones, campos, tablas, alertas).
- `css/login.css`, `css/panel.css`: estilos por vista; responsive (lateral colapsa en pantallas estrechas).
- `js/config.js`: `window.CEINZ_CONFIG` (`apiUrl`, `materialesDataMode`). Sin secretos.
- `js/api.js`: adaptador `window.CEINZApi.llamar(action, payload, opts)` para contrato `api({v, action, token?, payload?})` (HtmlService `google.script.run.api` o `apiUrl` POST `text/plain`). Si no hay backend, rechaza con error claro.
- `js/materiales.js`: UI Materiales con **mock** (listado/detalle/formulario simulados).
- `js/documentos.js` (v0.2: listar/buscar/filtrar/ordenar/CRUD/archivar en memoria), `js/materiales.js` (v0.2), `js/enlaces.js`, `js/galeria.js`, `js/catalogo.js`: UIs **mock/visuales** por sección (sin llamadas reales a backend). La galería **no muestra fotografías**: usa tarjetas decorativas; las imágenes de insectos son solo adorno de fondos.
- `js/credenciales.js`: carnets digitales **demo** (anverso/reverso, filtros, crear/editar, suspender/reactivar/revocar, copiar código e imprimir/PDF). Sin persistencia; QR ilustrativo no verificable. Ver `../docs/credenciales.md`.
- `js/app.js`: tema, navegación e inicialización de la UI al entrar a cada sección.

## Estado beta (presentación)
- **Operativo (local, sin backend):** navegación entre 7 módulos, tema claro/oscuro, diseño responsive, hero institucional en Inicio, galería **sin fotos** (tarjetas decorativas), catálogo con tarjetas/filtro (demo), Materiales v0.2 y Documentos v0.2 con flujo UI simulado, Enlaces con búsqueda/filtros y Credenciales con carnet anverso/reverso y acciones en memoria.
- **Datos:** todos los contenidos mostrados son **demostración/mock** (etiquetados en UI). No hay persistencia ni guardado real.
- **Conectado a backend:** solo el adaptador `js/api.js` está preparado (HtmlService `google.script.run.api` o `apiUrl`); **ninguna operación real de negocio** se ejecuta desde esta beta. `core.ping` puede probarse manualmente si hay backend disponible.
- **Pendiente:** autenticación real, operaciones protegidas (dependen de sesión real), conexión real de Materiales/Documentos/Galería/Catálogo, contrato backend de Credenciales (emisión/estados/verificación), subida/Drive, despliegue aprobado.

## Problemas/limitaciones conocidas
- `sessionResolve_()` es stub en backend: acciones no públicas no funcionarán hasta sesión real.
- Las imágenes de insectos **no se usan en la galería**: solo son adorno de fondos/hero (`assets/img/section-bg.jpg`, `hero-panel.jpg`, `bg-login.jpg`). Los originales permanecen en `material_imagenes/`; las copias optimizadas están en `frontend/assets/img/`.
- En HtmlService (carpeta `frontend-apps-script/`) las imágenes locales no se sirven automáticamente; requiere estrategia de Drive/URLs o versión sin imágenes (ver `frontend-apps-script/README.md`).

## Datos mock vs reales (Materiales)
- **Mock (actual)**: lista en memoria desde `CEINZ_MOCK_MATERIALES` / `materiales.js`. Busqueda y vistas funcionan solo en cliente.
- **Reales (futuro)**: cuando existan acciones en Apps Script (ej. `materiales.list`), integrar llamando a `CEINZApi.llamar(...)` y reemplazar la carga en `materiales.js` (manteniendo esta separacion). No se inventan endpoints.

## Integracion con backend (resumen)
- Backend propietario en `../backend/` (Apps Script). Este frontend es separado y publico.
- Contrato esperado del backend: respuestas `{ ok, data?, error?, meta? }` segun Core. Autenticacion/sesion: pendiente de definir (no implementada aqui).

## Probar localmente
1. Abrir `index.html` o `panel.html` directamente en el navegador (**file://**) suele funcionar para la UI; algunas políticas de navegador pueden limitar `fetch` si usaras `apiUrl` con orígenes mixtos, pero **no es necesario** para el modo mock.
2. Recomendado: servir la carpeta `frontend/` con un servidor estático, por ejemplo:
   - `python3 -m http.server 8000` desde `Projects/10_CEINZ_Educacion/frontend` y abrir `http://localhost:8000/panel.html`
3. En el panel: cambiar tema con el botón, navegar entre secciones. En **Materiales**: buscar, abrir un ejemplo, **Editar** o **Nuevo material** (solo simulación; muestra mensaje de que no hay guardado real).

## Lo que NO esta aqui
- Autenticacion real, llamadas reales a Materiales (sin acciones backend definidas), ni cambios en backend/Core/Authz/Enlaces/EXPOBIO.