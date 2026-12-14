# PROJECT_STATUS (Estado real del proyecto)

Ultima actualizacion: 2026-12-14
Responsable de mantenimiento: Big Pickle (arquitectura/integracion/docs generales). Este archivo debe reflejar el estado real en todo momento.

## Resumen ejecutivo
- Proyecto: **CEINZ Educacion** (gestor/admin) en `Projects/10_CEINZ_Educacion/`.
- Prioridad actual (cambio de enfoque): **beta visual/técnica del frontend en `frontend/`** (6 secciones navegables), preparada para probarse en Apps Script vía **HtmlService + `google.script.run`** (sin autenticación ficticia ni operaciones reales simuladas como si lo fueran). Automatización **clasp** queda en segundo plano (diagnóstico realizado; no se automatiza push/deploy en esta etapa).
- No iniciar por ahora: fase 3 autenticación completa, módulos funcionales de backend para Educación (más allá de lo ya integrado: Core/Authz/Enlaces en repo), despliegues públicos/anónimos con datos reales. No ejecutar despliegues sin plan aprobado.

## Fase actual
**Fase beta frontend (en curso)**

### Hecho
- [x] Estructura base del repo y docs (`README.md`, `docs/*`).
- [x] Backend integrado en `backend/` (Core v0.2, Authz fase 2, Enlaces v0.1) y pruebas ejecutadas previamente en Apps Script por ti (según historial). `sessionResolve_` sigue stub.
- [x] Frontend: identidad monocroma, panel responsive, navegación entre secciones, adaptador `frontend/js/api.js` (`google.script.run.api` o `apiUrl`), UIs mock/placeholder para **Inicio, Materiales, Documentos, Enlaces, Galería, Catálogo**.
- [x] `frontend/README.md` describe estado beta y cómo probar localmente.

### Pendiente
- [ ] Preparar una **implementación de prueba en Apps Script** (HtmlService) con el frontend de esta beta: servir `panel.html`/assets según flujo elegido (manual o plantilla), sin exponer anónimamente a usuarios reales con datos reales (acceso restringido/uso interno controlado).
- [ ] Presentar **plan de despliegue de prueba** (pasos, alcance, riesgos `appsscript.json`) y obtener aprobación antes de desplegar.
- [ ] Cuando exista contrato backend para Materiales/Documentos/Galería/Catálogo: conectar solo lo acordado (distinción visual vs conectado). Enlaces requiere sesión real (pendiente fase 3) para operaciones protegidas.
- [ ] (Segundo plano) Reconciliar `Código.js` remoto si se decide y retomar flujo clasp documentado.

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

## Proximos pasos (concretos)
1. Llevar al proyecto Apps Script los archivos actuales de `backend/` (incluyendo `src/links/*`, `tests/LinksTests.gs`, `Registry.gs` modificado). Si usas `clasp` con subcarpetas, preparar carpeta aplanada según `backend/README.md`.
2. Ejecutar en orden (editor, propietario): `ceinzSetup()` (crea hoja `links`/Spreadsheet `CEINZ_DATOS` si aplica), luego `ceinzAuthzBootstrap()` (si no se hizo), `ceinzPolicyTests()`, `ceinzLinksTests()`. Opcional: `ceinzRunTests()`.
3. Recordar: `sessionResolve_()` es stub => acciones `links.*` no son funcionales en ejecución real hasta fase 3; no marcar pruebas simuladas como reales de Apps Script (las de Node del paquete no se ejecutan aquí).
4. Reportar resultados/logs para actualizar `docs/entregas_claude.md` y este archivo.

## Historial de cambios (resumen)
- 2026-12-14: Integracion local preparada en `backend/` (fase1+fase2), cambios en `Stubs.gs` y `Registry.gs`, plantilla `.clasp.json.example`, guia en `backend/README.md`.
- 2026-12-14: Integrado ENLACES v0.1 en `backend/src/links/` y `backend/tests/LinksTests.gs`; `Registry.gs` incluye `linksModule_()`; `backend/README.md` y esta bitacora actualizados.
- 2026-12-14: Beta frontend: 6 secciones navegables con UIs mock/placeholder; adaptador `api.js`; recursos en `frontend/assets/img/` (copias optimizadas desde `material_imagenes/`, originales intactos); fondo de login aplicado (solo login). Carpeta separada `frontend-apps-script/` con plantilla HtmlService (`Code.gs` + includes). `.gitignore` ampliado para excluir `clasp`/credenciales locales.
