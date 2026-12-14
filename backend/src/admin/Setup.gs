/** Ejecutar desde el editor con la cuenta propietaria. */
function setupAssertOwner_() {
  var active = Session.getActiveUser().getEmail();
  if (!active || active !== Session.getEffectiveUser().getEmail()) throw new Error('Solo el propietario');
}
/** Idempotente: crea lo que falta; no migra ni borra. */
function ceinzSetup() {
  setupAssertOwner_();
  dbWithLock_(function () {
    var props = PropertiesService.getScriptProperties(), tables = registryCollect_('tables');
    Object.keys(tables).forEach(function (name) {
      var key = 'CEINZ_SS_' + tables[name].store, id = props.getProperty(key), ss;
      if (id) ss = SpreadsheetApp.openById(id);
      else { ss = SpreadsheetApp.create('CEINZ_' + tables[name].store); props.setProperty(key, ss.getId()); }
      if (!ss.getSheetByName(name)) ss.insertSheet(name).appendRow(dbColumns_(tables[name]));
      dbTable_(name); // verifica encabezados
    });
  });
}
