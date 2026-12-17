/**
 * UI Catálogo (insectos) beta visual. Datos de demostración.
 */
(function () {
  'use strict';

  window.CEINZ_MOCK_CATALOGO = window.CEINZ_MOCK_CATALOGO || [
    { id: 'c-1', comun: 'Escarabajo (ejemplo)', cientifico: 'Coleoptera sp.', notas: 'Ficha de demostración para catálogo entomológico.', imagen: 'assets/img/catalogo/especimen-1.jpg', orden: 'Coleoptera' },
    { id: 'c-2', comun: 'Mosca / díptero (ejemplo)', cientifico: 'Diptera sp.', notas: 'Registro de referencia morfológica (demo).', imagen: 'assets/img/catalogo/especimen-2.jpg', orden: 'Diptera' },
    { id: 'c-3', comun: 'Avispa / himenóptero (ejemplo)', cientifico: 'Hymenoptera sp.', notas: 'Ejemplo de ficha con imagen y notas breves.', imagen: 'assets/img/catalogo/especimen-3.jpg', orden: 'Hymenoptera' },
    { id: 'c-4', comun: 'Ortóptero (ejemplo)', cientifico: 'Orthoptera sp.', notas: 'Demostración de tarjeta de catálogo.', imagen: 'assets/img/catalogo/especimen-4.jpg', orden: 'Orthoptera' }
  ];

  var estado = { filtro: '', orden: 'todos' };

  function escaparHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function aplicarFiltro(items) {
    var q = (estado.filtro || '').trim().toLowerCase();
    var ord = (estado.orden || 'todos').toLowerCase();
    return items.filter(function (c) {
      var okQ = !q || [c.comun, c.cientifico, c.notas, c.orden].some(function (v) { return String(v || '').toLowerCase().indexOf(q) >= 0; });
      var okO = ord === 'todos' || String(c.orden || '').toLowerCase() === ord;
      return okQ && okO;
    });
  }

  function render() {
    var root = document.getElementById('catRoot');
    if (!root) return;
    var all = window.CEINZ_MOCK_CATALOGO || [];
    var items = aplicarFiltro(all);
    var opciones = ['todos'].concat(Array.from(new Set(all.map(function (x) { return x.orden; }).filter(Boolean))));
    var cards = '';
    if (items.length === 0) {
      cards = '<p class="bloque-sub">No hay registros que coincidan (demo).</p>';
    } else {
      cards = '<div class="catalogo-grid">' + items.map(function (c) {
        return '<article class="catalogo-card">' +
          '<img class="catalogo-card-img" src="' + escaparHtml(c.imagen) + '" alt="' + escaparHtml(c.comun) + '" loading="lazy">' +
          '<div class="catalogo-card-body">' +
            '<div class="catalogo-card-nombre">' + escaparHtml(c.comun) + '</div>' +
            '<div class="catalogo-card-cientifico">' + escaparHtml(c.cientifico) + '</div>' +
            '<div class="catalogo-card-nota">' + escaparHtml(c.notas) + '</div>' +
            '<div style="margin-top:10px;"><span class="etiqueta-demo">' + escaparHtml(c.orden || 'Demo') + '</span></div>' +
          '</div>' +
        '</article>';
      }).join('') + '</div>';
    }

    root.innerHTML =
      '<div class="materiales-toolbar">' +
        '<label class="campo campo-inline materiales-buscar"><span>Buscar</span>' +
          '<input type="search" id="catBuscar" placeholder="Nombre común o científico…" value="' + escaparHtml(estado.filtro) + '">' +
        '</label>' +
        '<label class="campo campo-inline" style="max-width:220px;"><span>Orden</span>' +
          '<select id="catOrden">' + opciones.map(function (o) {
            var v = o === 'todos' ? 'todos' : o;
            var sel = (estado.orden === v || (estado.orden === 'todos' && o === 'todos')) ? ' selected' : '';
            return '<option value="' + escaparHtml(v) + '"' + sel + '>' + escaparHtml(o === 'todos' ? 'Todos' : o) + '</option>';
          }).join('') + '</select>' +
        '</label>' +
        '<span class="etiqueta-demo">Demostración</span>' +
      '</div>' +
      cards +
      '<p class="nota-ui">Catálogo visual de demostración. El modelo de datos y la persistencia real están pendientes.</p>';

    var buscar = document.getElementById('catBuscar');
    if (buscar) buscar.addEventListener('input', function () { estado.filtro = buscar.value || ''; render(); var nb = document.getElementById('catBuscar'); if (nb) { nb.focus(); try { nb.setSelectionRange(nb.value.length, nb.value.length); } catch (e) {} } });
    var ord = document.getElementById('catOrden');
    if (ord) ord.addEventListener('change', function () { estado.orden = ord.value; render(); });
  }

  window.CEINZCatalogoUI = { init: function () { estado.filtro = ''; estado.orden = 'todos'; render(); } };
})();
