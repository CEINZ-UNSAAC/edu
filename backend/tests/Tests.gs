/** Ejecutar desde el editor tras ceinzSetup. Deja un equipo de prueba borrado lógicamente. */
function ceinzRunTests() {
  setupAssertOwner_();
  function check(cond, name) { if (!cond) throw new Error('FALLO: ' + name); console.log('OK ' + name); }
  function code(fn) { try { fn(); } catch (e) { return e.ceinzCode; } }
  check(api({ v: 1, action: 'core.ping' }).data.pong === true, 'ping');
  check(api({ v: 1, action: 'toString' }).error.code === 'BAD_REQUEST', 'accion desconocida');
  check(api({ v: 1, action: 'core.ping', payload: { x: 1 } }).error.code === 'VALIDATION', 'campo extra');
  var ctx = { user: null };
  var a = dbInsert_(ctx, 'teams', { name: '=1+1', status: '00123' });
  var read = dbGet_('teams', a.id);
  check(read.name === '=1+1' && read.status === '00123', 'texto literal');
  var b = dbUpdate_(ctx, 'teams', a.id, { name: 'x' }, 1);
  check(b.version === 2, 'version');
  check(code(function () { dbUpdate_(ctx, 'teams', a.id, { name: 'y' }, 1); }) === 'CONFLICT', 'conflicto');
  check(code(function () { dbUpdate_(ctx, 'teams', a.id, { id: 'y' }, 2); }) === 'VALIDATION', 'id protegido');
  dbRemove_(ctx, 'teams', a.id, 2);
  check(dbGet_('teams', a.id) === null, 'borrado logico');
}
