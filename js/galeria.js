/**
 * UI Galería (beta visual). Datos de demostración con fotografías reales del proyecto.
 * Sin operaciones reales ni persistencia.
 */
(function () {
  'use strict';

  window.CEINZ_MOCK_GALERIA = window.CEINZ_MOCK_GALERIA || [
    { id: 'g-1', titulo: 'Mariposa en hábitat', nota: 'Registro fotográfico de campo (demo)', imagen: 'assets/img/galeria/mariposa.jpg', categoria: 'Lepidoptera' },
    { id: 'g-2', titulo: 'Libélula en reposo', nota: 'Observación en humedal (demo)', imagen: 'assets/img/galeria/libelula.jpg', categoria: 'Odonata' },
    { id: 'g-3', titulo: 'Abeja polinizadora', nota: 'Interacción planta-insecto (demo)', imagen: 'assets/img/galeria/abeja.jpg', categoria: 'Hymenoptera' },
    { id: 'g-4', titulo: 'Escarabajo (vista dorsal)', nota: 'Detalle morfológico (demo)', imagen: 'assets/img/galeria/escarabajo-verde.jpg', categoria: 'Coleoptera' },
    { id: 'g-5', titulo: 'Detalle entomológico', nota: 'Macro de referencia (demo)', imagen: 'assets/img/galeria/mosca-detalle.jpg', categoria: 'Diptera' },
    { id: 'g-6', titulo: 'Mantis en follaje', nota: 'Comportamiento en entorno natural (demo)', imagen: 'assets/img/galeria/mantis.jpg', categoria: 'Mantodea' }
  ];

  function escaparHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function abrirModal(item) {
    var modal = document.getElementById('modalImagen');
    if (!modal) return;
    var img = document.getElementById('modalImagenImg');
    var titulo = document.getElementById('modalImagenTitulo');
    var meta = document.getElementById('modalImagenMeta');
    if (img) { img.src = item.imagen; img.alt = item.titulo || 'Imagen'; }
    if (titulo) titulo.textContent = item.titulo || '';
    if (meta) meta.textContent = (item.categoria ? item.categoria + ' · ' : '') + (item.nota || 'Demostración');
    modal.classList.add('activo');
    modal.setAttribute('aria-hidden', 'false');
  }

  function cerrarModal() {
    var modal = document.getElementById('modalImagen');
    if (!modal) return;
    modal.classList.remove('activo');
    modal.setAttribute('aria-hidden', 'true');
    var img = document.getElementById('modalImagenImg');
    if (img) img.removeAttribute('src');
  }

  function render() {
    var root = document.getElementById('galRoot');
    if (!root) return;
    var items = window.CEINZ_MOCK_GALERIA || [];
    var cards = items.map(function (g) {
      return '<button type="button" class="galeria-card" data-gal-id="' + escaparHtml(g.id) + '">' +
        '<img class="galeria-card-img" src="' + escaparHtml(g.imagen) + '" alt="' + escaparHtml(g.titulo) + '" loading="lazy">' +
        '<div class="galeria-card-body">' +
          '<div class="galeria-card-titulo">' + escaparHtml(g.titulo) + '</div>' +
          '<div class="galeria-card-meta">' + escaparHtml(g.categoria || '') + ' · Demostración</div>' +
        '</div>' +
      '</button>';
    }).join('');

    root.innerHTML =
      '<div class="materiales-toolbar">' +
        '<span class="etiqueta-demo">Contenido de demostración</span>' +
        '<span class="nota-ui" style="margin:0;">Fotografías de referencia (sin subida real en beta).</span>' +
      '</div>' +
      '<div class="galeria-grid">' + cards + '</div>' +
      '<p class="nota-ui">Galería visual de demostración. La carga/almacenamiento real (p. ej. Drive) está pendiente.</p>';

    root.querySelectorAll('[data-gal-id]').forEach(function (el) {
      el.addEventListener('click', function () {
        var id = el.getAttribute('data-gal-id');
        var item = items.filter(function (x) { return x.id === id; })[0];
        if (item) abrirModal(item);
      });
    });

    var modal = document.getElementById('modalImagen');
    if (modal && !modal._ceinzBound) {
      modal._ceinzBound = true;
      modal.addEventListener('click', function (e) {
        if (e.target === modal || e.target.closest('[data-modal-cerrar]')) cerrarModal();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') cerrarModal();
      });
    }
  }

  window.CEINZGaleriaUI = { init: render };
})();
