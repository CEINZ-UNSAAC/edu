/**
 * UI Enlaces útiles (gestión local en sesión).
 * Nota: el módulo backend links.* existe pero requiere sesión real (fase 3).
 */
(function () {
  'use strict';

  var enlaces = [];

  function escaparHtml(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function uid() { return 'e-' + Math.random().toString(36).slice(2, 10); }
  function normalizarUrl(url) {
    var u = String(url || '').trim();
    if (!u) return '';
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
    return u;
  }

  function render() {
    var root = document.getElementById('enlRoot');
    if (!root) return;
    var q = (document.getElementById('enlacesBuscar') && document.getElementById('enlacesBuscar').value || '').toLowerCase().trim();
    var items = enlaces.filter(function (e) {
      if (!q) return true;
      return (e.titulo + ' ' + e.url + ' ' + e.importancia).toLowerCase().indexOf(q) >= 0;
    });
    var filas = items.map(function (e) {
      var imp = e.importancia === 'Alta' ? 'badge-alta' : 'badge-media';
      return '<tr>' +
        '<td data-label="Título">' + escaparHtml(e.titulo) + '</td>' +
        '<td data-label="URL"><a class="enlace-externo" href="' + escaparHtml(e.url) + '" target="_blank" rel="noopener noreferrer">' + escaparHtml(e.url) + '</a></td>' +
        '<td data-label="Importancia"><span class="badge ' + imp + '">' + escaparHtml(e.importancia) + '</span></td>' +
        '<td data-label="Acción"><button type="button" class="btn-enlace" data-del="' + escaparHtml(e.id) + '">Quitar</button></td>' +
      '</tr>';
    }).join('');
    if (!filas) filas = '<tr><td colspan="4" class="tabla-vacia">No hay enlaces registrados.</td></tr>';

    root.innerHTML =
      '<div class="doc-toolbar">' +
        '<label class="campo doc-buscar"><span>Buscar</span>' +
          '<input id="enlacesBuscar" type="search" placeholder="Título o URL…" value="' + escaparHtml(q) + '" autocomplete="off">' +
        '</label>' +
      '</div>' +
      '<div class="tabla-wrap">' +
        '<table class="tabla"><thead><tr><th>Título</th><th>URL</th><th>Importancia</th><th></th></tr></thead>' +
        '<tbody>' + filas + '</tbody></table>' +
      '</div>' +
      '<form id="formEnlace" class="form-panel" style="margin-top:16px;max-width:760px;">' +
        '<h3 class="panel-detalle-titulo">Agregar enlace</h3>' +
        '<div class="form-fila">' +
          '<label class="campo"><span>Título</span><input id="enlaceTitulo" type="text" maxlength="150" required placeholder="Nombre del recurso"></label>' +
          '<label class="campo"><span>Importancia</span><select id="enlaceImportancia"><option>Media</option><option>Alta</option><option>Baja</option></select></label>' +
        '</div>' +
        '<label class="campo"><span>URL</span><input id="enlaceUrl" type="url" maxlength="2000" required placeholder="https://..."></label>' +
        '<div class="form-acciones"><button type="submit" class="btn-primario">Agregar</button></div>' +
        '<p class="nota-ui">Los enlaces se guardan en esta sesión. La conexión al backend (links.*) se habilitará cuando exista sesión real.</p>' +
      '</form>';

    var b = document.getElementById('enlacesBuscar');
    if (b) b.addEventListener('input', render);
    root.querySelectorAll('[data-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        enlaces = enlaces.filter(function (x) { return x.id !== btn.getAttribute('data-del'); });
        render();
      });
    });
    var form = document.getElementById('formEnlace');
    if (form) form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var titulo = (document.getElementById('enlaceTitulo').value || '').trim();
      var url = normalizarUrl(document.getElementById('enlaceUrl').value);
      var importancia = document.getElementById('enlaceImportancia').value || 'Media';
      if (!titulo || !url) return;
      enlaces.unshift({ id: uid(), titulo: titulo, url: url, importancia: importancia });
      render();
    });
  }

  

  function actualizarConteo() {
    var n = (enlaces || []).length;
    window.__CEINZ_ENLACES_COUNT__ = n;
    var el = document.getElementById('countEnlaces');
    if (el) el.textContent = String(n);
  }
  var _renderOrig = render;
  render = function() { _renderOrig(); actualizarConteo(); };
  window.CEINZEnlacesUI = {
    init: function() { render(); },
    render: render
  };
  window.CEINZEnlaces = { renderizar: render };
})();
