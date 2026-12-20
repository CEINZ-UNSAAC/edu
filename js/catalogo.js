/**
 * UI Catálogo (insectos) - registro local en sesión.
 */
(function () {
  'use strict';

  var catalogo = [];

  function escaparHtml(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function uid() { return 'c-' + Math.random().toString(36).slice(2, 10); }

  function render() {
    var root = document.getElementById('catRoot');
    if (!root) return;
    var q = (document.getElementById('catalogoBuscar') && document.getElementById('catalogoBuscar').value || '').toLowerCase().trim();
    var items = catalogo.filter(function (c) {
      if (!q) return true;
      return (c.comun + ' ' + c.cientifico + ' ' + c.orden + ' ' + c.notas).toLowerCase().indexOf(q) >= 0;
    });
    var cards = items.map(function (c) {
      var img = c.dataUrl
        ? '<img class="catalogo-card-img" src="' + c.dataUrl + '" alt="' + escaparHtml(c.comun) + '" loading="lazy">'
        : '<div class="catalogo-card-img" style="display:flex;align-items:center;justify-content:center;color:var(--ceinz-texto-ter);font-size:12px;">Sin imagen</div>';
      return '<article class="catalogo-card">' +
        img +
        '<div class="catalogo-card-cuerpo">' +
          '<div class="catalogo-card-nombre">' + escaparHtml(c.comun) + '</div>' +
          '<div class="catalogo-card-cientifico">' + escaparHtml(c.cientifico || '—') + '</div>' +
          '<div class="catalogo-card-notas">' + escaparHtml(c.notas || '') + '</div>' +
          '<div style="margin-top:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
            (c.orden ? '<span class="etiqueta-demo">' + escaparHtml(c.orden) + '</span>' : '') +
            '<button type="button" class="btn-enlace" data-del="' + escaparHtml(c.id) + '">Quitar</button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');

    root.innerHTML =
      '<div class="seccion-encabezado">' +
        '<div><h2 class="seccion-titulo">Catálogo</h2><p class="seccion-subtitulo">Registro de insectos (fichas).</p></div>' +
      '</div>' +
      '<form id="formCatalogo" class="form-panel" style="max-width:760px;margin-bottom:18px;">' +
        '<h3 class="panel-detalle-titulo">Agregar ficha</h3>' +
        '<div class="form-fila">' +
          '<label class="campo"><span>Nombre común</span><input id="catComun" type="text" maxlength="120" required placeholder="Ej. Abeja"></label>' +
          '<label class="campo"><span>Nombre científico</span><input id="catCientifico" type="text" maxlength="120" placeholder="Ej. Apis mellifera"></label>' +
        '</div>' +
        '<div class="form-fila">' +
          '<label class="campo"><span>Orden / grupo</span><input id="catOrden" type="text" maxlength="60" placeholder="Ej. Hymenoptera"></label>' +
          '<label class="campo"><span>Imagen (opcional)</span><input id="catArchivo" type="file" accept="image/*"></label>' +
        '</div>' +
        '<label class="campo"><span>Notas</span><input id="catNotas" type="text" maxlength="300" placeholder="Observación breve"></label>' +
        '<div class="form-acciones"><button type="submit" class="btn-primario">Agregar ficha</button></div>' +
        '<p class="nota-ui">Las fichas se guardan en esta sesión. La persistencia real se conectará al backend después.</p>' +
      '</form>' +
      '<label class="campo materiales-buscar" style="margin-bottom:14px;max-width:420px;"><span>Buscar</span>' +
        '<input id="catalogoBuscar" type="search" placeholder="Nombre, orden…" value="' + escaparHtml(q) + '" autocomplete="off">' +
      '</label>' +
      (cards ? '<div class="catalogo-grid">' + cards + '</div>' : '<div class="doc-vacio"><div class="doc-vacio-titulo">No hay fichas</div><div class="doc-vacio-texto">Agrega una ficha para mostrarla aquí.</div></div>');

    root.querySelectorAll('[data-del]').forEach(function (btn) {
      btn.addEventListener('click', function () { catalogo = catalogo.filter(function (x) { return x.id !== btn.getAttribute('data-del'); }); render(); });
    });
    var b = document.getElementById('catalogoBuscar');
    if (b) b.addEventListener('input', render);
    var form = document.getElementById('formCatalogo');
    if (form) form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var comun = (document.getElementById('catComun').value || '').trim();
      if (!comun) return;
      var item = {
        id: uid(),
        comun: comun,
        cientifico: (document.getElementById('catCientifico').value || '').trim(),
        orden: (document.getElementById('catOrden').value || '').trim(),
        notas: (document.getElementById('catNotas').value || '').trim(),
        dataUrl: null
      };
      var file = document.getElementById('catArchivo').files && document.getElementById('catArchivo').files[0];
      function push() { catalogo.unshift(item); render(); }
      if (file) { var reader = new FileReader(); reader.onload = function(e){ item.dataUrl = String(e.target && e.target.result || ''); push(); }; reader.readAsDataURL(file); }
      else push();
    });
  }

  

  function actualizarConteo() {
    var n = (catalogo || []).length;
    window.__CEINZ_CATALOGO_COUNT__ = n;
    var el = document.getElementById('countCatalogo');
    if (el) el.textContent = String(n);
  }
  var _renderOrig = render;
  render = function() { _renderOrig(); actualizarConteo(); };
  window.CEINZCatalogoUI = {
    init: function() { render(); },
    render: render
  };
  window.CEINZCatalogo = { renderizar: render };
})();
