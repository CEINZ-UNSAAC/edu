import {api} from '../core/api.js';
import {$,esc,fmt,tags,fail,modal,confirmBox,toast,csv} from '../core/ui.js';
const TYPES=['DOCUMENTO','PRESENTACION','IMAGEN','OTRO'],ST=['ACTIVO','ARCHIVADO'];
const opts=(a,sel,all)=>(all?`<option value="">${all}</option>`:'')+a.map(x=>`<option ${x===sel?'selected':''}>${x}</option>`).join('');
const kb=n=>n>1e6?(n/1e6).toFixed(1)+' MB':Math.ceil(n/1e3)+' KB';
const canEdit=u=>u.role!=='VOLUNTARIO',canArch=u=>['ADMIN','PRESIDENCIA'].includes(u.role);
const form=(m={})=>`<div class="field"><label>Título</label><input name="title" value="${esc(m.title)}" required></div>
<div class="field"><label>Descripción</label><textarea name="description" rows="3">${esc(m.description)}</textarea></div>
<div class="field"><label>Tipo</label><select name="type">${opts(TYPES,m.type)}</select></div>
<div class="field"><label>Etiquetas (coma)</label><input name="tags" value="${esc((m.tags||[]).join(', '))}"></div>
<div class="field"><label>Archivo ${m.id?'(opcional, reemplaza el actual)':''}</label><input type="file" name="file" ${m.id?'':'required'}><div class="hint">Máximo 10 MB (verificación de cortesía; valida el backend).</div></div>`;
const save=async(id,d)=>{const f=d.file&&d.file.size?d.file:null;return api.saveMaterial(id,{title:d.title,description:d.description,type:d.type,tags:csv(d.tags)},f)};

export async function renderList(root,me){
 root.innerHTML=`<h1>Materiales</h1><div class="bar"><div class="grow"><label for="q">Buscar</label><input id="q" type="search" placeholder="Título o etiqueta"></div>
 <div><label for="t">Tipo</label><select id="t">${opts(TYPES,'','Todos')}</select></div><div><label for="s">Estado</label><select id="s">${opts(ST,'ACTIVO','Todos')}</select></div>
 ${canEdit(me)?'<button class="btn" id="new">Registrar material</button>':''}</div><div id="out" class="load">Cargando…</div>`;
 let t,seq=0;const load=async()=>{const n=++seq;$('#out').innerHTML='<div class="load">Cargando…</div>';
  try{const r=await api.listMaterials({q:$('#q').value,type:$('#t').value,status:$('#s').value});if(n!==seq)return;
   $('#out').innerHTML=r.length?`<div class="tw"><table><thead><tr><th>Título</th><th>Tipo</th><th>Estado</th><th>Actualizado</th></tr></thead><tbody>${r.map(m=>`<tr class="row" tabindex="0" data-id="${esc(m.id)}"><td>${esc(m.title)}</td><td>${m.type}</td><td>${m.status}</td><td>${fmt(m.updatedAt)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">No hay materiales. Registra el primero o cambia los filtros.</div>';
   $('#out').querySelectorAll('tr.row').forEach(tr=>{const go=()=>location.hash='#/materiales/'+tr.dataset.id;tr.onclick=go;tr.onkeydown=e=>e.key==='Enter'&&go()})}
  catch(e){fail(e,$('#out'))}};
 $('#q').oninput=()=>{clearTimeout(t);t=setTimeout(load,250)};$('#t').onchange=$('#s').onchange=load;
 if($('#new'))$('#new').onclick=()=>modal('Registrar material',form(),async d=>{await save(null,d);toast('Material registrado');load()},'Registrar');
 load()}

export async function renderDetail(root,me,id){
 root.innerHTML='<div class="load">Cargando…</div>';
 try{const m=await api.getMaterial(id);
  root.innerHTML=`<p><a href="#/materiales">← Materiales</a></p><h1>${esc(m.title)}</h1><div class="card"><dl class="dl"><dt>Descripción</dt><dd>${esc(m.description)||'—'}</dd><dt>Tipo</dt><dd>${m.type}</dd><dt>Estado</dt><dd>${m.status}</dd>
  <dt>Etiquetas</dt><dd>${tags(m.tags)}</dd><dt>Archivo</dt><dd>${esc(m.fileName)} (${kb(m.size)})</dd><dt>Actualizado</dt><dd>${fmt(m.updatedAt)}</dd></dl>
  <div class="actions" style="margin-top:1rem"><button class="btn" id="dl">Descargar</button>${canEdit(me)?'<button class="btn ghost" id="ed">Editar</button>':''}
  ${canArch(me)?`<button class="btn ghost" id="ar">${m.status==='ACTIVO'?'Archivar':'Restaurar'}</button>`:''}</div></div>`;
  const again=()=>renderDetail(root,me,id),on=(s,f)=>{const el=$(s,root);if(el)el.onclick=f};
  on('#dl',async e=>{const b=e.currentTarget;b.disabled=true;try{const r=await api.downloadMaterial(id),u=URL.createObjectURL(r.blob),a=document.createElement('a');a.href=u;a.download=r.fileName;a.click();URL.revokeObjectURL(u);toast('Descarga iniciada')}catch(x){fail(x)}finally{b.disabled=false}});
  on('#ed',()=>modal('Editar material',form(m),async d=>{await save(id,d);toast('Cambios guardados');again()}));
  on('#ar',()=>{const arch=m.status==='ACTIVO';confirmBox(arch?'¿Archivar este material?':'¿Restaurar este material?',async()=>{await api.setMaterialArchived(id,arch);toast(arch?'Material archivado':'Material restaurado');again()},arch?'Archivar':'Restaurar',false)})}
 catch(e){fail(e,root)}}
