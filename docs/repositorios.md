# Repositorios del proyecto (qué es cada copia)

Documento de aclaración. Fecha: 2026-12-17.

## 1. Resumen

| Ruta | Papel | Remote Git | Estado |
|---|---|---|---|
| `Projects/10_CEINZ_Educacion/` | **Repo principal de integración**. Backend privado, frontend, documentación, SRS e imágenes originales. | Sin remote configurado | 1 commit; prácticamente todo el trabajo actual está sin commitear. |
| `Projects/CEINZ_Educacion_Web/` | **Copia pública del frontend** (sitio estático de demostración / GitHub Pages). | `origin = git@github.com:CEINZ-UNSAAC/edu.git` | 4 commits; tiene cambios de trabajo sin commitear. |

## 2. Qué pasó con `CEINZ_Educacion_Web/`

**Sí es una copia**, pero no una copia completa del sistema:

- Contiene solo la parte **pública** (`index.html`, `panel.html`, `css/`, `js/`, `assets/`)
  más `fire-demo/` (SPA independiente de FIRE) y `LICENSE`.
- **No contiene** `backend/`, `docs/`, `document_srs.md`, `material_imagenes/` ni
  `frontend-apps-script/`. Por eso no debe considerarse la fuente de verdad del sistema.
- Su remote apunta al repositorio público `CEINZ-UNSAAC/edu.git`, que es el sitio de
  demostración publicado. Publicar desde ahí no sincroniza el backend.

Evidencia de que es copia del frontend: comparte los mismos nombres de archivos y assets
(`CEINZ.png`, `CEINZ_blanco.png`, `favicon.png`, galería y catálogo) y los mismos módulos JS
(`materiales.js`, `documentos.js`, `enlaces.js`, `galeria.js`, `catalogo.js`, `app.js`).

## 3. Trabajo que solo existía en la copia Web

Al revisarla se encontraron cambios **no commiteados** que no estaban en el repo principal:

- `js/credenciales.js` — módulo de carnets digitales (beta v0.1).
- `Documentos` v0.2 (listar/buscar/filtrar/ordenar/CRUD/archivar en memoria).
- `Materiales` v0.2 y estilos asociados en `css/panel.css`.
- `README.md` con las notas de Credenciales y Documentos.

**Acciones realizadas el 2026-12-17:** se integraron al repo principal el módulo
**Credenciales**, **Documentos v0.2** y **Materiales v0.2** (`frontend/`, parciales
HtmlService, SRS v0.3 y `docs/credenciales.md`). La copia Web **no fue modificada**.

## 4. Publicación en GitHub (`edu.git`)

`10` tiene ahora `origin = git@github.com:CEINZ-UNSAAC/edu.git`. **No se pushea `main`**:
ese repo contiene `backend/` privado (23 archivos `.gs` ya versionados) y las historias
de `10` y de la copia Web son distintas. En su lugar se publica una rama **solo frontend**
(`gh-pages`) desde un worktree temporal de `10`, sin borrar ni reescribir `main` del remoto.

Para que el sitio cambie de rama, en GitHub: *Settings → Pages → Build and deployment →
Source* = rama `gh-pages`, carpeta `/` (o la rama que se haya publicado).

> Credencial de acceso superadmin: archivo local `/home/sam/ceinz_superadmin_credenciales.txt`
> (permisos 600). **Nunca** subirlo al repo público; todavía no es válida en la app porque
> el backend no tiene autenticación real (`sessionResolve_` es stub).

## 5. Reglas para evitar otro desorden

1. **Fuente de verdad:** el repo principal (`10_CEINZ_Educacion`). La copia Web es publicación/demo.
2. **Backend privado:** `backend/` nunca debe subirse al remoto público ni incluirse en un push/deploy.
3. **Sin despliegues** (`clasp push/deploy`, `git push` a `edu.git`) sin aprobación explícita.
4. **Cambios en la copia Web:** tratarlos como propuestas a integrar, no como código final.
5. **Todo cambio integrado debe quedar documentado** en `PROJECT_STATUS.md` y en `docs/`.
6. No sobrescribir entregas de Claude en `backend/src/*` sin revisar sus cambios.

## 6. Estado de Git (punto de partida)

- Repo principal: `git status` muestra muchos archivos modificados y sin seguimiento
  (incluye `document_srs.md`, `material_imagenes/`, `frontend/assets/img/` y `claude/`).
  No se hizo commit ni push durante esta integración.
- Copia Web: `git status` muestra `README.md`, `css/panel.css`, `js/app.js`,
  `js/documentos.js`, `js/materiales.js` modificados y `js/credenciales.js` sin seguimiento.
  No se hizo commit ni push.

Si se quiere un historial limpio, el siguiente paso (con aprobación) es hacer commits
por módulo en cada repo, empezando por el repo principal.
