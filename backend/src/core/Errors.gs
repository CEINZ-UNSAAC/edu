/** Errores tipados y formato de respuesta. */
function err_(code, message, details) {
  var e = new Error(message); e.ceinzCode = code; e.details = details || null; return e;
}
function meta_(requestId) { return { v: 1, requestId: requestId, ts: new Date().toISOString() }; }
function ok_(data, requestId) {
  return { ok: true, data: data === undefined ? null : JSON.parse(JSON.stringify(data)), meta: meta_(requestId) };
}
/** Los errores no tipados nunca exponen su mensaje al cliente. */
function fail_(e, requestId) {
  if (!e.ceinzCode) console.error(requestId, e.stack || e);
  var error = e.ceinzCode ? { code: e.ceinzCode, message: e.message, details: e.details }
    : { code: 'INTERNAL', message: 'Error interno', details: null };
  return { ok: false, error: error, meta: meta_(requestId) };
}
