# Arquitectura (borrador inicial)

## Objetivo
Definir una arquitectura **modular, mantenible y extensible** para CEINZ Educacion, alineada con la guia de `tarea.md` y con la prioridad actual: validar **Core v0.2 (fase 1)** antes de avanzar a permisos/autenticacion/modulos funcionales/UI maqueta/despliegues.

## Stack (base acordada / a confirmar si cambia)
Segun `tarea.md` (referencia): **Google Apps Script + HTML/CSS/JavaScript + Google Sheets + Google Drive**.

- **Frontend (publico)**: HTML/CSS/JS. Puede vivir en `frontend/` (repo) y/o servirse desde una Web App de Apps Script segun decision final.
- **Backend (privado, propietario)**: archivos `.gs` (Apps Script). Vive en `backend/` en el repo local, pero **no debe publicarse ni sincronizarse a un remoto publico** sin estrategia de exclusion.
- **Datos**: Google Sheets (estructura definida en `docs/modelo_datos.md` cuando se documente).
- **Archivos**: Google Drive (carpetas/convenciones por definir).

> Cualquier cambio de stack es **decision que requiere aprobacion** (ver `PROJECT_STATUS.md`).

## Separacion publico/privado
- `frontend/` = publico.
- `backend/` = privado (logica propietaria). La publicacion/sincronizacion debe excluir este contenido del repo publico.
- `claude/incoming/` puede contener entregas (incluyendo ZIP). No versionar artefactos sensibles; revisar antes de commit.

Detalles y estrategia: `docs/seguridad_publicacion.md`.

## Modularidad (principios)
- Modulos independientes cuando sea posible; bajo acoplamiento.
- Evitar un archivo unico grande y dependencias innecesarias.
- Contratos claros entre modulos (funciones publicas, entradas/salidas, errores) documentados en `docs/contratos_core.md`.
- Backend `.gs` desarrollado por Claude segun entregas; integracion y organizacion por Big Pickle (con revision previa a sobrescrituras).

## Estructura sugerida (repo)
- `frontend/`: UI publica (HTML/CSS/JS), assets.
- `backend/src/`: codigo Apps Script (`.gs`), `appsscript.json` si aplica.
- `docs/`: documentacion (arquitectura, datos, flujos, decisiones, contratos, entregas, seguridad).
- `tests/`: checklists/scripts de prueba (sin secretos).
- `tools/`: utilidades locales (sin secretos).
- `claude/incoming/`: recepcion manual de entregas de Claude (ZIP/u otros).

## Integracion con Claude (flujo)
- Claude entrega archivos completos con rutas destino propuestas y documentacion tecnica (MD): funciones publicas, parametros, retornos, dependencias, estructuras, pasos de prueba.
- Tu trasladar manualmente archivos al repo.
- Yo (Big Pickle) audito, integro, documento en `docs/entregas_claude.md` y `PROJECT_STATUS.md`, y coordino pruebas.
- No se sobrescriben implementaciones de Claude sin revisar cambios previos.

## Despliegue (futuro, no ahora)
- Posible uso de `clasp` para sincronizar `backend/` con Apps Script.
- Despliegues por etapas, con aprobacion previa.
- Estrategia de exclusiones definida en `docs/seguridad_publicacion.md` (no depender solo de `.gitignore`).
