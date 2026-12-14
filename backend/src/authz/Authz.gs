/** Interfaz pública del módulo (lectura y decisión). */
function authzRootId_() { return PropertiesService.getScriptProperties().getProperty('CEINZ_ROOT_USER_ID'); }
function authzAll_(table, predicate) { return dbFind_(table, predicate, { limit: 1e9 }).items; }
function authzIsActive_(userId) {
  return authzAll_('members', function (m) { return m.userId === userId && m.status === 'active'; }).length > 0;
}
/** Reglas vigentes. Las allow exigen equipo activo y pertenencia; las deny no se pierden al salir del equipo. */
function authzRules_(userId) {
  if (!authzIsActive_(userId)) return [];
  var active = {}, mine = {}, now = Date.now();
  authzAll_('teams', function (t) { return t.status === 'active'; }).forEach(function (t) { active[t.id] = true; });
  authzAll_('team_members', function (m) { return m.userId === userId; })
    .forEach(function (m) { if (active[m.teamId]) mine[m.teamId] = true; });
  var assigned = authzAll_('user_roles', function (a) { return a.userId === userId; }), rules = [];
  authzAll_('grants').forEach(function (g) {
    var until = g.expiresAt ? Date.parse(g.expiresAt) : null;
    if (until !== null && until <= now) return;
    function add(teamId, isMember) {
      var team = g.scope === 'team' ? (g.scopeId || teamId) : teamId;
      if (g.effect === 'allow' && (!isMember || (team && !active[team]) || (until !== null && !(until > now)))) return;
      rules.push({ effect: g.effect, permission: g.permission, scope: g.scope, scopeId: g.scopeId, teamId: teamId });
    }
    if (g.subjectType === 'user' && g.subjectId === userId) add('', true);
    if (g.subjectType === 'role') assigned.forEach(function (a) {
      if (a.roleId === g.subjectId) add(a.teamId || '', !a.teamId || !!mine[a.teamId]);
    });
  });
  return rules;
}
function authzCan_(ctx, permission, resource) {
  var id = ctx && ctx.user && ctx.user.id;
  if (!id || !authzIsPermission_(permission)) return false;
  if (id === authzRootId_()) return true;
  return authzDecide_(authzRules_(id), id, permission, resource);
}
function authzRequire_(ctx, permission, resource) {
  if (!authzCan_(ctx, permission, resource)) throw err_('FORBIDDEN', 'No tienes permiso para esta operación');
}
/** Carga las reglas una sola vez para todo el listado. */
function authzFilter_(ctx, permission, items, toResource) {
  var id = ctx && ctx.user && ctx.user.id;
  if (!id || !authzIsPermission_(permission)) return [];
  if (id === authzRootId_()) return items.slice();
  var rules = authzRules_(id);
  return items.filter(function (item) { return authzDecide_(rules, id, permission, toResource(item)); });
}
