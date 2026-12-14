/** Esquema: {campo: 'string:1..120' | 'uuid' | 'int' | 'bool'}; sufijo '?' = opcional. */
function validate_(schema, payload) {
  var input = payload === undefined ? {} : payload, errors = {}, out = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw err_('VALIDATION', 'Payload no válido');
  schema = schema || {};
  Object.keys(input).forEach(function (k) {
    if (!Object.prototype.hasOwnProperty.call(schema, k)) errors[k] = 'campo no admitido';
  });
  Object.keys(schema).forEach(function (k) {
    var rule = schema[k], optional = rule.slice(-1) === '?', v = input[k];
    if (optional) rule = rule.slice(0, -1);
    if (v === undefined || v === null || v === '') { if (!optional) errors[k] = 'obligatorio'; return; }
    var p = rule.split(/:|\.\./), good = false;
    if (p[0] === 'string') good = typeof v === 'string' && v.length >= Number(p[1]) && v.length <= Number(p[2]);
    else if (p[0] === 'uuid') good = typeof v === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
    else if (p[0] === 'int') good = Number.isSafeInteger(v);
    else if (p[0] === 'bool') good = typeof v === 'boolean';
    if (good) out[k] = v; else errors[k] = 'no cumple ' + rule;
  });
  if (Object.keys(errors).length) throw err_('VALIDATION', 'Datos no válidos', errors);
  return out;
}
