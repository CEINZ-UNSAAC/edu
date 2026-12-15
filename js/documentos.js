/**
 * UI Documentos (solo interfaz; sin operaciones reales).
 */
(function () {
  'use strict';

  window.CEINZ_MOCK_DOCUMENTOS = window.CEINZ_MOCK_DOCUMENTOS || [
    { id: 'd-ej-1', nombre: 'GuÃ­a institucional (ejemplo)', categoria: 'Referencias', fecha: 'â' },
    { id: 'd-ej-2', nombre: 'Plantilla de actividad (ejemplo)', categoria: 'Plantillas', fecha: 'â' }
  ];

  var estado = { filtro: '', mensaje: null };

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
    var q = (estado.filtro || '').trim().toLowerCase();
    if (!q) return items;
    return items.filter(function (d) {
      return [d.nombre, d.categoria, d.fecha].some(function (v) {
        return String(v || '').toLowerCase().indexOf(q) >= 0;
      });
    });
  }

  function render() {
    var root = document.getElementById('docRoot');
    if (!root) return;
    var items = aplicarFiltro(window.CEINZ_MOCK_DOCUMENTOS || []);
    var filas = '';
    if (items.length === 0) {
      filas = '<tr><td colspan="3" class="tabla-vacia">Sin documentos que coincidan (mock). No hay conexiÃ³n al backend.</td></tr>';
    } else {
      filas = items.map(function (d) {
        return '<tr><td>' + escaparHtml(d.nombre) + '</td><td>' + escaparHtml(d.categoria) + '</td><td>' + escaparHtml(d.fecha) + '</td></tr>';
      }).join('');
    }
    root.innerHTML =
      '<div class="materiales-toolbar">' +
        '<label class="campo campo-inline materiales-buscar"><span>Buscar</span>' +
          '<input type="search" id="docBuscar" placeholder="Nombre, categorÃ­aâ¦" value="' + escaparHtml(estado.filtro) + '">' +
        '</label>' +
        '<button class="btn-primario" type="button" id="docNuevo">Subir / registrar (simulado)</button>' +
      '</div>' +
      renderMensaje() +
      '<div class="tabla-envoltorio">' +
        '<table class="tabla"><thead><tr><th>Documento</th><th>CategorÃ­a</th><th>Fecha</th></tr></thead><tbody>' + filas + '</tbody></table>' +
      '</div>' +
      '<p class="nota-ui"><strong>Estado:</strong> visual/mock. Operaciones reales pendientes (backend/Drive segÃºn diseÃ±o futuro). No se envÃ­an datos.</p>';

    var buscar = document.getElementById('docBuscar');
    if (buscar) {
      buscar.addEventListener('input', function () {
        estado.filtro = buscar.value || '';
        render();
        var nb = document.getElementById('docBuscar');
        if (nb) { nb.focus(); try { nb.setSelectionRange(nb.value.length, nb.value.length); } catch (e) {} }
      });
    }
    var btn = document.getElementById('docNuevo');
    if (btn) {
      btn.addEventListener('click', function () {
        estado.mensaje = { tipo: 'ok', texto: 'SimulaciÃ³n: no hay acciÃ³n de backend para documentos todavÃ­a.' };
        render();
      });
    }
  }

  window.CEINZDocumentosUI = {
    init: function () {
      estado.filtro = '';
      estado.mensaje = null;
      render();
    }
  };
})();