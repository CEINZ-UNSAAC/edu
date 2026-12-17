# frontend-apps-script/ (adaptación para Apps Script, NO desplegar sin aprobación)

Esta carpeta es una **adaptación separada** del frontend (`../frontend/`) para servirlo con **HtmlService** usando `createTemplateFromFile()` e `include()`.

## Qué contiene
- `Code.gs`: `doGet()`, `include()`, `ceinzApi(request)` (proxy a `api(request)` del backend si existe).
- `Index.html`: página principal (panel). Incluye parciales CSS/JS vía `<?!= include('...') ?>`.
- `CssBase.html`, `CssLogin.html`, `CssPanel.html`: CSS incrustado.
- `JsConfig.html`, `JsApi.html`, `JsApp.html`, `JsMateriales.html`, `JsDocumentos.html`, `JsEnlaces.html`, `JsGaleria.html`, `JsCatalogo.html`, `JsCredenciales.html`: JS incrustado (Copias de `../frontend/js/`; si cambia el original, replicar aquí).

## Recursos (imágenes/logo/fondo)
- Las imágenes en `../frontend/assets/img/` **no se suben automáticamente** a Apps Script como archivos binarios en esta estructura. Opciones:
  1. **Recomendada para beta:** no usar fondo/logo como archivos en Apps Script; mantener versión monocroma (sin imagen de fondo) para la prueba, o
  2. Subir imágenes a **Google Drive** (carpeta restringida) y referenciarlas por URL pública controlada en los parciales HTML/CSS (requiere ajustes manuales).
- `frontend/assets/img/bg-login.jpg`, `CEINZ.png`, `CEINZ_blanco.png`, `favicon.png` son copias optimizadas en el repo (orígenes en `material_imagenes/` intactos). Para una beta HtmlService sin Drive, puedes omitir el fondo y usar solo estilos actuales.
- El módulo **Credenciales** referencia `assets/img/CEINZ.png` y `CEINZ_blanco.png` dentro del carnet; en HtmlService esas rutas no se sirven solas. Mientras no se defina Drive/URLs, el carnet puede mostrar el logo roto (el resto de la UI sigue funcionando). Ver `../docs/credenciales.md`.

## Cómo usar (manual, sin clasp push automático)
1. En el proyecto Apps Script, crea/pega `Code.gs` y todos los archivos `.html` de esta carpeta (mismo nombre).
2. Asegúrate de que el backend (`Api.gs`, `Errors.gs`, etc.) esté en el mismo proyecto (los que ya tienes).
3. **No cambies** `appsscript.json` de acceso/deployment sin tu aprobación (hoy puede estar `ANYONE_ANONYMOUS`: riesgo). Para prueba restringida usa despliegue limitado (solo tú / dominio) según tu organización.
4. Prueba con deployment “Probar implementaciones” o una implementación web **restringida**. No publicar anónimamente.

## Conectividad (prueba)
- En la UI no hay botón de prueba aún; puedes ejecutar en consola del navegador (DevTools) dentro del Web App:
  ```js
  google.script.run
    .withSuccessHandler(r=>console.log(r))
    .withFailureHandler(e=>console.error(e))
    .ceinzApi({v:1, action:'core.ping'})
  ```
- **Importante:** acciones no públicas (`links.*`, `access.*`) fallarán con `UNAUTHENTICATED` porque `sessionResolve_()` es un stub (sin sesiones reales). No hay autenticación ficticia.

## Qué NO hacer
- No ejecutar `clasp push/deploy` desde aquí sin aprobación.
- No usar datos reales.
- No modificar `EXPOBIO` ni sobrescribir entregas originales de Claude en `backend/src/*` salvo que lo apruebes explícitamente.
