export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const $=(s,r=document)=>r.querySelector(s);
export const fmt=d=>d?new Date(d).toLocaleString('es-PE'):'—';
export const tags=(a=[],bad=false)=>a.map(t=>`<span class="tag${bad?' bad':''}">${esc(t)}</span>`).join('')||'—';
export function toast(msg,type='ok'){const t=document.createElement('div');t.className='toast '+(type==='err'?'err':'');t.textContent=msg;$('#toasts').append(t);setTimeout(()=>t.remove(),4000)}
/** Maneja errores de API: sesión expirada se delega a app.js vía evento. Nunca registra credenciales. */
export function fail(e,box){if(e?.code==='SESSION_EXPIRED'){document.dispatchEvent(new Event('ceinz:expired'));return}
  const m=e?.message||'Error inesperado. Intenta de nuevo.';box?box.innerHTML=`<p class="err" role="alert">${esc(m)}</p>`:toast(m,'err')}
export async function busy(btn,fn,box){btn.disabled=true;if(box)box.innerHTML='';try{return await fn()}catch(e){fail(e,box)}finally{btn.disabled=false}}
export function modal(title,body,onSubmit,okText='Guardar',danger=false){const d=document.createElement('dialog');
  d.innerHTML=`<form method="dialog"><h2>${esc(title)}</h2>${body}<div class="err-box"></div><div class="actions"><button class="btn ${danger?'danger':''}" value="ok">${esc(okText)}</button><button class="btn ghost" type="button" data-c>Cancelar</button></div></form>`;
  document.body.append(d);d.showModal();$('[data-c]',d).onclick=()=>d.close();d.addEventListener('close',()=>d.remove());
  $('form',d).onsubmit=async ev=>{ev.preventDefault();const b=$('.btn',d);await busy(b,async()=>{await onSubmit(Object.fromEntries(new FormData(ev.target)),d);d.close()},$('.err-box',d))};return d}
export const confirmBox=(msg,fn,txt='Confirmar',danger=true)=>modal('Confirmar acción',`<p>${esc(msg)}</p>`,()=>fn(),txt,danger);
export const csv=s=>String(s||'').split(',').map(x=>x.trim()).filter(Boolean);
