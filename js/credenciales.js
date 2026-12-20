/**
 * Módulo Credenciales (carnets digitales) - gestión local en sesión.
 * QR ilustrativo (no verificación real). Sin persistencia.
 */
(function () {
  'use strict';

  var integrantes = [];
  var seleccionadoId = null;
  var modal = null; // { tipo: 'form'|'confirm', data }
  var _fotoTmp = null;

  var CARGOS = ['Presidente', 'Vicepresidente', 'Secretario', 'Tesorero', 'Vocal', 'Coordinador', 'Miembro', 'Colaborador'];
  var ESTADOS = ['activo', 'suspendido', 'vencido'];

  function uid() { return 'cred-' + Math.random().toString(36).slice(2, 10); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function hoyIso() { var d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function fmtFecha(iso){ if(!iso) return '—'; var p=String(iso).split('-'); return p.length===3 ? (p[2]+'/'+p[1]+'/'+p[0]) : esc(iso); }
  function pad(n){ return String(n).padStart(4,'0'); }
  function codigoNuevo(){ return 'CEINZ-EDU-' + pad(integrantes.length + 1 + Math.floor(Math.random()*20)); }
  function estadoClase(e){ return e==='activo'?'cred-estado-activo':(e==='suspendido'?'cred-estado-suspendido':'cred-estado-vencido'); }
  function estadoLabel(e){ return e==='activo'?'Activo':(e==='suspendido'?'Suspendido':'Vencido'); }
  function iniciales(n){ return String(n||'').trim().split(/\s+/).slice(0,2).map(function(x){return (x[0]||'').toUpperCase();}).join('') || 'C'; }
  function avatarHtml(c, cls){
    cls = cls || 'cred-avatar';
    if (c && c.foto) return '<img class="'+cls+'" src="'+c.foto+'" alt="Foto de '+esc(c.nombre)+'">';
    return '<div class="'+cls+' '+cls+'--iniciales" aria-hidden="true">'+esc(iniciales(c && c.nombre))+'</div>';
  }
  function qrUrl(codigo){
    var data = encodeURIComponent('CEINZ|'+codigo);
    return 'https://api.qrserver.com/v1/create-qr-code/?size=120x120&margin=0&data='+data;
  }

  function render() {
    var root = document.getElementById('credRoot');
    if (!root) return;
    if (!seleccionadoId && integrantes.length) seleccionadoId = integrantes[0].id;
    var sel = integrantes.filter(function(x){return x.id===seleccionadoId;})[0] || null;

    var lista = integrantes.map(function(c){
      var activo = c.id===seleccionadoId;
      return '<button type="button" class="cred-list-item'+(activo?' es-activo':'')+'" data-sel="'+esc(c.id)+'">' +
        avatarHtml(c,'cred-list-avatar') +
        '<span class="cred-list-info">' +
          '<span class="cred-list-nombre">'+esc(c.nombre)+'</span>' +
          '<span class="cred-list-cargo">'+esc(c.cargo)+'</span>' +
        '</span>' +
        '<span class="cred-estado '+estadoClase(c.estado)+'">'+estadoLabel(c.estado)+'</span>' +
      '</button>';
    }).join('');
    if (!lista) lista = '<div class="doc-vacio" style="padding:18px 0;"><div class="doc-vacio-titulo">No hay integrantes</div><div class="doc-vacio-texto">Crea una credencial con “Nuevo integrante”.</div></div>';

    var detalle = '';
    if (sel) {
      detalle =
        '<div class="cred-detalle-acciones">' +
          '<button type="button" class="btn-secundario btn-chico" id="credBtnEditar">Editar</button>' +
          (sel.estado!=='suspendido' && sel.estado!=='vencido' ? '<button type="button" class="btn-secundario btn-chico" id="credBtnSuspender">Suspender</button>' : '') +
          (sel.estado==='suspendido' ? '<button type="button" class="btn-secundario btn-chico" id="credBtnReactivar">Reactivar</button>' : '') +
          (sel.estado!=='vencido' ? '<button type="button" class="btn-secundario btn-chico btn-peligro-suave" id="credBtnRevocar">Marcar vencida</button>' : '') +
        '</div>' +
        '<div class="cred-preview-wrap">' +
          '<div class="cred-card" aria-label="Credencial">' +
            '<div class="cred-card-top">' +
              '<div class="cred-card-brand"><span class="cred-card-brand-name">CEINZ</span><span class="cred-card-brand-sub">Educación · Entomología</span></div>' +
              '<div class="cred-card-top-right"><span class="cred-estado '+estadoClase(sel.estado)+'">'+estadoLabel(sel.estado)+'</span></div>' +
            '</div>' +
            '<div class="cred-card-body">' +
              '<div class="cred-card-foto">'+avatarHtml(sel,'cred-foto')+'</div>' +
              '<div class="cred-card-datos">' +
                '<div class="cred-card-nombre">'+esc(sel.nombre)+'</div>' +
                '<div class="cred-card-cargo">'+esc(sel.cargo)+'</div>' +
                '<dl class="cred-card-meta">' +
                  '<div><dt>Código</dt><dd>'+esc(sel.codigo)+'</dd></div>' +
                  '<div><dt>DNI</dt><dd>'+esc(sel.dni || '—')+'</dd></div>' +
                  '<div><dt>Emisión</dt><dd>'+fmtFecha(sel.emision)+'</dd></div>' +
                  '<div><dt>Vigencia</dt><dd>'+fmtFecha(sel.vencimiento)+'</dd></div>' +
                '</dl>' +
              '</div>' +
              '<div class="cred-qr-wrap"><img src="'+qrUrl(sel.codigo)+'" alt="QR '+esc(sel.codigo)+'" class="cred-qr-img"></div>' +
            '</div>' +
            '<div class="cred-card-foot"><span>Uso institucional</span><span class="cred-card-foot-id">'+esc(sel.codigo)+'</span></div>' +
          '</div>' +
          '<p class="nota-ui" style="margin:10px 0 0;">QR ilustrativo (sin verificación real). Datos guardados en esta sesión.</p>' +
        '</div>';
    } else {
      detalle = '<div class="doc-vacio"><div class="doc-vacio-titulo">Selecciona un integrante</div><div class="doc-vacio-texto">Elige una persona de la lista o crea una credencial.</div></div>';
    }

    root.innerHTML =
      '<div class="doc-toolbar">' +
        '<label class="campo doc-buscar"><span>Buscar</span><input id="credBuscar" type="search" placeholder="Nombre, cargo, código…" autocomplete="off"></label>' +
        '<div style="display:flex;gap:8px;align-items:flex-end;">' +
          '<button type="button" class="btn-primario" id="credBtnNuevo">Nuevo integrante</button>' +
        '</div>' +
      '</div>' +
      '<div class="cred-layout">' +
        '<div class="cred-lista">' + lista + '</div>' +
        '<div class="cred-detalle">' + detalle + '</div>' +
      '</div>' +
      renderModal();

    wire();
  }

  function renderModal(){
    if (!modal) return '';
    if (modal.tipo === 'confirm') {
      return '<div class="cred-modal-backdrop" id="credModalBg" role="dialog" aria-modal="true">' +
        '<div class="cred-modal"><h3 class="panel-detalle-titulo">'+esc(modal.titulo)+'</h3>' +
        '<p class="bloque-sub" style="margin-bottom:14px;">'+esc(modal.texto)+'</p>' +
        '<div class="form-acciones"><button type="button" class="btn-primario" id="credConfirmOk">Confirmar</button>' +
        '<button type="button" class="btn-secundario" id="credConfirmCancel">Cancelar</button></div></div></div>';
    }
    if (modal.tipo === 'form') {
      var c = modal.data || {};
      return '<div class="cred-modal-backdrop" id="credModalBg" role="dialog" aria-modal="true">' +
        '<div class="cred-modal cred-modal--form"><h3 class="panel-detalle-titulo">'+esc(modal.titulo)+'</h3>' +
        '<form id="credForm">' +
          '<div class="form-fila">' +
            '<label class="campo"><span>Nombre completo</span><input id="fNombre" required maxlength="120" value="'+esc(c.nombre||'')+'"></label>' +
            '<label class="campo"><span>Cargo</span><select id="fCargo">'+CARGOS.map(function(x){return '<option'+(x===(c.cargo||'Miembro')?' selected':'')+'>'+x+'</option>';}).join('')+'</select></label>' +
          '</div>' +
          '<div class="form-fila">' +
            '<label class="campo"><span>DNI (opcional)</span><input id="fDni" maxlength="20" value="'+esc(c.dni||'')+'"></label>' +
            '<label class="campo"><span>Código</span><input id="fCodigo" maxlength="40" value="'+esc(c.codigo||codigoNuevo())+'"></label>' +
          '</div>' +
          '<div class="form-fila">' +
            '<label class="campo"><span>Emisión</span><input id="fEmision" type="date" value="'+esc(c.emision||hoyIso())+'"></label>' +
            '<label class="campo"><span>Vigencia</span><input id="fVence" type="date" value="'+esc(c.vencimiento||'')+'"></label>' +
          '</div>' +
          '<div class="form-fila">' +
            '<label class="campo"><span>Estado</span><select id="fEstado">'+ESTADOS.map(function(x){return '<option value="'+x+'"'+(x===(c.estado||'activo')?' selected':'')+'>'+estadoLabel(x)+'</option>';}).join('')+'</select></label>' +
            '<label class="campo"><span>Foto (opcional)</span><input id="fFoto" type="file" accept="image/*"></label>' +
          '</div>' +
          '<div class="form-acciones"><button type="submit" class="btn-primario">Guardar</button>' +
          '<button type="button" class="btn-secundario" id="credFormCancel">Cancelar</button></div>' +
          '<p class="nota-ui">Se guarda en esta sesión (sin backend).</p>' +
        '</form></div></div>';
    }
    return '';
  }

  function wire(){
    var root = document.getElementById('credRoot');
    if (!root) return;
    root.querySelectorAll('[data-sel]').forEach(function(b){ b.addEventListener('click', function(){ seleccionadoId=b.getAttribute('data-sel'); render(); }); });
    var buscar=document.getElementById('credBuscar');
    if (buscar) buscar.addEventListener('input', function(){
      var q=(buscar.value||'').toLowerCase().trim();
      root.querySelectorAll('.cred-list-item').forEach(function(el){
        el.style.display = !q || el.textContent.toLowerCase().indexOf(q)>=0 ? '' : 'none';
      });
    });
    var nuevo=document.getElementById('credBtnNuevo');
    if (nuevo) nuevo.addEventListener('click', function(){ _fotoTmp=null; modal={tipo:'form', titulo:'Nuevo integrante', data:null}; render(); });
    var ed=document.getElementById('credBtnEditar');
    if (ed) ed.addEventListener('click', function(){ var c=integrantes.find(function(x){return x.id===seleccionadoId;}); if(c){ _fotoTmp=c.foto||null; modal={tipo:'form', titulo:'Editar integrante', data:c}; render(); } });
    function setEstado(nuevoEstado, titulo, texto){
      modal={tipo:'confirm', titulo:titulo, texto:texto, onOk:function(){ var c=integrantes.find(function(x){return x.id===seleccionadoId;}); if(c) c.estado=nuevoEstado; modal=null; render(); }};
      render();
    }
    var susp=document.getElementById('credBtnSuspender'); if(susp) susp.addEventListener('click', function(){ setEstado('suspendido','Suspender credencial','La credencial quedará como suspendida.'); });
    var reac=document.getElementById('credBtnReactivar'); if(reac) reac.addEventListener('click', function(){ setEstado('activo','Reactivar credencial','La credencial volverá a estado activo.'); });
    var rev=document.getElementById('credBtnRevocar'); if(rev) rev.addEventListener('click', function(){ setEstado('vencido','Marcar como vencida','La credencial se marcará como vencida.'); });

    var bg=document.getElementById('credModalBg');
    if (bg) bg.addEventListener('click', function(e){ if(e.target===bg){ modal=null; render(); } });
    var cOk=document.getElementById('credConfirmOk'); if(cOk) cOk.addEventListener('click', function(){ if(modal && modal.onOk) modal.onOk(); });
    var cCa=document.getElementById('credConfirmCancel'); if(cCa) cCa.addEventListener('click', function(){ modal=null; render(); });
    var fCa=document.getElementById('credFormCancel'); if(fCa) fCa.addEventListener('click', function(){ modal=null; render(); });

    var form=document.getElementById('credForm');
    if (form) form.addEventListener('submit', function(ev){
      ev.preventDefault();
      var data = {
        nombre: (document.getElementById('fNombre').value||'').trim(),
        cargo: document.getElementById('fCargo').value,
        dni: (document.getElementById('fDni').value||'').trim(),
        codigo: (document.getElementById('fCodigo').value||'').trim() || codigoNuevo(),
        emision: document.getElementById('fEmision').value,
        vencimiento: document.getElementById('fVence').value,
        estado: document.getElementById('fEstado').value,
        foto: _fotoTmp
      };
      if (!data.nombre) return;
      if (modal && modal.data && modal.data.id) {
        var i = integrantes.findIndex(function(x){return x.id===modal.data.id;});
        if (i>=0) integrantes[i] = Object.assign({}, integrantes[i], data);
        seleccionadoId = modal.data.id;
      } else {
        var n = Object.assign({ id: uid() }, data);
        integrantes.unshift(n); seleccionadoId = n.id;
      }
      modal=null; render();
    });
    var foto=document.getElementById('fFoto');
    if (foto) foto.addEventListener('change', function(){
      var file=foto.files && foto.files[0]; if(!file) return;
      var r=new FileReader(); r.onload=function(e){ _fotoTmp=String(e.target&&e.target.result||''); }; r.readAsDataURL(file);
    });
  }

  

  function actualizarConteo() {
    var n = (integrantes || []).length;
    window.__CEINZ_CREDENCIALES_COUNT__ = n;
    var el = document.getElementById('countCredenciales');
    if (el) el.textContent = String(n);
  }
  var _renderOrig = render;
  render = function() { _renderOrig(); actualizarConteo(); };
  window.CEINZCredencialesUI = {
    init: function() { render(); },
    render: render
  };
  window.CEINZCredenciales = { renderizar: render };
})();
