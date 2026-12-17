import {api} from '../core/api.js';
import {$,busy} from '../core/ui.js';
export function renderLogin(root,onDone,expired=false){
 root.innerHTML=`<div class="card login"><h1>Iniciar sesión</h1>${expired?'<p class="err" role="alert">Tu sesión expiró. Inicia sesión de nuevo.</p>':''}
 <form id="f"><div class="field"><label for="u">Usuario</label><input id="u" name="u" autocomplete="username" required></div>
 <div class="field"><label for="p">Contraseña</label><input id="p" name="p" type="password" autocomplete="current-password" required></div>
 <div id="e"></div><button class="btn">Entrar</button></form><p class="hint">Tu cuenta es institucional; no se usa correo electrónico.</p></div>`;
 $('#u').focus();
 $('#f').onsubmit=async ev=>{ev.preventDefault();const b=$('.btn',root);
  await busy(b,async()=>{const r=await api.login($('#u').value.trim(),$('#p').value);$('#p').value='';onDone(r)},$('#e'))}}
export function renderChangePassword(root,onDone){
 root.innerHTML=`<div class="card login"><h1>Cambia tu contraseña</h1><p>Es obligatorio antes de continuar.</p>
 <form id="f"><div class="field"><label for="n">Nueva contraseña</label><input id="n" type="password" autocomplete="new-password" minlength="10" required><div class="hint">Mínimo 10 caracteres. La validación definitiva la hace el backend.</div></div>
 <div class="field"><label for="n2">Repite la contraseña</label><input id="n2" type="password" autocomplete="new-password" required></div><div id="e"></div><button class="btn">Guardar contraseña</button></form></div>`;
 $('#f').onsubmit=async ev=>{ev.preventDefault();const e=$('#e');
  if($('#n').value!==$('#n2').value){e.innerHTML='<p class="err" role="alert">Las contraseñas no coinciden.</p>';return}
  await busy($('.btn',root),async()=>{const r=await api.changeInitialPassword($('#n').value);$('#n').value=$('#n2').value='';onDone(r.user)},e)}}
