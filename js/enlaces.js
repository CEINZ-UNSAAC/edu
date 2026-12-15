/**
 * UI Enlaces (interfaz preparada). El backend (mÃ³dulo links.*) existe en repo pero requiere sesiÃ³n real
 * (sessionResolve_ es stub); no se realizan llamadas reales desde esta beta sin flujo de auth.
 */
(function () {
  'use strict';

  window.CEINZ_MOCK_ENLACES = window.CEINZ_MOCK_ENLACES || [
    { id: 'e-ej-1', titulo: 'iNaturalist — observaciones de biodiversidad', url: 'https://www.inaturalist.org', importancia: 'Alta' },
    { id: 'e-ej-2', titulo: 'GBIF — datos abiertos de biodiversidad', url: 'https://www.gbif.org', importancia: 'Alta' },
    { id: 'e-ej-3', titulo: 'Recursos educativos (referencia demo)', url: 'https://example.org/recurso-educativo', importancia: 'Media' }
  ];

  var estado = { filtroImp: 'todas', filtroQ: '', mensaje: null };

  function escaparHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderMensaje() {
    if (!estado.mensaje) return '';
    var cls = estado.mensaje.tipo === 'error' ? 'alerta alerta-error' : 'alerta alerta-ok';
    return '<div class="' + cls + '" role="status">' + escaparHtml(estado.mensaje.texto) + '</div>';
  }

  function aplicarFiltro(items) {
    var q = (estado.filtroQ || '').trim().toLowerCase();
    var imp = estado.filtroImp || 'todas';
    return items.filter(function (e) {
      var okQ = !q || [e.titulo, e.url, e.importancia].some(function (v) { return String(v || '').toLowerCase().indexOf(q) >= 0; });
      var okI = imp === 'todas' || String(e.importancia || '').toLowerCase() === imp;
      return okQ && okI;
    });
  }

  function render() {
    var root = document.getElementById('enlRoot');
    if (!root) return;
    var items = aplicarFiltro(window.CEINZ_MOCK_ENLACES || []);
    var filas = '';
    if (items.length === 0) {
      filas = '<tr><td colspan="3" class="tabla-vacia">Sin enlaces que coincidan (mock).</td></tr>';
    } else {
      filas = items.map(function (e) {
        return '<tr><td>' + escaparHtml(e.titulo) + '</td><td>' + escaparHtml(e.url) + '</td><td>' + escaparHtml(e.importancia) + '</td></tr>';
      }).join('');
    }
    root.innerHTML =
      '<div class="materiales-toolbar">' +
        '<label class="campo campo-inline materiales-buscar"><span>Buscar</span>' +
          '<input type="search" id="enlBuscar" placeholder="TÃ­tulo o URLâ¦" value="' + escaparHtml(estado.filtroQ) + '">' +
        '</label>' +
        '<label class="campo campo-inline" style="max-width:200px"><span>Importancia</span>' +
          '<select id="enlImp">' +
            ['todas','Alta','Media','Baja'].map(function (o) {
              var val = o === 'todas' ? 'todas' : o;
              var sel = estado.filtroImp === (o === 'todas' ? 'todas' : o.toLowerCase()) || (o !== 'todas' && estado.filtroImp === o.toLowerCase()) ? ' selected' : '';
              if (o === 'todas' && estado.filtroImp === 'todas') sel = ' selected';
              if (o !== 'todas' && estado.filtroImp === o.toLowerCase()) sel = ' selected';
              return '<option value="' + (o === 'todas' ? 'todas' : o.toLowerCase()) + '"' + sel + '>' + (o === 'todas' ? 'Todas' : o) + '</option>';
            }).join('') +
          '</select>' +
        '</label>' +
        '<button class="btn-primario" type="button" id="enlNuevo">Nuevo enlace (simulado)</button>' +
      '</div>' +
      renderMensaje() +
      '<div class="tabla-envoltorio">' +
        '<table class="tabla"><thead><tr><th>TÃ­tulo</th><th>URL</th><th>Importancia</th></tr></thead><tbody>' + filas + '</tbody></table>' +
      '</div>' +
      '<p class="nota-ui"><strong>Estado:</strong> interfaz mock. El mÃ³dulo <code>links.*</code> existe en backend pero requiere autenticaciÃ³n/sesiÃ³n real (pendiente); no hay operaciones reales desde esta UI en beta.</p>';

    var buscar = document.getElementById('enlBuscar');
    if (buscar) buscar.addEventListener('input', function () { estado.filtroQ = buscar.value || ''; render(); var nb = document.getElementById('enlBuscar'); if (nb){nb.focus();try{nb.setSelectionRange(nb.value.length,nb.value.length);}catch(e){}} });
    var imp = document.getElementById('enlImp');
    if (imp) imp.addEventListener('change', function () { estado.filtroImp = imp.value; render(); });
    var btn = document.getElementById('enlNuevo');
    if (btn) btn.addEventListener('click', function () { estado.mensaje = { tipo: 'ok', texto: 'SimulaciÃ³n: sin sesiÃ³n real no se puede llamar links.* desde el cliente en esta beta.' }; render(); });
  }

  window.CEINZEnlacesUI = {
    init: function () {
      estado.filtroImp = 'todas';
      estado.filtroQ = '';
      estado.mensaje = null;
      render();
    }
  };
})();