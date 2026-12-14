/** Únicas entradas web: doGet y api. */
function doGet() { return HtmlService.createHtmlOutput('CEINZ Core activo'); }

function api(request) {
  var requestId = Utilities.getUuid(), ctx = { user: null, requestId: requestId, action: '', resource: null }, def;
  try {
    if (!request || request.v !== 1 || typeof request.action !== 'string') throw err_('BAD_REQUEST', 'Solicitud no válida');
    if (JSON.stringify(request).length > 100000) throw err_('BAD_REQUEST', 'Solicitud demasiado grande');
    def = registryCollect_('actions')[request.action];
    if (!def) throw err_('BAD_REQUEST', 'Acción desconocida');
    ctx.action = request.action;
    if (!def.public) {
      ctx.user = sessionResolve_(request.token);
      if (ctx.user.mustChange && !def.allowPasswordChange) throw err_('PASSWORD_CHANGE_REQUIRED', 'Cambia tu contraseña');
    }
    var input = validate_(def.schema, request.payload);
    var run = function () {
      if (!def.public) {
        ctx.resource = def.resource ? def.resource(ctx, input) : null;
        authzRequire_(ctx, def.permission, ctx.resource);
      }
      if (def.critical) audit_(ctx, 'intent'); // si falla, no se ejecuta
      var data = def.handler(ctx, input);
      if (def.write) auditSafe_(ctx, 'ok');
      return data;
    };
    return ok_(def.write ? dbWithLock_(run) : run(), requestId);
  } catch (e) {
    if (ctx.user && (def.write || e.ceinzCode === 'FORBIDDEN')) {
      auditSafe_(ctx, e.ceinzCode === 'FORBIDDEN' ? 'denied' : 'error', e.ceinzCode || 'INTERNAL');
    }
    return fail_(e, requestId);
  }
}
