/** Unitarias puras; corren en Node y en el editor. No escriben en hojas. */
function ceinzLinksTests() {
  setupAssertOwner_();
  function code(fn) { try { fn(); return 'OK'; } catch (e) { return e.ceinzCode; } }
  function t(name, cond) { if (!cond) throw new Error('FALLO ' + name); console.log('OK ' + name); }
  ['https://doi.org/10.1000/x', 'http://sub.example.edu.pe:8080/a?b=1#c', "https://es.wikipedia.org/wiki/L'Hopital"]
    .forEach(function (u) { t('url válida ' + u, linksCheckUrl_(u) === u); });
  ['javascript:alert(1)', 'data:text/html,x', 'ftp://a.com', 'https://localhost/x', 'http://192.168.0.1',
    'https://user:pw@a.com', 'https://a.com:70000', 'https://a.com/con espacio', 'https://a.com/<x>', '//a.com', '']
    .forEach(function (u) { t('url rechazada ' + u, code(function () { linksCheckUrl_(u); }) === 'VALIDATION'); });
  var ok = { title: '  Atlas  ', url: ' https://a.org ', type: 'pagina', importance: 'alta' };
  t('normaliza', linksClean_(ok).title === 'Atlas' && linksClean_(ok).url === 'https://a.org');
  [{ title: '  a ' }, { type: 'libro' }, { importance: 'urgente' }].forEach(function (bad) {
    t('rechaza ' + JSON.stringify(bad), code(function () { linksClean_(Object.assign({}, ok, bad)); }) === 'VALIDATION');
  });
}
