/**
 * Módulo Materiales educativos — v0.2 (demo, solo frontend, en memoria).
 * Sin persistencia, sin backend, sin subida real de archivos.
 */
(function () {
  'use strict';

  window.CEINZ_MOCK_MATERIALES = window.CEINZ_MOCK_MATERIALES || [
    {
      id: 'm-ej-1',
      titulo: 'Guía de observación de insectos en campo',
      descripcion: 'Material demostrativo para actividades de observación y registro entomológico en entorno educativo.',
      categoria: 'Guías',
      tipoRecurso: 'PDF',
      autor: 'Equipo CEINZ',
      fechaPublicacion: '2026-04-10',
      etiquetas: ['campo', 'observación', 'educación'],
      referencia: 'guia-observacion-campo.pdf (demo)',
      importancia: 'Alta',
      estado: 'Publicado',
      archivado: false
    },
    {
      id: 'm-ej-2',
      titulo: 'Introducción a la biodiversidad de insectos',
      descripcion: 'Presentación base (demo) para sesiones introductorias sobre diversidad y roles ecológicos.',
      categoria: 'Presentaciones',
      tipoRecurso: 'PPTX',
      autor: 'Área educativa',
      fechaPublicacion: '2026-04-08',
      etiquetas: ['biodiversidad', 'insectos'],
      referencia: 'intro-biodiversidad.pptx (demo)',
      importancia: 'Alta',
      estado: 'Publicado',
      archivado: false
    },
    {
      id: 'm-ej-3',
      titulo: 'Ficha de registro morfológico',
      descripcion: 'Plantilla de apoyo para identificar partes y características de insectos (demostración).',
      categoria: 'Plantillas',
      tipoRecurso: 'DOCX',
      autor: 'Área educativa',
      fechaPublicacion: '2026-04-02',
      etiquetas: ['ficha', 'morfología'],
      referencia: 'ficha-morfologica.docx (demo)',
      importancia: 'Media',
      estado: 'Borrador',
      archivado: false
    }
  ];

  var estado = {
    q: '',
    categoria: 'todas',
    tipoRecurso: 'todos',
    orden: 'fechaDesc',
    mostrarArchivados: false,
    modal: null,
    editId: null,
    archivarId: null,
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
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }
  function setToast(tipo, texto) {
    estado.toast = texto ? { tipo: tipo, texto: texto } : null;
  }
  function obtenerLista() {
    return (window.CEINZ_MOCK_MATERIALES || []).slice();
  }
  function filtrar(items) {
    var q = (estado.q || '').trim().toLowerCase();
    return items.filter(function (m) {
      if (estado.mostrarArchivados) {
        if (!m.archivado) return false;
      } else {
        if (m.archivado) return false;
      }
      if (estado.categoria !== 'todas' && m.categoria !== estado.categoria) return false;
      if (estado.tipoRecurso !== 'todos' && m.tipoRecurso !== estado.tipoRecurso) return false;
      if (q) {
        var blob = [m.titulo, m.descripcion, m.categoria, m.tipoRecurso, m.autor, (m.etiquetas || []).join(' ')].join(' ').toLowerCase();
        if (blob.indexOf(q) < 0) return false;
      }
      return true;
    });
  }

  function ordenar(items) {
    var arr = items.slice();
    if (estado.orden === 'nombre') {
      arr.sort(function (a, b) {
        return String(a.titulo || '').localeCompare(String(b.titulo || ''), 'es');
      });
    } else if (estado.orden === 'fechaAsc') {
      arr.sort(function (a, b) {
        return String(a.fechaPublicacion || '').localeCompare(String(b.fechaPublicacion || ''));
      });
    } else {
      arr.sort(function (a, b) {
        return String(b.fechaPublicacion || '').localeCompare(String(a.fechaPublicacion || ''));
      });
    }
    return arr;
  }

  function encontrarPorId(id) {
    var list = obtenerLista();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function catsUnicas(items) {
    var set = {};
    items.forEach(function (m) {
      if (m.categoria) set[m.categoria] = true;
    });
    return Object.keys(set).sort();
  }

  function tiposUnicos(items) {
    var set = {};
    items.forEach(function (m) {
      if (m.tipoRecurso) set[m.tipoRecurso] = true;
    });
    return Object.keys(set).sort();
  }
  function renderToast() {
    if (!estado.toast) return '';
    var cls = estado.toast.tipo === 'error' ? 'alerta alerta-error' : 'alerta alerta-ok';
    return '<div class="' + cls + ' mat-toast-inline" role="status">' + escaparHtml(estado.toast.texto) + '</div>';
  }
  function renderLista() {
    var root = document.getElementById('matRoot');
    if (!root) return;
    var all = obtenerLista();
    var items = ordenar(filtrar(all));
    var cats = catsUnicas(all);
    var tipos = tiposUnicos(all);

    var catOpts = '<option value="todas"' + (estado.categoria === 'todas' ? ' selected' : '') + '>Todas las categorías</option>' +
      cats.map(function (c) {
        return '<option value="' + escaparHtml(c) + '"' + (estado.categoria === c ? ' selected' : '') + '>' + escaparHtml(c) + '</option>';
      }).join('');
    var tipoOpts = '<option value="todos"' + (estado.tipoRecurso === 'todos' ? ' selected' : '') + '>Todos los tipos</option>' +
      tipos.map(function (t) {
        return '<option value="' + escaparHtml(t) + '"' + (estado.tipoRecurso === t ? ' selected' : '') + '>' + escaparHtml(t) + '</option>';
      }).join('');

    var filas = '';
    if (items.length === 0) {
      filas = '<tr><td colspan="6" class="tabla-vacia">' +
        '<div class="doc-vacio"><div class="doc-vacio-titulo">' + (estado.mostrarArchivados ? 'No hay materiales archivados' : 'Sin materiales que coincidan') + '</div>' +
        '<div class="doc-vacio-texto">' + (estado.mostrarArchivados ? 'No existen materiales archivados con los filtros actuales.' : 'Ajusta la búsqueda o los filtros. Datos de demostración en memoria.') + '</div></div></td></tr>';
    } else {
      filas = items.map(function (m) {
        var archTag = m.archivado ? ' <span class="badge-archivado">Archivado</span>' : '';
        return '<tr class="doc-fila mat-fila" data-mat-id="' + escaparHtml(m.id) + '" tabindex="0" role="button" aria-label="Ver detalle: ' + escaparHtml(m.titulo) + '">' +
          '<td data-label="Título"><div class="mat-titulo-celda"><span class="mat-titulo-texto">' + escaparHtml(m.titulo) + '</span>' + archTag +
          '<div class="doc-meta-movil">' + escaparHtml(m.categoria || '—') + ' · ' + formatearFecha(m.fechaPublicacion) + '</div></div></td>' +
          '<td data-label="Categoría">' + escaparHtml(m.categoria || '—') + '</td>' +
          '<td data-label="Tipo">' + escaparHtml(m.tipoRecurso || '—') + '</td>' +
          '<td data-label="Fecha">' + formatearFecha(m.fechaPublicacion) + '</td>' +
          '<td data-label="Estado">' + escaparHtml(m.estado || '—') + '</td>' +
          '<td data-label="Acción"><button type="button" class="btn-secundario btn-chico mat-ver-btn" data-mat-ver="' + escaparHtml(m.id) + '">Ver</button></td>' +
        '</tr>';
      }).join('');
    }

    var btnArch = estado.mostrarArchivados ? 'Ver activos' : 'Ver archivados';
    root.innerHTML =
      '<div class="doc-toolbar mat-toolbar">' +
        '<label class="campo campo-inline doc-buscar"><span>Buscar (título, descripción, etiquetas…)</span>' +
          '<input type="search" id="matBuscar" placeholder="Buscar material…" value="' + escaparHtml(estado.q) + '" autocomplete="off"></label>' +
        '<label class="campo campo-inline doc-filtro"><span>Categoría</span><select id="matCategoria">' + catOpts + '</select></label>' +
        '<label class="campo campo-inline doc-filtro"><span>Tipo de recurso</span><select id="matTipo">' + tipoOpts + '</select></label>' +
        '<label class="campo campo-inline doc-filtro"><span>Ordenar por</span>' +
          '<select id="matOrden">' +
            '<option value="fechaDesc"' + (estado.orden === 'fechaDesc' ? ' selected' : '') + '>Fecha (más reciente)</option>' +
            '<option value="fechaAsc"' + (estado.orden === 'fechaAsc' ? ' selected' : '') + '>Fecha (más antigua)</option>' +
            '<option value="nombre"' + (estado.orden === 'nombre' ? ' selected' : '') + '>Nombre (A–Z)</option>' +
          '</select></label>' +
      '</div>' +
      '<div class="doc-resumen-barra">' +
        '<span class="doc-conteo"><strong>' + items.length + '</strong> material' + (items.length === 1 ? '' : 'es') + (estado.mostrarArchivados ? ' archivado' + (items.length === 1 ? '' : 's') : '') + '</span>' +
        '<div class="doc-resumen-acciones">' +
          '<button type="button" class="btn-secundario btn-chico' + (estado.mostrarArchivados ? ' doc-toggle-activo' : '') + '" id="matToggleArchivados">' + btnArch + '</button>' +
          '<span class="etiqueta-demo">Demostración (en memoria)</span>' +
        '</div>' +
      '</div>' +
      '<div class="tabla-envoltorio">' +
        '<table class="tabla tabla-documentos tabla-materiales">' +
          '<thead><tr><th>Título</th><th>Categoría</th><th>Tipo</th><th>Fecha</th><th>Estado</th><th>Acción</th></tr></thead>' +
          '<tbody>' + filas + '</tbody>' +
        '</table>' +
      '</div>' +
      '<div class="doc-acciones-pendientes">' +
        '<span class="nota-ui" style="margin:0;"><span class="etiqueta-demo">Demo</span> Registrar/editar/archivar en memoria. Los “archivos” son solo referencias.</span>' +
        '<button type="button" class="btn-primario btn-chico" id="matBtnNuevo">Nuevo material</button>' +
      '</div>' +
      renderToast() +
      renderModalHtml();

    enlazarLista(root);
    enlazarModalEvents(root);
  }
  function enlazarLista(root) {
    var bq = document.getElementById('matBuscar');
    if (bq) {
      bq.addEventListener('input', function () {
        estado.q = bq.value || '';
        renderLista();
        var nb = document.getElementById('matBuscar');
        if (nb) { nb.focus(); try { nb.setSelectionRange(nb.value.length, nb.value.length); } catch (e) {} }
      });
    }
    var bc = document.getElementById('matCategoria');
    if (bc) bc.addEventListener('change', function () { estado.categoria = bc.value; renderLista(); });
    var bt = document.getElementById('matTipo');
    if (bt) bt.addEventListener('change', function () { estado.tipoRecurso = bt.value; renderLista(); });
    var bo = document.getElementById('matOrden');
    if (bo) bo.addEventListener('change', function () { estado.orden = bo.value; renderLista(); });
    var tog = document.getElementById('matToggleArchivados');
    if (tog) tog.addEventListener('click', function () { estado.mostrarArchivados = !estado.mostrarArchivados; renderLista(); });
    var btnN = document.getElementById('matBtnNuevo');
    if (btnN) btnN.addEventListener('click', function () { abrirModalNuevo(); });
    root.querySelectorAll('[data-mat-ver]').forEach(function (btn) {
      btn.addEventListener('click', function (ev) { ev.stopPropagation(); abrirDetalle(btn.getAttribute('data-mat-ver')); });
    });
    root.querySelectorAll('tr[data-mat-id]').forEach(function (tr) {
      tr.addEventListener('click', function (ev) { if (ev.target && ev.target.closest('button')) return; abrirDetalle(tr.getAttribute('data-mat-id')); });
      tr.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrirDetalle(tr.getAttribute('data-mat-id')); }
      });
    });
  }
  function abrirDetalle(id) {
    var m = encontrarPorId(id);
    if (!m) return;
    estado.editId = id;
    renderDetalle(m);
  }
  function cerrarDetalle() {
    estado.editId = null;
    estado.modal = null;
    renderLista();
  }
  function renderDetalle(m) {
    var root = document.getElementById('matRoot');
    if (!root) return;
    var etiquetas = (m.etiquetas || []).map(function (t) {
      return '<span class="doc-etiqueta">' + escaparHtml(t) + '</span>';
    }).join('');
    var btnArch = m.archivado
      ? '<span class="etiqueta-demo" style="align-self:center;">Archivado</span>'
      : '<button type="button" class="btn-secundario" id="matBtnArchivar">Archivar</button>';
    root.innerHTML =
      '<div class="doc-detalle-barra">' +
        '<button type="button" class="btn-secundario btn-chico" id="matVolver">← Volver al listado</button>' +
        '<span class="etiqueta-demo">Demostración (en memoria)</span>' +
      '</div>' +
      renderToast() +
      '<article class="doc-detalle">' +
        '<header class="doc-detalle-cabecera">' +
          '<div class="doc-detalle-titular" style="flex:1;">' +
            '<p class="doc-detalle-kicker">Material educativo' + (m.archivado ? ' · Archivado' : '') + '</p>' +
            '<h2 class="doc-detalle-titulo">' + escaparHtml(m.titulo) + '</h2>' +
            '<p class="doc-detalle-desc">' + escaparHtml(m.descripcion || 'Sin descripción.') + '</p>' +
          '</div>' +
        '</header>' +
        '<div class="doc-detalle-grid">' +
          '<div class="doc-detalle-item"><span class="doc-detalle-label">Categoría</span><span class="doc-detalle-valor">' + escaparHtml(m.categoria || '—') + '</span></div>' +
          '<div class="doc-detalle-item"><span class="doc-detalle-label">Tipo de recurso</span><span class="doc-detalle-valor">' + escaparHtml(m.tipoRecurso || '—') + '</span></div>' +
          '<div class="doc-detalle-item"><span class="doc-detalle-label">Autor / responsable</span><span class="doc-detalle-valor">' + escaparHtml(m.autor || '—') + '</span></div>' +
          '<div class="doc-detalle-item"><span class="doc-detalle-label">Fecha de publicación</span><span class="doc-detalle-valor">' + formatearFecha(m.fechaPublicacion) + '</span></div>' +
          '<div class="doc-detalle-item"><span class="doc-detalle-label">Importancia</span><span class="doc-detalle-valor">' + escaparHtml(m.importancia || '—') + '</span></div>' +
          '<div class="doc-detalle-item"><span class="doc-detalle-label">Estado</span><span class="doc-detalle-valor">' + escaparHtml(m.estado || '—') + (m.archivado ? ' (archivado)' : '') + '</span></div>' +
          '<div class="doc-detalle-item" style="grid-column:1/-1;"><span class="doc-detalle-label">Archivo / referencia (demo)</span><span class="doc-detalle-valor">' + escaparHtml(m.referencia || '—') + '</span></div>' +
        '</div>' +
        (etiquetas ? '<div class="doc-detalle-etiquetas"><span class="doc-detalle-label">Etiquetas</span><div class="doc-etiquetas-lista">' + etiquetas + '</div></div>' : '') +
        '<div class="doc-detalle-acciones">' +
          '<button type="button" class="btn-primario" id="matBtnEditar"' + (m.archivado ? ' disabled aria-disabled="true" title="No editable mientras esté archivado (demo)"' : '') + '>Editar</button> ' +
          btnArch +
        '</div>' +
        '<p class="nota-ui"><span class="etiqueta-demo">Demo</span> Cambios solo en memoria. No hay subida real de archivos.</p>' +
      '</article>' +
      renderModalHtml();

    var vol = document.getElementById('matVolver');
    if (vol) vol.addEventListener('click', cerrarDetalle);
    var be = document.getElementById('matBtnEditar');
    if (be) be.addEventListener('click', function () { abrirModalEditar(m.id); });
    var ba = document.getElementById('matBtnArchivar');
    if (ba) ba.addEventListener('click', function () { abrirModalArchivar(m.id); });
    enlazarModalEvents(root);
  }
  function renderModalHtml() {
    if (!estado.modal) return '';
    if (estado.modal === 'archivar') {
      var ma = encontrarPorId(estado.archivarId);
      return '<div class="doc-modal-overlay" id="matModalOverlay" role="dialog" aria-modal="true" aria-labelledby="matModalTitle">' +
        '<div class="doc-modal doc-modal--sm">' +
          '<div class="doc-modal-header"><h3 class="doc-modal-title" id="matModalTitle">Confirmar archivado</h3>' +
          '<button type="button" class="doc-modal-close" id="matModalClose" aria-label="Cerrar">×</button></div>' +
          '<div class="doc-modal-body"><p class="doc-modal-texto">¿Archivar <strong>' + escaparHtml(ma ? ma.titulo : 'este material') + '</strong>? Dejará de mostrarse en la lista principal.</p>' +
          '<p class="nota-ui" style="margin-top:10px;">Solo en memoria (demo).</p></div>' +
          '<div class="doc-modal-actions"><button type="button" class="btn-secundario" id="matArchCancel">Cancelar</button>' +
          '<button type="button" class="btn-primario" id="matArchOk">Archivar</button></div>' +
        '</div></div>';
    }
    var esEditar = estado.modal === 'editar';
    var m = esEditar ? encontrarPorId(estado.editId) : null;
    if (esEditar && (!m || m.archivado)) return '';
    var vTitulo = m ? m.titulo : '';
    var vDesc = m ? (m.descripcion || '') : '';
    var vCat = m ? (m.categoria || '') : '';
    var vTipo = m ? (m.tipoRecurso || 'PDF') : 'PDF';
    var vAutor = m ? (m.autor || '') : '';
    var vFecha = m ? (m.fechaPublicacion || hoyIso()) : hoyIso();
    var vEtiq = m ? (m.etiquetas || []).join(', ') : '';
    var vRef = m ? (m.referencia || '') : '';
    var vImp = m ? (m.importancia || 'Media') : 'Media';
    var vEst = m ? (m.estado || 'Borrador') : 'Borrador';
    var tipos = ['PDF', 'DOCX', 'PPTX', 'XLSX', 'Video', 'Enlace', 'Otro'];
    var tipoOpts = tipos.map(function (t) {
      return '<option value="' + t + '"' + (vTipo === t ? ' selected' : '') + '>' + t + '</option>';
    }).join('');
    return '<div class="doc-modal-overlay" id="matModalOverlay" role="dialog" aria-modal="true" aria-labelledby="matModalTitle">' +
      '<div class="doc-modal">' +
        '<div class="doc-modal-header"><h3 class="doc-modal-title" id="matModalTitle">' + (esEditar ? 'Editar material (demo)' : 'Nuevo material (demo)') + '</h3>' +
        '<button type="button" class="doc-modal-close" id="matModalClose" aria-label="Cerrar">×</button></div>' +
        '<form id="matFormModal" novalidate>' +
          '<div class="doc-modal-body">' +
            '<p class="nota-ui" style="margin-top:0;">Campos obligatorios: Título, Categoría, Tipo de recurso, Autor/responsable, Fecha. La referencia es ilustrativa (no se sube archivo).</p>' +
            '<div id="matFormMsg" class="alerta alerta-error oculto" role="alert"></div>' +
            '<label class="campo"><span>Título *</span><input id="matFtitulo" type="text" maxlength="200" value="' + escaparHtml(vTitulo) + '" autocomplete="off"></label>' +
            '<label class="campo"><span>Descripción</span><textarea id="matFdesc" rows="3" maxlength="2000">' + escaparHtml(vDesc) + '</textarea></label>' +
            '<div class="doc-form-row">' +
              '<label class="campo"><span>Categoría *</span><input id="matFcat" type="text" maxlength="120" value="' + escaparHtml(vCat) + '" placeholder="Ej. Guías, Plantillas…"></label>' +
              '<label class="campo"><span>Tipo de recurso *</span><select id="matFtipo">' + tipoOpts + '</select></label>' +
            '</div>' +
            '<div class="doc-form-row">' +
              '<label class="campo"><span>Autor / responsable *</span><input id="matFautor" type="text" maxlength="120" value="' + escaparHtml(vAutor) + '"></label>' +
              '<label class="campo"><span>Fecha de publicación *</span><input id="matFfecha" type="date" value="' + escaparHtml(vFecha) + '"></label>' +
            '</div>' +
            '<label class="campo"><span>Etiquetas (separadas por coma)</span><input id="matFetiq" type="text" maxlength="300" value="' + escaparHtml(vEtiq) + '" placeholder="campo, morfología"></label>' +
            '<label class="campo"><span>Archivo / referencia (demo)</span><input id="matFref" type="text" maxlength="200" value="' + escaparHtml(vRef) + '" placeholder="Nombre o enlace ficticio"></label>' +
            '<div class="doc-form-row">' +
              '<label class="campo"><span>Importancia</span><select id="matFimp"><option value="Baja"' + (vImp === 'Baja' ? ' selected' : '') + '>Baja</option><option value="Media"' + (vImp === 'Media' ? ' selected' : '') + '>Media</option><option value="Alta"' + (vImp === 'Alta' ? ' selected' : '') + '>Alta</option></select></label>' +
              '<label class="campo"><span>Estado</span><select id="matFest"><option value="Borrador"' + (vEst === 'Borrador' ? ' selected' : '') + '>Borrador</option><option value="Publicado"' + (vEst === 'Publicado' ? ' selected' : '') + '>Publicado</option></select></label>' +
            '</div>' +
          '</div>' +
          '<div class="doc-modal-actions">' +
            '<button type="button" class="btn-secundario" id="matFormCancel">Cancelar</button>' +
            '<button type="submit" class="btn-primario" id="matFormSubmit">' + (esEditar ? 'Guardar cambios' : 'Registrar') + '</button>' +
          '</div>' +
        '</form>' +
      '</div></div>';
  }
  function abrirModalNuevo() {
    if (_enviando) return;
    estado.modal = 'nuevo';
    estado.editId = null;
    estado.archivarId = null;
    setToast(null);
    renderLista();
    setTimeout(function () { var el = document.getElementById('matFtitulo'); if (el) el.focus(); }, 50);
  }
  function abrirModalEditar(id) {
    if (_enviando) return;
    var m = encontrarPorId(id);
    if (!m || m.archivado) return;
    estado.modal = 'editar';
    estado.editId = id;
    setToast(null);
    renderDetalle(m);
    setTimeout(function () { var el = document.getElementById('matFtitulo'); if (el) el.focus(); }, 50);
  }
  function abrirModalArchivar(id) {
    if (_enviando) return;
    var m = encontrarPorId(id);
    if (!m || m.archivado) return;
    estado.modal = 'archivar';
    estado.archivarId = id;
    setToast(null);
    if (estado.editId === id) renderDetalle(m); else renderLista();
  }
  function cerrarModal() {
    if (_enviando) return;
    estado.modal = null;
    estado.archivarId = null;
    if (estado.editId) {
      var m = encontrarPorId(estado.editId);
      if (m) { renderDetalle(m); return; }
      estado.editId = null;
    }
    renderLista();
  }
  function enlazarModalEvents(root) {
    var overlay = document.getElementById('matModalOverlay');
    if (!overlay) return;
    var c = document.getElementById('matModalClose');
    if (c) c.addEventListener('click', cerrarModal);
    overlay.addEventListener('click', function (ev) { if (ev.target === overlay) cerrarModal(); });
    if (estado.modal === 'archivar') {
      var ac = document.getElementById('matArchCancel');
      if (ac) ac.addEventListener('click', cerrarModal);
      var ao = document.getElementById('matArchOk');
      if (ao) ao.addEventListener('click', confirmarArchivar);
      return;
    }
    var fc = document.getElementById('matFormCancel');
    if (fc) fc.addEventListener('click', cerrarModal);
    var form = document.getElementById('matFormModal');
    if (form) form.addEventListener('submit', manejarSubmit);
  }
  function confirmarArchivar() {
    if (_enviando) return;
    var id = estado.archivarId;
    if (!id) { cerrarModal(); return; }
    var m = encontrarPorId(id);
    if (!m || m.archivado) { cerrarModal(); return; }
    _enviando = true;
    var btn = document.getElementById('matArchOk');
    if (btn) { btn.disabled = true; btn.textContent = 'Archivando…'; }
    m.archivado = true;
    m.estado = 'Archivado';
    estado.modal = null;
    estado.archivarId = null;
    _enviando = false;
    setToast('ok', 'Material archivado (demo, solo en memoria).');
    if (estado.editId === id) {
      estado.editId = null;
      renderLista();
    } else {
      renderLista();
    }
  }
  function manejarSubmit(ev) {
    ev.preventDefault();
    if (_enviando) return;
    var msg = document.getElementById('matFormMsg');
    function showErr(t) { if (msg) { msg.textContent = t; msg.classList.remove('oculto'); } }
    if (msg) { msg.textContent = ''; msg.classList.add('oculto'); }
    var titulo = String(document.getElementById('matFtitulo').value || '').trim();
    var desc = String(document.getElementById('matFdesc').value || '').trim();
    var cat = String(document.getElementById('matFcat').value || '').trim();
    var tipo = String(document.getElementById('matFtipo').value || '').trim();
    var autor = String(document.getElementById('matFautor').value || '').trim();
    var fecha = String(document.getElementById('matFfecha').value || '').trim();
    var etiqRaw = String(document.getElementById('matFetiq').value || '').trim();
    var ref = String(document.getElementById('matFref').value || '').trim();
    var imp = String(document.getElementById('matFimp').value || 'Media');
    var est = String(document.getElementById('matFest').value || 'Borrador');
    if (!titulo) { showErr('El título es obligatorio.'); return; }
    if (!cat) { showErr('La categoría es obligatoria.'); return; }
    if (!tipo) { showErr('El tipo de recurso es obligatorio.'); return; }
    if (!autor) { showErr('El autor/responsable es obligatorio.'); return; }
    if (!fecha) { showErr('La fecha de publicación es obligatoria.'); return; }
    _enviando = true;
    var btn = document.getElementById('matFormSubmit');
    if (btn) { btn.disabled = true; btn.textContent = 'Guardando…'; }
    var etiquetas = etiqRaw ? etiqRaw.split(',').map(function (s) { return s.trim(); }).filter(Boolean) : [];
    if (estado.modal === 'editar') {
      var m = encontrarPorId(estado.editId);
      if (!m || m.archivado) { _enviando = false; showErr('No se puede editar (archivado).'); if (btn) { btn.disabled = false; btn.textContent = 'Guardar cambios'; } return; }
      m.titulo = titulo;
      m.descripcion = desc;
      m.categoria = cat;
      m.tipoRecurso = tipo;
      m.autor = autor;
      m.fechaPublicacion = fecha;
      m.etiquetas = etiquetas;
      m.referencia = ref || '—';
      m.importancia = imp;
      m.estado = est;
      setToast('ok', 'Cambios guardados (demo, solo en memoria).');
      estado.modal = null;
      _enviando = false;
      renderDetalle(m);
      return;
    }
    var nuevo = {
      id: 'm-' + Date.now().toString(36).slice(-6),
      titulo: titulo,
      descripcion: desc,
      categoria: cat,
      tipoRecurso: tipo,
      autor: autor,
      fechaPublicacion: fecha,
      etiquetas: etiquetas,
      referencia: ref || '—',
      importancia: imp,
      estado: est,
      archivado: false
    };
    window.CEINZ_MOCK_MATERIALES = window.CEINZ_MOCK_MATERIALES || [];
    window.CEINZ_MOCK_MATERIALES.unshift(nuevo);
    estado.modal = null;
    estado.editId = nuevo.id;
    _enviando = false;
    setToast('ok', 'Material registrado (demo, solo en memoria).');
    renderDetalle(nuevo);
  }
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && estado.modal && !_enviando) cerrarModal();
  });
  window.CEINZMaterialesUI = {
    init: function () {
      if (!estado._iniciado) {
        estado.q = '';
        estado.categoria = 'todas';
        estado.tipoRecurso = 'todos';
        estado.orden = 'fechaDesc';
        estado.mostrarArchivados = false;
        estado.modal = null;
        estado.editId = null;
        estado.archivarId = null;
        estado.toast = null;
        estado._iniciado = true;
      }
      if (estado.editId) {
        var m = encontrarPorId(estado.editId);
        if (m) { renderDetalle(m); return; }
        estado.editId = null;
      }
      renderLista();
    }
  };
})();
