/** Acceso a Sheets por nombre de columna e id; nunca por número de fila externo. */
function dbBaseColumns_() { return ['id', 'createdAt', 'createdBy', 'updatedAt', 'updatedBy', 'version', 'deletedAt']; }
function dbColumns_(def) {
  return def.appendOnly ? def.columns : dbBaseColumns_().concat(def.columns);
}
function dbTable_(name) {
  var def = registryCollect_('tables')[name];
  if (!def) throw new Error('Tabla no registrada: ' + name);
  var id = PropertiesService.getScriptProperties().getProperty('CEINZ_SS_' + def.store);
  var sheet = id && SpreadsheetApp.openById(id).getSheetByName(name);
  if (!sheet) throw new Error('Falta la hoja ' + name + '; ejecutar ceinzSetup');
  var values = sheet.getDataRange().getValues(), header = values.shift();
  dbColumns_(def).forEach(function (c) {
    if (header.indexOf(c) < 0) throw new Error('Falta la columna ' + name + '.' + c);
  });
  return { def: def, sheet: sheet, header: header, values: values };
}
/** Todo texto se guarda con apóstrofo: evita fórmulas y conversiones automáticas. */
function dbCell_(v) {
  if (v === undefined || v === null || v === '') return '';
  if (v instanceof Date) v = v.toISOString();
  if (typeof v === 'string') return "'" + v;
  if (typeof v === 'number' || typeof v === 'boolean') return v;
  throw err_('VALIDATION', 'Tipo de dato no admitido');
}
function dbRecord_(header, row) {
  var r = {}; header.forEach(function (h, i) { r[h] = row[i]; }); return r;
}
function dbFind_(table, predicate, opts) {
  var t = dbTable_(table), o = opts || {};
  var items = t.values.map(function (row) { return dbRecord_(t.header, row); })
    .filter(function (r) { return !r.deletedAt && (!predicate || predicate(r)); });
  if (o.sort) items.sort(o.sort);
  var offset = o.offset || 0;
  return { items: items.slice(offset, offset + (o.limit || 100)), total: items.length };
}
function dbGet_(table, id) {
  return dbFind_(table, function (r) { return r.id === id; }).items[0] || null;
}
function dbCheckValues_(t, values) {
  Object.keys(values).forEach(function (k) {
    if (t.def.columns.indexOf(k) < 0) throw err_('VALIDATION', 'Columna no editable: ' + k);
  });
}
function dbInsert_(ctx, table, values) {
  return dbWithLock_(function () {
    var t = dbTable_(table);
    if (t.def.appendOnly) throw new Error('Usar dbAppend_ en ' + table);
    dbCheckValues_(t, values);
    var now = new Date().toISOString(), by = ctx.user ? ctx.user.id : 'system';
    var rec = Object.assign({}, values, { id: Utilities.getUuid(), createdAt: now, createdBy: by,
      updatedAt: now, updatedBy: by, version: 1, deletedAt: '' });
    dbAppendRow_(t, rec);
    return rec;
  });
}
function dbAppendRow_(t, rec) { t.sheet.appendRow(t.header.map(function (h) { return dbCell_(rec[h]); })); }
/** Solo tablas appendOnly (auditoría). */
function dbAppend_(table, rec) {
  var t = dbTable_(table);
  if (!t.def.appendOnly) throw new Error('Tabla no es appendOnly: ' + table);
  dbAppendRow_(t, rec);
}
function dbUpdate_(ctx, table, id, patch, expectedVersion) {
  return dbWithLock_(function () {
    dbCheckValues_({ def: registryCollect_('tables')[table] }, patch);
    return dbChange_(ctx, table, id, patch, expectedVersion);
  });
}
function dbRemove_(ctx, table, id, expectedVersion) {
  return dbWithLock_(function () {
    return dbChange_(ctx, table, id, { deletedAt: new Date().toISOString() }, expectedVersion);
  });
}
function dbChange_(ctx, table, id, patch, expectedVersion) {
  var t = dbTable_(table);
  if (t.def.appendOnly) throw new Error('Tabla inmutable: ' + table);
  for (var i = 0; i < t.values.length; i++) {
    var rec = dbRecord_(t.header, t.values[i]);
    if (rec.id !== id || rec.deletedAt) continue;
    if (rec.version !== expectedVersion) throw err_('CONFLICT', 'El registro cambió, recarga');
    Object.assign(rec, patch, { version: rec.version + 1, updatedAt: new Date().toISOString(),
      updatedBy: ctx.user ? ctx.user.id : 'system' });
    t.sheet.getRange(i + 2, 1, 1, t.header.length)
      .setValues([t.header.map(function (h) { return dbCell_(rec[h]); })]);
    return rec;
  }
  throw err_('NOT_FOUND', 'Registro no encontrado');
}
