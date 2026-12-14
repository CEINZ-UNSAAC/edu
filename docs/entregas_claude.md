# Entregas de Claude (bitacora)

Registra cada entrega recibida (por traslado manual). No dependas de conversaciones: todo debe quedar aqui.

## Formato
- **Fecha**:
- **Entrega**:
- **Origen (archivo ZIP/carpeta)**:
- **Rutas destino en repo**:
- **Resumen tecnico** (funciones, modulos, dependencias):
- **Documentacion incluida** (links a MD dentro del repo):
- **Pruebas indicadas**:
- **Estado de integracion**: Pendiente | En revision | Integrado | Rechazado (con motivo)
- **Problemas encontrados**:
- **Notas**:

## Registros

### 2026-12-14 — CEINZ Core v0.2 (fase 1)
- **Fecha**: 2026-12-14 (auditoria estatica) + integracion local 2026-12-14.
- **Entrega**: CEINZ Core v0.2, fase 1
- **Origen**: `claude/ceinz.zip` (no renombrado/movido).
- **Rutas destino en repo (aplicadas)**:
  - `backend/appsscript.json`
  - `backend/src/core/Api.gs`, `backend/src/core/Errors.gs`, `backend/src/core/Validation.gs`, `backend/src/core/Registry.gs`
  - `backend/src/data/Lock.gs`, `backend/src/data/Repository.gs`
  - `backend/src/audit/Audit.gs`
  - `backend/src/security/Stubs.gs` (modificado: se elimino solo `authzRequire_`)
  - `backend/src/admin/Setup.gs`
  - `backend/tests/Tests.gs`
- **Resumen tecnico**: ver auditoria previa en este registro; integrado tal cual excepto cambios indicados para fase 2.
- **Documentacion incluida**: `CEINZ_CORE.md` (en paquete original).
- **Pruebas indicadas**: `ceinzSetup()`, opcional `ceinzRunTests()`, prueba `api core.ping`.
- **Estado de integracion**: Integrado localmente en `backend/`. Pendiente pruebas reales en Apps Script (por ti).
- **Problemas encontrados**: ninguno bloqueante detectado al organizar/copiar.
- **Notas**: Archivos privados en `backend/`. No desplegar sin aprobacion.

### 2026-12-14 — CEINZ Authz (fase 2, permisos)
- **Fecha**: 2026-12-14 (auditoria estatica) + integracion local 2026-12-14.
- **Entrega**: fase 2 permisos (v0.1)
- **Origen**: `claude/ceinz-fase2.zip` (no modificado).
- **Rutas destino en repo (aplicadas)**:
  - `backend/src/authz/Authz.gs`, `backend/src/authz/Policy.gs`, `backend/src/authz/Bootstrap.gs`, `backend/src/authz/Admin.gs`, `backend/src/authz/Module.gs`
  - `backend/tests/PolicyTests.gs`
- **Cambios aplicados en fase 1** (segun `claude/fase-2/INTEGRACION.md`):
  - `backend/src/security/Stubs.gs`: eliminado solo `authzRequire_` (queda `sessionResolve_`).
  - `backend/src/core/Registry.gs`: `registryModules_()` incluye `authzModule_()`.
- **Pruebas indicadas**: en Apps Script ejecutar `ceinzSetup()` -> `ceinzAuthzBootstrap()` -> `ceinzPolicyTests()` (acciones `access.*` requieren sesion real/fase 3).
- **Estado de integracion**: Integrado localmente en `backend/`. Pendiente pruebas reales en Apps Script (por ti).
- **Problemas encontrados**: ninguno bloqueante al copiar; recordar dependencia de `sessionResolve_` real para uso protegido.

### 2026-12-14 — ENLACES v0.1 (Claude)
- **Fecha**: 2026-12-14
- **Entrega**: ENLACES v0.1 (paquete `ceinz-enlaces-v0.1.zip`)
- **Origen**: `claude/ceinz-enlaces-v0.1.zip` (extraido desde `/tmp` en esta sesion; el zip queda en `claude/ceinz-enlaces-v0.1.zip` en el repo).
- **Rutas destino en repo (aplicadas)**:
  - `backend/src/links/LinksRules.gs`, `backend/src/links/Links.gs`, `backend/src/links/README.md`
  - `backend/tests/LinksTests.gs`
- **Cambios aplicados**:
  - `backend/src/core/Registry.gs`: `registryModules_()` ahora incluye `linksModule_()` (unica linea tocada en Registry).
  - No se modifico `Api.gs`, `Repository.gs`, `Authz.gs`, `Data/*`, ni Core mas alla de ese registro (segun solicitud). Compatibilidad revisada estaticamente: `linksModule_()` usa `err_`, `validate_` via `api`, `dbGet_/dbFind_/dbInsert_/dbUpdate_/dbRemove_`, `authzFilter_`, `db*` con `expectedVersion` en update/remove y borrado logico via `dbRemove_` (coincide con API actual). No se detectaron cambios de firmas incompatibles en esos puntos.
- **Contrato/acciones (referencia)**: `links.list/get/create/update/archive` con permisos `links.read/create/write/delete` y tabla `links` en store `DATOS` (segun `Links.gs`/`INTEGRACION.md` del paquete).
- **Pruebas indicadas**: en Apps Script ejecutar `ceinzSetup()` (crea hoja `links` / `CEINZ_DATOS` si aplica), luego `ceinzLinksTests()`. Las pruebas Node (`tests/run.js` del paquete) no se ejecutaron aqui y no equivalen a Apps Script.
- **Estado de integracion**: Integrado localmente en `backend/`. Pendiente `ceinzSetup()` y pruebas reales en Apps Script (por ti). `sessionResolve_()` sigue como stub => `links.*` no funcionales en ejecucion real hasta fase 3.
- **Problemas encontrados**: ninguno bloqueante de compatibilidad estatica. Nota: el paquete trae `src/links/LinksRules.gs` y `Links.gs` (no `Module.gs`/`Handlers.gs` sueltos como menciona texto de INTEGRACION en otro formato); se integro tal cual los archivos reales del zip.
- **No hecho (por instrucciones)**: no se implementaron permisos por rol propuestos; no se desplego/publico.
