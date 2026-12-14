/** Cambios de permisos. Todo corre bajo el bloqueo de api() (write:true). */
function authzAssertRoot_(ctx) {
  if (ctx.user.id !== authzRootId_()) throw err_('FORBIDDEN', 'Solo el administrador raíz');
}
function authzAssertTarget_(ctx, userId) {
  if (userId === ctx.user.id) throw err_('FORBIDDEN', 'No puedes cambiar tus propios permisos');
  if (userId === authzRootId_()) throw err_('FORBIDDEN', 'El administrador raíz no se puede modificar');
}
function authzMustExist_(table, id) {
  if (!dbGet_(table, id)) throw err_('NOT_FOUND', 'No existe en ' + table);
}
function authzLog_(ctx, change) { audit_(ctx, 'change', JSON.stringify(change)); } // antes de escribir
function authzInsert_(ctx, table, values, sameKeys) {
  var dup = authzAll_(table, function (r) { return sameKeys.every(function (k) { return r[k] === values[k]; }); });
  if (dup.length) throw err_('CONFLICT', 'Ya existe');
  authzLog_(ctx, { table: table, values: values });
  return dbInsert_(ctx, table, values);
}
function authzDelete_(ctx, table, input) {
  authzLog_(ctx, { table: table, removed: input.id });
  return dbRemove_(ctx, table, input.id, input.version);
}
function authzCheckGrant_(g) {
  var bad = !authzIsPermission_(g.permission) || ['user', 'role'].indexOf(g.subjectType) < 0 ||
    ['allow', 'deny'].indexOf(g.effect) < 0 || ['any', 'team', 'own', 'resource'].indexOf(g.scope) < 0 ||
    (g.scope === 'team' && g.subjectType === 'user' && !g.scopeId) ||
    (g.scope === 'resource' && !/^[a-z_]+:.+$/i.test(g.scopeId)) ||
    ((g.scope === 'any' || g.scope === 'own') && g.scopeId) ||
    (g.expiresAt && !(Date.parse(g.expiresAt) > Date.now()));
  if (bad) throw err_('VALIDATION', 'Concesión no válida');
}
/** Delegado: solo a usuarios, alcance de su equipo, permisos que tiene, sin subdelegar. */
function authzGrant_(ctx, input) {
  var g = Object.assign({ scopeId: '', expiresAt: '' }, input);
  authzCheckGrant_(g);
  if (g.subjectType === 'user') {
    authzAssertTarget_(ctx, g.subjectId);
    if (!authzIsActive_(g.subjectId)) throw err_('NOT_FOUND', 'Usuario no activo');
  } else {
    authzAssertRoot_(ctx);
    authzMustExist_('roles', g.subjectId);
  }
  if (g.scope === 'team' && g.scopeId) authzMustExist_('teams', g.scopeId);
  if (ctx.user.id !== authzRootId_()) {
    var team = { teamId: g.scopeId };
    var isAdmin = authzRules_(g.subjectId).some(function (r) { return r.permission === 'access.manage' && r.effect === 'allow'; });
    var restricted = authzRules_(ctx.user.id).some(function (r) { return r.permission === g.permission && r.effect === 'deny'; });
    if (g.scope !== 'team' || g.permission === 'access.manage' || isAdmin || restricted ||
        !authzCan_(ctx, 'access.manage', team) || !authzCan_(ctx, g.permission, team)) {
      throw err_('FORBIDDEN', 'Fuera de tu delegación');
    }
  }
  return authzInsert_(ctx, 'grants', g, ['subjectType', 'subjectId', 'permission', 'effect', 'scope', 'scopeId']);
}
/** Delegado: solo revoca lo que él concedió y mientras conserve la delegación. */
function authzRevoke_(ctx, input) {
  var g = dbGet_('grants', input.id);
  if (!g) throw err_('NOT_FOUND', 'Concesión no encontrada');
  if (g.subjectType === 'user') authzAssertTarget_(ctx, g.subjectId); else authzAssertRoot_(ctx);
  if (ctx.user.id !== authzRootId_() &&
      (g.createdBy !== ctx.user.id || !authzCan_(ctx, 'access.manage', { teamId: g.scopeId }))) {
    throw err_('FORBIDDEN', 'Fuera de tu delegación');
  }
  return authzDelete_(ctx, 'grants', input);
}
