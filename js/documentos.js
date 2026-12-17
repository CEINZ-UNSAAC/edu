/**
 * UI Documentos (beta demo, solo frontend) — v0.2
 * - Listado/búsqueda/filtros/orden/detalle/registro-edición-archivado en memoria.
 * - Datos de demostración (mock), sin persistencia ni backend.
 * - No usa localStorage/sessionStorage. No conecta a Apps Script.
 */
(function () {
  'use strict';

  window.CEINZ_MOCK_DOCUMENTOS = window.CEINZ_MOCK_DOCUMENTOS || [
    {
      id: 'd-001',
      titulo: 'Guía institucional CEINZ Educación',
      categoria: 'Institucional',
      tipo: 'PDF',
      tamano: '1.2 MB',
      fecha: '2026-04-10',
      actualizado: '2026-04-10',
      autor: 'Equipo CEINZ',
      descripcion: 'Documento de referencia con lineamientos generales para el uso educativo de materiales y recursos del proyecto.',
      etiquetas: ['institucional', 'referencia', 'lineamientos'],
      reciente: true,
      archivado: false
    },
    {
      id: 'd-002',
      titulo: 'Plantilla de ficha de observación de campo',
      categoria: 'Plantillas',
      tipo: 'DOCX',
      tamano: '340 KB',
      fecha: '2026-04-08',
      actualizado: '2026-04-09',
      autor: 'Área educativa',
      descripcion: 'Plantilla editable para registrar observaciones entomológicas en actividades de campo (demostración).',
      etiquetas: ['campo', 'ficha', 'plantilla'],
      reciente: true,
      archivado: false
    },
    {
      id: 'd-003',
      titulo: 'Catálogo base para actividades de aula',
      categoria: 'Material educativo',
      tipo: 'PDF',
      tamano: '3.8 MB',
      fecha: '2026-03-28',
      actualizado: '2026-04-02',
      autor: 'Equipo CEINZ',
      descripcion: 'Selección de fichas de referencia para apoyar sesiones educativas sobre biodiversidad de insectos.',
      etiquetas: ['aula', 'catálogo', 'insectos'],
      reciente: false,
      archivado: false
    },
    {
      id: 'd-004',
      titulo: 'Registro de materiales y recursos (demo)',
      categoria: 'Administrativo',
      tipo: 'XLSX',
      tamano: '96 KB',
      fecha: '2026-03-15',
      actualizado: '2026-03-15',
      autor: 'Coordinación',
      descripcion: 'Hoja de ejemplo para organizar inventario de materiales. Datos ficticios de demostración.',
      etiquetas: ['registro', 'inventario'],
      reciente: false,
      archivado: false
    },
    {
      id: 'd-005',
      titulo: 'Presentación introductoria: insectos y ecosistemas',
      categoria: 'Material educativo',
      tipo: 'PPTX',
      tamano: '5.4 MB',
      fecha: '2026-04-05',
      actualizado: '2026-04-06',
      autor: 'Área educativa',
      descripcion: 'Presentación base para charlas introductorias sobre roles ecológicos de los insectos.',
      etiquetas: ['presentación', 'ecosistemas'],
      reciente: true,
      archivado: false
    },
    {
      id: 'd-006',
      titulo: 'Protocolo de registro fotográfico (borrador)',
      categoria: 'Protocolos',
      tipo: 'PDF',
      tamano: '620 KB',
      fecha: '2026-02-20',
      actualizado: '2026-02-20',
      autor: 'Equipo CEINZ',
      descripcion: 'Borrador de protocolo para captura y organización de fotografías de campo. Pendiente de revisión.',
      etiquetas: ['fotografía', 'protocolo'],
      reciente: false,
      archivado: true
    }
  ];

  var estado = {
    q: '',
    categoria: 'todas',
    tipo: 'todos',
    orden: 'recientes',
    mostrarArchivados: false,
    seleccionadoId: null,
    vista: 'lista',
    modal: null, // 'nuevo' | 'editar' | 'archivar' | null
    toast: null, // {tipo, texto}
    _iniciado: false,
    _docArchivarId: null
  };

  var _enviando = false;

  function escaparHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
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

  function iconoTipo(tipo) {
    var t = String(tipo || '').toUpperCase();
    var mapa = { PDF: 'PDF', DOCX: 'DOC', XLSX: 'XLS', PPTX: 'PPT', IMG: 'IMG', JPG: 'IMG', PNG: 'IMG' };
    return mapa[t] || (t.slice(0, 3) || 'DOC');
  }

  function claseTipo(tipo) {
    var t = String(tipo || '').toUpperCase();
    if (t === 'PDF') return 'tipo-pdf';
    if (t === 'DOCX') return 'tipo-doc';
    if (t === 'XLSX') return 'tipo-xls';
    if (t === 'PPTX') return 'tipo-ppt';
    return 'tipo-gen';
  }

  function setToast(tipo, texto) {
    estado.toast = texto ? { tipo: tipo, texto: texto } : null;
  }

  function limpiarToast() {
    estado.toast = null;
  }

  function obtenerDocumentos() {
    // Futuro (backend): CEINZApi.llamar('documents.list', ...). Aquí mock en memoria.
    return (window.CEINZ_MOCK_DOCUMENTOS || []).slice();
  }

  function obtenerCategorias(items) {
    var set = {};
    items.forEach(function (d) { if (d.categoria) set[d.categoria] = true; });
    return Object.keys(set).sort();
  }

  function obtenerTipos(items) {
    var set = {};
    items.forEach(function (d) { if (d.tipo) set[d.tipo] = true; });
    return Object.keys(set).sort();
  }

  function filtrar(items) {
    var q = (estado.q || '').trim().toLowerCase();
    return items.filter(function (d) {
      if (estado.mostrarArchivados) {
        if (!d.archivado) return false;
      } else {
        if (d.archivado) return false;
      }
      if (estado.categoria !== 'todas' && d.categoria !== estado.categoria) return false;
      if (estado.tipo !== 'todos' && d.tipo !== estado.tipo) return false;
      if (q) {
        var hay = [d.titulo, d.descripcion, d.categoria, d.tipo, (d.etiquetas || []).join(' ')].some(function (v) {
          return String(v || '').toLowerCase().indexOf(q) >= 0;
        });
        if (!hay) return false;
      }
      return true;
    });
  }

  function ordenar(items) {
    var arr = items.slice();
    if (estado.orden === 'nombre') {
      arr.sort(function (a, b) { return String(a.titulo || '').localeCompare(String(b.titulo || ''), 'es'); });
    } else if (estado.orden === 'categoria') {
      arr.sort(function (a, b) {
        var c = String(a.categoria || '').localeCompare(String(b.categoria || ''), 'es');
        return c !== 0 ? c : String(a.titulo || '').localeCompare(String(b.titulo || ''), 'es');
      });
    } else {
      arr.sort(function (a, b) { return String(b.fecha || '').localeCompare(String(a.fecha || '')); });
    }
    return arr;
  }

  function encontrarPorId(id) {
    var items = obtenerDocumentos();
    for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i];
    return null;
  }

  function renderPillTipo(tipo) {
    return '<span class="doc-tipo ' + claseTipo(tipo) + '" aria-label="Tipo ' + escaparHtml(tipo) + '">' + escaparHtml(iconoTipo(tipo)) + '</span>';
  }
  function renderToast() {
    if (!estado.toast) return '';
    var cls = estado.toast.tipo === 'error' ? 'alerta alerta-error' : 'alerta alerta-ok';
    return '<div class="' + cls + ' doc-toast-inline" role="status">' + escaparHtml(estado.toast.texto) + '</div>';
  }

  function renderLista() {
    var root = document.getElementById('docRoot');
    if (!root) return;
    limpiarToast();
    var all = obtenerDocumentos();
    var categorias = obtenerCategorias(all);
    var tipos = obtenerTipos(all);
    var items = ordenar(filtrar(all));

    var catOpts = '<option value="todas"' + (estado.categoria === 'todas' ? ' selected' : '') + '>Todas las categorías</option>' +
      categorias.map(function (c) {
        return '<option value="' + escaparHtml(c) + '"' + (estado.categoria === c ? ' selected' : '') + '>' + escaparHtml(c) + '</option>';
      }).join('');

    var tipoOpts = '<option value="todos"' + (estado.tipo === 'todos' ? ' selected' : '') + '>Todos los tipos</option>' +
      tipos.map(function (t) {
        return '<option value="' + escaparHtml(t) + '"' + (estado.tipo === t ? ' selected' : '') + '>' + escaparHtml(t) + '</option>';
      }).join('');

    var filas = '';
    if (items.length === 0) {
      filas = '<tr><td colspan="5" class="tabla-vacia">' +
        '<div class="doc-vacio">' +
          '<div class="doc-vacio-titulo">' + (estado.mostrarArchivados ? 'No hay documentos archivados' : 'No se encontraron documentos') + '</div>' +
          '<div class="doc-vacio-texto">' + (estado.mostrarArchivados ? 'No existen documentos archivados con los filtros actuales.' : 'Prueba ajustar la búsqueda o los filtros. Los documentos mostrados son de demostración.') + '</div>' +
        '</div>' +
      '</td></tr>';
    } else {
      filas = items.map(function (d) {
        var reciente = (!d.archivado && d.reciente) ? ' <span class="badge-reciente">Reciente</span>' : '';
        var archTag = d.archivado ? ' <span class="badge-archivado">Archivado</span>' : '';
        return '<tr class="doc-fila" data-doc-id="' + escaparHtml(d.id) + '" tabindex="0" role="button" aria-label="Ver detalle: ' + escaparHtml(d.titulo) + '">' +
          '<td data-label="Documento"><div class="doc-titulo-celda">' + renderPillTipo(d.tipo) +
            '<div><span class="doc-titulo-texto">' + escaparHtml(d.titulo) + '</span>' + reciente + archTag +
            '<div class="doc-meta-movil">' + escaparHtml(d.categoria) + ' · ' + formatearFecha(d.fecha) + '</div>' +
          '</div></div></td>' +
          '<td data-label="Categoría">' + escaparHtml(d.categoria) + '</td>' +
          '<td data-label="Tipo">' + escaparHtml(d.tipo) + '</td>' +
          '<td data-label="Fecha">' + formatearFecha(d.fecha) + '</td>' +
          '<td data-label="Acción"><button type="button" class="btn-secundario btn-chico doc-ver-btn" data-ver-id="' + escaparHtml(d.id) + '">Ver detalle</button></td>' +
        '</tr>';
      }).join('');
    }

    var btnArchivadosClase = 'btn-secundario btn-chico' + (estado.mostrarArchivados ? ' doc-toggle-activo' : '');

    root.innerHTML =
      '<div class="doc-toolbar">' +
        '<label class="campo campo-inline doc-buscar"><span>Buscar documento</span>' +
          '<input type="search" id="docBuscar" placeholder="Título, descripción o etiqueta…" value="' + escaparHtml(estado.q) + '" autocomplete="off">' +
        '</label>' +
        '<label class="campo campo-inline doc-filtro"><span>Categoría</span>' +
          '<select id="docCategoria">' + catOpts + '</select>' +
        '</label>' +
        '<label class="campo campo-inline doc-filtro"><span>Tipo</span>' +
          '<select id="docTipo">' + tipoOpts + '</select>' +
        '</label>' +
        '<label class="campo campo-inline doc-filtro"><span>Ordenar por</span>' +
          '<select id="docOrden">' +
            '<option value="recientes"' + (estado.orden === 'recientes' ? ' selected' : '') + '>Más recientes</option>' +
            '<option value="nombre"' + (estado.orden === 'nombre' ? ' selected' : '') + '>Nombre (A–Z)</option>' +
            '<option value="categoria"' + (estado.orden === 'categoria' ? ' selected' : '') + '>Categoría</option>' +
          '</select>' +
        '</label>' +
      '</div>' +
      '<div class="doc-resumen-barra">' +
        '<span class="doc-conteo"><strong>' + items.length + '</strong> documento' + (items.length === 1 ? '' : 's') + (estado.mostrarArchivados ? ' archivado' + (items.length === 1 ? '' : 's') : (items.length !== all.filter(function(d){return estado.mostrarArchivados?d.archivado:!d.archivado;}).length ? ' (filtrado)' : '')) + '</span>' +
        '<div class="doc-resumen-acciones">' +
          '<button type="button" class="' + btnArchivadosClase + '" id="docToggleArchivados">' + (estado.mostrarArchivados ? 'Ver activos' : 'Ver archivados') + '</button>' +
          '<span class="etiqueta-demo">Datos de demostración (en memoria)</span>' +
        '</div>' +
      '</div>' +
      '<div class="tabla-envoltorio">' +
        '<table class="tabla tabla-documentos">' +
          '<thead><tr><th>Documento</th><th>Categoría</th><th>Tipo</th><th>Fecha</th><th>Acción</th></tr></thead>' +
          '<tbody>' + filas + '</tbody>' +
        '</table>' +
      '</div>' +
      '<div class="doc-acciones-pendientes">' +
        '<span class="nota-ui" style="margin:0;"><span class="etiqueta-demo">Demo</span> Registrar/editar/archivar actúan solo en memoria (se pierden al recargar). Sin conexión a backend.</span>' +
        '<button type="button" class="btn-primario btn-chico" id="docBtnNuevo">Registrar documento</button>' +
      '</div>' +
      renderModalHtml();

    enlazarLista(root);
    enlazarModales(root);
  }
  function enlazarLista(root) {
    var buscar = document.getElementById('docBuscar');
    if (buscar) {
      buscar.addEventListener('input', function () {
        estado.q = buscar.value || '';
        renderLista();
        var nb = document.getElementById('docBuscar');
        if (nb) { nb.focus(); try { nb.setSelectionRange(nb.value.length, nb.value.length); } catch (e) {} }
      });
    }
    var cat = document.getElementById('docCategoria');
    if (cat) cat.addEventListener('change', function () { estado.categoria = cat.value; renderLista(); });
    var tipo = document.getElementById('docTipo');
    if (tipo) tipo.addEventListener('change', function () { estado.tipo = tipo.value; renderLista(); });
    var ord = document.getElementById('docOrden');
    if (ord) ord.addEventListener('change', function () { estado.orden = ord.value; renderLista(); });

    var tog = document.getElementById('docToggleArchivados');
    if (tog) tog.addEventListener('click', function () {
      estado.mostrarArchivados = !estado.mostrarArchivados;
      renderLista();
    });

    var btnNuevo = document.getElementById('docBtnNuevo');
    if (btnNuevo) btnNuevo.addEventListener('click', function () { abrirModalNuevo(); });

    root.querySelectorAll('[data-ver-id]').forEach(function (btn) {
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        abrirDetalle(btn.getAttribute('data-ver-id'));
      });
    });
    root.querySelectorAll('tr[data-doc-id]').forEach(function (tr) {
      tr.addEventListener('click', function (ev) {
        if (ev.target && ev.target.closest('button')) return;
        abrirDetalle(tr.getAttribute('data-doc-id'));
      });
      tr.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          abrirDetalle(tr.getAttribute('data-doc-id'));
        }
      });
    });
  }
  function abrirDetalle(id) {
    var d = encontrarPorId(id);
    if (!d) return;
    estado.seleccionadoId = id;
    estado.vista = 'detalle';
    renderDetalle(d);
  }

  function cerrarDetalle() {
    estado.vista = 'lista';
    estado.seleccionadoId = null;
    renderLista();
  }

  function renderDetalle(d) {
    var root = document.getElementById('docRoot');
    if (!root) return;
    var etiquetas = (d.etiquetas || []).map(function (t) {
      return '<span class="doc-etiqueta">' + escaparHtml(t) + '</span>';
    }).join('');

    var btnArchivarHtml = '';
    if (d.archivado) {
      btnArchivarHtml = '<span class="etiqueta-demo" style="align-self:center;">Este documento está archivado</span>';
    } else {
      btnArchivarHtml = '<button type="button" class="btn-secundario" id="docBtnArchivar" data-archivar-id="' + escaparHtml(d.id) + '">Archivar</button>';
    }

    root.innerHTML =
      '<div class="doc-detalle-barra">' +
        '<button type="button" class="btn-secundario btn-chico" id="docVolver">← Volver al listado</button>' +
        '<span class="etiqueta-demo">Datos de demostración (en memoria)</span>' +
      '</div>' +
      renderToast() +
      '<article class="doc-detalle">' +
        '<header class="doc-detalle-cabecera">' +
          '<div class="doc-detalle-icono">' + renderPillTipo(d.tipo) + '</div>' +
          '<div class="doc-detalle-titular">' +
            '<p class="doc-detalle-kicker">Documento · ' + escaparHtml(d.categoria) + (d.archivado ? ' · Archivado' : '') + '</p>' +
            '<h2 class="doc-detalle-titulo">' + escaparHtml(d.titulo) + '</h2>' +
            '<p class="doc-detalle-desc">' + escaparHtml(d.descripcion || 'Sin descripción.') + '</p>' +
          '</div>' +
        '</header>' +
        '<div class="doc-detalle-grid">' +
          '<div class="doc-detalle-item"><span class="doc-detalle-label">Categoría</span><span class="doc-detalle-valor">' + escaparHtml(d.categoria) + '</span></div>' +
          '<div class="doc-detalle-item"><span class="doc-detalle-label">Tipo de archivo</span><span class="doc-detalle-valor">' + escaparHtml(d.tipo) + '</span></div>' +
          '<div class="doc-detalle-item"><span class="doc-detalle-label">Fecha</span><span class="doc-detalle-valor">' + formatearFecha(d.fecha) + '</span></div>' +
          '<div class="doc-detalle-item"><span class="doc-detalle-label">Última actualización</span><span class="doc-detalle-valor">' + formatearFecha(d.actualizado || d.fecha) + '</span></div>' +
          '<div class="doc-detalle-item"><span class="doc-detalle-label">Tamaño (referencial)</span><span class="doc-detalle-valor">' + escaparHtml(d.tamano || '—') + '</span></div>' +
          '<div class="doc-detalle-item"><span class="doc-detalle-label">Responsable</span><span class="doc-detalle-valor">' + escaparHtml(d.autor || '—') + '</span></div>' +
          '<div class="doc-detalle-item"><span class="doc-detalle-label">Estado</span><span class="doc-detalle-valor">' + (d.archivado ? 'Archivado' : 'Activo') + '</span></div>' +
        '</div>' +
        (etiquetas ? '<div class="doc-detalle-etiquetas"><span class="doc-detalle-label">Etiquetas</span><div class="doc-etiquetas-lista">' + etiquetas + '</div></div>' : '') +
        '<div class="doc-detalle-acciones">' +
          '<button type="button" class="btn-primario" disabled aria-disabled="true" title="Disponible cuando se conecte el backend">Descargar / Abrir (pendiente)</button>' +
          '<button type="button" class="btn-secundario" id="docBtnEditar" data-editar-id="' + escaparHtml(d.id) + '"' + (d.archivado ? ' disabled aria-disabled="true" title="No editable mientras esté archivado (demo)"' : '') + '>Editar</button>' +
          btnArchivarHtml +
        '</div>' +
        '<p class="nota-ui"><span class="etiqueta-demo">Demo</span> Los cambios (registrar/editar/archivar) existen solo en memoria y se pierden al recargar. Sin conexión a backend.</p>' +
      '</article>' +
      renderModalHtml();

    var volver = document.getElementById('docVolver');
    if (volver) volver.addEventListener('click', cerrarDetalle);
    var btnEdit = document.getElementById('docBtnEditar');
    if (btnEdit) btnEdit.addEventListener('click', function () { abrirModalEditar(d.id); });
    var btnArch = document.getElementById('docBtnArchivar');
    if (btnArch) btnArch.addEventListener('click', function () { abrirModalArchivar(d.id); });
    enlazarModales(root);
  }
  function renderModalHtml() {
    if (!estado.modal) return '';
    if (estado.modal === 'archivar') {
      return renderModalArchivarHtml();
    }
    return renderModalFormHtml();
  }

  function renderModalArchivarHtml() {
    var d = estado._docArchivarId ? encontrarPorId(estado._docArchivarId) : null;
    var tituloDoc = d ? d.titulo : 'este documento';
    return '<div class="doc-modal-overlay" id="docModalOverlay" role="dialog" aria-modal="true" aria-labelledby="docModalTitle">' +
      '<div class="doc-modal doc-modal--sm">' +
        '<div class="doc-modal-header">' +
          '<h3 class="doc-modal-title" id="docModalTitle">Confirmar archivado</h3>' +
          '<button type="button" class="doc-modal-close" id="docModalClose" aria-label="Cerrar">×</button>' +
        '</div>' +
        '<div class="doc-modal-body">' +
          '<p class="doc-modal-texto">¿Archivar <strong>' + escaparHtml(tituloDoc) + '</strong>? Dejará de mostrarse en el listado principal (puede consultarse en “Ver archivados”).</p>' +
          '<p class="nota-ui" style="margin-top:10px;">Acción solo en memoria (demo). No se elimina el documento.</p>' +
        '</div>' +
        '<div class="doc-modal-actions">' +
          '<button type="button" class="btn-secundario" id="docArchivarCancelar">Cancelar</button>' +
          '<button type="button" class="btn-primario" id="docArchivarConfirmar">Archivar</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderModalFormHtml() {
    var esEditar = estado.modal === 'editar';
    var d = null;
    if (esEditar) {
      d = estado.seleccionadoId ? encontrarPorId(estado.seleccionadoId) : null;
      if (!d) {
        estado.modal = null;
        return '';
      }
      if (d.archivado) {
        setToast('error', 'No se puede editar un documento archivado (demo).');
        estado.modal = null;
        return '';
      }
    }
    var titulo = esEditar ? 'Editar documento (demo)' : 'Registrar documento (demo)';
    var vTitulo = d ? d.titulo : '';
    var vDesc = d ? (d.descripcion || '') : '';
    var vCat = d ? d.categoria : '';
    var vTipo = d ? d.tipo : 'PDF';
    var vEtiq = d ? (d.etiquetas || []).join(', ') : '';
    var vAutor = d ? (d.autor || '') : '';
    var vTam = d ? (d.tamano || '') : '';
    var vArchivo = ''; // solo visual

    var tiposOpciones = ['PDF', 'DOCX', 'XLSX', 'PPTX'];
    var tipoOptsHtml = tiposOpciones.map(function (t) {
      return '<option value="' + t + '"' + (vTipo === t ? ' selected' : '') + '>' + t + '</option>';
    }).join('');

    return '<div class="doc-modal-overlay" id="docModalOverlay" role="dialog" aria-modal="true" aria-labelledby="docModalTitle">' +
      '<div class="doc-modal">' +
        '<div class="doc-modal-header">' +
          '<h3 class="doc-modal-title" id="docModalTitle">' + escaparHtml(titulo) + '</h3>' +
          '<button type="button" class="doc-modal-close" id="docModalClose" aria-label="Cerrar">×</button>' +
        '</div>' +
        '<form id="docFormModal" novalidate>' +
          '<div class="doc-modal-body">' +
            '<p class="nota-ui" style="margin-top:0;">Campos marcados con * son obligatorios. Los cambios se aplican solo en memoria (no se guardan ni se sube el archivo).</p>' +
            '<div id="docFormMsg" class="alerta alerta-error oculto" role="alert"></div>' +
            '<label class="campo"><span>Título *</span><input name="titulo" id="docFtitulo" type="text" maxlength="200" value="' + escaparHtml(vTitulo) + '" placeholder="Nombre del documento" autocomplete="off"></label>' +
            '<label class="campo"><span>Descripción</span><textarea name="descripcion" id="docFdesc" rows="3" maxlength="1200" placeholder="Breve descripción…">' + escaparHtml(vDesc) + '</textarea></label>' +
            '<div class="doc-form-row">' +
              '<label class="campo"><span>Categoría *</span><input name="categoria" id="docFcat" type="text" maxlength="120" value="' + escaparHtml(vCat) + '" placeholder="Ej. Institucional, Plantillas…"></label>' +
              '<label class="campo"><span>Tipo de documento *</span><select name="tipo" id="docFtipo">' + tipoOptsHtml + '</select></label>' +
            '</div>' +
            '<label class="campo"><span>Etiquetas</span><input name="etiquetas" id="docFetiq" type="text" maxlength="300" value="' + escaparHtml(vEtiq) + '" placeholder="Separadas por comas (ej. campo, ficha)"></label>' +
            '<label class="campo"><span>Responsable</span><input name="autor" id="docFautor" type="text" maxlength="120" value="' + escaparHtml(vAutor) + '" placeholder="Persona o área"></label>' +
            '<div class="doc-form-row">' +
              '<label class="campo"><span>Tamaño (referencial)</span><input name="tamano" id="docFtamano" type="text" maxlength="40" value="' + escaparHtml(vTam) + '" placeholder="Ej. 1.2 MB"></label>' +
              '<label class="campo"><span>Archivo (demo)</span><input name="archivo" id="docFarchivo" type="file" disabled title="Selector visual, sin subida real"></label>' +
            '</div>' +
            '<p class="nota-ui" style="margin:0;">El selector de archivo es solo visual en esta demo; no se envía ni guarda contenido.</p>' +
          '</div>' +
          '<div class="doc-modal-actions">' +
            '<button type="button" class="btn-secundario" id="docFormCancelar">Cancelar</button>' +
            '<button type="submit" class="btn-primario" id="docFormSubmit">' + (esEditar ? 'Guardar cambios (demo)' : 'Registrar (demo)') + '</button>' +
          '</div>' +
        '</form>' +
      '</div>' +
    '</div>';
  }
  function abrirModalNuevo() {
    if (_enviando) return;
    estado.modal = 'nuevo';
    estado._docArchivarId = null;
    setToast(null, null);
    if (estado.vista === 'detalle') renderDetalle(encontrarPorId(estado.seleccionadoId));
    else renderLista();
    setTimeout(function () {
      var inp = document.getElementById('docFtitulo');
      if (inp) inp.focus();
    }, 50);
  }

  function abrirModalEditar(id) {
    if (_enviando) return;
    var d = encontrarPorId(id);
    if (!d || d.archivado) return;
    estado.modal = 'editar';
    estado.seleccionadoId = id;
    estado._docArchivarId = null;
    setToast(null, null);
    renderDetalle(d);
    setTimeout(function () {
      var inp = document.getElementById('docFtitulo');
      if (inp) inp.focus();
    }, 50);
  }

  function abrirModalArchivar(id) {
    if (_enviando) return;
    var d = encontrarPorId(id);
    if (!d || d.archivado) return;
    estado.modal = 'archivar';
    estado._docArchivarId = id;
    setToast(null, null);
    if (estado.vista === 'detalle') renderDetalle(d);
    else renderLista();
  }

  function cerrarModal() {
    if (_enviando) return;
    estado.modal = null;
    estado._docArchivarId = null;
    var overlay = document.getElementById('docModalOverlay');
    if (!overlay) return;
    if (estado.vista === 'detalle' && estado.seleccionadoId) {
      var d = encontrarPorId(estado.seleccionadoId);
      if (d) { renderDetalle(d); return; }
    }
    renderLista();
  }

  function enlazarModales(root) {
    var overlay = document.getElementById('docModalOverlay');
    if (!overlay) return;

    var closeBtn = document.getElementById('docModalClose');
    if (closeBtn) closeBtn.addEventListener('click', cerrarModal);

    overlay.addEventListener('click', function (ev) {
      if (ev.target === overlay) cerrarModal();
    });

    if (estado.modal === 'archivar') {
      var btnCancelArch = document.getElementById('docArchivarCancelar');
      if (btnCancelArch) btnCancelArch.addEventListener('click', cerrarModal);
      var btnConfirmArch = document.getElementById('docArchivarConfirmar');
      if (btnConfirmArch) btnConfirmArch.addEventListener('click', confirmarArchivar);
    } else {
      var btnCancelForm = document.getElementById('docFormCancelar');
      if (btnCancelForm) btnCancelForm.addEventListener('click', cerrarModal);
      var form = document.getElementById('docFormModal');
      if (form) form.addEventListener('submit', manejarSubmitForm);
    }
  }
  function mostrarErrorForm(texto) {
    var el = document.getElementById('docFormMsg');
    if (!el) return;
    el.textContent = texto;
    el.classList.remove('oculto');
  }
  function ocultarErrorForm() {
    var el = document.getElementById('docFormMsg');
    if (!el) return;
    el.textContent = '';
    el.classList.add('oculto');
  }

  function manejarSubmitForm(ev) {
    ev.preventDefault();
    if (_enviando) return;
    ocultarErrorForm();
    var titulo = String(document.getElementById('docFtitulo').value || '').trim();
    var descripcion = String(document.getElementById('docFdesc').value || '').trim();
    var categoria = String(document.getElementById('docFcat').value || '').trim();
    var tipo = String(document.getElementById('docFtipo').value || 'PDF').trim();
    var etiquetasRaw = String(document.getElementById('docFetiq').value || '').trim();
    var autor = String(document.getElementById('docFautor').value || '').trim();
    var tamano = String(document.getElementById('docFtamano').value || '').trim();

    if (!titulo) {
      mostrarErrorForm('El título es obligatorio.');
      return;
    }
    if (!categoria) {
      mostrarErrorForm('La categoría es obligatoria.');
      return;
    }
    if (!tipo) {
      mostrarErrorForm('El tipo de documento es obligatorio.');
      return;
    }

    _enviando = true;
    var btnSubmit = document.getElementById('docFormSubmit');
    if (btnSubmit) { btnSubmit.disabled = true; btnSubmit.textContent = 'Guardando…'; }

    var etiquetas = etiquetasRaw
      ? etiquetasRaw.split(',').map(function (s) { return s.trim(); }).filter(Boolean)
      : [];

    if (estado.modal === 'editar') {
      var d = encontrarPorId(estado.seleccionadoId);
      if (!d || d.archivado) {
        _enviando = false;
        mostrarErrorForm('No se puede editar este documento (puede estar archivado).');
        if (btnSubmit) { btnSubmit.disabled = false; btnSubmit.textContent = 'Guardar cambios (demo)'; }
        return;
      }
      // Futuro backend: documents.update
      d.titulo = titulo;
      d.descripcion = descripcion;
      d.categoria = categoria;
      d.tipo = tipo;
      d.etiquetas = etiquetas;
      d.autor = autor || '—';
      d.tamano = tamano || (d.tamano || '—');
      d.actualizado = hoyIso();
      setToast('ok', 'Cambios guardados (demo, solo en memoria). No se persistió nada.');
      estado.modal = null;
      _enviando = false;
      renderDetalle(d);
      return;
    }

    // nuevo
    // Futuro backend: documents.create
    var nuevoId = 'd-' + Date.now().toString(36).slice(-6);
    var nuevo = {
      id: nuevoId,
      titulo: titulo,
      descripcion: descripcion,
      categoria: categoria,
      tipo: tipo,
      tamano: tamano || '—',
      fecha: hoyIso(),
      actualizado: hoyIso(),
      autor: autor || '—',
      etiquetas: etiquetas,
      reciente: true,
      archivado: false
    };
    window.CEINZ_MOCK_DOCUMENTOS = window.CEINZ_MOCK_DOCUMENTOS || [];
    window.CEINZ_MOCK_DOCUMENTOS.unshift(nuevo);
    estado.modal = null;
    estado.vista = 'lista';
    _enviando = false;
    setToast('ok', 'Documento registrado (demo, solo en memoria). No se persistió nada.');
    renderLista();
  }

  function confirmarArchivar() {
    if (_enviando) return;
    var id = estado._docArchivarId;
    if (!id) { cerrarModal(); return; }
    var d = encontrarPorId(id);
    if (!d || d.archivado) { cerrarModal(); return; }
    _enviando = true;
    var btn = document.getElementById('docArchivarConfirmar');
    if (btn) { btn.disabled = true; btn.textContent = 'Archivando…'; }
    // Futuro backend: documents.archive
    d.archivado = true;
    d.actualizado = hoyIso();
    estado.modal = null;
    estado._docArchivarId = null;
    _enviando = false;
    setToast('ok', 'Documento archivado (demo, solo en memoria).');
    if (estado.vista === 'detalle') {
      estado.vista = 'lista';
      estado.seleccionadoId = null;
    }
    renderLista();
  }

  // Cerrar con Escape
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && estado.modal && !_enviando) {
      cerrarModal();
    }
  });

  window.CEINZDocumentosUI = {
    init: function () {
      if (!estado._iniciado) {
        estado.q = '';
        estado.categoria = 'todas';
        estado.tipo = 'todos';
        estado.orden = 'recientes';
        estado.mostrarArchivados = false;
        estado.seleccionadoId = null;
        estado.vista = 'lista';
        estado.modal = null;
        estado.toast = null;
        estado._iniciado = true;
      }
      if (estado.vista === 'detalle' && estado.seleccionadoId) {
        var d = encontrarPorId(estado.seleccionadoId);
        if (d && !d.archivado) { renderDetalle(d); return; }
        if (d && d.archivado && !estado.mostrarArchivados) {
          estado.vista = 'lista';
          estado.seleccionadoId = null;
        }
      }
      estado.vista = 'lista';
      renderLista();
    }
  };
})();
