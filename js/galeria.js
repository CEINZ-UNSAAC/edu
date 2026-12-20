/**
 * UI Galería (gestión local en sesión, sin subida real).
 */
(function () {
  'use strict';

  var items = [];

  function escaparHtml(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function uid() { return 'g-' + Math.random().toString(36).slice(2, 10); }

  function render() {
    var root = document.getElementById('galRoot');
    if (!root) return;
    var cards = items.map(function (g) {
      var bg = g.dataUrl ? 'style="background-image:url(\'' + g.dataUrl + '\');background-size:cover;background-position:center;"' : '';
      return '<article class="galeria-card">' +
        '<div class="galeria-card-img" ' + bg + ' aria-hidden="true">' + (g.dataUrl ? '' : '<span class="galeria-card-glifo">' + escaparHtml((g.titulo||'IMG').slice(0,3).toUpperCase()) + '</span>') + '</div>' +
        '<div class="galeria-card-cuerpo">' +
          '<div class="galeria-card-titulo">' + escaparHtml(g.titulo) + '</div>' +
          '<div class="galeria-card-meta">' + escaparHtml(g.categoria || 'Sin categoría') + '</div>' +
          '<div class="galeria-card-nota">' + escaparHtml(g.nota || '') + '</div>' +
          '<div style="margin-top:10px;"><button type="button" class="btn-enlace" data-del="' + escaparHtml(g.id) + '">Quitar</button></div>' +
        '</div>' +
      '</article>';
    }).join('');

    root.innerHTML =
      '<div class="seccion-encabezado">' +
        '<div><h2 class="seccion-titulo">Galería</h2><p class="seccion-subtitulo">Registro visual de actividades y recursos.</p></div>' +
      '</div>' +
      '<form id="formGaleria" class="form-panel" style="max-width:760px;margin-bottom:18px;">' +
        '<h3 class="panel-detalle-titulo">Agregar imagen</h3>' +
        '<div class="form-fila">' +
          '<label class="campo"><span>Título</span><input id="galTitulo" type="text" maxlength="120" required placeholder="Ej. Actividad de campo"></label>' +
          '<label class="campo"><span>Categoría</span><input id="galCategoria" type="text" maxlength="60" placeholder="Ej. Campo / Taller"></label>' +
        '</div>' +
        '<label class="campo"><span>Nota (opcional)</span><input id="galNota" type="text" maxlength="200" placeholder="Descripción breve"></label>' +
        '<label class="campo"><span>Imagen</span><input id="galArchivo" type="file" accept="image/*"></label>' +
        '<div class="form-acciones"><button type="submit" class="btn-primario">Agregar</button></div>' +
        '<p class="nota-ui">Las imágenes se guardan en esta sesión (vista previa local). La subida/almacenamiento real se conectará después.</p>' +
      '</form>' +
      (cards ? '<div class="galeria-grid">' + cards + '</div>' : '<div class="doc-vacio"><div class="doc-vacio-titulo">No hay imágenes</div><div class="doc-vacio-texto">Agrega una imagen para mostrarla aquí.</div></div>');

    root.querySelectorAll('[data-del]').forEach(function (btn) {
      btn.addEventListener('click', function () { items = items.filter(function (x) { return x.id !== btn.getAttribute('data-del'); }); render(); });
    });
    var form = document.getElementById('formGaleria');
    if (form) form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var titulo = (document.getElementById('galTitulo').value || '').trim();
      if (!titulo) return;
      var categoria = (document.getElementById('galCategoria').value || '').trim();
      var nota = (document.getElementById('galNota').value || '').trim();
      var file = document.getElementById('galArchivo').files && document.getElementById('galArchivo').files[0];
      function push(dataUrl) {
        items.unshift({ id: uid(), titulo: titulo, categoria: categoria, nota: nota, dataUrl: dataUrl || null });
        render();
      }
      if (file) {
        var reader = new FileReader();
        reader.onload = function (e) { push(String(e.target && e.target.result || '')); };
        reader.readAsDataURL(file);
      } else {
        push(null);
      }
    });
  }

  

  function actualizarConteo() {
    var n = (items || []).length;
    window.__CEINZ_GALERIA_COUNT__ = n;
    var el = document.getElementById('countGaleria');
    if (el) el.textContent = String(n);
  }
  var _renderOrig = render;
  render = function() { _renderOrig(); actualizarConteo(); };
  window.CEINZGaleriaUI = {
    init: function() { render(); },
    render: render
  };
  window.CEINZGaleria = { renderizar: render };
})();
