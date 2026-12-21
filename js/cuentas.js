/**
 * Cuentas y accesos (solo SUPERADMIN/ADMIN).
 * Crea cuenta + credencial vinculada. Permisos por casillas.
 */
(function () {
  'use strict';

  var cuentas = [];
  var toast = null;

  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function miRol(){ var u = window.CEINZAuth && CEINZAuth.getUser && CEINZAuth.getUser(); return String((u&&u.role)||'').toUpperCase(); }
  function puedoGestionar(){ var r=miRol(); return r==='SUPERADMIN' || r==='ADMIN'; }
  function rolesPermitidos(){
    var r=miRol();
    if (r==='SUPERADMIN') return ['SUPERADMIN','ADMIN','MIEMBRO','VOLUNTARIO'];
    if (r==='ADMIN') return ['MIEMBRO','VOLUNTARIO'];
    return [];
  }
  function setToast(tipo,msg){ toast = msg ? {tipo:tipo,msg:msg} : null; }

  function normalizarPermisos(p, role){
    role=String(role||'').toUpperCase();
    var admin = (role==='SUPERADMIN'||role==='ADMIN');
    p=p||{};
    return {
      ver: p.ver !== undefined ? !!p.ver : true,
      crear: p.crear !== undefined ? !!p.crear : admin,
      editar: p.editar !== undefined ? !!p.editar : admin,
      eliminar: p.eliminar !== undefined ? !!p.eliminar : admin
    };
  }

  async function cargar() {
    var resp = await window.CEINZApi.llamar('users.list', {});
    if (!resp || !resp.ok) throw new Error((resp && resp.error && resp.error.message) || 'No se pudo cargar cuentas');
    cuentas = (resp.data && resp.data.items) || [];
  }

  function render() {
    var root = document.getElementById('cuentasRoot');
    if (!root) return;
    if (!puedoGestionar()) {
      root.innerHTML = '<div class="doc-vacio"><div class="doc-vacio-titulo">Sin acceso</div><div class="doc-vacio-texto">Solo SUPERADMIN o ADMIN pueden gestionar cuentas.</div></div>';
      return;
    }
    var roles = rolesPermitidos();
    var filas = cuentas.map(function(u){
      var c = u.credencial || {};
      var p = u.permisos || {};
      var perms = ['ver','crear','editar','eliminar'].filter(function(k){return p[k];}).join(', ') || 'ninguno';
      return '<tr>' +
        '<td data-label="Usuario"><strong>'+esc(u.username)+'</strong><div class="tabla-sub">'+esc(c.nombre||'Sin credencial')+'</div></td>' +
        '<td data-label="Rol">'+esc(u.role)+'</td>' +
        '<td data-label="Estado">'+esc(u.status)+'</td>' +
        '<td data-label="Permisos">'+esc(perms)+'</td>' +
        '<td data-label="Credencial">'+esc(c.codigo||'—')+'</td>' +
      '</tr>';
    }).join('');
    if (!filas) filas = '<tr><td colspan="5" class="tabla-vacia">No hay cuentas registradas.</td></tr>';

    var toastHtml = toast ? '<div class="doc-alerta '+(toast.tipo==='error'?'doc-alerta-error':'doc-alerta-ok')+'" style="margin-bottom:12px;">'+esc(toast.msg)+'</div>' : '';

    root.innerHTML =
      toastHtml +
      '<div class="doc-layout">' +
        '<div class="panel-detalle">' +
          '<h3 class="panel-detalle-titulo">Crear cuenta + credencial</h3>' +
          '<form id="formCuentaNueva">' +
            '<div class="form-fila">' +
              '<label class="campo"><span>Nombre completo</span><input id="cNombre" required maxlength="120" placeholder="Nombre de la persona"></label>' +
              '<label class="campo"><span>Cargo</span><input id="cCargo" maxlength="80" placeholder="Ej. Miembro"></label>' +
            '</div>' +
            '<div class="form-fila">' +
              '<label class="campo"><span>Usuario</span><input id="cUsuario" required maxlength="60" placeholder="usuario"></label>' +
              '<label class="campo"><span>Contraseña (opcional)</span><input id="cPassword" maxlength="200" placeholder="Vacío = aleatoria"></label>' +
            '</div>' +
            '<div class="form-fila">' +
              '<label class="campo"><span>Rol</span><select id="cRol">'+roles.map(function(r){return '<option value="'+r+'">'+r+'</option>';}).join('')+'</select></label>' +
              '<label class="campo"><span>Código credencial (opcional)</span><input id="cCodigo" maxlength="60" placeholder="CEINZ-..."></label>' +
            '</div>' +
            '<div class="form-fila">' +
              '<label class="campo"><span>DNI (opcional)</span><input id="cDni" maxlength="30"></label>' +
              '<label class="campo"><span>Vigencia (opcional)</span><input id="cVence" type="date"></label>' +
            '</div>' +
            '<fieldset class="campo" style="border:1px solid var(--ceinz-borde);border-radius:10px;padding:10px 12px;">' +
              '<legend style="font-size:12px;color:var(--ceinz-texto-sec);padding:0 6px;">Permisos</legend>' +
              '<label style="margin-right:14px;"><input type="checkbox" id="pVer" checked> Ver</label>' +
              '<label style="margin-right:14px;"><input type="checkbox" id="pCrear"> Crear</label>' +
              '<label style="margin-right:14px;"><input type="checkbox" id="pEditar"> Editar</label>' +
              '<label><input type="checkbox" id="pEliminar"> Eliminar</label>' +
              '<div class="nota-ui" style="margin-top:8px;">SUPERADMIN/ADMIN suelen tener todo. MIEMBRO/VOLUNTARIO normalmente solo ver.</div>' +
            '</fieldset>' +
            '<div class="form-acciones"><button type="submit" class="btn-primario" id="btnCrearCuenta">Crear cuenta y credencial</button></div>' +
            '<p class="nota-ui">Se crea la cuenta (hash en Sheet) y su credencial vinculada. Si no escribes contraseña, se genera una temporal.</p>' +
          '</form>' +
        '</div>' +
        '<div class="panel-detalle">' +
          '<h3 class="panel-detalle-titulo">Cuentas registradas</h3>' +
          '<div class="tabla-wrap"><table class="tabla"><thead><tr><th>Usuario</th><th>Rol</th><th>Estado</th><th>Permisos</th><th>Credencial</th></tr></thead><tbody>'+filas+'</tbody></table></div>' +
        '</div>' +
      '</div>';

    wire();
  }

  function wire() {
    var rol = document.getElementById('cRol');
    function syncPerms(){
      var p = normalizarPermisos({}, rol ? rol.value : 'MIEMBRO');
      document.getElementById('pVer').checked = p.ver;
      document.getElementById('pCrear').checked = p.crear;
      document.getElementById('pEditar').checked = p.editar;
      document.getElementById('pEliminar').checked = p.eliminar;
    }
    if (rol) { rol.addEventListener('change', syncPerms); syncPerms(); }

    var form = document.getElementById('formCuentaNueva');
    if (!form) return;
    form.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      setToast(null); 
      var btn = document.getElementById('btnCrearCuenta');
      btn.disabled = true; btn.textContent = 'Creando...';
      try {
        var payload = {
          nombre: document.getElementById('cNombre').value.trim(),
          cargo: document.getElementById('cCargo').value.trim(),
          username: document.getElementById('cUsuario').value.trim(),
          password: document.getElementById('cPassword').value,
          role: document.getElementById('cRol').value,
          codigo: document.getElementById('cCodigo').value.trim(),
          dni: document.getElementById('cDni').value.trim(),
          vencimiento: document.getElementById('cVence').value,
          permisos: {
            ver: document.getElementById('pVer').checked,
            crear: document.getElementById('pCrear').checked,
            editar: document.getElementById('pEditar').checked,
            eliminar: document.getElementById('pEliminar').checked
          }
        };
        var resp = await window.CEINZApi.llamar('users.createWithCredential', payload);
        if (!resp || !resp.ok) throw new Error((resp && resp.error && resp.error.message) || 'No se pudo crear');
        var temp = resp.data && resp.data.tempPassword;
        setToast('ok', 'Cuenta creada para ' + payload.username + (temp ? '. Contraseña temporal: ' + temp : '.'));
        await cargar();
        render();
      } catch (e) {
        setToast('error', e && e.message ? e.message : 'Error al crear cuenta');
        render();
      }
    });
  }

  async function init() {
    var root = document.getElementById('cuentasRoot');
    if (!root) return;
    if (!puedoGestionar()) { render(); return; }
    try {
      await cargar();
      setToast(null);
      render();
    } catch (e) {
      root.innerHTML = '<div class="doc-vacio"><div class="doc-vacio-titulo">No se pudo cargar</div><div class="doc-vacio-texto">'+esc(e && e.message ? e.message : 'Error')+'</div><p class="nota-ui">Si es la primera vez, ejecuta <code>ceinzSetup()</code> en Apps Script para crear las columnas/tablas nuevas.</p></div>';
    }
  }

  window.CEINZCuentasUI = { init: init, render: render };
})();
