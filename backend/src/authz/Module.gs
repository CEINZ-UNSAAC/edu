/** Definición para registryModules_(). */
function authzModule_() {
  var s = 'IDENTIDAD';
  function action(schema, handler, resource) {
    return { permission: 'access.manage', write: true, critical: true, schema: schema, handler: handler,
      resource: resource || function () { return { type: 'access' }; } };
  }
  function rootOnly(schema, handler) {
    return action(schema, function (ctx, input) { authzAssertRoot_(ctx); return handler(ctx, input); });
  }
  var removal = { id: 'uuid', version: 'int' };
  return {
    name: 'access',
    tables: {
      members: { store: s, columns: ['userId', 'status'] },
      team_members: { store: s, columns: ['userId', 'teamId'] },
      roles: { store: s, columns: ['key', 'name'] },
      user_roles: { store: s, columns: ['userId', 'roleId', 'teamId'] },
      grants: { store: s, columns: ['subjectType', 'subjectId', 'permission', 'effect', 'scope', 'scopeId', 'expiresAt'] }
    },
    actions: {
      'access.createTeam': rootOnly({ name: 'string:2..60' }, function (ctx, i) {
        return authzInsert_(ctx, 'teams', { name: i.name, status: 'active' }, ['name']);
      }),
      'access.createRole': rootOnly({ key: 'string:2..40', name: 'string:2..60' }, function (ctx, i) {
        return authzInsert_(ctx, 'roles', i, ['key']);
      }),
      'access.setMember': rootOnly({ userId: 'uuid', status: 'string:6..8' }, function (ctx, i) {
        authzAssertTarget_(ctx, i.userId);
        if (['active', 'inactive'].indexOf(i.status) < 0) throw err_('VALIDATION', 'Estado no válido');
        var m = authzAll_('members', function (r) { return r.userId === i.userId; })[0];
        if (!m) return authzInsert_(ctx, 'members', i, ['userId']);
        authzLog_(ctx, i);
        return dbUpdate_(ctx, 'members', m.id, { status: i.status }, m.version);
      }),
      'access.addTeamMember': rootOnly({ userId: 'uuid', teamId: 'uuid' }, function (ctx, i) {
        authzAssertTarget_(ctx, i.userId); authzMustExist_('teams', i.teamId);
        return authzInsert_(ctx, 'team_members', i, ['userId', 'teamId']);
      }),
      'access.removeTeamMember': rootOnly(removal, function (ctx, i) { return authzDelete_(ctx, 'team_members', i); }),
      'access.assignRole': rootOnly({ userId: 'uuid', roleId: 'uuid', teamId: 'uuid?' }, function (ctx, i) {
        authzAssertTarget_(ctx, i.userId); authzMustExist_('roles', i.roleId);
        if (i.teamId) authzMustExist_('teams', i.teamId);
        return authzInsert_(ctx, 'user_roles', Object.assign({ teamId: '' }, i), ['userId', 'roleId', 'teamId']);
      }),
      'access.unassignRole': rootOnly(removal, function (ctx, i) { return authzDelete_(ctx, 'user_roles', i); }),
      'access.grant': action({ subjectType: 'string:4..4', subjectId: 'uuid', permission: 'string:3..60',
        effect: 'string:4..5', scope: 'string:3..8', scopeId: 'string:1..100?', expiresAt: 'string:10..30?' },
        authzGrant_, function (ctx, i) { return { type: 'access', teamId: i.scope === 'team' ? i.scopeId : '' }; }),
      'access.revoke': action(removal, authzRevoke_, function (ctx, i) {
        var g = dbGet_('grants', i.id);
        return { type: 'access', id: i.id, teamId: g && g.scope === 'team' ? g.scopeId : '' };
      })
    }
  };
}
