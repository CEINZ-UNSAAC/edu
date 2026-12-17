// ADAPTADOR SIMULADO. Contratos NO entregados todavía: firmas provisionales, pendientes de validar con backend.
// Datos 100% ficticios. No guarda contraseñas ni tokens. La "sesión" es solo una variable en memoria.
export class ApiError extends Error{constructor(code,message){super(message);this.code=code}}
const wait=()=>new Promise(r=>setTimeout(r,typeof process!=='undefined'?0:250));
const now=()=>new Date().toISOString();
let seq=100,session=null;
const db={
 accounts:[
  {id:'a1',username:'admin.demo',displayName:'Admin Demo',role:'ADMIN',status:'ACTIVA',tags:['TI'],responsibilities:['Sistema'],mustChangePassword:false,createdAt:'2026-01-10T10:00:00Z'},
  {id:'a2',username:'presi.demo',displayName:'Presidencia Demo',role:'PRESIDENCIA',status:'ACTIVA',tags:['Dirección'],responsibilities:['Aprobaciones'],mustChangePassword:false,createdAt:'2026-01-11T10:00:00Z'},
  {id:'a3',username:'miembro.demo',displayName:'Miembro Demo',role:'MIEMBRO',status:'ACTIVA',tags:['Docencia'],responsibilities:['Talleres'],mustChangePassword:false,createdAt:'2026-02-01T10:00:00Z'},
  {id:'a4',username:'nuevo.demo',displayName:'Cuenta Nueva',role:'VOLUNTARIO',status:'ACTIVA',tags:[],responsibilities:[],mustChangePassword:true,createdAt:'2026-03-01T10:00:00Z'},
  {id:'a5',username:'susp.demo',displayName:'Cuenta Suspendida',role:'VOLUNTARIO',status:'SUSPENDIDA',tags:['Logística'],responsibilities:[],mustChangePassword:false,createdAt:'2026-03-05T10:00:00Z'}],
 delegations:[{id:'d1',fromId:'a2',toId:'a3',scope:'Aprobar materiales',from:'2026-04-01',to:'2026-06-30'}],
 audit:[],
 materials:[
  {id:'m1',title:'Guía de taller 1',description:'Material introductorio',type:'DOCUMENTO',tags:['taller'],status:'ACTIVO',fileName:'guia1.pdf',size:120000,updatedAt:'2026-03-10T10:00:00Z'},
  {id:'m2',title:'Presentación institucional',description:'Slides base',type:'PRESENTACION',tags:['institucional'],status:'ARCHIVADO',fileName:'inst.pptx',size:900000,updatedAt:'2026-02-10T10:00:00Z'}]};
const need=(...roles)=>{if(!session)throw new ApiError('SESSION_EXPIRED','Tu sesión expiró. Inicia sesión de nuevo.');
  if(roles.length&&!roles.includes(session.role))throw new ApiError('FORBIDDEN','No tienes permiso para esta acción.')};
