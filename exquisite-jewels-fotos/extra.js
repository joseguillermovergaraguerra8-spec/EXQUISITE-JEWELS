(()=>{
const q=s=>document.querySelector(s),el=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const hoy=new Date().getFullYear();
q('#ay').textContent='Aretes '+hoy;
q('header p').textContent='Joyería de lujo · '+hoy;
// Colores y letra
const pon=(k,v)=>{document.documentElement.dataset[k]=v;set(k==='tema'?'tema2':k,v)};
pon('tema',get('tema2')||'dorado');pon('letra',get('letra')||'cursiva');
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>pon(b.dataset.k,b.dataset.v));
// Chat
const list=q('#msgs'),aviso=q('#aviso');let admin=false,msgs={},api,ayuda='';
function pinta(){list.replaceChildren();Object.entries(msgs).forEach(([id,m])=>{const l=el('li');l.append(el('b',m.n+': '),el('span',m.t));if(admin){const x=el('button','Borrar');x.onclick=()=>api.borra(id).catch(falla);l.append(x)}list.append(l)});if(admin){const l=el('li');l.append(el('b','Bot: '),el('span','Ya tienes permisos de administrador. Borra mensajes con su botón, escribe /borrar para vaciar el chat o /salir para terminar.'));list.append(l)}if(ayuda){const l=el('li');l.append(el('b','Bot: '),el('span',ayuda));list.append(l)}list.scrollTop=list.scrollHeight}
const falla=()=>aviso.textContent='No se pudo. Revisa la conexión o la configuración.';
function local(){try{msgs=JSON.parse(get('chat'))||{}}catch{msgs={}}
const g=()=>{set('chat',JSON.stringify(msgs));pinta()};
api={envia:async m=>{msgs['m'+Date.now()]=m;g()},borra:async id=>{delete msgs[id];g()},todo:async()=>{msgs={};g()},entra:async c=>{if(c!=='MADE IN CLAUDE')throw 0},sale:async()=>{}};
aviso.textContent='Chat de prueba: los mensajes solo se ven en este aparato.';pinta()}
const carga=s=>new Promise((ok,no)=>{const e=el('script');e.src='https://www.gstatic.com/firebasejs/10.12.2/firebase-'+s+'-compat.js';e.onload=ok;e.onerror=no;document.head.append(e)});
async function nube(){await carga('app');await carga('auth');await carga('database');firebase.initializeApp(FIREBASE);
const ref=firebase.database().ref('chat'),auth=firebase.auth();await auth.signOut();
ref.limitToLast(100).on('value',s=>{msgs=s.val()||{};pinta()},falla);
api={envia:m=>ref.push(m),borra:id=>ref.child(id).remove(),todo:async()=>{const s=await ref.once('value');await Promise.all(Object.keys(s.val()||{}).map(k=>ref.child(k).remove()))},entra:c=>auth.signInWithEmailAndPassword(ADMIN_EMAIL,c),sale:()=>auth.signOut()}}
if(FIREBASE)nube().catch(falla);else local();
const esClave=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('')==='5f5aedf0e1a7bcf0f7854cb3911c93fb2d48eb135bf34b90d9554e8504ead47f';
q('#send-msg').onclick=async()=>{const t=q('#txt').value.trim(),n=q('#nom').value.trim()||'Visitante';if(!t||!api)return;
const clave=t.startsWith('/admin ')?t.slice(7).trim():await esClave(t)?t:null;
try{if(t==='/help'){ayuda='Comandos: /help muestra esta lista. /admin seguido de la clave entra como administrador. /borrar vacía el chat (solo administrador). /salir sale del modo administrador.';q('#txt').value='';pinta();return}
ayuda='';
if(clave!==null){q('#txt').value='';await api.entra(clave);admin=true;aviso.textContent='Modo administrador. Usa /borrar para vaciar el chat o /salir.';pinta()}
else if(t==='/salir'){await api.sale();admin=false;aviso.textContent='Saliste del modo administrador.';pinta();q('#txt').value=''}
else if(t==='/borrar'){if(!admin){aviso.textContent='Primero entra como administrador.';return}await api.todo();q('#txt').value='';aviso.textContent='Chat borrado.'}
else if(t.startsWith('/')){aviso.textContent='Comando no reconocido. Escribe /help.'}
else{await api.envia({n,t});q('#txt').value=''}}catch{if(clave!==null)aviso.textContent='Contraseña incorrecta.';else falla()}};
q('#txt').placeholder='Escribe un mensaje o /help';
q('#txt').onkeydown=e=>{if(e.key==='Enter')q('#send-msg').click()};
})();
(()=>{
// Viento dorado que sigue al cursor (solo con mouse)
if(!matchMedia('(pointer:fine)').matches||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const c=document.createElement('canvas'),x=c.getContext('2d');c.setAttribute('aria-hidden','true');
c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9';document.body.append(c);
const mide=()=>{const r=devicePixelRatio||1;c.width=innerWidth*r;c.height=innerHeight*r;x.setTransform(r,0,0,r,0,0)};mide();addEventListener('resize',mide);
let P=[],ant,run=false;
function dibuja(){x.clearRect(0,0,innerWidth,innerHeight);P=P.filter(p=>--p.v>0);
P.forEach(p=>{p.x+=p.dx;p.y+=p.dy+Math.sin(p.v/6+p.f)*.6;const a=p.v/45;x.globalAlpha=a*.8;x.strokeStyle=x.fillStyle=p.c;x.beginPath();
if(p.s){const r=5*a;x.moveTo(p.x,p.y-r);x.quadraticCurveTo(p.x,p.y,p.x+r,p.y);x.quadraticCurveTo(p.x,p.y,p.x,p.y+r);x.quadraticCurveTo(p.x,p.y,p.x-r,p.y);x.quadraticCurveTo(p.x,p.y,p.x,p.y-r);x.fill()}
else{x.lineWidth=1.4*a;x.moveTo(p.x,p.y);x.bezierCurveTo(p.x-p.dx*7,p.y-9*Math.sin(p.f),p.x-p.dx*14,p.y+9*Math.sin(p.f),p.x-p.dx*22,p.y);x.stroke()}});
if(P.length)requestAnimationFrame(dibuja);else run=false}
addEventListener('pointermove',e=>{const dx=ant?e.clientX-ant[0]:0,dy=ant?e.clientY-ant[1]:0;ant=[e.clientX,e.clientY];
for(let i=0;i<3;i++)P.push({x:e.clientX+Math.random()*16-8,y:e.clientY+Math.random()*16-8,dx:dx*.06+Math.random()-.5,dy:dy*.06+Math.random()-.5,v:45,f:Math.random()*6,s:i===2&&Math.random()<.5,c:['#c98a05','#f5b800','#ffd75a'][i]});
if(P.length>220)P=P.slice(-220);if(!run){run=true;requestAnimationFrame(dibuja)}});
})();
// Catálogo real. Para agregar una joya: pon su foto en fotos/ y escribe su nombre aquí.
(()=>{
const M={Collares:['Collar de piedras','Cadena con cruz','Cadena con medalla','Collar de iniciales'],
Anillos:['Anillo corazón','Anillo infinito','Anillo nudo','Anillo piedra verde','Anillo con perla','Anillo trébol','Anillo racimo','Anillo piedra roja'],
Pulseras:['Pulsera en mano','Pulsera gruesa','Pulseras surtidas'],
Dijes:['Dije Virgen de Guadalupe','Dije estrella']};
const ARETES=['Argollas dobles','Aretes bola','Argollas lisas','Argollas torzal','Argollas gruesas'];
const slug=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ /g,'-');
const tarjeta=n=>{const li=document.createElement('li');li.innerHTML=`<div class="photo"><img src="fotos/${slug(n)}.jpg" alt="${n}"></div><b>${n}</b><a target="_blank" rel="noopener" href="https://wa.me/51974848347?text=${encodeURIComponent('Hola, quiero información sobre: '+n)}">Consultar por WhatsApp</a>`;return li};
const tabs=document.getElementById('tabs'),ul=document.getElementById('ml');
function ver(c){ul.replaceChildren(...M[c].map(tarjeta));[...tabs.children].forEach(b=>b.setAttribute('aria-pressed',b.textContent===c))}
Object.keys(M).forEach(c=>{const b=document.createElement('button');b.type='button';b.textContent=c;b.onclick=()=>ver(c);tabs.append(b)});
ver('Collares');document.getElementById('al').append(...ARETES.map(tarjeta));
})();
