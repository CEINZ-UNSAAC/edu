/**
 * Módulo Credenciales (carnets) + vínculo con Cuenta.
 * - Fuente: backend (credentials.list). Creación (admin/superadmin) crea cuenta+credencial.
 */
(function () {
  'use strict';

  var integrantes = [];
  var seleccionadoId = null;
  var modal = null;
  var _fotoTmp = null;
  var _cargando = false;
  var _error = '';

  var CARGOS = ['Presidente', 'Vicepresidente', 'Secretario', 'Tesorero', 'Vocal', 'Coordinador', 'Miembro', 'Colaborador', 'Voluntario'];
  var ESTADOS = ['activo', 'suspendido', 'vencido'];

  function miUser(){ try { return window.CEINZAuth && CEINZAuth.getUser && CEINZAuth.getUser(); } catch(e){ return null; } }
  function miRol(){ var u=miUser(); return String((u&&u.role)||'').toUpperCase(); }
  function puedoGestionar(){ var r=miRol(); return r==='SUPERADMIN' || r==='ADMIN'; }
  function rolesPermitidos(){ var r=miRol(); if(r==='SUPERADMIN') return ['SUPERADMIN','ADMIN','MIEMBRO','VOLUNTARIO']; if(r==='ADMIN') return ['MIEMBRO','VOLUNTARIO']; return []; }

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
    var data = encodeURIComponent('CEINZ|'+(codigo||'SIN-CODIGO'));
    return 'https://api.qrserver.com/v1/create-qr-code/?size=120x120&margin=0&data='+data;
  }

  async function cargar() {
    _cargando = true; _error = ''; render();
    try {
      var resp = await window.CEINZApi.llamar('credentials.list', {});
      if (!resp || !resp.ok) throw new Error((resp && resp.error && resp.error.message) || 'No se pudo cargar credenciales');
      integrantes = (resp.data && resp.data.items) || [];
      if (!seleccionadoId && integrantes.length) seleccionadoId = integrantes[0].id;
      if (seleccionadoId && !integrantes.some(function(x){return x.id===seleccionadoId;})) seleccionadoId = integrantes[0] ? integrantes[0].id : null;
    } catch (e) {
      _error = e && e.message ? e.message : 'Error al cargar';
      integrantes = [];
    } finally {
      _cargando = false;
      render();
    }
  }

  function render() {
    var root = document.getElementById('credRoot');
    if (!root) return;
    if (_cargando) { root.innerHTML = '<div class="doc-vacio"><div class="doc-vacio-titulo">Cargando credenciales...</div></div>'; return; }
    if (_error) { root.innerHTML = '<div class="doc-vacio"><div class="doc-vacio-titulo">No se pudo cargar</div><div class="doc-vacio-texto">'+esc(_error)+'</div><p class="nota-ui" style="margin-top:8px;">Si acabas de actualizar el sistema, ejecuta <code>ceinzSetup()</code> en Apps Script.</p><button type="button" class="btn-secundario btn-chico" id="credReintentar" style="margin-top:10px;">Reintentar</button></div>'; var r=document.getElementById('credReintentar'); if(r) r.addEventListener('click', cargar); return; }

    if (!seleccionadoId && integrantes.length) seleccionadoId = integrantes[0].id;
    var sel = integrantes.filter(function(x){return x.id===seleccionadoId;})[0] || null;

    var lista = integrantes.map(function(c){
      var activo = c.id===seleccionadoId;
      var cuenta = c.cuenta;
      return '<button type="button" class="cred-list-item'+(activo?' es-activo':'')+'" data-sel="'+esc(c.id)+'">' +
        avatarHtml(c,'cred-list-avatar') +
        '<span class="cred-list-info">' +
          '<span class="cred-list-nombre">'+esc(c.nombre)+'</span>' +
          '<span class="cred-list-cargo">'+esc(c.cargo || 'Sin cargo') + (cuenta ? ' · @'+esc(cuenta.username || cuenta.vinculada ? (cuenta.username||'cuenta') : '') : '') + '</span>' +
        '</span>' +
        '<span class="cred-estado '+estadoClase(c.estado)+'">'+estadoLabel(c.estado)+'</span>' +
      '</button>';
    }).join('');
    if (!lista) lista = '<div class="doc-vacio" style="padding:18px 0;"><div class="doc-vacio-titulo">No hay integrantes</div><div class="doc-vacio-texto">'+(puedoGestionar() ? 'Crea una credencial (se creará también su cuenta de acceso).' : 'Aún no hay credenciales registradas.')+'</div></div>';

    var detalle = '';
    if (sel) {
      var cuenta = sel.cuenta;
      var cuentaHtml = cuenta
        ? '<div class="cred-cuenta-vinculada"><span class="cred-cuenta-label">Cuenta vinculada</span><span class="cred-cuenta-valor">@'+esc(cuenta.username || 'vinculada')+(cuenta.role ? ' · '+esc(cuenta.role) : '')+'</span></div>'
        : '<div class="cred-cuenta-vinculada cred-cuenta-vinculada--none"><span class="cred-cuenta-label">Cuenta vinculada</span><span class="cred-cuenta-valor">Sin cuenta</span></div>';

      detalle =
        '<div class="cred-detalle-acciones">' +
          (puedoGestionar() ? '<button type="button" class="btn-secundario btn-chico" id="credBtnNuevaRapida">+ Nueva credencial</button>' : '') +
        '</div>' +
        '<div class="cred-preview-wrap">' +
          '<div class="cred-card cred-card--mejorada" aria-label="Credencial">' +
            '<div class="cred-card-top">' +
              '<div class="cred-card-brand"><span class="cred-card-brand-name">CEINZ</span><span class="cred-card-brand-sub">Educación · Entomología</span></div>' +
              '<div class="cred-card-top-right"><span class="cred-estado '+estadoClase(sel.estado)+'">'+estadoLabel(sel.estado)+'</span></div>' +
            '</div>' +
            '<div class="cred-card-body">' +
              '<div class="cred-card-foto">'+avatarHtml(sel,'cred-foto')+'</div>' +
              '<div class="cred-card-datos">' +
                '<div class="cred-card-nombre">'+esc(sel.nombre)+'</div>' +
                '<div class="cred-card-cargo">'+esc(sel.cargo || 'Integrante')+'</div>' +
                cuentaHtml +
                '<dl class="cred-card-meta">' +
                  '<div><dt>Código</dt><dd>'+esc(sel.codigo || '—')+'</dd></div>' +
                  '<div><dt>DNI</dt><dd>'+esc(sel.dni || '—')+'</dd></div>' +
                  '<div><dt>Emisión</dt><dd>'+fmtFecha(sel.emision)+'</dd></div>' +
                  '<div><dt>Vigencia</dt><dd>'+fmtFecha(sel.vencimiento)+'</dd></div>' +
                '</dl>' +
              '</div>' +
              '<div class="cred-qr-wrap"><img src="'+qrUrl(sel.codigo)+'" alt="QR '+esc(sel.codigo||'')+'" class="cred-qr-img"><div class="cred-qr-caption">QR ilustrativo</div></div>' +
            '</div>' +
            '<div class="cred-card-foot"><span>Uso institucional · CEINZ Educación</span><span class="cred-card-foot-id">'+esc(sel.codigo || '')+'</span></div>' +
          '</div>' +
          '<p class="nota-ui" style="margin:10px 0 0;">Credencial (carnet) vinculada a una cuenta de acceso del sistema. QR ilustrativo.</p>' +
        '</div>';
    } else {
      detalle = '<div class="doc-vacio"><div class="doc-vacio-titulo">Selecciona un integrante</div><div class="doc-vacio-texto">Elige una persona de la lista'+(puedoGestionar() ? ' o crea una nueva credencial.' : '.')+'</div>' + (puedoGestionar()?'<div style="margin-top:12px;"><button type="button" class="btn-primario btn-chico" id="credBtnNuevaRapida">+ Nueva credencial</button></div>':'') + '</div>';
    }

    root.innerHTML =
      '<div class="doc-toolbar">' +
        '<label class="campo doc-buscar"><span>Buscar</span><input id="credBuscar" type="search" placeholder="Nombre, cargo, código…" autocomplete="off"></label>' +
        '<div style="display:flex;gap:8px;align-items:flex-end;">' +
          (puedoGestionar() ? '<button type="button" class="btn-primario" id="credBtnNuevo">Nueva credencial + cuenta</button>' : '') +
          '<button type="button" class="btn-secundario" id="credBtnRecargar">Recargar</button>' +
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
    if (modal.tipo === 'form') {
      var c = modal.data || {};
      var roles = rolesPermitidos();
      var roleOpts = roles.map(function(x){return '<option value="'+x+'"'+(x==='MIEMBRO'?' selected':'')+'>'+x+'</option>';}).join('');
      return '<div class="cred-modal-backdrop" id="credModalBg" role="dialog" aria-modal="true">' +
        '<div class="cred-modal cred-modal--form"><h3 class="panel-detalle-titulo">'+esc(modal.titulo)+'</h3>' +
        '<p class="nota-ui" style="margin:-4px 0 12px;">Se creará la <strong>credencial (carnet)</strong> y su <strong>cuenta de acceso</strong> vinculada.</p>' +
        '<form id="credForm">' +
          '<div class="form-fila">' +
            '<label class="campo"><span>Nombre completo</span><input id="fNombre" required maxlength="120" value="'+esc(c.nombre||'')+'"></label>' +
            '<label class="campo"><span>Cargo</span><select id="fCargo">'+CARGOS.map(function(x){return '<option'+(x===(c.cargo||'Miembro')?' selected':'')+'>'+x+'</option>';}).join('')+'</select></label>' +
          '</div>' +
          '<div class="form-fila">' +
            '<label class="campo"><span>DNI (opcional)</span><input id="fDni" maxlength="20" value="'+esc(c.dni||'')+'"></label>' +
            '<label class="campo"><span>Código credencial</span><input id="fCodigo" maxlength="40" value="'+esc(c.codigo||codigoNuevo())+'"></label>' +
          '</div>' +
          '<div class="form-fila">' +
            '<label class="campo"><span>Emisión</span><input id="fEmision" type="date" value="'+esc(c.emision||hoyIso())+'"></label>' +
            '<label class="campo"><span>Vigencia</span><input id="fVence" type="date" value="'+esc(c.vencimiento||'')+'"></label>' +
          '</div>' +
          '<label class="campo"><span>Foto (opcional)</span><input id="fFoto" type="file" accept="image/*"></label>' +
          '<hr style="border:none;border-top:1px solid var(--ceinz-borde);margin:14px 0;">' +
          '<h4 style="margin:0 0 10px;font-size:14px;color:var(--ceinz-texto);">Cuenta de acceso (vinculada)</h4>' +
          '<div class="form-fila">' +
            '<label class="campo"><span>Usuario</span><input id="fUsuario" required maxlength="60" placeholder="ej. nombre.apellido"></label>' +
            '<label class="campo"><span>Contraseña (vacío = aleatoria)</span><input id="fPassword" maxlength="200" placeholder="Opcional"></label>' +
          '</div>' +
          '<div class="form-fila">' +
            '<label class="campo"><span>Rol de cuenta</span><select id="fRol">'+roleOpts+'</select></label>' +
            '<div class="campo"><span>Estado cuenta</span><div style="padding:10px 0;font-size:13px;color:var(--ceinz-texto-sec);">Activa al crear</div></div>' +
          '</div>' +
          '<fieldset class="campo" style="border:1px solid var(--ceinz-borde);border-radius:10px;padding:10px 12px;">' +
            '<legend style="font-size:12px;color:var(--ceinz-texto-sec);padding:0 6px;">Permisos de la cuenta</legend>' +
            '<label style="margin-right:14px;"><input type="checkbox" id="pVer" checked> Ver</label>' +
            '<label style="margin-right:14px;"><input type="checkbox" id="pCrear"> Crear</label>' +
            '<label style="margin-right:14px;"><input type="checkbox" id="pEditar"> Editar</label>' +
            '<label><input type="checkbox" id="pEliminar"> Eliminar</label>' +
          '</fieldset>' +
          '<div id="credFormMsg" class="nota-ui" style="margin-top:8px;"></div>' +
          '<div class="form-acciones"><button type="submit" class="btn-primario" id="credFormGuardar">Crear credencial y cuenta</button>' +
          '<button type="button" class="btn-secundario" id="credFormCancel">Cancelar</button></div>' +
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
    function abrirNuevo(){ if(!puedoGestionar()) return; _fotoTmp=null; modal={tipo:'form', titulo:'Nueva credencial + cuenta', data:null}; render(); }
    var nuevo=document.getElementById('credBtnNuevo'); if (nuevo) nuevo.addEventListener('click', abrirNuevo);
    var nuevo2=document.getElementById('credBtnNuevaRapida'); if (nuevo2) nuevo2.addEventListener('click', abrirNuevo);
    var rec=document.getElementById('credBtnRecargar'); if (rec) rec.addEventListener('click', cargar);

    var bg=document.getElementById('credModalBg');
    if (bg) bg.addEventListener('click', function(e){ if(e.target===bg){ modal=null; render(); } });
    var fCa=document.getElementById('credFormCancel'); if(fCa) fCa.addEventListener('click', function(){ modal=null; render(); });

    var rol = document.getElementById('fRol');
    function syncPerms(){
      var v = rol ? rol.value : 'MIEMBRO';
      var admin = (v==='SUPERADMIN' || v==='ADMIN');
      var pVer=document.getElementById('pVer'), pCrear=document.getElementById('pCrear'), pEditar=document.getElementById('pEditar'), pEliminar=document.getElementById('pEliminar');
      if(pVer) pVer.checked = true;
      if(pCrear) pCrear.checked = admin;
      if(pEditar) pEditar.checked = admin;
      if(pEliminar) pEliminar.checked = admin;
    }
    if (rol) { rol.addEventListener('change', syncPerms); syncPerms(); }

    var form=document.getElementById('credForm');
    if (form) form.addEventListener('submit', async function(ev){
      ev.preventDefault();
      var msg = document.getElementById('credFormMsg');
      var btn = document.getElementById('credFormGuardar');
      if (btn) { btn.disabled=true; btn.textContent='Creando...'; }
      if (msg) msg.textContent = '';
      try {
        var payload = {
          nombre: (document.getElementById('fNombre').value||'').trim(),
          cargo: document.getElementById('fCargo').value,
          dni: (document.getElementById('fDni').value||'').trim(),
          codigo: (document.getElementById('fCodigo').value||'').trim(),
          emision: document.getElementById('fEmision').value,
          vencimiento: document.getElementById('fVence').value,
          foto: _fotoTmp || '',
          username: (document.getElementById('fUsuario').value||'').trim(),
          password: document.getElementById('fPassword').value || '',
          role: document.getElementById('fRol').value,
          permisos: {
            ver: !!document.getElementById('pVer').checked,
            crear: !!document.getElementById('pCrear').checked,
            editar: !!document.getElementById('pEditar').checked,
            eliminar: !!document.getElementById('pEliminar').checked
          }
        };
        if (!payload.nombre || !payload.username) throw new Error('Nombre y usuario son obligatorios.');
        var resp = await window.CEINZApi.llamar('users.createWithCredential', payload);
        if (!resp || !resp.ok) throw new Error((resp && resp.error && resp.error.message) || 'No se pudo crear');
        var temp = resp.data && resp.data.tempPassword;
        modal = null;
        await cargar();
        // show temp password via simple alert-like message in detail area
        if (temp) {
          window.alert('Cuenta creada.\nUsuario: ' + payload.username + '\nContraseña temporal: ' + temp + '\n\nGuarda esta contraseña.');
        }
      } catch (e) {
        if (msg) msg.textContent = (e && e.message) ? e.message : 'Error al crear';
        if (btn) { btn.disabled=false; btn.textContent='Crear credencial y cuenta'; }
      }
    });
    var foto=document.getElementById('fFoto');
    if (foto) foto.addEventListener('change', function(){
      var file=foto.files && foto.files[0]; if(!file) return;
      if (file.size > 150000) { alert('La imagen es muy grande (máx. 150KB). Usa una imagen más pequeña.'); foto.value=''; return; }
      var r=new FileReader(); r.onload=function(e){ _fotoTmp=String(e.target&&e.target.result||''); }; r.readAsDataURL(file);
    });
  }

  async function init() { await cargar(); }

  window.CEINZCredenciales = { renderizar: render };
  window.CEINZCredencialesUI = { init: init, render: render, cargar: cargar };
})();
