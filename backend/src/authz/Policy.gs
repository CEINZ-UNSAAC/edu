/** Decisión pura: no lee hojas. */
function authzOps_() { return ['read', 'create', 'write', 'delete', 'download', 'share', 'manage', 'approve']; }
function authzIsPermission_(p) {
  var x = String(p).split('.');
  return x.length === 2 && /^[a-z][a-zA-Z]*$/.test(x[0]) && authzOps_().indexOf(x[1]) >= 0;
}
/** rule: {effect, permission, scope, scopeId, teamId (equipo del rol asignado o '')} */
function authzMatch_(rule, userId, resource) {
  var r = resource || {};
  if (rule.teamId && r.teamId !== rule.teamId) return false;
  if (rule.scope === 'any') return true;
  if (rule.scope === 'team') { var team = rule.scopeId || rule.teamId; return !!team && r.teamId === team; }
  if (rule.scope === 'own') return !!userId && r.ownerId === userId;
  if (rule.scope === 'resource') return !!r.id && r.type + ':' + r.id === rule.scopeId;
  return false;
}
/** resource.listing: permite entrar a un listado; luego es obligatorio authzFilter_. */
function authzDecide_(rules, userId, permission, resource) {
  var mine = rules.filter(function (x) { return x.permission === permission; });
  var listing = !!(resource && resource.listing);
  var denied = mine.some(function (x) {
    return x.effect === 'deny' && authzMatch_(x, userId, listing ? {} : resource);
  });
  if (denied) return false;
  return mine.some(function (x) { return x.effect === 'allow' && (listing || authzMatch_(x, userId, resource)); });
}
