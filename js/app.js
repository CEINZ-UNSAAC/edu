(function () {
  'use strict';

  var STORAGE_KEY = 'ceinz_tema';

  function aplicarTema(tema) {
    var t = tema === 'oscuro' ? 'oscuro' : 'claro';
    document.documentElement.setAttribute('data-tema', t);
    try {
      localStorage.setItem(STORAGE_KEY, t);
    } catch (e) {
      /* ignore */
    }
    var btn = document.getElementById('btnTema');
    if (btn) {
      btn.textContent = t === 'oscuro' ? 'Modo claro' : 'Modo oscuro';
      btn.setAttribute('aria-pressed', t === 'oscuro' ? 'true' : 'false');
    }
  }

  function temaInicial() {
    try {
      var guardado = localStorage.getItem(STORAGE_KEY);
      if (guardado === 'claro' || guardado === 'oscuro') return guardado;
    } catch (e) {
      /* ignore */
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'oscuro';
    }
    return 'claro';
  }

  function mostrarSeccion(id) {
    var paneles = document.querySelectorAll('[data-seccion-panel]');
    paneles.forEach(function (el) {
      var es = el.getAttribute('data-seccion-panel') === id;
      el.classList.toggle('oculto', !es);
    });

    var botones = document.querySelectorAll('.nav-item[data-seccion]');
    botones.forEach(function (btn) {
      btn.classList.toggle('activo', btn.getAttribute('data-seccion') === id);
    });

    if (id === 'materiales' && window.CEINZMaterialesUI && typeof window.CEINZMaterialesUI.init === 'function') {
      window.CEINZMaterialesUI.init();
    }
    if (id === 'documentos' && window.CEINZDocumentosUI && typeof window.CEINZDocumentosUI.init === 'function') {
      window.CEINZDocumentosUI.init();
    }
    if (id === 'enlaces' && window.CEINZEnlacesUI && typeof window.CEINZEnlacesUI.init === 'function') {
      window.CEINZEnlacesUI.init();
    }
    if (id === 'galeria' && window.CEINZGaleriaUI && typeof window.CEINZGaleriaUI.init === 'function') {
      window.CEINZGaleriaUI.init();
    }
    if (id === 'catalogo' && window.CEINZCatalogoUI && typeof window.CEINZCatalogoUI.init === 'function') {
      window.CEINZCatalogoUI.init();
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    aplicarTema(temaInicial());

    var btnTema = document.getElementById('btnTema');
    if (btnTema) {
      btnTema.addEventListener('click', function () {
        var actual = document.documentElement.getAttribute('data-tema') === 'oscuro' ? 'oscuro' : 'claro';
        aplicarTema(actual === 'oscuro' ? 'claro' : 'oscuro');
      });
    }

    var btnCerrar = document.getElementById('btnCerrarSesion');
    if (btnCerrar && window.CEINZDemoAuth) {
      btnCerrar.addEventListener('click', function () {
        window.CEINZDemoAuth.logout();
      });
    }

    var botones = document.querySelectorAll('.nav-item[data-seccion]');
    botones.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-seccion');
        if (id) mostrarSeccion(id);
      });
    });

    // Solo en panel (existe nav) se muestra sección por defecto
    if (document.querySelector('[data-seccion-panel]')) {
      mostrarSeccion('inicio');
    }
  });
})();
