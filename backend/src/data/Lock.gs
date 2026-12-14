/** Bloqueo de script reentrante dentro de una misma ejecución. */
var lockDepth_ = 0;
function dbWithLock_(fn) {
  if (lockDepth_ > 0) return fn();
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) throw err_('BUSY', 'Sistema ocupado, reintenta');
  lockDepth_++;
  try { return fn(); }
  finally {
    try { SpreadsheetApp.flush(); }
    finally { lockDepth_--; lock.releaseLock(); }
  }
}
