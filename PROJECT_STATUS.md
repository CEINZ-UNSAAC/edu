# PROJECT_STATUS (Estado real del proyecto)

Ultima actualizacion: 2026-12-17
Responsable de mantenimiento: Big Pickle (arquitectura/integracion/docs generales). Este archivo debe reflejar el estado real en todo momento.

## Resumen ejecutivo
- Proyecto: **CEINZ Educacion** (gestor/admin) en `Projects/10_CEINZ_Educacion/`.
- Prioridad actual (cambio de enfoque): **beta visual/técnica del frontend en `frontend/`** (7 secciones navegables, incluye **Credenciales beta**), preparada para probarse en Apps Script vía **HtmlService + `google.script.run`** (sin autenticación ficticia ni operaciones reales simuladas como si lo fueran). Automatización **clasp** queda en segundo plano (diagnóstico realizado; no se automatiza push/deploy en esta etapa).
- No iniciar por ahora: fase 3 autenticación completa, módulos funcionales de backend para Educación (más allá de lo ya integrado: Core/Authz/Enlaces en repo), despliegues públicos/anónimos con datos reales. No ejecutar despliegues sin plan aprobado.

## Fase actual
**Fase beta frontend (en curso)**

### Hecho
- [x] Estructura base del repo y docs (`README.md`, `docs/*`).
- [x] Backend integrado en `backend/` (Core v0.2, Authz fase 2, Enlaces v0.1) y pruebas ejecutadas previamente en Apps Script por ti (según historial). `sessionResolve_` sigue stub.
- [x] Frontend beta visual (presentación): identidad monocroma claro/oscuro, panel responsive, navegación 6 módulos, hero en Inicio, banners sutiles en secciones, logos oficiales (claro/oscuro) + favicon, fondo fotográfico en login.
- [x] Galería y Catálogo con fotografías reales optimizadas (copias en `frontend/assets/img/`, originales en `material_imagenes/` intactos), visor modal y filtros demo.
- [x] Materiales/Documentos/Enlaces con datos demo coherentes, búsqueda/filtros y acciones simuladas (sin persistencia).
- [x] Adaptador `frontend/js/api.js` listo (`google.script.run.api` / `apiUrl`), sin uso de operaciones reales en UI beta.
- [x] `frontend/README.md` y `PROJECT_STATUS.md` actualizados con estado real.
- [x] **Credenciales beta v0.1 integrada** desde la copia Web: `frontend/js/credenciales.js`, bloque CSS, navegación/sección en `panel.html`, hook en `app.js` y parciales HtmlService (`JsCredenciales.html`, `CssPanel.html`, `Index.html`). SRS actualizado a v0.3 (RF-030 a RF-036) y docs en `docs/credenciales.md` / `docs/repositorios.md`. Sin cambios en la copia Web, sin commit ni deploy.

### Pendiente
- [ ] Preparar una **implementación de prueba en Apps Script** (HtmlService) con el frontend de esta beta (usar `frontend-apps-script/` como base; definir estrategia para imágenes: Drive/URLs o versión sin binarios). Sin exponer anónimamente ni usar datos reales.
- [ ] Presentar **plan de despliegue de prueba** (pasos, alcance, riesgos `appsscript.json`) y obtener aprobación antes de desplegar.
- [ ] Cuando exista contrato backend para Materiales/Documentos/Galería/Catálogo: conectar solo lo acordado. Enlaces requiere sesión real (pendiente fase 3).
- [ ] (Segundo plano) Reconciliar `Código.js` remoto si se decide y retomar flujo clasp.
- [ ] Definir y aprobar el **contrato backend de Credenciales** (emisión, estados, verificación real RF-036, fotos y auditoría) antes de conectar la UI; hoy es demo en memoria con QR ilustrativo.
- [ ] Decidir si se integran también **Documentos v0.2 y Materiales v0.2** desde la copia `CEINZ_Educacion_Web/` (ver `docs/repositorios.md`). No ejecutado.

### Bloqueos / riesgos
- `sessionResolve_` stub: acciones no públicas no utilizables en flujo real; Enlaces no operativo para usuarios hasta sesión.
- `appsscript.json` actual (`executeAs USER_DEPLOYING`, `access ANYONE_ANONYMOUS`) es riesgoso si se despliega sin ajuste/aprobación; **no desplegar** sin plan aprobado.
- Frontend en beta usa mocks en varias secciones; no debe interpretarse como funcionalidad real guardada en backend.

