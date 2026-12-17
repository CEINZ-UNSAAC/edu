import {api} from './core/api.js';
import {$,fail} from './core/ui.js';
import {renderLogin,renderChangePassword} from './modules/auth.js';
import * as accounts from './modules/accounts.js';
import * as materials from './modules/materials.js';
let user=null,mustChange=false,expired=false;
const root=$('#main');
function chrome(){const on=!!user;$('#top').hidden=!on;if(!on)return;$('#who').textContent=`${user.displayName} · ${user.role}`;
 const links=[['#/materiales','Materiales']];if(['ADMIN','PRESIDENCIA'].includes(user.role))links.unshift(['#/cuentas','Cuentas']);
 $('#nav').innerHTML=links.map(([h,t])=>`<a href="${h}" class="${location.hash.startsWith(h)?'on':''}">${t}</a>`).join('')}
function route(){const h=location.hash||'#/';chrome();
 if(!user){renderLogin(root,r=>{user=r.user;mustChange=r.mustChangePassword;expired=false;location.hash=mustChange?'#/cambiar-clave':'#/';route()},expired);return}
 if(mustChange){renderChangePassword(root,u=>{user=u;mustChange=false;location.hash='#/';route()});return}
 const p=h.split('/'),admin=['ADMIN','PRESIDENCIA'].includes(user.role);
 if(p[1]==='cuentas'&&admin)p[2]?accounts.renderDetail(root,user,p[2]):accounts.renderList(root,user);
 else if(p[1]==='materiales')p[2]?materials.renderDetail(root,user,p[2]):materials.renderList(root,user);
 else location.hash=admin?'#/cuentas':'#/materiales';
 root.focus()}
function reset(exp){user=null;mustChange=false;expired=exp;document.querySelectorAll('dialog').forEach(d=>d.close());location.hash='#/login';route()}
document.addEventListener('ceinz:expired',()=>reset(true));
$('#logout').onclick=async()=>{try{await api.logout()}catch(e){}reset(false)};
addEventListener('hashchange',route);route();
