const q=s=>document.querySelector(s),dlg=q('dialog'),panel=q('#bodyShop'),bag=q('#bag'),items=[...document.querySelectorAll('.item')];
let saved=new Set(JSON.parse(sessionStorage.getItem('jeici')||'[]'));
function update(){
 bag.querySelector('span').textContent='Bolsa ('+saved.size+')';
 sessionStorage.setItem('jeici',JSON.stringify([...saved]));
}
update();
function openShop(name){
 panel.replaceChildren(); q('#title').textContent=name;
 if(!dlg.open)dlg.showModal();
 dlg.scrollTop=0;
}
function add(tag,label,fn){
 const el=document.createElement(tag);el.textContent=label;
 if(fn)el.onclick=fn;
 panel.append(el);return el;
}
q('#close').onclick=()=>dlg.close();
function showBag(){
 openShop('Mi bolsa');
 for(const id of saved){
 const item=document.getElementById(id);
 add('button','Quitar · '+item.querySelector('span').textContent,()=>{saved.delete(id);update();showBag()});
 }
 add('p',saved.size?'Bolsa de prueba. Precios y tallas por confirmar. No se generan pedidos.':'Tu bolsa está vacía.');
 add('button','Ver colección',()=>{dlg.close();location.hash='coleccion'}).className='action';
}
bag.onclick=showBag;
function detail(item,img,name){
 openShop(name);panel.append(img.cloneNode(true));
 add('p','Precio, tallas y disponibilidad por confirmar.');
 add('button',saved.has(item.id)?'Ver en mi bolsa':'Añadir a la bolsa',()=>{saved.add(item.id);update();showBag()}).className='action';
}
for(const item of items)item.onclick=()=>detail(item,item.querySelector('img'),item.querySelector('span').textContent);
const look=q('#look');look.parentNode.id='cancha';
look.parentNode.insertAdjacentHTML('beforeend','<span hidden>Look de cancha</span>');
look.onclick=()=>detail(look.parentNode,q('.scene img'),'Look de cancha');
const filters=[...document.querySelectorAll('[data-filter]')];
for(const f of filters)f.onclick=()=>{
 for(const b of filters)b.setAttribute('aria-pressed',String(b===f));
 for(const item of items)item.hidden=!!f.dataset.filter&&item.dataset.type!==f.dataset.filter;
};