## Entregas de Claude (registro rapido)
Detalle en `docs/entregas_claude.md`.

| Fecha | Entrega | Origen | Estado |
|------|---------|--------|--------|
| 2026-12-14 | CEINZ Core v0.2 (fase 1) | `claude/ceinz.zip` | Integrado en `backend/` (organizado). |
| 2026-12-14 | Authz fase 2 | `claude/ceinz-fase2.zip` | Integrado en `backend/` + cambios en fase 1 aplicados. |
| 2026-12-14 | ENLACES v0.1 | `claude/ceinz-enlaces-v0.1.zip` | Integrado en `backend/src/links/` y `backend/tests/LinksTests.gs`; `Registry.gs` actualizado. Pendiente `ceinzSetup()` + pruebas en Apps Script. |

## Decisiones que requieren aprobacion
- Cambiar `appsscript.json` (`executeAs`/`access`/scopes).
- Publicar/desplegar o ejecutar `clasp push/deploy`.
- Modificar contratos fundamentales del Core/Authz o sobrescribir implementaciones de Claude tras pruebas.
- Aplicar propuesta de permisos por rol de ENLACES (no implementada aun).
- Declarar Credenciales como operativa, usar datos personales reales o aprobar su contrato de verificación (RF-036).

## Proximos pasos (concretos)
1. Llevar al proyecto Apps Script los archivos actuales de `backend/` (incluyendo `src/links/*`, `tests/LinksTests.gs`, `Registry.gs` modificado). Si usas `clasp` con subcarpetas, preparar carpeta aplanada según `backend/README.md`.
2. Ejecutar en orden (editor, propietario): `ceinzSetup()` (crea hoja `links`/Spreadsheet `CEINZ_DATOS` si aplica), luego `ceinzAuthzBootstrap()` (si no se hizo), `ceinzPolicyTests()`, `ceinzLinksTests()`. Opcional: `ceinzRunTests()`.
3. Recordar: `sessionResolve_()` es stub => acciones `links.*` no son funcionales en ejecución real hasta fase 3; no marcar pruebas simuladas como reales de Apps Script (las de Node del paquete no se ejecutan aquí).
4. Reportar resultados/logs para actualizar `docs/entregas_claude.md` y este archivo.

## Historial de cambios (resumen)
- 2026-12-14: Integracion local preparada en `backend/` (fase1+fase2), cambios en `Stubs.gs` y `Registry.gs`, plantilla `.clasp.json.example`, guia en `backend/README.md`.
- 2026-12-14: Integrado ENLACES v0.1 en `backend/src/links/` y `backend/tests/LinksTests.gs`; `Registry.gs` incluye `linksModule_()`; `backend/README.md` y esta bitacora actualizados.
- 2026-12-14: Beta frontend: 6 secciones navegables con UIs mock/placeholder; adaptador `api.js`; recursos en `frontend/assets/img/` (copias optimizadas desde `material_imagenes/`, originales intactos); fondo de login aplicado (solo login). Carpeta separada `frontend-apps-script/` con plantilla HtmlService (`Code.gs` + includes). `.gitignore` ampliado para excluir `clasp`/credenciales locales.
- 2026-12-17: Integrada Credenciales beta v0.1 desde la copia Web (JS/CSS/navegación + parciales HtmlService). `document_srs.md` actualizado a v0.3 con RF-030..RF-036. Nuevos `docs/credenciales.md` y `docs/repositorios.md` (aclara que `CEINZ_Educacion_Web/` es la copia pública del frontend).
- 2026-12-17: Integrados **Documentos v0.2 y Materiales v0.2** desde la copia Web al repo `10` (JS y parciales HtmlService; `panel.css` unificado como superconjunto). **Galería sin fotografías**: las imágenes de insectos quedan solo como adorno de fondos del front. `appsscript.json` ajustado a `access: MYSELF` para no desplegar anónimamente. Commit en `main` y push de una rama pública solo-frontend al remoto `git@github.com:CEINZ-UNSAAC/edu.git` (ver `docs/repositorios.md`). Credencial de acceso superadmin guardada **solo** en `/home/sam/ceinz_superadmin_credenciales.txt` (permisos 600, fuera del repo, aún no válida porque no hay autenticación real).
