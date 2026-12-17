import {api} from '../core/api.js';
import {$,esc,fmt,tags,fail,modal,confirmBox,toast,csv} from '../core/ui.js';
export const ROLES=['ADMIN','PRESIDENCIA','MIEMBRO','VOLUNTARIO'],STATES=['ACTIVA','SUSPENDIDA','DESACTIVADA'];
const opts=(a,sel,all)=>(all?`<option value="">${all}</option>`:'')+a.map(x=>`<option ${x===sel?'selected':''}>${x}</option>`).join('');
const form=(a={})=>`<div class="field"><label>Usuario</label><input name="username" value="${esc(a.username)}" ${a.id?'disabled':'required'}></div>
<div class="field"><label>Nombre</label><input name="displayName" value="${esc(a.displayName)}" required></div>
<div class="field"><label>Rol</label><select name="role" ${a.id?'disabled':''}>${opts(ROLES,a.role||'VOLUNTARIO')}</select></div>
<div class="field"><label>Etiquetas (separadas por coma)</label><input name="tags" value="${esc((a.tags||[]).join(', '))}"></div>
<div class="field"><label>Responsabilidades (separadas por coma)</label><input name="responsibilities" value="${esc((a.responsibilities||[]).join(', '))}"></div>`;
const payload=d=>({...d,tags:csv(d.tags),responsibilities:csv(d.responsibilities)});

export async function renderList(root,me){
 root.innerHTML=`<h1>Cuentas</h1><div class="bar"><div class="grow"><label for="q">Buscar</label><input id="q" type="search" placeholder="Usuario o nombre"></div>
 <div><label for="r">Rol</label><select id="r">${opts(ROLES,'','Todos')}</select></div><div><label for="s">Estado</label><select id="s">${opts(STATES,'','Todos')}</select></div>
 ${me.role==='ADMIN'?'<button class="btn" id="new">Crear cuenta</button>':''}</div><div id="out" class="load">Cargando…</div>`;
 let t,seq=0;const load=async()=>{const n=++seq;$('#out').innerHTML='<div class="load">Cargando…</div>';
  try{const r=await api.listAccounts({q:$('#q').value,role:$('#r').value,status:$('#s').value});if(n!==seq)return;
   $('#out').innerHTML=r.length?`<div class="tw"><table><thead><tr><th>Usuario</th><th>Nombre</th><th>Rol</th><th>Estado</th></tr></thead><tbody>${r.map(a=>`<tr class="row" tabindex="0" data-id="${esc(a.id)}"><td>${esc(a.username)}</td><td>${esc(a.displayName)}</td><td>${a.role}</td><td>${a.status}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">No hay cuentas con esos filtros.</div>';
   $('#out').querySelectorAll('tr.row').forEach(tr=>{const go=()=>location.hash='#/cuentas/'+tr.dataset.id;tr.onclick=go;tr.onkeydown=e=>e.key==='Enter'&&go()})}
  catch(e){fail(e,$('#out'))}};
 $('#q').oninput=()=>{clearTimeout(t);t=setTimeout(load,250)};$('#r').onchange=$('#s').onchange=load;
 if($('#new'))$('#new').onclick=()=>modal('Crear cuenta',form(),async d=>{const a=await api.createAccount(payload(d));toast('Cuenta creada');location.hash='#/cuentas/'+a.id},'Crear cuenta');
 load()}

