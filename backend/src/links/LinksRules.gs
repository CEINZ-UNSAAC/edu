/** Reglas puras de ENLACES. */
function linksTypes_() { return ['pagina', 'articulo', 'repositorio', 'video', 'herramienta', 'otro']; }
function linksImportance_() { return ['baja', 'media', 'alta', 'critica']; }
/** Apps Script no tiene la clase URL. Solo http(s) con dominio: sin IP, localhost ni credenciales. */
function linksCheckUrl_(value) {
  var url = String(value || '').trim();
  var m = /^https?:\/\/(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})(?::(\d{1,5}))?(?:[\/?#][^\s<>"`\\\x00-\x1f\x7f]*)?$/i.exec(url);
  if (!m || url.length > 2000 || (m[1] && (Number(m[1]) < 1 || Number(m[1]) > 65535))) {
    throw err_('VALIDATION', 'Datos no válidos', { url: 'URL http(s) no válida' });
  }
  return url;
}
/** Devuelve solo los campos editables, normalizados. */
function linksClean_(input) {
  var title = input.title.trim(), errors = {};
  if (title.length < 3) errors.title = 'mínimo 3 caracteres';
  if (linksTypes_().indexOf(input.type) < 0) errors.type = 'valores: ' + linksTypes_().join(', ');
  if (linksImportance_().indexOf(input.importance) < 0) errors.importance = 'valores: ' + linksImportance_().join(', ');
  if (Object.keys(errors).length) throw err_('VALIDATION', 'Datos no válidos', errors);
  return { title: title, url: linksCheckUrl_(input.url), type: input.type,
    importance: input.importance, description: (input.description || '').trim() };
}
