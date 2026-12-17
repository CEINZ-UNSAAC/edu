# Contratos API consumidos (PROVISIONALES — ninguno confirmado por backend)
Definidos como métodos de `js/core/mock-adapter.js`. Errores: `ApiError(code, message)`; `SESSION_EXPIRED` cierra sesión y vuelve al login.

| Módulo | Método | Entrada → Salida |
|---|---|---|
| Auth | login | (username, password) → {user, mustChangePassword} |
| Auth | changeInitialPassword | (newPassword) → {user} |
| Auth | me / logout | — |
| Cuentas | listAccounts | {q, role, status} → Account[] |
| Cuentas | getAccount / createAccount / updateAccount | id / datos → Account |
| Cuentas | setAccountStatus | (id, ACTIVA\|SUSPENDIDA\|DESACTIVADA) |
| Cuentas | setAccountRole | (id, ADMIN\|PRESIDENCIA\|MIEMBRO\|VOLUNTARIO) |
| Cuentas | listDelegations / addDelegation / revokeDelegation | por cuenta / {fromId,toId,scope,from,to} / id |
| Cuentas | listAudit | (accountId) → {at, actor, action, detail}[] |
| Materiales | listMaterials | {q, type, status} → Material[] |
| Materiales | getMaterial / saveMaterial(id\|null, meta, file) | → Material |
| Materiales | downloadMaterial | (id) → {fileName, blob} |
| Materiales | setMaterialArchived | (id, boolean) |

Account: id, username, displayName, role, status, tags[], responsibilities[], mustChangePassword, createdAt.
Material: id, title, description, type, tags[], status (ACTIVO|ARCHIVADO), fileName, size, updatedAt.

## Pendientes de integración
1. Confirmar/ajustar firmas y códigos de error con backend; cambiar `api.js` al adaptador real.
2. Transporte de sesión (cookie/token) y política de expiración: lo define backend.
3. Subida real de archivos (tamaño, tipos, almacenamiento) y descarga real.
4. Política de contraseñas y entrega de la contraseña inicial al crear cuentas.
5. Permisos exactos por rol (hoy supuestos en UI) y reglas de delegación.
6. Paginación de listados y esquema real de auditoría.
7. Adaptación visual final (Big Pickle); estilos actuales son neutros.