export async function renderDetail(root,me,id){
 root.innerHTML='<div class="load">Cargando…</div>';const admin=me.role==='ADMIN';
 try{const [a,dels,aud]=await Promise.all([api.getAccount(id),api.listDelegations(id),api.listAudit(id)]);
  root.innerHTML=`<p><a href="#/cuentas">← Cuentas</a></p><h1>${esc(a.displayName)}</h1>
  <div class="card"><dl class="dl"><dt>Usuario</dt><dd>${esc(a.username)}</dd><dt>Rol</dt><dd>${a.role}</dd><dt>Estado</dt><dd>${a.status}</dd>
  <dt>Etiquetas</dt><dd>${tags(a.tags)}</dd><dt>Responsabilidades</dt><dd>${tags(a.responsibilities)}</dd><dt>Creada</dt><dd>${fmt(a.createdAt)}</dd>
  <dt>Contraseña inicial</dt><dd>${a.mustChangePassword?'Pendiente de cambio':'Cambiada'}</dd></dl>
  ${admin?`<div class="actions" style="margin-top:1rem"><button class="btn ghost" id="ed">Editar</button><button class="btn ghost" id="ro">Cambiar rol</button>
  ${a.status==='ACTIVA'?'<button class="btn ghost" id="su">Suspender</button>':'<button class="btn ghost" id="re">Reactivar</button>'}
  ${a.status!=='DESACTIVADA'?'<button class="btn danger" id="de">Desactivar</button>':''}</div>`:''}</div>
  <h2>Delegaciones</h2><div class="card">${dels.length?dels.map(d=>`<p>${esc(d.fromName)} → ${esc(d.toName)}: ${esc(d.scope)} <span class="hint">(${esc(d.from||'')} a ${esc(d.to||'')})</span> <button class="btn ghost sm" data-rv="${esc(d.id)}">Revocar</button></p>`).join(''):'<p class="empty">Sin delegaciones.</p>'}
  <button class="btn ghost sm" id="ad">Añadir delegación</button></div>
  <h2>Historial de auditoría</h2><div class="tw">${aud.length?`<table><thead><tr><th>Fecha</th><th>Actor</th><th>Acción</th><th>Detalle</th></tr></thead><tbody>${aud.map(l=>`<tr><td>${fmt(l.at)}</td><td>${esc(l.actor)}</td><td>${esc(l.action)}</td><td>${esc(l.detail)}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">Sin eventos registrados.</div>'}</div>`;
  const again=()=>renderDetail(root,me,id),act=(fn,m)=>async()=>{await fn();toast(m);again()};
  const on=(s,f)=>{const el=$(s,root);if(el)el.onclick=f};
  on('#ed',()=>modal('Editar cuenta',form(a),async d=>{await api.updateAccount(id,{displayName:d.displayName,...payload(d)});toast('Cambios guardados');again()}));
  on('#ro',()=>modal('Cambiar rol',`<div class="field"><label>Rol</label><select name="role">${opts(ROLES,a.role)}</select></div>`,async d=>{await api.setAccountRole(id,d.role);toast('Rol actualizado');again()}));
  on('#su',()=>confirmBox('¿Suspender esta cuenta?',act(()=>api.setAccountStatus(id,'SUSPENDIDA'),'Cuenta suspendida'),'Suspender'));
  on('#re',act(()=>api.setAccountStatus(id,'ACTIVA'),'Cuenta reactivada'));
  on('#de',()=>confirmBox('¿Desactivar esta cuenta? Esta acción es difícil de revertir.',act(()=>api.setAccountStatus(id,'DESACTIVADA'),'Cuenta desactivada'),'Desactivar'));
  root.querySelectorAll('[data-rv]').forEach(b=>b.onclick=()=>confirmBox('¿Revocar esta delegación?',act(()=>api.revokeDelegation(b.dataset.rv),'Delegación revocada'),'Revocar'));
  on('#ad',async()=>{let all=[];try{all=await api.listAccounts()}catch(e){return fail(e)}
   const o=all.map(x=>`<option value="${esc(x.id)}">${esc(x.displayName)}</option>`).join('');
   modal('Añadir delegación',`<div class="field"><label>Delega</label><select name="fromId">${o}</select></div><div class="field"><label>Recibe</label><select name="toId">${o}</select></div>
   <div class="field"><label>Alcance</label><input name="scope" required></div><div class="field"><label>Desde</label><input type="date" name="from"></div><div class="field"><label>Hasta</label><input type="date" name="to"></div>`,
   async d=>{await api.addDelegation(d);toast('Delegación añadida');again()})})}
 catch(e){fail(e,root)}}
