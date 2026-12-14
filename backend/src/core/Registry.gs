/** Único punto de registro de módulos. */
function registryModules_() { return [coreModule_(), authzModule_(), linksModule_()]; }

function coreModule_() {
  return {
    name: 'core',
    tables: {
      teams: { store: 'IDENTIDAD', columns: ['name', 'status'] },
      audit_log: { store: 'AUDITORIA', appendOnly: true, columns: ['id', 'ts', 'actorId', 'action',
        'resourceType', 'resourceId', 'teamId', 'result', 'requestId', 'details'] }
    },
    actions: {
      'core.ping': { public: true, handler: function () { return { pong: true }; } }
    }
  };
}

function registryCollect_(kind) {
  var all = Object.create(null);
  registryModules_().forEach(function (m) {
    Object.keys(m[kind] || {}).forEach(function (key) {
      if (all[key]) throw new Error('Duplicado en registro: ' + key);
      if (kind === 'actions' && key.indexOf(m.name + '.') !== 0) throw new Error('Acción sin prefijo: ' + key);
      all[key] = m[kind][key];
    });
  });
  return all;
}
