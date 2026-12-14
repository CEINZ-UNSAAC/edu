/** Ejecutar desde el editor (propietario) después de ceinzSetup. Idempotente. */
function ceinzAuthzBootstrap() {
  setupAssertOwner_();
  dbWithLock_(function () {
    var props = PropertiesService.getScriptProperties(), root = authzRootId_(), ctx = { user: null };
    if (!root) { root = Utilities.getUuid(); props.setProperty('CEINZ_ROOT_USER_ID', root); }
    function seed(table, key, values) {
      if (!authzAll_(table, function (r) { return r[key] === values[key]; }).length) dbInsert_(ctx, table, values);
    }
    seed('members', 'userId', { userId: root, status: 'active' });
    ['Educación', 'Investigación', 'Comunicación'].forEach(function (n) { seed('teams', 'name', { name: n, status: 'active' }); });
    [['lector', 'Lector'], ['miembro', 'Miembro'], ['coordinador', 'Coordinador']]
      .forEach(function (r) { seed('roles', 'key', { key: r[0], name: r[1] }); });
  });
}
