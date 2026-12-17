/**
 * Módulo Credenciales (carnets digitales) — demo frontend, sin persistencia.
 * Acciones CRUD/estado solo en memoria. QR es demostración visual (no verificación real).
 */
(function () {
  'use strict';

  window.CEINZ_MOCK_CREDENCIALES = window.CEINZ_MOCK_CREDENCIALES || [
    {
      id: 'cr-001', codigo: 'CEINZ-EDU-001', nombres: 'María Elena', apellidos: 'Quispe Huamán',
      area: 'Educación ambiental', cargo: 'Coordinadora', estado: 'activa',
      emision: '2025-03-01', vencimiento: '2026-12-31', foto: null, nota: ''
    },
    {
      id: 'cr-002', codigo: 'CEINZ-EDU-002', nombres: 'Jorge Luis', apellidos: 'Condori Mamani',
      area: 'Investigación', cargo: 'Asistente de campo', estado: 'activa',
      emision: '2025-06-15', vencimiento: '2026-06-15', foto: null, nota: ''
    },
    {
      id: 'cr-003', codigo: 'CEINZ-EDU-003', nombres: 'Ana Lucía', apellidos: 'Puma Ccahua',
      area: 'Divulgación', cargo: 'Diseñadora educativa', estado: 'suspendida',
      emision: '2024-01-10', vencimiento: '2025-12-31', foto: null, nota: 'Suspensión temporal (demo).'
    },
    {
      id: 'cr-004', codigo: 'CEINZ-EDU-004', nombres: 'Carlos Eduardo', apellidos: 'Huillca Torres',
      area: 'Entomología', cargo: 'Técnico de laboratorio', estado: 'vencida',
      emision: '2023-09-01', vencimiento: '2025-01-15', foto: null, nota: ''
    },
    {
      id: 'cr-005', codigo: 'CEINZ-EDU-005', nombres: 'Rosa María', apellidos: 'Sánchez Quispe',
      area: 'Gestión', cargo: 'Administración', estado: 'activa',
      emision: '2025-11-01', vencimiento: '2027-11-01', foto: null, nota: ''
    },
    {
      id: 'cr-006', codigo: 'CEINZ-EDU-006', nombres: 'Diego Fernando', apellidos: 'Zambrano Loayza',
      area: 'Educación ambiental', cargo: 'Facilitador', estado: 'activa',
      emision: '2026-01-20', vencimiento: '2026-08-20', foto: null, nota: ''
    }
  ];

  var estado = {
    q: '', area: 'todas', cargo: 'todos', estadoFiltro: 'todos',
    seleccionadoId: null,
    lado: 'anverso',
    modal: null, // null | 'nuevo' | 'editar' | 'confirm'
    confirmAccion: null, // 'suspender'|'reactivar'|'revocar'
    toast: null,
    _iniciado: false
  };
  var _enviando = false;

  function escaparHtml(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function formatearFecha(iso) {
    if (!iso) return '—';
    var p = String(iso).split('-');
    if (p.length !== 3) return escaparHtml(iso);
    return p[2] + '/' + p[1] + '/' + p[0];
  }
  function hoyIso() {
    var d = new Date(); var y = d.getFullYear(); var m = String(d.getMonth()+1).padStart(2,'0'); var day = String(d.getDate()).padStart(2,'0');
    return y + '-' + m + '-' + day;
  }
  function obtenerLista() { return (window.CEINZ_MOCK_CREDENCIALES || []).slice(); }
  function filtrar(items) {
    var q = (estado.q || '').trim().toLowerCase();
    return items.filter(function (c) {
      if (estado.area !== 'todas' && c.area !== estado.area) return false;
      if (estado.cargo !== 'todos' && c.cargo !== estado.cargo) return false;
      if (estado.estadoFiltro !== 'todos' && c.estado !== estado.estadoFiltro) return false;
      if (q) {
        var blob = [c.nombres, c.apellidos, c.codigo, c.area, c.cargo].join(' ').toLowerCase();
        if (blob.indexOf(q) < 0) return false;
      }
      return true;
    });
  }

  function encontrarPorId(id) {
    var list = obtenerLista();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function conteos(items) {
    var a = 0, v = 0, s = 0;
    items.forEach(function (c) {
      if (c.estado === 'activa') a++;
      else if (c.estado === 'vencida') v++;
      else if (c.estado === 'suspendida') s++;
    });
    return { activas: a, vencidas: v, suspendidas: s, total: items.length };
  }

  function estadoClase(est) {
    if (est === 'activa') return 'cred-estado cred-estado--activa';
    if (est === 'vencida') return 'cred-estado cred-estado--vencida';
    if (est === 'suspendida') return 'cred-estado cred-estado--suspendida';
    return 'cred-estado';
  }
  function estadoTexto(est) {
    if (est === 'activa') return 'Activa';
    if (est === 'vencida') return 'Vencida';
    if (est === 'suspendida') return 'Suspendida';
    return est || '—';
  }
  function iniciales(c) {
    var n = (c.nombres || '').trim().charAt(0);
    var a = (c.apellidos || '').trim().charAt(0);
    return (n + a).toUpperCase() || 'CE';
  }
  function siguienteCodigo() {
    var list = obtenerLista();
    var max = 0;
    list.forEach(function (c) {
      var m = String(c.codigo || '').match(/CEINZ-EDU-(\d+)/i);
      if (m) { var n = parseInt(m[1], 10); if (n > max) max = n; }
    });
    var next = max + 1;
    return 'CEINZ-EDU-' + String(next).padStart(3, '0');
  }
  function qrSvgDataUrl(text) {
    var str = String(text || 'CEINZ');
    var seed = 0;
    for (var i = 0; i < str.length; i++) seed = ((seed << 5) - seed) + str.charCodeAt(i);
    seed = Math.abs(seed);
    var size = 21;
    var cells = [];
    for (var y = 0; y < size; y++) {
      for (var x = 0; x < size; x++) {
        var inTL = x < 7 && y < 7;
        var inTR = x >= size - 7 && y < 7;
        var inBL = x < 7 && y >= size - 7;
        var isFinder = false;
        if (inTL && (x === 0 || x === 6 || y === 0 || y === 6 || (x >= 2 && x <= 4 && y >= 2 && y <= 4))) isFinder = true;
        if (inTR) {
          var tx = x - (size - 7);
          if (tx === 0 || tx === 6 || y === 0 || y === 6 || (tx >= 2 && tx <= 4 && y >= 2 && y <= 4)) isFinder = true;
        }
        if (inBL) {
          var by = y - (size - 7);
          if (x === 0 || x === 6 || by === 0 || by === 6 || (x >= 2 && x <= 4 && by >= 2 && by <= 4)) isFinder = true;
        }
        if (isFinder) { cells.push(1); continue; }
        var val = (seed + x * 31 + y * 17 + (x * y)) % 7;
        cells.push(val < 3 ? 1 : 0);
      }
    }
    var cellPx = 4;
    var m = 2;
    var w = (size + m * 2) * cellPx;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + w + '" shape-rendering="crispEdges">';
    svg += '<rect width="100%" height="100%" fill="#ffffff"/>';
    for (var i2 = 0; i2 < cells.length; i2++) {
      if (!cells[i2]) continue;
      var px = i2 % size;
      var py = Math.floor(i2 / size);
      var rx = (px + m) * cellPx;
      var ry = (py + m) * cellPx;
      svg += '<rect x="' + rx + '" y="' + ry + '" width="' + cellPx + '" height="' + cellPx + '" fill="#000000"/>';
    }
    svg += '</svg>';
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  }
  function renderTarjeta(c, lado) {
    var nombre = (c.nombres || '') + ' ' + (c.apellidos || '');
    var fotoHtml = c.foto
      ? '<img src="' + escaparHtml(c.foto) + '" alt="Foto de ' + escaparHtml(nombre) + '" class="cred-foto-img">'
      : '<span class="cred-foto-iniciales" aria-hidden="true">' + escaparHtml(iniciales(c)) + '</span>';
    var logoSrcClaro = 'assets/img/CEINZ.png';
    var logoSrcOscuro = 'assets/img/CEINZ_blanco.png';

    if (lado === 'reverso') {
      var qrSrc = qrSvgDataUrl(c.codigo || 'CEINZ');
      return (
        '<div class="cred-card cred-card--reverso">' +
          '<div class="cred-card-top">' +
            '<img class="cred-card-logo cred-card-logo--claro" src="' + logoSrcClaro + '" alt="CEINZ">' +
            '<img class="cred-card-logo cred-card-logo--oscuro" src="' + logoSrcOscuro + '" alt="">' +
            '<span class="cred-card-tipo">CEINZ Educación</span>' +
          '</div>' +
          '<div class="cred-reverso-body">' +
            '<div class="cred-qr-wrap"><img src="' + qrSrc + '" alt="Código QR demostración (no verificable) ' + escaparHtml(c.codigo) + '" class="cred-qr-img"></div>' +
            '<div class="cred-reverso-info">' +
              '<p class="cred-reverso-label">Código institucional</p>' +
              '<p class="cred-reverso-codigo">' + escaparHtml(c.codigo) + '</p>' +
              '<p class="cred-reverso-nota"><strong>Demostración:</strong> el QR es ilustrativo y no realiza verificación real.</p>' +
            '</div>' +
          '</div>' +
          '<div class="cred-card-foot"><span>Uso institucional · Documento demostrativo</span><span class="cred-card-foot-id">' + escaparHtml(c.codigo) + '</span></div>' +
        '</div>'
      );
    }

    return (
      '<div class="cred-card cred-card--anverso">' +
        '<div class="cred-card-top">' +
          '<img class="cred-card-logo cred-card-logo--claro" src="' + logoSrcClaro + '" alt="CEINZ">' +
          '<img class="cred-card-logo cred-card-logo--oscuro" src="' + logoSrcOscuro + '" alt="">' +
          '<span class="cred-card-tipo">Carnet institucional</span>' +
        '</div>' +
        '<div class="cred-card-main">' +
          '<div class="cred-foto">' + fotoHtml + '</div>' +
          '<div class="cred-datos">' +
            '<p class="cred-nombre">' + escaparHtml(nombre || '—') + '</p>' +
            '<p class="cred-codigo">' + escaparHtml(c.codigo || '—') + '</p>' +
            '<p class="cred-meta"><span class="cred-meta-label">Área</span> ' + escaparHtml(c.area || '—') + '</p>' +
            '<p class="cred-meta"><span class="cred-meta-label">Cargo</span> ' + escaparHtml(c.cargo || '—') + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="cred-card-fechas">' +
          '<span><strong>Emisión</strong> ' + formatearFecha(c.emision) + '</span>' +
          '<span><strong>Vence</strong> ' + formatearFecha(c.vencimiento) + '</span>' +
        '</div>' +
        '<div class="cred-card-foot"><span class="cred-card-foot-prog">CEINZ Educación · Demo</span><span class="' + estadoClase(c.estado) + '">' + estadoTexto(c.estado) + '</span></div>' +
      '</div>'
    );
  }
  function copiarTexto(txt) {
    if (!txt) return Promise.reject(new Error('Sin texto'));
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(txt);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try { document.execCommand('copy'); document.body.removeChild(ta); resolve(); }
      catch (e) { document.body.removeChild(ta); reject(e); }
    });
  }

  function abrirImpresion(c, lado) {
    var contenido = renderTarjeta(c, lado);
    var w = window.open('', '_blank');
    if (!w) { alert('Permite ventanas emergentes para imprimir/guardar como PDF.'); return; }
    var base = location.origin && location.pathname ? (location.origin + location.pathname.replace(/panel\.html.*$/,'')) : '';
    w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Carnet ' + escaparHtml(c.codigo) + '</title>');
    w.document.write('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>');
    w.document.write('<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap" rel="stylesheet">');
    w.document.write('<link rel="stylesheet" href="' + base + 'css/base.css">');
    w.document.write('<link rel="stylesheet" href="' + base + 'css/panel.css">');
    w.document.write('<style>body{display:flex;align-items:center;justify-content:center;min-height:100vh;padding:24px;background:#fff;} .cred-card{max-width:520px;width:100%;}</style></head><body>');
    w.document.write(contenido);
    w.document.write('<script>setTimeout(function(){window.print();},400);</script></body></html>');
    w.document.close();
  }
  function setToast(tipo, texto) { estado.toast = texto ? { tipo: tipo, texto: texto } : null; }

  function renderToast() {
    if (!estado.toast) return '';
    var cls = estado.toast.tipo === 'error' ? 'alerta alerta-error' : 'alerta alerta-ok';
    return '<div class="' + cls + ' cred-toast" role="status">' + escaparHtml(estado.toast.texto) + '</div>';
  }

  function renderModalHtml(sel) {
    if (!estado.modal) return '';
    if (estado.modal === 'confirm') {
      var labels = { suspender: 'Suspender credencial', reactivar: 'Reactivar credencial', revocar: 'Revocar credencial (marcar vencida)' };
      var desc = {
        suspender: 'La credencial quedará como suspendida (demo).',
        reactivar: 'La credencial volverá a estado activa (demo).',
        revocar: 'La credencial se marcará como vencida (demo).'
      };
      var accion = estado.confirmAccion || 'suspender';
      return '<div class="doc-modal-overlay" id="credModalOverlay" role="dialog" aria-modal="true" aria-labelledby="credModalTitle">' +
        '<div class="doc-modal doc-modal--sm">' +
          '<div class="doc-modal-header"><h3 class="doc-modal-title" id="credModalTitle">' + (labels[accion] || 'Confirmar') + '</h3>' +
          '<button type="button" class="doc-modal-close" id="credModalClose" aria-label="Cerrar">×</button></div>' +
          '<div class="doc-modal-body"><p class="doc-modal-texto">' + escaparHtml(desc[accion] || '¿Continuar?') + '</p>' +
          '<p class="nota-ui" style="margin-top:10px;">Acción solo en memoria (demo).</p></div>' +
          '<div class="doc-modal-actions"><button type="button" class="btn-secundario" id="credConfirmCancel">Cancelar</button>' +
          '<button type="button" class="btn-primario" id="credConfirmOk">' + (labels[accion] || 'Confirmar') + '</button></div>' +
        '</div></div>';
    }
    var esEditar = estado.modal === 'editar';
    var c = esEditar ? sel : null;
    var titulo = esEditar ? 'Editar integrante (demo)' : 'Nuevo integrante (demo)';
    var vNom = c ? c.nombres : '';
    var vApe = c ? c.apellidos : '';
    var vCod = c ? c.codigo : siguienteCodigo();
    var vArea = c ? c.area : '';
    var vCargo = c ? c.cargo : '';
    var vEmi = c ? c.emision : hoyIso();
    var vVen = c ? c.vencimiento : '';
    var vNota = c ? (c.nota || '') : '';
    return '<div class="doc-modal-overlay" id="credModalOverlay" role="dialog" aria-modal="true" aria-labelledby="credModalTitle">' +
      '<div class="doc-modal">' +
        '<div class="doc-modal-header"><h3 class="doc-modal-title" id="credModalTitle">' + escaparHtml(titulo) + '</h3>' +
        '<button type="button" class="doc-modal-close" id="credModalClose" aria-label="Cerrar">×</button></div>' +
        '<form id="credFormModal" novalidate>' +
          '<div class="doc-modal-body">' +
            '<p class="nota-ui" style="margin-top:0;">Campos obligatorios marcados con *. Los cambios existen solo en memoria.</p>' +
            '<div id="credFormMsg" class="alerta alerta-error oculto" role="alert"></div>' +
            '<div class="doc-form-row">' +
              '<label class="campo"><span>Nombres *</span><input id="credFnombres" type="text" maxlength="120" value="' + escaparHtml(vNom) + '" autocomplete="off"></label>' +
              '<label class="campo"><span>Apellidos *</span><input id="credFapellidos" type="text" maxlength="120" value="' + escaparHtml(vApe) + '" autocomplete="off"></label>' +
            '</div>' +
            '<label class="campo"><span>Código institucional *</span><input id="credFcodigo" type="text" maxlength="60" value="' + escaparHtml(vCod) + '" autocomplete="off"></label>' +
            '<div class="doc-form-row">' +
              '<label class="campo"><span>Área *</span><input id="credFarea" type="text" maxlength="120" value="' + escaparHtml(vArea) + '" placeholder="Ej. Educación ambiental"></label>' +
              '<label class="campo"><span>Cargo *</span><input id="credFcargo" type="text" maxlength="120" value="' + escaparHtml(vCargo) + '" placeholder="Ej. Coordinadora"></label>' +
            '</div>' +
            '<div class="doc-form-row">' +
              '<label class="campo"><span>Fecha emisión *</span><input id="credFemi" type="date" value="' + escaparHtml(vEmi) + '"></label>' +
              '<label class="campo"><span>Fecha vencimiento *</span><input id="credFven" type="date" value="' + escaparHtml(vVen) + '"></label>' +
            '</div>' +
            '<label class="campo"><span>Nota interna (demo)</span><input id="credFnota" type="text" maxlength="200" value="' + escaparHtml(vNota) + '" placeholder="Opcional"></label>' +
          '</div>' +
          '<div class="doc-modal-actions">' +
            '<button type="button" class="btn-secundario" id="credFormCancel">Cancelar</button>' +
            '<button type="submit" class="btn-primario" id="credFormSubmit">' + (esEditar ? 'Guardar cambios' : 'Crear integrante') + '</button>' +
          '</div>' +
        '</form>' +
      '</div></div>';
  }
  function renderRoot() {
    var root = document.getElementById('credRoot');
    if (!root) return;
    var all = obtenerLista();
    var areas = ['todas'].concat(Array.from(new Set(all.map(function (x) { return x.area; })).sort()));
    var cargos = ['todos'].concat(Array.from(new Set(all.map(function (x) { return x.cargo; })).sort()));
    var estadosList = ['todos', 'activa', 'vencida', 'suspendida'];
    var filtrados = filtrar(all);
    var k = conteos(all);

    if (!estado.seleccionadoId && filtrados.length) estado.seleccionadoId = filtrados[0].id;
    if (estado.seleccionadoId && !encontrarPorId(estado.seleccionadoId)) estado.seleccionadoId = filtrados.length ? filtrados[0].id : null;
    var sel = estado.seleccionadoId ? encontrarPorId(estado.seleccionadoId) : null;

    var listaHtml = filtrados.length ? filtrados.map(function (c) {
      var activo = estado.seleccionadoId === c.id;
      return '<button type="button" class="cred-list-item' + (activo ? ' cred-list-item--activa' : '') + '" data-cred-id="' + escaparHtml(c.id) + '">' +
        '<span class="cred-list-avatar">' + escaparHtml(iniciales(c)) + '</span>' +
        '<span class="cred-list-text"><span class="cred-list-nombre">' + escaparHtml(c.nombres + ' ' + c.apellidos) + '</span>' +
        '<span class="cred-list-meta">' + escaparHtml(c.codigo) + ' · ' + escaparHtml(c.area) + '</span></span>' +
        '<span class="' + estadoClase(c.estado) + '">' + estadoTexto(c.estado) + '</span>' +
      '</button>';
    }).join('') : '<div class="doc-vacio"><div class="doc-vacio-titulo">Sin resultados</div><div class="doc-vacio-texto">Ajusta la búsqueda o los filtros.</div></div>';

    var areaOpts = areas.map(function (a) {
      var val = a === 'todas' ? 'todas' : a;
      return '<option value="' + escaparHtml(val) + '"' + (estado.area === val ? ' selected' : '') + '>' + (a === 'todas' ? 'Todas las áreas' : escaparHtml(a)) + '</option>';
    }).join('');
    var cargoOpts = cargos.map(function (a) {
      var val = a === 'todos' ? 'todos' : a;
      return '<option value="' + escaparHtml(val) + '"' + (estado.cargo === val ? ' selected' : '') + '>' + (a === 'todos' ? 'Todos los cargos' : escaparHtml(a)) + '</option>';
    }).join('');
    var estOpts = estadosList.map(function (a) {
      var labels = { todos: 'Todos los estados', activa: 'Activas', vencida: 'Vencidas', suspendida: 'Suspendidas' };
      return '<option value="' + a + '"' + (estado.estadoFiltro === a ? ' selected' : '') + '>' + (labels[a] || a) + '</option>';
    }).join('');

    var accionesSel = '';
    if (sel) {
      var btnSusp = sel.estado === 'suspendida' ? '' : '<button type="button" class="btn-secundario btn-chico" id="credBtnSuspender">Suspender</button>';
      var btnReact = (sel.estado === 'activa') ? '' : '<button type="button" class="btn-secundario btn-chico" id="credBtnReactivar">Reactivar</button>';
      var btnRev = (sel.estado === 'vencida') ? '' : '<button type="button" class="btn-secundario btn-chico" id="credBtnRevocar">Revocar</button>';
      accionesSel = '<div class="cred-preview-actions cred-preview-actions--sec">' + btnSusp + btnReact + btnRev + '</div>';
    }

    var previewHtml = sel
      ? ('<div class="cred-preview-wrap">' + renderToast() +
          '<div class="cred-preview-tabs">' +
            '<button type="button" class="cred-tab' + (estado.lado === 'anverso' ? ' cred-tab--activa' : '') + '" data-cred-lado="anverso">Anverso</button>' +
            '<button type="button" class="cred-tab' + (estado.lado === 'reverso' ? ' cred-tab--activa' : '') + '" data-cred-lado="reverso">Reverso</button>' +
          '</div>' +
          '<div class="cred-card-stage" id="credCardStage">' + renderTarjeta(sel, estado.lado) + '</div>' +
          '<div class="cred-preview-actions">' +
            '<button type="button" class="btn-primario btn-chico" id="credBtnCopiar">Copiar código</button>' +
            '<button type="button" class="btn-secundario btn-chico" id="credBtnImprimir">Imprimir / PDF</button>' +
            '<button type="button" class="btn-secundario btn-chico" id="credBtnEditar">Editar integrante</button>' +
          '</div>' +
          accionesSel +
          '<p class="nota-ui" style="margin:12px 0 0;"><span class="etiqueta-demo">Demo</span> QR ilustrativo (no verificable). Estado, creación y edición solo en memoria.</p>' +
        '</div>')
      : '<div class="doc-vacio">' + renderToast() + '<div class="doc-vacio-titulo">Selecciona un integrante</div><div class="doc-vacio-texto">Elige una persona de la lista o crea un registro demo.</div></div>';

    root.innerHTML =
      '<div class="cred-kpis">' +
        '<div class="cred-kpi"><span class="cred-kpi-num">' + k.activas + '</span><span class="cred-kpi-label">Activas</span></div>' +
        '<div class="cred-kpi cred-kpi--warn"><span class="cred-kpi-num">' + k.vencidas + '</span><span class="cred-kpi-label">Vencidas</span></div>' +
        '<div class="cred-kpi cred-kpi--muted"><span class="cred-kpi-num">' + k.suspendidas + '</span><span class="cred-kpi-label">Suspendidas</span></div>' +
      '</div>' +
      '<div class="cred-toolbar">' +
        '<label class="campo campo-inline cred-buscar"><span>Buscar</span><input type="search" id="credBuscar" placeholder="Nombre, código, área…" value="' + escaparHtml(estado.q) + '"></label>' +
        '<label class="campo campo-inline cred-filtro"><span>Área</span><select id="credArea">' + areaOpts + '</select></label>' +
        '<label class="campo campo-inline cred-filtro"><span>Cargo</span><select id="credCargo">' + cargoOpts + '</select></label>' +
        '<label class="campo campo-inline cred-filtro"><span>Estado</span><select id="credEstado">' + estOpts + '</select></label>' +
        '<button type="button" class="btn-primario btn-chico cred-btn-nuevo" id="credBtnNuevo">Nuevo integrante</button>' +
      '</div>' +
      '<div class="cred-layout">' +
        '<div class="cred-panel-lista">' +
          '<p class="cred-panel-titulo">Integrantes <span class="cred-panel-count">' + filtrados.length + '</span></p>' +
          '<div class="cred-list">' + listaHtml + '</div>' +
        '</div>' +
        '<div class="cred-panel-preview">' +
          '<p class="cred-panel-titulo">Vista previa del carnet</p>' +
          previewHtml +
        '</div>' +
      '</div>' +
      renderModalHtml(sel);

    enlazarEventos(root, sel);
  }
  function enlazarEventos(root, sel) {
    var bq = document.getElementById('credBuscar');
    if (bq) bq.addEventListener('input', function () { estado.q = bq.value || ''; renderRoot(); var nb = document.getElementById('credBuscar'); if (nb) { nb.focus(); try { nb.setSelectionRange(nb.value.length, nb.value.length); } catch(e){} } });
    var ba = document.getElementById('credArea');
    if (ba) ba.addEventListener('change', function () { estado.area = ba.value; renderRoot(); });
    var bc = document.getElementById('credCargo');
    if (bc) bc.addEventListener('change', function () { estado.cargo = bc.value; renderRoot(); });
    var be = document.getElementById('credEstado');
    if (be) be.addEventListener('change', function () { estado.estadoFiltro = be.value; renderRoot(); });

    var btnNuevo = document.getElementById('credBtnNuevo');
    if (btnNuevo) btnNuevo.addEventListener('click', function () { estado.modal = 'nuevo'; estado.toast = null; renderRoot(); setTimeout(function(){var el=document.getElementById('credFnombres'); if(el) el.focus();},50); });

    root.querySelectorAll('[data-cred-id]').forEach(function (btn) {
      btn.addEventListener('click', function () { estado.seleccionadoId = btn.getAttribute('data-cred-id'); estado.lado = 'anverso'; renderRoot(); });
    });
    root.querySelectorAll('[data-cred-lado]').forEach(function (btn) {
      btn.addEventListener('click', function () { estado.lado = btn.getAttribute('data-cred-lado'); renderRoot(); });
    });
    var btnCop = document.getElementById('credBtnCopiar');
    if (btnCop && sel) btnCop.addEventListener('click', function () {
      copiarTexto(sel.codigo).then(function () {
        btnCop.textContent = '¡Copiado!'; setTimeout(function () { btnCop.textContent = 'Copiar código'; }, 1500);
      }).catch(function () { alert('No se pudo copiar el código.'); });
    });
    var btnImp = document.getElementById('credBtnImprimir');
    if (btnImp && sel) btnImp.addEventListener('click', function () { abrirImpresion(sel, estado.lado); });
    var btnEdit = document.getElementById('credBtnEditar');
    if (btnEdit && sel) btnEdit.addEventListener('click', function () { estado.modal = 'editar'; estado.toast = null; renderRoot(); setTimeout(function(){var el=document.getElementById('credFnombres'); if(el) el.focus();},50); });
    var btnSusp = document.getElementById('credBtnSuspender');
    if (btnSusp && sel) btnSusp.addEventListener('click', function () { estado.modal = 'confirm'; estado.confirmAccion = 'suspender'; renderRoot(); });
    var btnReact = document.getElementById('credBtnReactivar');
    if (btnReact && sel) btnReact.addEventListener('click', function () { estado.modal = 'confirm'; estado.confirmAccion = 'reactivar'; renderRoot(); });
    var btnRev = document.getElementById('credBtnRevocar');
    if (btnRev && sel) btnRev.addEventListener('click', function () { estado.modal = 'confirm'; estado.confirmAccion = 'revocar'; renderRoot(); });

    enlazarModalEvents(root, sel);
  }

  function enlazarModalEvents(root, sel) {
    var overlay = document.getElementById('credModalOverlay');
    if (!overlay) return;
    var closeBtn = document.getElementById('credModalClose');
    if (closeBtn) closeBtn.addEventListener('click', cerrarModal);
    overlay.addEventListener('click', function (ev) { if (ev.target === overlay) cerrarModal(); });

    if (estado.modal === 'confirm') {
      var cCancel = document.getElementById('credConfirmCancel');
      if (cCancel) cCancel.addEventListener('click', cerrarModal);
      var cOk = document.getElementById('credConfirmOk');
      if (cOk) cOk.addEventListener('click', function () { ejecutarConfirm(sel); });
      return;
    }
    var fCancel = document.getElementById('credFormCancel');
    if (fCancel) fCancel.addEventListener('click', cerrarModal);
    var form = document.getElementById('credFormModal');
    if (form) form.addEventListener('submit', function (ev) { ev.preventDefault(); manejarSubmitForm(sel); });
  }
  function cerrarModal() {
    if (_enviando) return;
    estado.modal = null;
    estado.confirmAccion = null;
    renderRoot();
  }

  function ejecutarConfirm(sel) {
    if (!sel || _enviando) return;
    _enviando = true;
    var acc = estado.confirmAccion;
    if (acc === 'suspender') sel.estado = 'suspendida';
    else if (acc === 'reactivar') sel.estado = 'activa';
    else if (acc === 'revocar') sel.estado = 'vencida';
    setToast('ok', 'Estado actualizado (demo, solo en memoria).');
    estado.modal = null;
    estado.confirmAccion = null;
    _enviando = false;
    renderRoot();
  }

  function manejarSubmitForm(sel) {
    if (_enviando) return;
    var msg = document.getElementById('credFormMsg');
    function showErr(t) { if (msg) { msg.textContent = t; msg.classList.remove('oculto'); } }
    if (msg) { msg.textContent = ''; msg.classList.add('oculto'); }
    var nombres = String(document.getElementById('credFnombres').value || '').trim();
    var apellidos = String(document.getElementById('credFapellidos').value || '').trim();
    var codigo = String(document.getElementById('credFcodigo').value || '').trim();
    var area = String(document.getElementById('credFarea').value || '').trim();
    var cargo = String(document.getElementById('credFcargo').value || '').trim();
    var emision = String(document.getElementById('credFemi').value || '').trim();
    var vencimiento = String(document.getElementById('credFven').value || '').trim();
    var nota = String(document.getElementById('credFnota').value || '').trim();
    if (!nombres || !apellidos || !codigo || !area || !cargo || !emision || !vencimiento) {
      showErr('Completa todos los campos obligatorios.');
      return;
    }
    if (vencimiento < emision) {
      showErr('La fecha de vencimiento no puede ser anterior a la emisión.');
      return;
    }
    // Evitar duplicado de código (excepto al editar el mismo registro)
    var dup = obtenerLista().some(function (x) {
      if (estado.modal === 'editar' && sel && x.id === sel.id) return false;
      return x.codigo.toLowerCase() === codigo.toLowerCase();
    });
    if (dup) { showErr('Ya existe un integrante con ese código.'); return; }

    _enviando = true;
    var btn = document.getElementById('credFormSubmit');
    if (btn) { btn.disabled = true; btn.textContent = 'Guardando…'; }

    if (estado.modal === 'editar' && sel) {
      sel.nombres = nombres; sel.apellidos = apellidos; sel.codigo = codigo;
      sel.area = area; sel.cargo = cargo; sel.emision = emision; sel.vencimiento = vencimiento; sel.nota = nota;
      setToast('ok', 'Cambios guardados (demo, solo en memoria).');
    } else {
      var nuevo = {
        id: 'cr-' + Date.now().toString(36).slice(-6), nombres: nombres, apellidos: apellidos, codigo: codigo,
        area: area, cargo: cargo, estado: 'activa', emision: emision, vencimiento: vencimiento, foto: null, nota: nota
      };
      window.CEINZ_MOCK_CREDENCIALES = window.CEINZ_MOCK_CREDENCIALES || [];
      window.CEINZ_MOCK_CREDENCIALES.unshift(nuevo);
      estado.seleccionadoId = nuevo.id;
      setToast('ok', 'Integrante creado (demo, solo en memoria).');
    }
    estado.modal = null;
    _enviando = false;
    renderRoot();
  }

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && estado.modal && !_enviando) cerrarModal();
  });

  window.CEINZCredencialesUI = {
    init: function () {
      if (!estado._iniciado) {
        estado.q = ''; estado.area = 'todas'; estado.cargo = 'todos'; estado.estadoFiltro = 'todos';
        estado.seleccionadoId = null; estado.lado = 'anverso'; estado.modal = null; estado.confirmAccion = null; estado.toast = null;
        estado._iniciado = true;
      }
      renderRoot();
    }
  };
})();
