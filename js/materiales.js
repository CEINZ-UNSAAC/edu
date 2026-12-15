/**
 * Módulo UI Materiales educativos (sin operaciones reales contra backend).
 * - Datos simulados (mock) mientras no exista contrato/acciones en Apps Script.
 * - Mantiene separada la fuente de datos: window.CEINZ_MOCK_MATERIALES o futuro adaptador.
 */
(function () {
  'use strict';

  /** Mock inicial: reemplazar cuando el backend defina acciones (ej. materiales.list/create/update). */
  window.CEINZ_MOCK_MATERIALES = window.CEINZ_MOCK_MATERIALES || [
    {
      id: 'm-ej-1',
      titulo: 'Guía de observación de insectos en campo',
      tipo: 'Guía',
      importancia: 'Alta',
      estado: 'Publicado',
      descripcion: 'Material demostrativo para actividades de observación y registro entomológico en entorno educativo.',
      actualizado: '2026-04-10'
    },
    {
      id: 'm-ej-2',
      titulo: 'Introducción a la biodiversidad de insectos',
      tipo: 'Diapositivas',
      importancia: 'Alta',
      estado: 'Publicado',
      descripcion: 'Presentación base (demo) para sesiones introductorias sobre diversidad y roles ecológicos.',
      actualizado: '2026-04-08'
    },
    {
      id: 'm-ej-3',
      titulo: 'Ficha de registro morfológico',
      tipo: 'Ficha de trabajo',
      importancia: 'Media',
      estado: 'Borrador',
      descripcion: 'Plantilla de apoyo para identificar partes y características de insectos (demostración).',
      actualizado: '2026-04-02'
    }
  ];

  var estado = {
    items: [],
    filtro: '',
    seleccionadoId: null,
    modo: 'lista', // lista | ver | editar | crear
    mensaje: null // { tipo: 'ok'|'error', texto: string }
  };

  function obtenerMock() {
    return (window.CEINZ_MOCK_MATERIALES || []).slice();
  }

  function cargarDatos() {
    // Futuro: si materialesDataMode === 'real', llamar window.CEINZApi.llamar('materiales.list', ...)
    estado.items = obtenerMock();
  }

  function aplicarFiltro(items) {
    var q = (estado.filtro || '').trim().toLowerCase();
    if (!q) return items;
    return items.filter(function (m) {
      return [m.titulo, m.tipo, m.importancia, m.estado].some(function (v) {
        return String(v || '').toLowerCase().indexOf(q) >= 0;
      });
    });
  }

  function escaparHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function setMensaje(tipo, texto) {
    estado.mensaje = texto ? { tipo: tipo, texto: texto } : null;
    render();
  }

  function renderMensaje() {
    if (!estado.mensaje) return '';
    var cls = estado.mensaje.tipo === 'error' ? 'alerta alerta-error' : 'alerta alerta-ok';
    return '<div class="' + cls + '" role="status">' + escaparHtml(estado.mensaje.texto) + '</div>';
  }

  function renderLista() {
    cargarDatos();
    var items = aplicarFiltro(estado.items);
    var filas = '';
    if (items.length === 0) {
      filas = '<tr><td colspan="5" class="tabla-vacia">No hay materiales que coincidan (o lista vacía). Datos de ejemplo en modo mock.</td></tr>';
    } else {
      filas = items.map(function (m) {
        return '<tr>' +
          '<td><button type="button" class="enlace-tabla" data-accion="ver" data-id="' + escaparHtml(m.id) + '">' + escaparHtml(m.titulo) + '</button></td>' +
          '<td>' + escaparHtml(m.tipo) + '</td>' +
          '<td>' + escaparHtml(m.importancia) + '</td>' +
          '<td>' + escaparHtml(m.estado) + '</td>' +
          '<td><button type="button" class="btn-secundario btn-chico" data-accion="editar" data-id="' + escaparHtml(m.id) + '">Editar</button></td>' +
          '</tr>';
      }).join('');
    }

    return (
      '<div class="materiales-toolbar">' +
        '<label class="campo campo-inline materiales-buscar"><span>Buscar</span>' +
          '<input type="search" id="matBuscar" placeholder="Título, tipo, importancia, estado…" value="' + escaparHtml(estado.filtro) + '">' +
        '</label>' +
        '<button class="btn-primario" type="button" id="matNuevo">Nuevo material</button>' +
      '</div>' +
      renderMensaje() +
      '<div class="tabla-envoltorio">' +
        '<table class="tabla">' +
          '<thead><tr><th>Título</th><th>Tipo</th><th>Importancia</th><th>Estado</th><th>Acciones</th></tr></thead>' +
          '<tbody>' + filas + '</tbody>' +
        '</table>' +
      '</div>' +
      '<p class="nota-ui"><span class="etiqueta-demo">Demostración</span> Datos simulados. No se envían solicitudes al backend ni se guarda información.</p>'
    );
  }

  function encontrar(id) {
    cargarDatos();
    for (var i = 0; i < estado.items.length; i++) {
      if (estado.items[i].id === id) return estado.items[i];
    }
    return null;
  }

  function renderVer(id) {
    var m = encontrar(id);
    if (!m) {
      estado.modo = 'lista';
      estado.seleccionadoId = null;
      return renderLista();
    }
    return (
      '<div class="materiales-toolbar">' +
        '<button class="btn-secundario btn-chico" type="button" id="matVolver">← Volver al listado</button>' +
        '<button class="btn-primario" type="button" id="matEditarDesdeVer" data-id="' + escaparHtml(m.id) + '">Editar</button>' +
      '</div>' +
      renderMensaje() +
      '<div class="panel-detalle">' +
        '<h2 class="panel-detalle-titulo">' + escaparHtml(m.titulo) + '</h2>' +
        '<dl class="detalle-lista">' +
          '<dt>Tipo</dt><dd>' + escaparHtml(m.tipo) + '</dd>' +
          '<dt>Importancia</dt><dd>' + escaparHtml(m.importancia) + '</dd>' +
          '<dt>Estado</dt><dd>' + escaparHtml(m.estado) + '</dd>' +
          '<dt>Actualizado</dt><dd>' + escaparHtml(m.actualizado || '—') + '</dd>' +
          '<dt>Descripción</dt><dd>' + escaparHtml(m.descripcion || '—') + '</dd>' +
        '</dl>' +
      '</div>' +
      '<p class="nota-ui">Vista de solo lectura (mock). Las acciones reales se habilitarán con el contrato del backend.</p>'
    );
  }

  function renderFormulario(m, esCrear) {
    var titulo = esCrear ? 'Nuevo material (mock)' : 'Editar material (mock)';
    var v = m || { titulo: '', tipo: '', importancia: 'Media', estado: 'Borrador', descripcion: '' };
    return (
      '<div class="materiales-toolbar">' +
        '<button class="btn-secundario btn-chico" type="button" id="matVolver">← Cancelar</button>' +
      '</div>' +
      renderMensaje() +
      '<form class="form-panel" id="formMaterial" novalidate>' +
        '<h2 class="panel-detalle-titulo">' + escaparHtml(titulo) + '</h2>' +
        '<p class="nota-ui">Los cambios no se guardan en el servidor (solo simulación en memoria no persistente).</p>' +
        '<label class="campo"><span>Título</span><input name="titulo" type="text" required maxlength="200" value="' + escaparHtml(v.titulo) + '" placeholder="Nombre del material"></label>' +
        '<label class="campo"><span>Tipo</span><input name="tipo" type="text" maxlength="120" value="' + escaparHtml(v.tipo) + '" placeholder="Ej. Guía, video, ficha…"></label>' +
        '<label class="campo"><span>Importancia</span>' +
          '<select name="importancia">' +
            ['Baja', 'Media', 'Alta'].map(function (opt) {
              var sel = v.importancia === opt ? ' selected' : '';
              return '<option value="' + opt + '"' + sel + '>' + opt + '</option>';
            }).join('') +
          '</select>' +
        '</label>' +
        '<label class="campo"><span>Estado</span>' +
          '<select name="estado">' +
            ['Borrador', 'Publicado', 'Archivado'].map(function (opt) {
              var sel = v.estado === opt ? ' selected' : '';
              return '<option value="' + opt + '"' + sel + '>' + opt + '</option>';
            }).join('') +
          '</select>' +
        '</label>' +
        '<label class="campo"><span>Descripción</span><textarea name="descripcion" rows="4" maxlength="2000" placeholder="Notas breves…">' + escaparHtml(v.descripcion || '') + '</textarea></label>' +
        '<div class="form-acciones">' +
          '<button class="btn-primario" type="submit">' + (esCrear ? 'Guardar (simulado)' : 'Guardar cambios (simulado)') + '</button>' +
          '<button class="btn-secundario" type="button" id="matCancelarForm">Cancelar</button>' +
        '</div>' +
      '</form>'
    );
  }

  function render() {
    var root = document.getElementById('matRoot');
    if (!root) return;

    if (estado.modo === 'ver' && estado.seleccionadoId) {
      root.innerHTML = renderVer(estado.seleccionadoId);
    } else if (estado.modo === 'crear') {
      root.innerHTML = renderFormulario(null, true);
    } else if (estado.modo === 'editar' && estado.seleccionadoId) {
      var m = encontrar(estado.seleccionadoId);
      root.innerHTML = renderFormulario(m || null, false);
    } else {
      estado.modo = 'lista';
      estado.seleccionadoId = null;
      root.innerHTML = renderLista();
    }

    enlazarEventos(root);
  }

  function enlazarEventos(root) {
    var buscar = document.getElementById('matBuscar');
    if (buscar) {
      buscar.addEventListener('input', function () {
        estado.filtro = buscar.value || '';
        render();
        var nb = document.getElementById('matBuscar');
        if (nb) {
          nb.focus();
          try { nb.setSelectionRange(nb.value.length, nb.value.length); } catch (e) { /* */ }
        }
      });
    }

    var btnNuevo = document.getElementById('matNuevo');
    if (btnNuevo) {
      btnNuevo.addEventListener('click', function () {
        estado.mensaje = null;
        estado.modo = 'crear';
        estado.seleccionadoId = null;
        render();
      });
    }

    var btnVolver = document.getElementById('matVolver');
    if (btnVolver) {
      btnVolver.addEventListener('click', function () {
        estado.mensaje = null;
        estado.modo = 'lista';
        estado.seleccionadoId = null;
        render();
      });
    }

    var btnCancelarForm = document.getElementById('matCancelarForm');
    if (btnCancelarForm) {
      btnCancelarForm.addEventListener('click', function () {
        estado.mensaje = null;
        estado.modo = 'lista';
        estado.seleccionadoId = null;
        render();
      });
    }

    root.querySelectorAll('[data-accion="ver"]').forEach(function (el) {
      el.addEventListener('click', function () {
        estado.mensaje = null;
        estado.seleccionadoId = el.getAttribute('data-id');
        estado.modo = 'ver';
        render();
      });
    });

    root.querySelectorAll('[data-accion="editar"]').forEach(function (el) {
      el.addEventListener('click', function () {
        estado.mensaje = null;
        estado.seleccionadoId = el.getAttribute('data-id');
        estado.modo = 'editar';
        render();
      });
    });

    var btnEditarDesdeVer = document.getElementById('matEditarDesdeVer');
    if (btnEditarDesdeVer) {
      btnEditarDesdeVer.addEventListener('click', function () {
        estado.mensaje = null;
        estado.seleccionadoId = btnEditarDesdeVer.getAttribute('data-id');
        estado.modo = 'editar';
        render();
      });
    }

    var form = document.getElementById('formMaterial');
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var fd = new FormData(form);
        var titulo = String(fd.get('titulo') || '').trim();
        if (!titulo) {
          setMensaje('error', 'El título es obligatorio (validación local).');
          return;
        }
        // Sin persistencia: solo feedback en UI.
        setMensaje('ok', 'Simulación: los datos no se guardaron (no hay acciones de Materiales en el backend todavía).');
        estado.modo = 'lista';
        estado.seleccionadoId = null;
        render();
      });
    }
  }

  window.CEINZMaterialesUI = {
    init: function () {
      estado.filtro = '';
      estado.modo = 'lista';
      estado.seleccionadoId = null;
      estado.mensaje = null;
      render();
    }
  };
})();
