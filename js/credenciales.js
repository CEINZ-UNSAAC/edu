/**
 * Módulo Credenciales (carnets) - fuente única.
 * - Crear credencial (siempre) con opción de crear cuenta vinculada en el mismo formulario.
 * - Si se creó sin cuenta, botón "Crear cuenta" desde la ficha.
 * - Foto: se reduce automáticamente (canvas -> JPEG base64) antes de guardar.
 * - Galería NO se toca (ahí se conservan las imágenes originales).
 */
(function () {
  'use strict';

  var integrantes = [];
  var seleccionadoId = null;
  var modal = null;
  var _fotoReduced = '';
  var _cargando = false;
  var _error = '';

  var CARGOS = ['Presidente', 'Vicepresidente', 'Secretario', 'Tesorero', 'Vocal', 'Coordinador', 'Miembro', 'Colaborador', 'Voluntario'];
  var ESTADOS = ['activo', 'suspendido', 'vencido'];
  var ROLES_TODOS = ['SUPERADMIN', 'ADMIN', 'MIEMBRO', 'VOLUNTARIO'];
  var ROLES_ADMIN = ['MIEMBRO', 'VOLUNTARIO'];

  function miUser(){ try { return window.CEINZAuth && CEINZAuth.getUser && CEINZAuth.getUser(); } catch(e){ return null; } }
  function miRol(){ var u=miUser(); return String((u&&u.role)||'').toUpperCase(); }
  function puedoGestionar(){ var r=miRol(); return r==='SUPERADMIN' || r==='ADMIN'; }
  function esSuper(){ return miRol()==='SUPERADMIN'; }
  function rolesPermitidos(){ return esSuper() ? ROLES_TODOS : (miRol()==='ADMIN' ? ROLES_ADMIN : []); }

  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function hoyIso(){ var d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function fmtFecha(iso){ if(!iso) return '—'; var p=String(iso).split('-'); return p.length===3 ? (p[2]+'/'+p[1]+'/'+p[0]) : esc(iso); }
  function pad(n){ return String(n).padStart(4,'0'); }
  function codigoNuevo(){ return 'CEINZ-EDU-' + pad(integrantes.length+1+Math.floor(Math.random()*20)); }
  function estadoClase(e){ return e==='activo'?'cred-estado-activo':(e==='suspendido'?'cred-estado-suspendido':'cred-estado-vencido'); }
  function estadoLabel(e){ return e==='activo'?'Activo':(e==='suspendido'?'Suspendido':'Vencido'); }
  function iniciales(n){ return String(n||'').trim().split(/\s+/).slice(0,2).map(function(x){return (x[0]||'').toUpperCase();}).join('') || 'C'; }
  function avatarHtml(c, cls){
    cls = cls || 'cred-avatar';
    if (c && c.foto) {
      var imgCls = (cls === 'cred-list-avatar') ? cls : cls;
      return '<img class="'+imgCls+'" src="'+esc(c.foto)+'" alt="Foto de '+esc(c.nombre)+'">';
    }
    return '<div class="'+cls+' cred-iniciales" aria-hidden="true">'+esc(iniciales(c&&c.nombre))+'</div>';
  }
  function qrUrl(codigo){
    var data=encodeURIComponent('CEINZ|'+(codigo||'SIN-CODIGO'));
    return 'https://api.qrserver.com/v1/create-qr-code/?size=120x120&margin=0&data='+data;
  }

  /** Tarjeta de carnet reutilizable (panel y vista pública). Proporción fija, sin distorsión. */
  function cardHtml(c, opts){
    opts = opts || {};
    var cuentaHtml = opts.cuentaHtml || '';
    var publica = !!opts.publica;
    return '<div class="cred-card cred-card--mejorada'+(publica?' cred-card--publica':'')+'" aria-label="Credencial">'+
      '<div class="cred-card-top">'+
        '<div class="cred-card-brand"><span class="cred-card-brand-name">CEINZ</span><span class="cred-card-brand-sub">Educación · Entomología</span></div>'+
        (opts.sinEstado?'':'<div class="cred-card-top-right"><span class="cred-estado '+estadoClase(c.estado)+'">'+estadoLabel(c.estado)+'</span></div>')+
      '</div>'+
      '<div class="cred-card-body">'+
        '<div class="cred-card-foto">'+avatarHtml(c,'cred-foto')+'</div>'+
        '<div class="cred-card-datos">'+
          '<div class="cred-card-nombre">'+esc(c.nombre)+'</div>'+
          '<div class="cred-card-cargo">'+esc(c.cargo||'Integrante')+'</div>'+
          cuentaHtml+
          '<dl class="cred-card-meta">'+
            (publica?'':'<div><dt>DNI</dt><dd>'+esc(c.dni||'—')+'</dd></div>')+
            '<div><dt>Código</dt><dd>'+esc(c.codigo||'—')+'</dd></div>'+
            '<div><dt>Emisión</dt><dd>'+fmtFecha(c.emision)+'</dd></div>'+
            '<div><dt>Vigencia</dt><dd>'+fmtFecha(c.vencimiento)+'</dd></div>'+
          '</dl>'+
        '</div>'+
        '<div class="cred-qr-wrap"><img src="'+qrUrl(c.codigo)+'" alt="QR '+esc(c.codigo||'')+'" class="cred-qr-img"><div class="cred-qr-caption">QR ilustrativo</div></div>'+
      '</div>'+
      '<div class="cred-card-foot"><span>Uso institucional · CEINZ Educación</span><span class="cred-card-foot-id">'+esc(c.codigo||'')+'</span></div>'+
    '</div>';
  }

  /** Reduce imágenes pesadas a JPEG base64 pequeño (máx. 320px). Usa createImageBitmap si existe. */
  function reducirImagen(file, callback){
    if (!file || !/^image\//.test(file.type)) { callback(new Error('Selecciona una imagen.')); return; }

    function pintar(imgSource, w0, h0){
      var max = 320;
      var escala = Math.min(1, max / Math.max(w0, h0));
      var w = Math.max(1, Math.round(w0*escala));
      var h = Math.max(1, Math.round(h0*escala));
      var data = '';
      // El backend limita la petición a 100000 caracteres; dejamos margen para el resto del payload.
      var LIMITE = 60000;
      for (var intento = 0; intento < 8; intento++) {
        var canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,w,h);
        ctx.drawImage(imgSource, 0, 0, w, h);
        data = canvas.toDataURL('image/jpeg', 0.72);
        if (data.length < LIMITE) break;
        w = Math.max(1, Math.round(w * 0.8));
        h = Math.max(1, Math.round(h * 0.8));
      }
      callback(null, data);
    }

    if (typeof createImageBitmap === 'function') {
      createImageBitmap(file).then(function(bitmap){
        try { pintar(bitmap, bitmap.width, bitmap.height); }
        catch (e) { callback(new Error('No se pudo reducir la imagen.')); }
        finally { if (bitmap.close) bitmap.close(); }
      }).catch(function(){
        fallbackFileReader(file, pintar, callback);
      });
      return;
    }
    fallbackFileReader(file, pintar, callback);
  }

  function fallbackFileReader(file, pintar, callback){
    var reader = new FileReader();
    reader.onerror = function(){ callback(new Error('No se pudo leer la imagen.')); };
    reader.onload = function(ev){
      var img = new Image();
      img.onerror = function(){ callback(new Error('No se pudo procesar la imagen.')); };
      img.onload = function(){ pintar(img, img.width, img.height); };
      img.src = String(ev.target && ev.target.result || '');
    };
    reader.readAsDataURL(file);
  }

  async function cargar(){
    _cargando=true; _error=''; render();
    try {
      var resp = await window.CEINZApi.llamar('credentials.list', {});
      if (!resp || !resp.ok) throw new Error((resp&&resp.error&&resp.error.message)||'No se pudo cargar credenciales');
      integrantes = (resp.data&&resp.data.items)||[];
      if (!seleccionadoId && integrantes.length) seleccionadoId=integrantes[0].id;
      if (seleccionadoId && !integrantes.some(function(x){return x.id===seleccionadoId;})) seleccionadoId=integrantes[0]?integrantes[0].id:null;
    } catch (e){
      _error = e&&e.message?e.message:'Error al cargar';
      integrantes=[];
    } finally {
      _cargando=false; render();
    }
  }

  function render(){
    var root=document.getElementById('credRoot');
    if (!root) return;
    if (_cargando){ root.innerHTML='<div class="doc-vacio"><div class="doc-vacio-titulo">Cargando credenciales...</div></div>'; return; }
    if (_error){
      root.innerHTML='<div class="doc-vacio"><div class="doc-vacio-titulo">No se pudo cargar</div><div class="doc-vacio-texto">'+esc(_error)+'</div><p class="nota-ui">Si acabas de actualizar el sistema, ejecuta <code>ceinzSetup()</code> en Apps Script.</p><button type="button" class="btn-secundario btn-chico" id="credReintentar" style="margin-top:10px;">Reintentar</button></div>';
      var r=document.getElementById('credReintentar'); if(r) r.addEventListener('click',cargar); return;
    }

    if (!seleccionadoId && integrantes.length) seleccionadoId=integrantes[0].id;
    var sel=integrantes.filter(function(x){return x.id===seleccionadoId;})[0]||null;

    var lista=integrantes.map(function(c){
      var activo=c.id===seleccionadoId;
      var cuenta=c.cuenta;
      var sub=c.cargo||'Sin cargo';
      if (cuenta) sub+=' · @'+esc(cuenta.username||'cuenta');
      return '<button type="button" class="cred-list-item'+(activo?' es-activo':'')+'" data-sel="'+esc(c.id)+'">'+
        avatarHtml(c,'cred-list-avatar')+
        '<span class="cred-list-info"><span class="cred-list-nombre">'+esc(c.nombre)+'</span><span class="cred-list-cargo">'+esc(sub)+'</span></span>'+
        '<span class="cred-estado '+estadoClase(c.estado)+'">'+estadoLabel(c.estado)+'</span>'+
      '</button>';
    }).join('');
    if (!lista) lista='<div class="doc-vacio" style="padding:18px 0;"><div class="doc-vacio-titulo">No hay credenciales</div><div class="doc-vacio-texto">'+(puedoGestionar()?'Crea una credencial. Si lo necesita, crea también su cuenta de acceso.':'Aún no hay credenciales registradas.')+'</div></div>';

    var detalle='';
    if (sel){
      var cuenta=sel.cuenta;
      var cuentaHtml = cuenta
        ? '<div class="cred-cuenta-vinculada"><span class="cred-cuenta-label">Cuenta vinculada</span><span class="cred-cuenta-valor">@'+esc(cuenta.username||'vinculada')+(cuenta.role?' · '+esc(cuenta.role):'')+'</span></div>'
        : '<div class="cred-cuenta-vinculada cred-cuenta-vinculada--none"><span class="cred-cuenta-label">Cuenta vinculada</span><span class="cred-cuenta-valor">Sin cuenta</span>'+
          (puedoGestionar()?'<button type="button" class="btn-primario btn-chico" id="credBtnCrearCuenta" style="margin-top:8px;">Crear cuenta para esta credencial</button>':'')+
          '</div>';

      detalle =
        '<div class="cred-detalle-acciones">'+
          (puedoGestionar()?'<button type="button" class="btn-secundario btn-chico" id="credBtnNuevaRapida">+ Nueva credencial</button>':'')+
          (puedoGestionar()?'<button type="button" class="btn-secundario btn-chico" id="credBtnEditar">Editar credencial'+(esSuper()?' y cuenta':'')+'</button>':'')+
        '</div>'+
        '<div class="cred-preview-wrap">'+
          cardHtml(sel, { cuentaHtml: cuentaHtml })+
          '<p class="nota-ui" style="margin:10px 0 0;">Carnet vinculado a una cuenta de acceso. La foto se guarda reducida automáticamente. QR ilustrativo.</p>'+
        '</div>';
    } else {
      detalle='<div class="doc-vacio"><div class="doc-vacio-titulo">Selecciona una credencial</div><div class="doc-vacio-texto">Elige una persona de la lista'+(puedoGestionar()?' o crea una nueva.':'.')+'</div>'+(puedoGestionar()?'<div style="margin-top:12px;"><button type="button" class="btn-primario btn-chico" id="credBtnNuevaRapida">+ Nueva credencial</button></div>':'')+'</div>';
    }

    root.innerHTML=
      '<div class="doc-toolbar">'+
        '<label class="campo doc-buscar"><span>Buscar</span><input id="credBuscar" type="search" placeholder="Nombre, cargo, código…" autocomplete="off"></label>'+
        '<div style="display:flex;gap:8px;align-items:flex-end;">'+
          (puedoGestionar()?'<button type="button" class="btn-primario" id="credBtnNuevo">Nueva credencial</button>':'')+
          '<button type="button" class="btn-secundario" id="credBtnRecargar">Recargar</button>'+
        '</div>'+
      '</div>'+
      '<div class="cred-layout"><div class="cred-lista">'+lista+'</div><div class="cred-detalle">'+detalle+'</div></div>'+
      renderModal();
    wire();
  }

  function permsDefaultsFor(role){
    var admin=(role==='SUPERADMIN'||role==='ADMIN');
    return { ver:true, crear:admin, editar:admin, eliminar:admin };
  }

  function renderModal(){
    if (!modal) return '';
    if (modal.tipo==='form'){
      var roles=rolesPermitidos();
      var roleOpts=roles.map(function(x){return '<option value="'+x+'"'+(x==='MIEMBRO'?' selected':'')+'>'+x+'</option>';}).join('');
      var checked=modal.crearCuenta?' checked':'';
      var cuentaCampos=modal.crearCuenta?cuentaFields(roles,roleOpts):'';
      return '<div class="cred-modal-backdrop" id="credModalBg" role="dialog" aria-modal="true">'+
        '<div class="cred-modal cred-modal--form"><h3 class="panel-detalle-titulo">Nueva credencial</h3>'+
        '<p class="nota-ui" style="margin:-4px 0 12px;">La credencial es obligatoria. Marca “Crear cuenta” si esta persona también debe ingresar al sistema.</p>'+
        '<form id="credForm">'+
          '<div class="form-fila">'+
            '<label class="campo"><span>Nombre completo</span><input id="fNombre" required maxlength="120" value="'+esc(modal.data&&modal.data.nombre||'')+'"></label>'+
            '<label class="campo"><span>Cargo</span><select id="fCargo">'+CARGOS.map(function(x){return '<option'+(x==='Miembro'?' selected':'')+'>'+x+'</option>';}).join('')+'</select></label>'+
          '</div>'+
          '<div class="form-fila">'+
            '<label class="campo"><span>DNI (opcional)</span><input id="fDni" maxlength="20"></label>'+
            '<label class="campo"><span>Código credencial</span><input id="fCodigo" maxlength="40" value="'+codigoNuevo()+'"></label>'+
          '</div>'+
          '<div class="form-fila">'+
            '<label class="campo"><span>Emisión</span><input id="fEmision" type="date" value="'+hoyIso()+'"></label>'+
            '<label class="campo"><span>Vigencia</span><input id="fVence" type="date"></label>'+
          '</div>'+
          '<label class="campo"><span>Foto (se reduce automáticamente)</span><input id="fFoto" type="file" accept="image/*"><span class="nota-ui" id="fFotoNota" style="margin-top:4px;">Sin foto seleccionada</span></label>'+
          '<hr style="border:none;border-top:1px solid var(--ceinz-borde);margin:14px 0;">'+
          '<label style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600;color:var(--ceinz-texto);"><input type="checkbox" id="fCrearCuenta"'+checked+'> Crear también su cuenta de acceso</label>'+
          '<div id="credCuentaCampos">'+cuentaCampos+'</div>'+
          '<div id="credFormMsg" class="nota-ui" style="margin-top:8px;"></div>'+
          '<div class="form-acciones"><button type="submit" class="btn-primario" id="credFormGuardar">Crear credencial</button>'+
          '<button type="button" class="btn-secundario" id="credFormCancel">Cancelar</button></div>'+
        '</form></div></div>';
    }
    if (modal.tipo==='cuenta'){
      var roles2=rolesPermitidos();
      var opts2=roles2.map(function(x){return '<option value="'+x+'"'+(x==='MIEMBRO'?' selected':'')+'>'+x+'</option>';}).join('');
      return '<div class="cred-modal-backdrop" id="credModalBg" role="dialog" aria-modal="true">'+
        '<div class="cred-modal cred-modal--form"><h3 class="panel-detalle-titulo">Crear cuenta</h3>'+
        '<p class="nota-ui" style="margin:-4px 0 12px;">Para: <strong>'+esc(modal.cred&&modal.cred.nombre||'')+'</strong>. '+(esSuper()?'Puedes asignar cualquier rol.':'Como ADMIN solo puedes crear MIEMBRO o VOLUNTARIO.')+'</p>'+
        '<form id="credForm">'+
          cuentaFields(roles2,opts2)+
          '<div id="credFormMsg" class="nota-ui" style="margin-top:8px;"></div>'+
          '<div class="form-acciones"><button type="submit" class="btn-primario" id="credFormGuardar">Crear cuenta vinculada</button>'+
          '<button type="button" class="btn-secundario" id="credFormCancel">Cancelar</button></div>'+
        '</form></div></div>';
    }
    if (modal.tipo==='editar'){
      var c=modal.cred||{};
      var cuenta=c.cuenta||null;
      var extra='';
      if (esSuper() && cuenta){
        var roles3=rolesPermitidos();
        var opts3=roles3.map(function(x){return '<option value="'+x+'"'+(x===cuenta.role?' selected':'')+'>'+x+'</option>';}).join('');
        extra='<hr style="border:none;border-top:1px solid var(--ceinz-borde);margin:14px 0;">'+
          '<h4 style="margin:0 0 10px;font-size:14px;color:var(--ceinz-texto);">Cuenta vinculada (solo SUPERADMIN)</h4>'+
          '<div class="form-fila">'+
            '<label class="campo"><span>Usuario</span><input id="eUsuario" maxlength="60" value="'+esc(cuenta.username||'')+'"></label>'+
            '<label class="campo"><span>Nueva contraseña (vacío = no cambiar)</span><input id="ePassword" maxlength="200" placeholder="Opcional"></label>'+
          '</div>'+
          '<div class="form-fila">'+
            '<label class="campo"><span>Rol</span><select id="eRol">'+opts3+'</select></label>'+
            '<label class="campo"><span>Estado</span><select id="eStatus"><option value="active"'+(cuenta.status==='active'?' selected':'')+'>Activa</option><option value="inactive"'+(cuenta.status==='inactive'?' selected':'')+'>Inactiva</option></select></label>'+
          '</div>'+
          '<fieldset class="campo" style="border:1px solid var(--ceinz-borde);border-radius:10px;padding:10px 12px;">'+
            '<legend style="font-size:12px;color:var(--ceinz-texto-sec);padding:0 6px;">Permisos</legend>'+
            '<label style="margin-right:14px;"><input type="checkbox" id="eVer"'+(cuenta.permisos&&cuenta.permisos.ver?' checked':'')+'> Ver</label>'+
            '<label style="margin-right:14px;"><input type="checkbox" id="eCrear"'+(cuenta.permisos&&cuenta.permisos.crear?' checked':'')+'> Crear</label>'+
            '<label style="margin-right:14px;"><input type="checkbox" id="eEditar"'+(cuenta.permisos&&cuenta.permisos.editar?' checked':'')+'> Editar</label>'+
            '<label><input type="checkbox" id="eEliminar"'+(cuenta.permisos&&cuenta.permisos.eliminar?' checked':'')+'> Eliminar</label>'+
          '</fieldset>';
      }
      return '<div class="cred-modal-backdrop" id="credModalBg" role="dialog" aria-modal="true">'+
        '<div class="cred-modal cred-modal--form"><h3 class="panel-detalle-titulo">Editar credencial</h3>'+
        '<form id="credForm">'+
          '<div class="form-fila">'+
            '<label class="campo"><span>Nombre completo</span><input id="eNombre" required maxlength="120" value="'+esc(c.nombre||'')+'"></label>'+
            '<label class="campo"><span>Cargo</span><input id="eCargo" maxlength="80" value="'+esc(c.cargo||'')+'"></label>'+
          '</div>'+
          '<div class="form-fila">'+
            '<label class="campo"><span>DNI</span><input id="eDni" maxlength="30" value="'+esc(c.dni||'')+'"></label>'+
            '<label class="campo"><span>Código</span><input id="eCodigo" maxlength="60" value="'+esc(c.codigo||'')+'"></label>'+
          '</div>'+
          '<div class="form-fila">'+
            '<label class="campo"><span>Emisión</span><input id="eEmision" type="date" value="'+esc(c.emision||'')+'"></label>'+
            '<label class="campo"><span>Vigencia</span><input id="eVence" type="date" value="'+esc(c.vencimiento||'')+'"></label>'+
          '</div>'+
          '<label class="campo"><span>Estado credencial</span><select id="eEstadoCred">'+ESTADOS.map(function(x){return '<option'+(x===(c.estado||'activo')?' selected':'')+'>'+x+'</option>';}).join('')+'</select></label>'+
          '<label class="campo"><span>Cambiar foto (se reduce automáticamente)</span><input id="eFoto" type="file" accept="image/*"><span class="nota-ui" id="eFotoNota" style="margin-top:4px;">Dejar vacío para conservar la actual</span></label>'+
          extra+
          '<div id="credFormMsg" class="nota-ui" style="margin-top:8px;"></div>'+
          '<div class="form-acciones"><button type="submit" class="btn-primario" id="credFormGuardar">Guardar cambios</button>'+
          '<button type="button" class="btn-secundario" id="credFormCancel">Cancelar</button></div>'+
        '</form></div></div>';
    }
    return '';
  }

  function cuentaFields(roles, roleOpts){
    return '<div class="form-fila">'+
        '<label class="campo"><span>Usuario</span><input id="fUsuario" maxlength="60" placeholder="ej. nombre.apellido"></label>'+
        '<label class="campo"><span>Contraseña (vacío = aleatoria)</span><input id="fPassword" maxlength="200" placeholder="Opcional"></label>'+
      '</div>'+
      '<div class="form-fila">'+
        '<label class="campo"><span>Rol de cuenta</span><select id="fRol">'+roleOpts+'</select></label>'+
        '<div class="campo"><span>Estado cuenta</span><div style="padding:10px 0;font-size:13px;color:var(--ceinz-texto-sec);">Activa al crear</div></div>'+
      '</div>'+
      '<fieldset class="campo" style="border:1px solid var(--ceinz-borde);border-radius:10px;padding:10px 12px;">'+
        '<legend style="font-size:12px;color:var(--ceinz-texto-sec);padding:0 6px;">Permisos de la cuenta</legend>'+
        '<label style="margin-right:14px;"><input type="checkbox" id="pVer" checked> Ver</label>'+
        '<label style="margin-right:14px;"><input type="checkbox" id="pCrear"> Crear</label>'+
        '<label style="margin-right:14px;"><input type="checkbox" id="pEditar"> Editar</label>'+
        '<label><input type="checkbox" id="pEliminar"> Eliminar</label>'+
      '</fieldset>';
  }

  function syncPerms(){
    var rol=document.getElementById('fRol');
    var p=permsDefaultsFor(rol?rol.value:'MIEMBRO');
    ['pVer','pCrear','pEditar','pEliminar'].forEach(function(id){
      var el=document.getElementById(id); if(el) el.checked=!!p[id.slice(1).toLowerCase()];
    });
  }

  function wire(){
    var root=document.getElementById('credRoot');
    if (!root) return;
    root.querySelectorAll('[data-sel]').forEach(function(b){ b.addEventListener('click',function(){ seleccionadoId=b.getAttribute('data-sel'); render(); }); });
    var buscar=document.getElementById('credBuscar');
    if(buscar) buscar.addEventListener('input',function(){
      var q=(buscar.value||'').toLowerCase().trim();
      root.querySelectorAll('.cred-list-item').forEach(function(el){ el.style.display=!q||el.textContent.toLowerCase().indexOf(q)>=0?'':'none'; });
    });
    function abrirNuevo(){ if(!puedoGestionar()) return; _fotoReduced=''; modal={tipo:'form',crearCuenta:false,data:null}; render(); }
    var nuevo=document.getElementById('credBtnNuevo'); if(nuevo) nuevo.addEventListener('click',abrirNuevo);
    var rapido=document.getElementById('credBtnNuevaRapida'); if(rapido) rapido.addEventListener('click',abrirNuevo);
    var crearCuentaSel=document.getElementById('credBtnCrearCuenta');
    if(crearCuentaSel) crearCuentaSel.addEventListener('click',function(){
      if(!puedoGestionar()) return;
      var actual=integrantes.filter(function(x){return x.id===seleccionadoId;})[0]||null;
      if(!actual) return;
      modal={tipo:'cuenta',cred:actual}; render();
    });
    var btnEditar=document.getElementById('credBtnEditar');
    if(btnEditar) btnEditar.addEventListener('click',function(){
      if(!puedoGestionar()) return;
      var actual=integrantes.filter(function(x){return x.id===seleccionadoId;})[0]||null;
      if(!actual) return;
      _fotoReduced=''; modal={tipo:'editar',cred:actual}; render();
    });
    var rec=document.getElementById('credBtnRecargar'); if(rec) rec.addEventListener('click',cargar);

    var bg=document.getElementById('credModalBg');
    if(bg) bg.addEventListener('click',function(e){ if(e.target===bg){ modal=null; render(); } });
    var cancel=document.getElementById('credFormCancel'); if(cancel) cancel.addEventListener('click',function(){ modal=null; render(); });

    var chk=document.getElementById('fCrearCuenta');
    if(chk) chk.addEventListener('change',function(){
      modal.crearCuenta=chk.checked;
      var holder=document.getElementById('credCuentaCampos');
      if(holder){
        var roles=rolesPermitidos();
        holder.innerHTML=chk.checked?cuentaFields(roles,roles.map(function(x){return '<option value="'+x+'"'+(x==='MIEMBRO'?' selected':'')+'>'+x+'</option>';}).join('')):'';
        syncPerms();
      }
      var btn=document.getElementById('credFormGuardar');
      if(btn) btn.textContent=chk.checked?'Crear credencial y cuenta':'Crear credencial';
    });

    var rol=document.getElementById('fRol'); if(rol) rol.addEventListener('change',syncPerms);
    syncPerms();

    function conFoto(idInput, idNota){
      var foto=document.getElementById(idInput);
      if(!foto) return;
      foto.addEventListener('change',function(){
        var file=foto.files&&foto.files[0]; if(!file) return;
        var nota=document.getElementById(idNota); if(nota) nota.textContent='Reduciendo imagen...';
        reducirImagen(file,function(err,data){
          if(err){ if(nota) nota.textContent=err.message; _fotoReduced=''; return; }
          _fotoReduced=data;
          var kb=Math.round((data.length*0.75)/1024);
          if(nota) nota.textContent='Lista · ~'+kb+' KB (reduce automáticamente)';
        });
      });
    }
    conFoto('fFoto','fFotoNota');
    conFoto('eFoto','eFotoNota');

    var form=document.getElementById('credForm');
    if(form) form.addEventListener('submit',async function(ev){
      ev.preventDefault();
      var msg=document.getElementById('credFormMsg');
      var btn=document.getElementById('credFormGuardar');
      if(btn){ btn.disabled=true; btn.textContent='Guardando...'; }
      if(msg) msg.textContent='';
      try {
        if (modal.tipo==='editar'){
          var c=modal.cred;
          var payloadE={
            id:c.id, version:c.version,
            nombre:(document.getElementById('eNombre').value||'').trim(),
            cargo:(document.getElementById('eCargo').value||'').trim(),
            dni:(document.getElementById('eDni').value||'').trim(),
            codigo:(document.getElementById('eCodigo').value||'').trim(),
            emision:document.getElementById('eEmision').value,
            vencimiento:document.getElementById('eVence').value,
            estado:document.getElementById('eEstadoCred').value
          };
          if(_fotoReduced) payloadE.foto=_fotoReduced;
          if(!payloadE.nombre) throw new Error('El nombre es obligatorio.');
          if (esSuper() && c.cuenta){
            payloadE.userVersion=c.cuenta.version;
            payloadE.username=(document.getElementById('eUsuario').value||'').trim();
            payloadE.password=document.getElementById('ePassword').value||'';
            payloadE.role=document.getElementById('eRol').value;
            payloadE.status=document.getElementById('eStatus').value;
            payloadE.permisos={
              ver:!!document.getElementById('eVer').checked,
              crear:!!document.getElementById('eCrear').checked,
              editar:!!document.getElementById('eEditar').checked,
              eliminar:!!document.getElementById('eEliminar').checked
            };
            if(!payloadE.username) throw new Error('El usuario es obligatorio.');
          }
          var respE=await ejecutar('credentials.update',payloadE);
          var tempE=respE&&respE.data&&respE.data.tempPassword;
          modal=null; await cargar();
          if(tempE) window.alert('Contraseña actualizada.\nUsuario: '+(c.cuenta&&c.cuenta.username||'')+'\nNueva contraseña: '+tempE+'\n\nGuárdala en un lugar seguro.');
        } else if (modal.tipo==='cuenta'){
          var payloadC={
            credentialId: modal.cred.id,
            username:(document.getElementById('fUsuario').value||'').trim(),
            password:document.getElementById('fPassword').value||'',
            role:document.getElementById('fRol').value,
            permisos:{
              ver:!!document.getElementById('pVer').checked,
              crear:!!document.getElementById('pCrear').checked,
              editar:!!document.getElementById('pEditar').checked,
              eliminar:!!document.getElementById('pEliminar').checked
            }
          };
          if(!payloadC.username) throw new Error('El usuario es obligatorio.');
          await ejecutar('credentials.createAccount',payloadC);
          modal=null; await cargar();
        } else {
          var payload={
            nombre:(document.getElementById('fNombre').value||'').trim(),
            cargo:document.getElementById('fCargo').value,
            dni:(document.getElementById('fDni').value||'').trim(),
            codigo:(document.getElementById('fCodigo').value||'').trim(),
            emision:document.getElementById('fEmision').value,
            vencimiento:document.getElementById('fVence').value,
            foto:_fotoReduced
          };
          if(!payload.nombre) throw new Error('El nombre es obligatorio.');
          var crear=!!document.getElementById('fCrearCuenta').checked;
          if(crear){
            payload.crearCuenta=true;
            payload.username=(document.getElementById('fUsuario').value||'').trim();
            payload.password=document.getElementById('fPassword').value||'';
            payload.role=document.getElementById('fRol').value;
            payload.permisos={
              ver:!!document.getElementById('pVer').checked,
              crear:!!document.getElementById('pCrear').checked,
              editar:!!document.getElementById('pEditar').checked,
              eliminar:!!document.getElementById('pEliminar').checked
            };
            if(!payload.username) throw new Error('El usuario es obligatorio al crear cuenta.');
          }
          var resp=await ejecutar('credentials.create',payload);
          var temp=resp&&resp.data&&resp.data.tempPassword;
          seleccionadoId=resp&&resp.data&&resp.data.credential&&resp.data.credential.id||null;
          modal=null; await cargar();
          if(temp) window.alert('Cuenta creada.\nUsuario: '+payload.username+'\nContraseña temporal: '+temp+'\n\nGuárdala en un lugar seguro.');
        }
      } catch(e){
        if(msg) msg.textContent=(e&&e.message)?e.message:'Error al guardar';
        if(btn){ btn.disabled=false; btn.textContent=modal&&modal.tipo==='cuenta'?'Crear cuenta vinculada':'Crear credencial'; }
      }
    });
  }

  async function ejecutar(action,payload){
    var resp=await window.CEINZApi.llamar(action,payload);
    if(!resp||!resp.ok) throw new Error((resp&&resp.error&&resp.error.message)||'No se pudo guardar');
    return resp;
  }

  async function init(){ await cargar(); }

  window.CEINZCredenciales={renderizar:render,cardHtml:cardHtml,estadoClase:estadoClase,estadoLabel:estadoLabel,fmtFecha:fmtFecha,avatarHtml:avatarHtml};
  window.CEINZCredencialesUI={init:init,render:render,cargar:cargar};
})();
