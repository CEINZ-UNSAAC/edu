# Módulo ENLACES (v0.1, Claude)

Archivos:
- `LinksRules.gs`: validación/normalización de URL, tipos, importancia (`linksCheckUrl_`, `linksClean_`, listas).
- `Links.gs`: `linksModule_()` y handlers/acciones `links.*`, usa `db*`, `authzFilter_`, tabla `teams`.

Registro: incluido en `backend/src/core/Registry.gs` vía `linksModule_()`.

Pruebas: `backend/tests/LinksTests.gs` (`ceinzLinksTests`, owner-only). No son pruebas reales de Apps Script hasta ejecutarlas allí.

Notas importantes:
- `sessionResolve_()` sigue siendo stub: acciones no públicas (`links.*`) responden UNAUTHENTICATED en ejecución real con el flujo actual.
- No se implementan permisos por rol propuestos en `INTEGRACION.md`; los permisos se gestionan con `access.grant` (Authz).
- No se modificó Core ni Authz para “forzar” compatibilidad (solo se agregó registro del módulo).
