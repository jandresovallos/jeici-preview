(() => {
  const q = selector => document.querySelector(selector);
  const dialog = q('dialog'), panel = q('#bodyShop');
  const articles = [...document.querySelectorAll('.item')];
  const details = {
    cacao: ['Chocolate','Una sola pieza de tirantes anchos, escote redondo y largo hasta el muslo.'],
    vino: ['Vinotinto','Top de tirantes y short a juego. En la foto se combina con mangas largas.'],
    rosa: ['Rosa','Top y short en tono rosa, combinados con una banda para el cabello.'],
    azul: ['Azul','Enterizo corto con tirantes y escote redondo.'],
    noche: ['Oscuro','Conjunto en tonos oscuros con detalles en contraste.'],
    terraza: ['Vinotinto','Camiseta de manga corta con el nombre JEICI en el cuello.'],
    cancha: ['Vinotinto y rosa','Elige el look completo o marca las piezas que te interesan. La venta por separado está por confirmar.']
  };
  const pieces = ['Top','Short','Mangas','Banda'];
  const selected=new Set(pieces);
  const originalTitle=document.title;
  const route=id=>'#prenda-'+id;
  let previousHash='', origin=null;
  function resetRoute(){
    if(location.hash.startsWith('#prenda-')){
      history.replaceState(null,'',location.pathname+location.search+previousHash);
    }
    document.title=originalTitle;
  }
  function productPage(id,draft){
    if(!location.hash.startsWith('#prenda-')){
      previousHash=location.hash;
      origin=dialog.open?null:document.activeElement;
      history.pushState(null,'',route(id));
    } else history.replaceState(null,'',route(id));
    detail(id,null,{full:true,draft,preset:id==='cancha'?[...selected]:null});
  }
  function readRoute(){
    const id=location.hash.slice(8);
    if(location.hash.startsWith('#prenda-') && catalog.has(id)){
      if(!dialog.open) origin=document.querySelector('#'+id+' .product-link') || q('#look');
      detail(id,null,{full:true});
    }else if(dialog.open){
      dialog.close();
    }
  }
  window.addEventListener('hashchange',readRoute);
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    resetRoute();
    if(origin?.isConnected)origin.focus({preventScroll:true});
    origin=null;
  });
  const catalog = new Map(articles.map(el => [el.id, {
    name: el.querySelector('span').textContent, image: el.querySelector('img')
  }]));
  catalog.set('cancha',{ name:'Look de cancha', image:q('.scene img') });
  const read = key => {
    try {
      const data = JSON.parse(sessionStorage.getItem(key));
      if (Array.isArray(data)) return data;
    } catch { /* En modo restringido usamos la memoria de la pestaña. */ }
    return [];
  };
  const favorites = new Set(read('jeici-fav').filter(id => catalog.has(id)));
  const cart = read('jeici-bolsa-v2').filter(row => row && catalog.has(row.id) &&
    typeof row.size === 'string' && typeof row.color === 'string' &&
    Array.isArray(row.parts) && row.parts.every(v => pieces.includes(v)) &&
    Number.isInteger(row.qty) && row.qty > 0 && row.qty <= 99);
  const heart = '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21 3.4 12.4C-2 6.7 5.9-.9 12 5.6 18.1-.9 26 6.7 20.6 12.4Z"/></svg>';
  q('#favorites').insertAdjacentHTML('afterbegin',heart);
  let previousBag, previousFav;
  function sync(){
    const count = cart.reduce((n,row)=>n+row.qty,0);
    const bag = q('#bag'), fav = q('#favorites');
    bag.querySelector('span').textContent = 'Bolsa ('+count+')';
    bag.querySelector('b').textContent = count || '';
    if(previousBag !== undefined && matchMedia('(prefers-reduced-motion:no-preference)').matches && bag.animate){
      if(previousFav !== favorites.size) fav.animate(
        {transform:['scale(1)','scale(1.16)','scale(.96)','scale(1)']}, {duration:380,easing:'ease-out'});
      if(previousBag !== count) bag.animate(
        {transform:['translateY(0)','translateY(-4px)','translateY(1px)','translateY(0)']}, {duration:360,easing:'ease-out'});
    }
    previousBag = count;
    previousFav = favorites.size;
    q('#favorites').dataset.count = favorites.size;
    q('#favorites').ariaLabel = 'Favoritos ('+favorites.size+')';
    for(const button of document.querySelectorAll('[data-heart]')){
      button.setAttribute('aria-pressed',String(favorites.has(button.dataset.heart)));
    }
    try {
      sessionStorage.setItem('jeici-fav',JSON.stringify([...favorites]));
      sessionStorage.setItem('jeici-bolsa-v2',JSON.stringify(cart));
    } catch { /* El catálogo sigue disponible sin almacenamiento. */ }
  }
  function node(parent,tag,text='',cls='',click){
    const el=document.createElement(tag);
    el.textContent=text;
    if(cls) el.className=cls;
    if(click) el.onclick=click;
    parent.append(el);
    return el;
  }
  function photo(parent,id){
    const img=catalog.get(id).image.cloneNode(true);
    img.alt=catalog.get(id).name;
    img.loading='eager';
    parent.append(img);
  }
  function toggle(parent,id,refresh){
    const button=node(parent,'button','','heart',event=>{
      event.stopPropagation();
      if(favorites.has(id)) favorites.delete(id); else favorites.add(id);
      sync();
      if(refresh) refresh();
    });
    button.dataset.heart=id;
    button.setAttribute('aria-label','Favorito · '+catalog.get(id).name);
    button.setAttribute('aria-pressed',String(favorites.has(id)));
    button.innerHTML=heart;
  }
  function open(mode,title,back){
    dialog.className=mode; q('#title').classList.remove('solo-lectores');
    panel.replaceChildren();
    q('#title').textContent=title;
    q('#sectionName').textContent=mode==='product'?'Colección':'JEICI';
    q('#back').hidden=!back;
    q('#back').onclick=back||null;
    if(!dialog.open) dialog.showModal();
    q('#close').focus();
    dialog.scrollTop=0;
  }
  q('#close').onclick=()=>dialog.close();
  dialog.onclick=e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) dialog.close();
  };
  function browse(){
    node(panel,'button','Ver colección','action',()=>{
      resetRoute(); dialog.close();
      q('#coleccion').scrollIntoView();
    });
  }
  function list(saved=false,focus){
    resetRoute();
    open('drawer',saved?'Mis favoritos':'Mi bolsa');
    panel.className=saved?'saved-grid':'';
    const rows=saved?[...favorites].map(id=>({id})):cart;
    if(!rows.length) node(panel,'p',saved?'Toca el corazón de una prenda para guardarla aquí.':'Tu bolsa está vacía.');
    rows.forEach((row,i)=>{
      const line=node(panel,'div','','line');
      const info=node(line,'div','','info');
      photo(line,row.id);
      const name=catalog.get(row.id).name;
      const edit=()=>detail(row.id,()=>list(saved),saved?{}:{editing:row});
      node(info,'button',name,'name',edit);
      line.querySelector('img').onclick=edit;
      if(saved){ toggle(info,row.id,()=>list(true)); return; }
      node(info,'div',row.color+' · '+(row.size?'Talla '+row.size:'Talla por definir'));
      if(row.parts.length) node(info,'div',row.parts.join(', '));
      const changes=node(info,'div','','changes');
      node(changes,'button','Editar','',edit);
      node(changes,'button','Mover a favoritos','',()=>{
        favorites.add(row.id);cart.splice(i,1);sync();list();
      });
      const controls=node(info,'div','','quantity');
      for(const delta of [-1,1]){
        const key='qty-'+i+'-'+delta;
        const b=node(controls,'button',delta<0?'−':'+','',()=>{
          row.qty+=delta; sync(); list(false,key);
        });
        b.id=key;
        b.ariaLabel=(delta<0?'Restar una unidad de ':'Sumar una unidad de ')+name;
        b.disabled=delta<0?row.qty===1:row.qty===99;
        if(delta<0) node(controls,'span',String(row.qty));
      }
      node(controls,'button','Quitar','remove',()=>{ cart.splice(i,1); sync(); list(); }).ariaLabel='Quitar '+name;
    });
    if(rows.length) node(panel,'p',saved?'Guardados en esta pestaña.':'Bolsa de prueba. No se generan pedidos ni cobros.','notice');
    browse();
    const target=focus && document.getElementById(focus);
    if(target) (target.disabled?target.parentNode.querySelector('button:enabled'):target).focus();
  }
  function gallery(container,id){
    const frame=node(container,'div','','frame');
    photo(frame,id);
    const image=frame.querySelector('img');
    image.sizes='(max-width:760px) 100vw, 50vw';
    frame.dataset.photo=id;
    toggle(frame,id);
    const bar=node(container,'div','','views');
    let zoom=false;
    function setView(value){
      zoom=value;
      frame.classList.toggle('zoom',zoom);
      image.alt=catalog.get(id).name+(zoom?' · acercamiento':' · vista completa');
      whole.setAttribute('aria-pressed',String(!zoom));
      crop.setAttribute('aria-pressed',String(zoom));
    }
    const whole=node(bar,'button','Vista completa','',()=>setView(false));
    const crop=node(bar,'button','Detalle','',()=>setView(true));
    image.onclick=()=>setView(!zoom);
    let start;
    frame.addEventListener('touchstart',e=>{start=e.touches[0]}, {passive:true});
    frame.addEventListener('touchend',e=>{
      if(!start)return;
      const dx=e.changedTouches[0].clientX-start.clientX;
      const dy=e.changedTouches[0].clientY-start.clientY;
      if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy))setView(dx<0);
    },{passive:true});
    setView(false);
  }

  function detail(id,back,{full=false,editing=null,preset=null,draft=null}={}){
    const [color,description]=details[id];
    const name=catalog.get(id).name;
    open(full?'product full':'product',name,back);
    panel.className='';
    if(full){
      document.title=name+' · JEICI';
      q('#sectionName').textContent='JEICI / Colección';
    }
    const visual=node(panel,'div','','visual');
    gallery(visual,id);
    const data=node(panel,'div','','choices');
    if(full){
      q('#title').classList.add('solo-lectores');
      node(data,'h3',name);
      const share=node(data,'button','Copiar enlace','text-link',async()=>{
        try{await navigator.clipboard.writeText(location.href);share.textContent='Enlace copiado'}
        catch{share.textContent='Copia la dirección del navegador'}
      });
    }else if(!editing){
      node(data,'a','Ver ficha completa','text-link',event=>{
        event.preventDefault();
        productPage(id,{color:other.hidden?color:other.value,size:size.value,parts:checks.filter(b=>b.checked).map(b=>b.value)});
      }).href=route(id);
    }
    node(data,'p',description);
    node(data,'p','Demo · Precio, tallas y disponibilidad por confirmar.','notice');
    const group=node(data,'fieldset');
    node(group,'legend','Color de preferencia');
    const colors=node(group,'div','','options');
    const other=node(group,'input');
    other.ariaLabel='Otro color';other.placeholder='Escribe el color';other.maxLength=30;
    const original=node(colors,'button',color,'tone',()=>switchTone(false));
    photo(original,id);
    original.querySelector('img').alt='';
    const custom=node(colors,'button','Otro color','',()=>{switchTone(true);other.focus()});
    function switchTone(customized){
      original.setAttribute('aria-pressed',String(!customized));
      custom.setAttribute('aria-pressed',String(customized));
      other.hidden=!customized;
    }
    const initial=editing||draft;
    if(initial && initial.color!==color)other.value=initial.color;
    switchTone(!!other.value);

    const sizes=node(data,'fieldset');
    node(sizes,'legend','Talla de preferencia');
    const opts=node(sizes,'div','','options');
    const size=node(sizes,'input');
    size.ariaLabel='Talla personalizada';
    size.placeholder='Tu talla habitual';size.maxLength=15;
    const standard=['XS','S','M','L','XL'];
    size.value=initial?.size||'';
    function setSize(value){
      for(const b of opts.children)b.setAttribute('aria-pressed',String(b.textContent===value));
      size.hidden=value!=='Otra';
      if(size.hidden)size.value=value;
    }
    for(const value of [...standard,'Otra']){
      node(opts,'button',value,'',()=>{
        if(value==='Otra'){size.value='';setSize(value);size.focus()}
        else setSize(size.value===value?'':value);
      });
    }
    setSize(size.value&&!standard.includes(size.value)?'Otra':size.value);
    const checks=[];
    if(id==='cancha'){
      const options=node(data,'fieldset');
      node(options,'legend','Piezas del look');
      for(const part of pieces){
        const label=node(options,'label','','piece');
        const box=node(label,'input');
        box.type='checkbox';box.checked=(initial?.parts||preset||pieces).includes(part);box.value=part;
        label.append(part); checks.push(box);
      }
    }
    if(full){
      const help=node(data,'details');
      node(help,'summary','Envíos y cambios');
      node(help,'p',q('.strip').dataset.envio+'. Consulta el costo, los plazos y las condiciones de cambio antes de comprar.');
    }
    const footer=node(panel,'div','','purchase');
    const error=node(footer,'div','','warning');
    error.setAttribute('role','alert');
    node(footer,'button',editing?'Guardar cambios':'Añadir a la bolsa','action',()=>{
      const tone=other.hidden?color:other.value.trim();
      if(!tone){error.textContent='Escribe el color que prefieres.';other.focus();return}
      if(!size.hidden&&!size.value.trim()){error.textContent='Escribe tu talla.';size.focus();return}
      const parts=checks.filter(b=>b.checked).map(b=>b.value);
      if(checks.length&&!parts.length){error.textContent='Selecciona al menos una pieza.';checks[0].focus();return}
      const variant={id,size:size.value.trim().toUpperCase(),color:tone,parts};
      const match=cart.find(r=>r!==editing&&r.id===id&&r.size===variant.size&&r.color===tone&&r.parts.join()===parts.join());
      const qty=editing?.qty||1;
      if(match && match.qty+qty>99){error.textContent='El máximo de prueba es de 99 unidades.';return}
      if(editing) cart.splice(cart.indexOf(editing),1);
      if(match) match.qty+=qty; else cart.push({...variant,qty});
      sync(); list();
    });
  }
  for(const item of articles){
    const anchor=item.querySelector('.product-link');
    anchor.onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();productPage(item.id);
    };
    item.querySelector('.quick').onclick=()=>detail(item.id);
    toggle(item,item.id);
  }
  const pins=[];
  function updateLook(){
    for(const [part,buttons] of pins){
      for(const control of buttons)control.setAttribute('aria-pressed',String(selected.has(part)));
    }
    q('#look').disabled=!selected.size;
    q('#look').textContent=selected.size?'Ver el look ('+selected.size+')':'Elige una pieza';
  }
  for(const part of pieces){
    const change=()=>{
      if(selected.has(part))selected.delete(part);else selected.add(part);
      updateLook();
    };
    const pin=node(q('.court'),'button','','pin',change);
    pin.ariaLabel=part;pin.title=part;
    const button=node(q('#piezas'),'button',part,'',change);
    pins.push([part,[pin,button]]);
  }
  updateLook();
  for(const link of document.querySelectorAll('.siluetas a')){
    link.onclick=event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      productPage(link.hash.slice(8));
    };
  }
  q('#look').onclick=()=>detail('cancha',null,{preset:[...selected]});
  q('#favorites').onclick=()=>list(true);
  q('#bag').onclick=()=>list();
  const filters=[...document.querySelectorAll('[data-filter]')];
  for(const f of filters) f.onclick=()=>{
    for(const b of filters)b.setAttribute('aria-pressed',String(b===f));
    for(const item of articles)item.hidden=!!f.dataset.filter&&item.dataset.type!==f.dataset.filter;
    q('#resultado').textContent=articles.filter(item=>!item.hidden).length+' prendas visibles';
  };
  sync();
  readRoute();
})();
