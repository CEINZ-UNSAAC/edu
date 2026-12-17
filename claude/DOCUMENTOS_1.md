# CEINZ Educación · DOCUMENTOS v0.1 (pendiente de revisión)

## ⚠ Bloqueo para archivos reales
`core/Api.gs` rechaza solicitudes de más de 100 000 caracteres: **hoy solo se pueden subir archivos de unos 70 KB**. No lo modifiqué. Propuesta (compatible con las demás acciones), para aprobar:
```diff
-    if (JSON.stringify(request).length > 100000) throw err_('BAD_REQUEST', 'Solicitud demasiado grande');
     def = registryCollect_('actions')[request.action];
     if (!def) throw err_('BAD_REQUEST', 'Acción desconocida');
+    if (JSON.stringify(request).length > (def.maxChars || 100000)) throw err_('BAD_REQUEST', 'Solicitud demasiado grande');
```
y en `documents.create`: `maxChars: 7100000`. Con eso el límite del módulo es 5 MB (no probado en Apps Script).

## Archivos
Nuevos: `src/documents/{Documents,DocumentsRules,DocumentsStore}.gs`, `tests/run.js`, `DOCUMENTOS.md`.
Modificado: `src/core/Registry.gs` (solo se añade `documentsModule_()`). Si el del repositorio difiere, **no lo sobrescribas**: añade esa llamada.

## Integración
1. Copiar `src/documents/*.gs` y registrar el módulo.
2. Manifiesto (lo decide Big Pickle, exige reautorizar): añadir el scope `https://www.googleapis.com/auth/drive`. Da acceso a todo el Drive de la cuenta propietaria; usar una cuenta institucional dedicada.
3. Ejecutar `ceinzSetup` (crea la hoja `documents`).
4. Conceder permisos con `access.grant`.

## Modelo (`documents`, más columnas base de Core)
| Campo | Regla |
|---|---|
| teamId* | equipo activo, inmutable |
| title* | 3–150 |
| category* | institucional, educativo, administrativo, otro |
| docType* | acta, informe, guia, material, solicitud, plantilla, otro |
| visibility* | equipo, privado |
| fileName*, mimeType* | pdf, docx, xlsx, pptx, odt, txt, csv, png, jpg |
| status | borrador, vigente (def.), archivado |
| description, responsible | opcionales; 1000 y 100 |
| tags | opcional, texto separado por comas, máx. 10 |
| fileId, size, checksum | los pone el servidor; fileId y checksum no salen de él |
Autor = `createdBy`; fechas = `createdAt`, `updatedAt`.

## API
| Acción (permiso) | Payload | data |
|---|---|---|
| documents.list (read) | teamId?, category?, status?, tag?, q?, limit?, offset? | {items,total} |
| documents.get (read) | id | documento |
| documents.download (download) | id | {fileName,mimeType,contentBase64} |
| documents.create (create) | teamId, title, category, docType, visibility, fileName, mimeType, contentBase64, status?, description?, tags?, responsible? | documento |
| documents.update (write) | id, version + metadatos (reemplaza; omitir opcionales los borra; sin status queda vigente) | documento |
| documents.archive (delete) | id, version | documento |

`privado` restringe además: solo autor o `documents.manage`. Cambiar visibilidad: autor o `manage`.

## Almacenamiento
`CEINZ_Documentos/<teamId>/<uuid>_<nombre>`; IDs de carpetas en Script Properties. Sin compartir; se verifica que cada archivo quede privado. Descarga solo por `api`. Archivar cambia el estado y conserva el archivo en Drive. Duplicado = mismo SHA-256 activo en el equipo. Si falla Sheets, el archivo nuevo va a la papelera.

## Pruebas
`node tests/run.js`: 14 grupos, **simulados**. Usa las copias entregadas de Core, Authz y Enlaces, no el repositorio integrado. `sessionResolve_` sigue siendo stub: ninguna acción funciona con una sesión real. No ejecuté clasp.

## Pendiente
- Validar en Apps Script: Drive, base64 de 5 MB, tiempos y memoria.
- La subida ocurre dentro del bloqueo global: otras escrituras pueden recibir BUSY.
- No se reemplaza el archivo ni se restauran archivados.
- La firma de archivo no es antivirus; docx/xlsx/pptx solo se verifican como ZIP.
- Quien tenga acceso manual a la carpeta en Drive se salta los permisos.
- Decidir: categorías y tipos; visibilidad institucional (ampliaría permisos, no incluida).
