const $=id=>document.getElementById(id),pay=$('pay');
function foto(file,alt,done){const i=new Image();i.alt=alt;i.onload=()=>done(i);i.src='fotos/'+file+'.jpg'}
document.querySelectorAll('[data-foto]').forEach(p=>foto(p.dataset.foto,p.dataset.foto,i=>p.replaceChildren(i)));
$('qr').textContent='Paga al número:';
foto('yape-qr','Código QR de Yape de Exquisite Jewels',i=>$('qr').replaceChildren(i));
document.querySelectorAll('.yape').forEach(b=>b.onclick=()=>{const {name,price}=b.dataset;$('what').textContent=name+' · '+price;$('st').textContent='';$('send').href='https://wa.me/51974848347?text='+encodeURIComponent('Hola, envío mi comprobante de pago por '+name+' ('+price+').');pay.showModal()});
pay.querySelector('.close').onclick=()=>pay.close();
pay.onclick=e=>{if(e.target===pay){const r=pay.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pay.close()}};
$('copy').onclick=()=>navigator.clipboard.writeText('974848347').then(()=>$('st').textContent='Número copiado').catch(()=>$('st').textContent='Cópialo a mano: 974848347');

