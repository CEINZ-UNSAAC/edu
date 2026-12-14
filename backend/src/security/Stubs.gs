/** TEMPORAL: deniega todo. Lo sustituyen Sessions.gs (fase 3). authzRequire_ lo provee Authz.gs (fase 2). */
function sessionResolve_(token) { throw err_('UNAUTHENTICATED', 'Autenticación aún no disponible'); }