const log=(accountId,action,detail='')=>db.audit.unshift({id:'l'+(++seq),accountId,actor:session?.username||'sistema',action,detail,at:now()});
const acc=id=>db.accounts.find(a=>a.id===id)||(()=>{throw new ApiError('NOT_FOUND','No se encontró el registro.')})();
const mat=id=>db.materials.find(a=>a.id===id)||(()=>{throw new ApiError('NOT_FOUND','No se encontró el registro.')})();
const pub=a=>({...a,tags:[...a.tags],responsibilities:[...a.responsibilities]});
const has=(s,q)=>!q||String(s).toLowerCase().includes(q.toLowerCase());
export const api={
 async login(username,password){await wait();const a=db.accounts.find(x=>x.username===username);
  if(!a||!password)throw new ApiError('BAD_CREDENTIALS','Usuario o contraseña incorrectos.');
  if(a.status!=='ACTIVA')throw new ApiError('ACCOUNT_BLOCKED','Esta cuenta no está activa. Contacta a un administrador.');
  session=a;return{user:pub(a),mustChangePassword:a.mustChangePassword}},
 async changeInitialPassword(newPassword){await wait();need();if(!newPassword||newPassword.length<10)throw new ApiError('WEAK_PASSWORD','La contraseña debe tener al menos 10 caracteres.');
  session.mustChangePassword=false;log(session.id,'PASSWORD_CHANGED');return{user:pub(session)}},
 async me(){await wait();need();return pub(session)},
 async logout(){await wait();session=null;return{}},
 _expireSession(){session=null}, // solo pruebas/simulación
 async listAccounts({q='',role='',status=''}={}){await wait();need('ADMIN','PRESIDENCIA');
  return db.accounts.filter(a=>(has(a.username,q)||has(a.displayName,q))&&(!role||a.role===role)&&(!status||a.status===status)).map(pub)},
 async getAccount(id){await wait();need('ADMIN','PRESIDENCIA');return pub(acc(id))},
 async createAccount(d){await wait();need('ADMIN');if(!d.username||!d.displayName)throw new ApiError('VALIDATION','Usuario y nombre son obligatorios.');
  if(db.accounts.some(a=>a.username===d.username))throw new ApiError('DUPLICATE','Ese usuario ya existe.');
  const a={id:'a'+(++seq),status:'ACTIVA',tags:[],responsibilities:[],...d,mustChangePassword:true,createdAt:now()};db.accounts.push(a);log(a.id,'CREATED');return pub(a)},
 async updateAccount(id,d){await wait();need('ADMIN');const a=acc(id);Object.assign(a,d);log(id,'UPDATED',Object.keys(d).join(','));return pub(a)},
 async setAccountStatus(id,status){await wait();need('ADMIN');if(id===session.id)throw new ApiError('FORBIDDEN','No puedes cambiar el estado de tu propia cuenta.');
  acc(id).status=status;log(id,'STATUS_'+status);return pub(acc(id))},
 async setAccountRole(id,role){await wait();need('ADMIN');acc(id).role=role;log(id,'ROLE_'+role);return pub(acc(id))},
 async listDelegations(id){await wait();need('ADMIN','PRESIDENCIA');return db.delegations.filter(d=>d.fromId===id||d.toId===id).map(d=>({...d,fromName:acc(d.fromId).displayName,toName:acc(d.toId).displayName}))},
 async addDelegation(d){await wait();need('ADMIN','PRESIDENCIA');if(!d.fromId||!d.toId||!d.scope)throw new ApiError('VALIDATION','Completa origen, destino y alcance.');
  if(d.fromId===d.toId)throw new ApiError('VALIDATION','Origen y destino deben ser distintos.');const n={id:'d'+(++seq),...d};db.delegations.push(n);log(d.fromId,'DELEGATION_ADDED',d.scope);return n},
 async revokeDelegation(id){await wait();need('ADMIN','PRESIDENCIA');const i=db.delegations.findIndex(d=>d.id===id);if(i<0)throw new ApiError('NOT_FOUND','No se encontró la delegación.');
  const [d]=db.delegations.splice(i,1);log(d.fromId,'DELEGATION_REVOKED',d.scope)},
 async listAudit(id){await wait();need('ADMIN','PRESIDENCIA');return db.audit.filter(l=>l.accountId===id)},
 async listMaterials({q='',type='',status=''}={}){await wait();need();return db.materials.filter(m=>(has(m.title,q)||has(m.tags.join(' '),q))&&(!type||m.type===type)&&(!status||m.status===status)).map(m=>({...m}))},
 async getMaterial(id){await wait();need();return{...mat(id)}},
 async saveMaterial(id,meta,file){await wait();need('ADMIN','PRESIDENCIA','MIEMBRO');if(!meta.title)throw new ApiError('VALIDATION','El título es obligatorio.');
  if(file&&file.size>10*1024*1024)throw new ApiError('FILE_TOO_LARGE','El archivo supera 10 MB.');
  if(!id&&!file)throw new ApiError('VALIDATION','Adjunta un archivo.');
  const m=id?mat(id):(db.materials.push({id:'m'+(++seq),status:'ACTIVO'}),db.materials.at(-1));
  Object.assign(m,meta,{updatedAt:now()});if(file)Object.assign(m,{fileName:file.name,size:file.size});return{...m}},
 async downloadMaterial(id){await wait();need();const m=mat(id);return{fileName:m.fileName,blob:new Blob(['Archivo simulado: '+m.fileName])}},
 async setMaterialArchived(id,archived){await wait();need('ADMIN','PRESIDENCIA');mat(id).status=archived?'ARCHIVADO':'ACTIVO';return{...mat(id)}}
};
