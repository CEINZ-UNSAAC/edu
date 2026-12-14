/** Nunca registra payloads, tokens ni contraseñas. */
function audit_(ctx, result, details) {
  var r = ctx.resource || {};
  dbAppend_('audit_log', { id: Utilities.getUuid(), ts: new Date().toISOString(),
    actorId: ctx.user ? ctx.user.id : '', action: ctx.action, resourceType: r.type, resourceId: r.id,
    teamId: r.teamId, result: result, requestId: ctx.requestId, details: details || '' });
}
function auditSafe_(ctx, result, details) {
  try { audit_(ctx, result, details); }
  catch (e) { console.error('AUDIT_FAIL', ctx.requestId, ctx.action, e); }
}
