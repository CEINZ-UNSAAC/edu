# backend/ (PRIVADO)

Codigo propietario de Apps Script (`.gs`) y `appsscript.json`. **No publicar** en remoto publico sin estrategia de exclusion aprobada.

## Estructura actual (integrada)
```
backend/
├── appsscript.json
├── .clasp.json.example        (plantilla; NO commitear tu .clasp.json real con ID si el repo es publico)
├── src/
│   ├── core/      (Api.gs, Errors.gs, Validation.gs, Registry.gs)
│   ├── data/      (Lock.gs, Repository.gs)
│   ├── audit/     (Audit.gs)
│   ├── security/  (Stubs.gs: solo sessionResolve_ stub; authzRequire_ lo provee authz)
│   ├── admin/     (Setup.gs)
│   ├── authz/     (Module.gs, Authz.gs, Policy.gs, Bootstrap.gs, Admin.gs)
│   └── links/     (LinksRules.gs, Links.gs) — ENLACES v0.1 (Claude)
└── tests/
    ├── Tests.gs        (ceinzRunTests, fase 1)
    ├── PolicyTests.gs  (ceinzPolicyTests, fase 2)
    └── LinksTests.gs   (ceinzLinksTests, ENLACES v0.1)
```

> Nota: los archivos estan en subcarpetas dentro de `backend/src/` y `backend/tests/`. Si usas `clasp`, configura `rootDir` apuntando a `backend/src` (ver abajo) o ajusta tu flujo de push. Apps Script en el editor acepta archivos; con `clasp`, `rootDir` debe contener los `.gs`/`appsscript.json` que se sincronizan. **Revisa antes de `clasp push`**.

## Integracion aplicada (segun entregas)
- **Fase 1 (Core v0.2)** integrada en `src/core|data|audit|security|admin` + `tests/Tests.gs` + `appsscript.json`.
- **Fase 2 (Authz)** integrada en `src/authz/` + `tests/PolicyTests.gs`.
- **ENLACES v0.1 (Claude)** integrado en `src/links/` + `tests/LinksTests.gs`; `src/core/Registry.gs` incluye `linksModule_()` en `registryModules_()`.
- Cambios realizados sobre fase 1:
  - `src/security/Stubs.gs`: se elimino solo `authzRequire_` (queda `sessionResolve_`).
  - `src/core/Registry.gs`: `registryModules_()` ahora incluye `authzModule_()` y `linksModule_()`.

## Guia breve: crear proyecto Apps Script, vincular y ejecutar (sin desplegar aun)
1. **Crear proyecto Apps Script** (nuevo) en la cuenta institucional (no usar EXPOBIO).
2. **Configurar `appsscript.json`**: usa `backend/appsscript.json` (tiempo Lima, scopes spreadsheets+userinfo.email, webapp `executeAs USER_DEPLOYING`, `access ANYONE_ANONYMOUS`). Revisa riesgos de seguridad antes de desplegar (ver `docs/seguridad_publicacion.md` y `PROJECT_STATUS.md`).
3. **Opcion A — copiar/pegar en el editor**: copia el contenido de cada `.gs` a archivos con el mismo nombre/logica en el proyecto Apps Script (puedes mantener nombres). Asegura que `appsscript.json` coincida.
4. **Opcion B — clasp (recomendado si lo usas)**:
   - Instala `clasp` y autentica (`clasp login`) en tu entorno local.
   - Crea `backend/.clasp.json` (NO lo subas si el repo es publico) basado en `backend/.clasp.json.example`, poniendo tu `scriptId` real.
   - Importante: este repo tiene archivos en subcarpetas (`src/core/...`). `clasp` sincroniza desde `rootDir`. Tienes dos caminos:
     - **Camino simple**: en el proyecto Apps Script crea la estructura equivalente pegando archivos, o
     - **Camino clasp**: copia/aplana los `.gs` que quieres subir a una carpeta `rootDir` (ej. `backend/clasp_root/`) con `appsscript.json` y todos los `.gs` en esa raiz (Apps Script no usa subcarpetas del mismo modo). Prepara ese folder manualmente antes de `clasp push`. **No ejecutes `clasp push` sin revisar**.
   - Ejemplo de `rootDir` si aplanas: `"rootDir": "clasp_root"`.
5. **Ejecutar en orden (editor Apps Script, como propietario)**:
   - `ceinzSetup()`
   - `ceinzAuthzBootstrap()`
   - `ceinzPolicyTests()` (debe loguear OK)
   - Opcional: `ceinzRunTests()` (fase 1)
6. **Prueba minima**: desde HTML con `google.script.run` llama `api({v:1, action:'core.ping'})` esperando `{ok:true, data:{pong:true}, ...}`. Acciones `access.*` requieren `sessionResolve_` real (fase 3); con el stub actual fallaran por no autenticado.
7. **Despliegue**: solo cuando lo apruebes. No hacer `clasp deploy`/publicar sin autorizacion.

## No hacer
- No desplegar ni publicar sin aprobacion.
- No modificar `Projects/05_EXPOBIO/*`.
- No commitear `.clasp.json` real ni secretos.