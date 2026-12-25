const $=id=>document.getElementById(id),pay=$('pay');
function foto(file,alt,done){const i=new Image();i.alt=alt;i.onload=()=>done(i);i.src='fotos/'+file+'.jpg'}
document.querySelectorAll('[data-foto]').forEach(p=>foto(p.dataset.foto,p.dataset.foto,i=>p.replaceChildren(i)));
$('qr').textContent='Paga al número:';
foto('yape-qr','Código QR de Yape de Exquisite Jewels',i=>$('qr').replaceChildren(i));
document.querySelectorAll('.yape').forEach(b=>b.onclick=()=>{const {name,price}=b.dataset;$('what').textContent=name+' · '+price;$('st').textContent='';$('send').href='https://wa.me/51974848347?text='+encodeURIComponent('Hola, envío mi comprobante de pago por '+name+' ('+price+').');pay.showModal()});
pay.querySelector('.close').onclick=()=>pay.close();
pay.onclick=e=>{if(e.target===pay){const r=pay.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pay.close()}};
$('copy').onclick=()=>navigator.clipboard.writeText('974848347').then(()=>$('st').textContent='Número copiado').catch(()=>$('st').textContent='Cópialo a mano: 974848347');
const d=$('d');function talla(){$('mm').textContent=(+d.value).toFixed(1);$('talla').textContent=Math.round((d.value-11.63)/.8128*2)/2}d.oninput=talla;talla();

const root=document.documentElement;
['color','font'].forEach(k=>{const s=$(k);try{s.value=localStorage.getItem(k)||s.value}catch(e){}const set=()=>{root.dataset[k]=s.value;try{localStorage.setItem(k,s.value)}catch(e){}};s.onchange=set;set()});

// Aretes: el año, el orden y las fotos cambian solos cada Año Nuevo
let year;
function anual(){const now=new Date();if(year!==now.getFullYear()){year=now.getFullYear();
  document.querySelector('.year').textContent=year;
  const g=$('earrings'),c=[...g.children];c.push(...c.splice(0,year%c.length));g.append(...c);
  g.querySelectorAll('.photo').forEach(p=>foto('aretes-'+year+'-'+p.dataset.n,'Arete '+year,i=>p.replaceChildren(i)))}
  const d=Math.ceil((new Date(year+1,0,1)-now)/864e5);$('count').textContent=d+(d===1?' día':' días')}
anual();setInterval(anual,60000);

// Chat: "/admin clave" muestra borrar, "/borrar todo" limpia, "/salir" cierra
const CLAVE='joyas2027';
let admin=false,docs=[],db=null,uid='local',owner=false,queue=Promise.resolve();
const say=t=>$('chatst').textContent=t;
function local(){try{return JSON.parse(localStorage.getItem('chat'))||[]}catch(e){return []}}
function render(){const all=docs.flatMap(d=>(d.msgs||[]).map(m=>({...m,owner:d.id}))).sort((a,b)=>a.t-b.t),log=$('log');
  log.replaceChildren(...all.map(m=>{const p=document.createElement('div');p.className='msg';
    const b=document.createElement('b');b.textContent=(m.n||'Anónimo')+':';p.append(b,document.createTextNode(String(m.x)));
    if(admin){const x=document.createElement('button');x.type='button';x.textContent='Borrar';x.onclick=()=>change(m.owner,l=>l.filter(q=>q.t!==m.t));p.append(x)}return p}));
  if(!all.length)log.textContent='Aún no hay mensajes. ¡Escribe el primero!';log.scrollTop=log.scrollHeight}
function change(id,fn){queue=queue.then(async()=>{
  const cur=docs.find(d=>d.id===id),msgs=fn(cur?cur.msgs||[]:[]).slice(-50);
  if(db){await db.doc('chat/'+id).set({msgs})}else{localStorage.setItem('chat',JSON.stringify(msgs));docs=[{id,msgs}];render()}
  if(cur)cur.msgs=msgs}).then(()=>say('')).catch(()=>say('No se pudo guardar. Revisa que tengas permiso para escribir.'));return queue}
$('form').onsubmit=e=>{e.preventDefault();const x=$('text').value.trim();if(!x)return;$('text').value='';
  if(x.startsWith('/')){
    if(x.replace(/\s+/g,'').toLowerCase()==='/admin'+CLAVE.toLowerCase()){if(db&&!owner)say('Solo la cuenta dueña de la página puede borrar.');else{admin=true;say('Modo administrador activado');render()}}
    else if(x==='/salir'){admin=false;say('');render()}
    else if(x==='/borrar todo'&&admin){docs.map(d=>d.id).forEach(id=>change(id,()=>[]))}
    else say('Comando o clave incorrecta');return}
  change(uid,l=>[...l,{n:$('nick').value.trim(),x,t:Date.now()}])};
function offline(){db=null;uid='local';docs=[{id:'local',msgs:local()}];$('mode').textContent='Vista local: los mensajes se guardan solo en este navegador.';render()}
(async()=>{
  if(!window.claude)return offline();
  const [d,u]=await Promise.all([claude.use('db'),claude.use('user')]);
  const id=u&&await u.id();
  if(!d||!id){$('mode').textContent='El chat necesita que inicies sesión en Claude.';$('form').hidden=true;return}
  db=d;uid=id;owner=await u.isOwner();
  $('mode').textContent='Los mensajes quedan guardados.';
  db.collection('chat').onSnapshot(s=>{docs=s.docs.map(q=>({id:q.id,msgs:[...(q.data().msgs||[])]}));render()},()=>say('No se pudo cargar el chat.'));
})();
