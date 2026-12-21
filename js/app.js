(function () {
  'use strict';

  var STORAGE_KEY = 'ceinz_tema';

  function aplicarTema(tema) {
    var t = tema === 'oscuro' ? 'oscuro' : 'claro';
    document.documentElement.setAttribute('data-tema', t);
    try { localStorage.setItem(STORAGE_KEY, t); } catch (e) {}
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
    } catch (e) {}
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'oscuro';
    return 'claro';
  }

  function contar(arr) {
    if (!Array.isArray(arr)) return 0;
    return arr.filter(function (x) { return x && !x.archivado; }).length;
  }

  function actualizarContadores() {
    var counts = {
      countMateriales: contar(window.CEINZ_MATERIALES),
      countDocumentos: contar(window.CEINZ_DOCUMENTOS),
      countEnlaces: Number(window.__CEINZ_ENLACES_COUNT__ || 0),
      countGaleria: Number(window.__CEINZ_GALERIA_COUNT__ || 0),
      countCatalogo: Number(window.__CEINZ_CATALOGO_COUNT__ || 0),
      countCredenciales: Number(window.__CEINZ_CREDENCIALES_COUNT__ || 0)
    };
    Object.keys(counts).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = String(counts[id]);
    });
  }

  function mostrarSeccion(id) {
    var paneles = document.querySelectorAll('[data-seccion-panel]');
    paneles.forEach(function (el) {
      el.classList.toggle('oculto', el.getAttribute('data-seccion-panel') !== id);
    });
    document.querySelectorAll('.nav-item[data-seccion]').forEach(function (btn) {
      btn.classList.toggle('activo', btn.getAttribute('data-seccion') === id);
    });

    if (id === 'materiales' && window.CEINZMaterialesUI && window.CEINZMaterialesUI.init) window.CEINZMaterialesUI.init();
    if (id === 'documentos' && window.CEINZDocumentosUI && window.CEINZDocumentosUI.init) window.CEINZDocumentosUI.init();
    if (id === 'enlaces' && window.CEINZEnlacesUI && window.CEINZEnlacesUI.init) window.CEINZEnlacesUI.init();
    if (id === 'galeria' && window.CEINZGaleriaUI && window.CEINZGaleriaUI.init) window.CEINZGaleriaUI.init();
    if (id === 'catalogo' && window.CEINZCatalogoUI && window.CEINZCatalogoUI.init) window.CEINZCatalogoUI.init();
    if (id === 'credenciales' && window.CEINZCredencialesUI && window.CEINZCredencialesUI.init) window.CEINZCredencialesUI.init();

    if (id === 'inicio') actualizarContadores();
  }

  function probarApi() {
    var out = document.getElementById('apiPingEstado');
    var hero = document.getElementById('heroApiEstado');
    if (out) out.textContent = 'probando...';
    if (!window.CEINZApi || !window.CEINZApi.llamar) {
      if (out) out.textContent = 'adaptador no disponible';
      return;
    }
    window.CEINZApi.llamar('core.ping').then(function (resp) {
      var ok = resp && resp.ok;
      var msg = ok ? 'conectada (core.ping OK)' : ('respuesta: ' + ((resp && resp.error && resp.error.message) || 'sin ok'));
      if (out) out.textContent = msg;
      if (hero) hero.textContent = ok ? 'API: conectada' : 'API: error';
    }).catch(function (err) {
      var msg = 'error: ' + (err && err.message ? err.message : String(err));
      if (out) out.textContent = msg;
      if (hero) hero.textContent = 'API: sin conexión';
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    aplicarTema(temaInicial());

    var btnTema = document.getElementById('btnTema');
    if (btnTema) btnTema.addEventListener('click', function () {
      var actual = document.documentElement.getAttribute('data-tema') === 'oscuro' ? 'oscuro' : 'claro';
      aplicarTema(actual === 'oscuro' ? 'claro' : 'oscuro');
    });

    document.querySelectorAll('.nav-item[data-seccion]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-seccion');
        if (id) mostrarSeccion(id);
      });
    });

    var btnPing = document.getElementById('btnProbarApi');
    if (btnPing) btnPing.addEventListener('click', probarApi);

    var btnDiag = document.getElementById('btnDiag');
    if (btnDiag) btnDiag.addEventListener('click', function () {
      var out = document.getElementById('diagEstado');
      if (!out) return;
      out.style.display = 'block';
      out.textContent = 'consultando...';
      window.CEINZApi.llamar('diag.status').then(function (r) {
        if (!r || !r.ok) { out.textContent = 'error: ' + ((r && r.error && r.error.message) || 'sin respuesta'); return; }
        var d = r.data || {};
        var tablas = Object.keys(d.sheets || {}).map(function (k) { return k + '=' + (d.sheets[k] ? 'OK' : 'FALTA'); }).join(', ');
        out.textContent = 'Tablas: ' + tablas + ' · root=' + (d.rootConfigured ? 'OK' : 'FALTA') + '. ' + (d.hint || '');
      }).catch(function (e) {
        out.textContent = 'error de red: ' + (e && e.message ? e.message : String(e));
      });
    });

    mostrarSeccion('inicio');
    actualizarContadores();
  });
})();
