/** Módulo ENLACES. Registrar linksModule_() en registryModules_(). */
function linksResource_(r) { return { type: 'link', id: r.id, teamId: r.teamId, ownerId: r.createdBy }; }
function linksLoad_(id) {
  var r = dbGet_('links', id);
  if (!r) throw err_('NOT_FOUND', 'Enlace no encontrado');
  return r;
}
function linksDto_(r) {
  var out = {};
  ['id', 'teamId', 'title', 'url', 'type', 'importance', 'description', 'createdBy', 'createdAt', 'updatedAt', 'version']
    .forEach(function (k) { out[k] = r[k]; });
  return out;
}
/** La unicidad de URL es por equipo entre enlaces activos; se comprueba bajo el bloqueo de api(). */
function linksAssertUnique_(teamId, url, ownId) {
  var dup = dbFind_('links', function (r) { return r.teamId === teamId && r.url === url && r.id !== ownId; });
  if (dup.total) throw err_('CONFLICT', 'Ese enlace ya está registrado en el equipo');
}
function linksList_(ctx, input) {
  var limit = input.limit === undefined ? 50 : input.limit, offset = input.offset || 0;
  if (limit < 1 || limit > 100 || offset < 0) throw err_('VALIDATION', 'Paginación no válida');
  var q = (input.q || '').toLowerCase(), rank = linksImportance_();
  var found = dbFind_('links', function (r) {
    return (!input.teamId || r.teamId === input.teamId) && (!input.type || r.type === input.type) &&
      (!input.importance || r.importance === input.importance) &&
      (!q || (r.title + ' ' + r.description + ' ' + r.url).toLowerCase().indexOf(q) >= 0);
  }, { limit: 1e9 }).items;
  // Permisos antes de paginar: total y páginas solo cuentan lo visible.
  var visible = authzFilter_(ctx, 'links.read', found, linksResource_).sort(function (a, b) {
    return rank.indexOf(b.importance) - rank.indexOf(a.importance) || String(b.updatedAt).localeCompare(String(a.updatedAt));
  });
  return { items: visible.slice(offset, offset + limit).map(linksDto_), total: visible.length };
}
function linksCreate_(ctx, input) {
  var team = dbGet_('teams', input.teamId);
  if (!team || team.status !== 'active') throw err_('VALIDATION', 'Equipo no válido');
  var values = linksClean_(input);
  linksAssertUnique_(input.teamId, values.url, '');
  values.teamId = input.teamId;
  var rec = dbInsert_(ctx, 'links', values);
  ctx.resource.id = rec.id; // para la auditoría de api()
  return linksDto_(rec);
}
function linksUpdate_(ctx, input) {
  var current = linksLoad_(input.id), values = linksClean_(input);
  linksAssertUnique_(current.teamId, values.url, current.id);
  return linksDto_(dbUpdate_(ctx, 'links', input.id, values, input.version));
}
function linksModule_() {
  function editable(extra) {
    return Object.assign({ title: 'string:1..150', url: 'string:8..2000', type: 'string:1..20',
      importance: 'string:1..10', description: 'string:0..1000?' }, extra);
  }
  function byId(ctx, input) { return linksResource_(linksLoad_(input.id)); }
  return {
    name: 'links',
    tables: { links: { store: 'DATOS', columns: ['teamId', 'title', 'url', 'type', 'importance', 'description'] } },
    actions: {
      'links.list': { permission: 'links.read', handler: linksList_,
        schema: { teamId: 'uuid?', type: 'string:1..20?', importance: 'string:1..10?', q: 'string:1..100?', limit: 'int?', offset: 'int?' },
        resource: function () { return { type: 'link', listing: true }; } },
      'links.get': { permission: 'links.read', schema: { id: 'uuid' }, resource: byId,
        handler: function (ctx, input) { return linksDto_(linksLoad_(input.id)); } },
      // Sin ownerId a propósito: un permiso "own" no debe permitir crear en cualquier equipo.
      'links.create': { permission: 'links.create', write: true, schema: editable({ teamId: 'uuid' }),
        resource: function (ctx, input) { return { type: 'link', teamId: input.teamId }; }, handler: linksCreate_ },
      'links.update': { permission: 'links.write', write: true, schema: editable({ id: 'uuid', version: 'int' }),
        resource: byId, handler: linksUpdate_ },
      'links.archive': { permission: 'links.delete', write: true, schema: { id: 'uuid', version: 'int' }, resource: byId,
        handler: function (ctx, input) {
          dbRemove_(ctx, 'links', input.id, input.version);
          return { id: input.id, archived: true };
        } }
    }
  };
}
