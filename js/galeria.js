/**
 * UI Galería (beta visual). Sin fotografías.
 * Las imágenes de insectos del repo son adorno del front (fondos/hero), no contenido de galería.
 * Sin operaciones reales ni persistencia.
 */
(function () {
  'use strict';

  window.CEINZ_MOCK_GALERIA = window.CEINZ_MOCK_GALERIA || [
    { id: 'g-1', titulo: 'Mariposas', nota: 'Referencia para charlas (demo)', categoria: 'Lepidoptera', glifo: 'Lep' },
    { id: 'g-2', titulo: 'Libélulas', nota: 'Observación de humedales (demo)', categoria: 'Odonata', glifo: 'Odo' },
    { id: 'g-3', titulo: 'Abejas', nota: 'Polinización (demo)', categoria: 'Hymenoptera', glifo: 'Hym' },
    { id: 'g-4', titulo: 'Escarabajos', nota: 'Diversidad de coleópteros (demo)', categoria: 'Coleoptera', glifo: 'Col' },
    { id: 'g-5', titulo: 'Moscas', nota: 'Detalle entomológico (demo)', categoria: 'Diptera', glifo: 'Dip' },
    { id: 'g-6', titulo: 'Mantis', nota: 'Comportamiento en campo (demo)', categoria: 'Mantodea', glifo: 'Man' }
  ];

  function escaparHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function render() {
    var root = document.getElementById('galRoot');
    if (!root) return;
    var items = window.CEINZ_MOCK_GALERIA || [];
    var cards = items.map(function (g) {
      return '<div class="galeria-card galeria-card--adorno">' +
        '<div class="galeria-decoro" aria-hidden="true"><span class="galeria-decoro-glyph">' + escaparHtml(g.glifo || 'CE') + '</span></div>' +
        '<div class="galeria-card-body">' +
          '<div class="galeria-card-titulo">' + escaparHtml(g.titulo) + '</div>' +
          '<div class="galeria-card-meta">' + escaparHtml(g.categoria || '') + ' · Demostración</div>' +
          '<p class="galeria-card-nota">' + escaparHtml(g.nota || '') + '</p>' +
        '</div>' +
      '</div>';
    }).join('');

    root.innerHTML =
      '<div class="materiales-toolbar">' +
        '<span class="etiqueta-demo">Contenido de demostración</span>' +
        '<span class="nota-ui" style="margin:0;">Sin fotografías: las imágenes del proyecto son adorno del front.</span>' +
      '</div>' +
      '<div class="galeria-grid">' + cards + '</div>' +
      '<p class="nota-ui">Galería visual de demostración. La carga/almacenamiento real (p. ej. Drive) está pendiente.</p>';
  }

  window.CEINZGaleriaUI = { init: render };
})();
