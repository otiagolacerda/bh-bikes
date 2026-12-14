
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let L=store.get('tpm-lang'); if(!T[L]) L='pt';
const CART_KEY='tpm-pedido-2027';
let cart=[]; try{cart=JSON.parse(store.get(CART_KEY)||'[]'); if(!Array.isArray(cart)) cart=[]}catch(e){cart=[]}
let buyer={name:'',notes:''}; try{Object.assign(buyer,JSON.parse(store.get('tpm-buyer-v1')||'{}'))}catch(e){}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t=(k,v={})=>T[L][k].replace(/\{(\w+)\}/g,(m,x)=>v[x]);
const nf=()=>new Intl.NumberFormat(LANGS.find(l=>l[0]===L)[2],{maximumFractionDigits:0});
const aed=n=>'AED '+nf().format(Math.round(n));
const MODELS={}; DATA.forEach(f=>f.models.forEach(m=>{MODELS[m.code]={f,m}}));
const BHU={id:'bhu'};
function cLabel(c){
  if(c.id==='bhu') return t('unique');
  const n=c.keys.map(k=>COL[k][LI[L]]); let s=n[0];
  if(n.length===2) s+=' '+t('with')+' '+n[1]; else if(n.length>2) s+=' '+t('with')+' '+n.slice(1,-1).join(', ')+' '+t('and')+' '+n[n.length-1];
  s=s.charAt(0).toUpperCase()+s.slice(1);
  return s+(c.fin?' · '+t(c.fin):'');
}
const swStyle=c=>c.id==='bhu'?'':`background:linear-gradient(135deg,${c.a} 50%,${c.b} 50%)`;
const colorsFor=m=>m.bhu!=='-'?[...m.colors,BHU]:m.colors;
const findColor=(m,id)=>colorsFor(m).find(c=>c.id===id);
const imgFor=(m,id)=>{const c=findColor(m,id);return (c&&c.img)||m.colors[0].img};
const priced=m=>m.sale!=null&&m.dealer!=null;
const sumQ=o=>Object.values(o).reduce((a,b)=>a+b,0);
/* per-card choices, kept across language changes */
const ST={}; const st=code=>ST[code]||(ST[code]={c:null,q:{},err:false});
cart=cart.filter(l=>l&&MODELS[l.code]&&findColor(MODELS[l.code].m,l.color)&&l.sizes&&typeof l.sizes==='object');
cart.forEach(l=>{const ok=MODELS[l.code].m.sizes;for(const z of Object.keys(l.sizes)){if(!ok.includes(z)||!(l.sizes[z]>0))delete l.sizes[z]}});
cart=cart.filter(l=>sumQ(l.sizes)>0);
function saveCart(){store.set(CART_KEY,JSON.stringify(cart));renderCartLink()}
function cartUnits(){return cart.reduce((s,l)=>s+sumQ(l.sizes),0)}

/* nav */
function renderLangs(){
  const el=document.getElementById('langs'); el.setAttribute('aria-label',t('lang'));
  el.innerHTML=LANGS.map(([k,n])=>`<button type="button" data-lang="${k}" aria-pressed="${k===L}" aria-label="${n}" title="${n}" lang="${k}">${FLAGS[k]}</button>`).join('');
}
function renderCartLink(){
  const a=document.getElementById('cartlink'); a.textContent=t('order')+' · '+cartUnits(); a.classList.toggle('on',location.hash==='#pedido');
}
function renderNav(){
  document.getElementById('navl').innerHTML=DATA.map(f=>`<a href="#${f.id}" data-for="${f.id}">${esc(f.name)}</a>`).join('');
  renderCartLink();
}
/* catalog */
function missing(code){const s=st(code);const noC=!s.c,noS=sumQ(s.q)===0;return noC&&noS?'errBoth':noC?'errColor':noS?'errSize':''}
function card(m){
  const s=st(m.code); const cs=colorsFor(m); const cur=s.c?findColor(m,s.c):null;
  const miss=s.err?missing(m.code):'';
  const tag=m.bhu==='-'?'':`<span class="tag">${esc(m.bhu.includes('FOC')?t('bhuFree'):t('bhu'))}</span>`;
  const capId='cap-'+m.code;
  let h=`<article class="var" id="m-${m.code}" data-code="${m.code}">
  <div class="photo"><img src="${imgFor(m,s.c)}" alt="${esc(m.name+(cur?' · '+cLabel(cur):''))}" loading="lazy"></div>
  <p class="cname${cur?'':' hint'}" id="${capId}">${esc(cur?cLabel(cur):t('pickHint'))}</p>
  <div class="sw${miss&&!s.c?' miss':''}" role="radiogroup" aria-label="${esc(t('colorsOf',{m:m.name}))}">${cs.map(c=>`<button type="button" class="dot${c.id==='bhu'?' bhu':''}" role="radio" aria-checked="${c.id===s.c}" data-c="${c.id}" style="${swStyle(c)}" aria-label="${esc(cLabel(c))}" title="${esc(cLabel(c))}">${c.id==='bhu'?'U':''}</button>`).join('')}</div>
  <div class="vh"><span class="code">${esc(m.code)}</span>${tag}</div>
  <h4>${esc(m.name)}</h4>`;
  if(m.mat) h+=`<p class="mat">${esc(t(m.mat))}</p>`;
  if(m.specs.length) h+=`<ul class="specs">${m.specs.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
  h+=priced(m)?`<div class="prices"><div><span>${esc(t('buy'))}</span><b>${aed(m.dealer)}</b></div><div class="sale"><span>${esc(t('sale'))}</span><b>${aed(m.sale)}</b></div></div><p class="ref">${esc(t('ref',{c:m.ref}))}</p>`
    :`<p class="noprice">${esc(t('noPrice'))}</p>`;
  h+=`<p class="lbl">${esc(t('qty'))}</p><div class="qgrid${miss&&!sumQ(s.q)?' miss':''}">${m.sizes.map(z=>`<div class="qrow"><b>${esc(z)}</b><span class="step"><button type="button" data-cq="${m.code}" data-z="${esc(z)}" data-d="-1" aria-label="${esc(t('minus',{z}))}">−</button><output>${s.q[z]||0}</output><button type="button" data-cq="${m.code}" data-z="${esc(z)}" data-d="1" aria-label="${esc(t('plus',{z}))}">+</button></span></div>`).join('')}</div>
  <p class="err" role="alert">${miss?esc(t(miss)):''}</p>
  <button type="button" class="add" data-add="${m.code}">${esc(t('add'))}</button></article>`;
  return h;
}
function redrawCard(code,focusSel){
  const el=document.getElementById('m-'+code); if(!el) return;
  el.outerHTML=card(MODELS[code].m);
  if(focusSel){const n=document.querySelector(`#m-${code} ${focusSel}`);n&&n.focus()}
}
function renderMain(){
  const mcard=f=>`<a class="mcard" href="#${f.id}"><img src="${f.models[0].colors[0].img}" alt=""><span>${esc(f.name)}</span></a>`;
  const g=k=>DATA.filter(f=>f.group===k);
  let s=`<section class="matrix" id="linha"><div class="mcols"><div><p class="mh">${esc(t('road'))}</p><div class="mrow">${g('ROAD').map(mcard).join('')}</div></div><div><p class="mh">${esc(t('mtb'))}</p><div class="mrow">${g('MTB').map(mcard).join('')}</div></div></div></section>`;
  s+=DATA.map(f=>{
    const ps=f.models.filter(priced).map(m=>m.sale);
    const range=ps.length?' · '+esc(t('range',{a:aed(Math.min(...ps)),b:aed(Math.max(...ps))})):'';
    return `<section class="fam" id="${f.id}"><div class="famhead"><div><h2>${esc(f.name)}</h2><p class="desc">${esc(f.desc[L])}</p>
    <p class="range">${esc(t('models',{n:f.models.length}))}${range}</p></div>
    <div class="sizes"><p>${esc(t('sizes'))}</p><div>${f.sizes.map(z=>`<span class="size">${esc(z)}</span>`).join('')}</div></div></div>
    <div class="vars">${f.models.map(card).join('')}</div></section>`;
  }).join('');
  document.getElementById('main').innerHTML=s;
  observeSections();
}
let obs=null;
function observeSections(){
  if(obs) obs.disconnect();
  if(!('IntersectionObserver' in window)) return;
  obs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting&&location.hash!=='#pedido'){document.querySelectorAll('#navl a[data-for]').forEach(a=>a.classList.toggle('on',a.dataset.for===e.target.id))}})},{rootMargin:'-45% 0px -50% 0px'});
  document.querySelectorAll('section.fam').forEach(x=>obs.observe(x));
}
function addToCart(code){
  const s=st(code); const miss=missing(code);
  if(miss){s.err=true;redrawCard(code,'.add');return false}
  const sizes=Object.fromEntries(Object.entries(s.q).filter(([,q])=>q>0));
  let line=cart.find(l=>l.code===code&&l.color===s.c);
  if(!line){line={code,color:s.c,sizes:{}};cart.push(line)}
  for(const [z,q] of Object.entries(sizes)) line.sizes[z]=(line.sizes[z]||0)+q;
  s.q={}; s.err=false; saveCart(); redrawCard(code,'.add'); toast(MODELS[code].m.name); return true;
}
let tt=null;
function toast(name){const el=document.getElementById('toast');el.innerHTML=`<span>${esc(t('added',{m:name}))}</span><a href="#pedido">${esc(t('see'))} · ${cartUnits()}</a>`;el.hidden=false;clearTimeout(tt);tt=setTimeout(()=>{el.hidden=true},4000)}
/* checkout */
function lineTotals(l){const {m}=MODELS[l.code];const u=sumQ(l.sizes);return priced(m)?{u,p:true,buy:u*m.dealer,sale:u*m.sale}:{u,p:false,buy:0,sale:0}}
function totals(){let U=0,B=0,S=0,N=0;cart.forEach(l=>{const x=lineTotals(l);U+=x.u;B+=x.buy;S+=x.sale;if(!x.p)N+=x.u});return {U,B,S,N}}
function message(){
  let s=`*${t('msgTitle')}*\n`;
  if(buyer.name.trim()) s+=`${t('msgName')}: ${buyer.name.trim()}\n`;
  s+='\n';
  cart.forEach((l,i)=>{const {m}=MODELS[l.code];const c=findColor(m,l.color);const x=lineTotals(l);
    s+=`${i+1}) ${m.code} ${m.name}\n   ${t('msgColor')}: ${cLabel(c)}\n   ${t('msgSizes')}: ${m.sizes.filter(z=>l.sizes[z]).map(z=>z+' x'+l.sizes[z]).join(', ')} (${t('units',{n:x.u})})\n`;
    s+=x.p?`   ${t('buy')}: ${aed(x.buy)} · ${t('sale')}: ${aed(x.sale)}\n\n`:`   ${t('msgPrice')}: ${t('noPriceShort')}\n\n`});
  const T0=totals();
  s+=`*${t('msgTotal')}:* ${t('units',{n:T0.U})}\n${t('totBuy')}: ${aed(T0.B)}\n${t('totSale')}: ${aed(T0.S)}`;
  if(T0.N) s+=`\n${t('noPriceNote',{n:T0.N})}`;
  if(buyer.notes.trim()) s+=`\n\n${t('msgNotes')}: ${buyer.notes.trim()}`;
  return s;
}
function renderCheckout(){
  const el=document.getElementById('checkout');
  const T0=totals();
  const lines=cart.length?cart.map((l,i)=>{const {m}=MODELS[l.code];const c=findColor(m,l.color);const x=lineTotals(l);
    return `<article class="line"><img src="${imgFor(m,l.color)}" alt="${esc(m.name+' · '+cLabel(c))}"><div><h4>${esc(m.name)}</h4>
    <p class="meta"><span>${esc(m.code)}</span><span class="dot${c.id==='bhu'?' bhu':''}" style="${swStyle(c)}">${c.id==='bhu'?'U':''}</span><span>${esc(cLabel(c))}</span></p>
    <div class="qgrid">${m.sizes.map(z=>`<div class="qrow"><b>${esc(z)}</b><span class="step"><button type="button" data-lq="${i}" data-z="${esc(z)}" data-d="-1" aria-label="${esc(t('minus',{z}))}">−</button><output>${l.sizes[z]||0}</output><button type="button" data-lq="${i}" data-z="${esc(z)}" data-d="1" aria-label="${esc(t('plus',{z}))}">+</button></span></div>`).join('')}</div>
    <div class="lsub"><span>${esc(t('units',{n:x.u}))} · ${x.p?`${esc(t('buy'))} <b>${aed(x.buy)}</b> · ${esc(t('sale'))} <b>${aed(x.sale)}</b>`:esc(t('noPriceShort'))}</span><button type="button" class="rm" data-rm="${i}">${esc(t('remove'))}</button></div></div></article>`}).join('')
    :`<div class="emptyco"><p>${esc(t('empty'))}</p><a class="btn pri" href="#linha">${esc(t('back'))}</a></div>`;
  const href=cart.length?'https://wa.me/'+WA_NUM+'?text='+encodeURIComponent(message()):'#pedido';
  el.innerHTML=`<section class="co"><a class="back" href="#linha">← ${esc(t('back'))}</a><h2>${esc(t('coTitle'))}</h2>
  <div class="cogrid"><div class="lines">${lines}</div>
  <aside class="sum"><div class="tot"><span>${esc(t('totUnits'))}</span><b>${T0.U}</b></div><div class="tot"><span>${esc(t('totBuy'))}</span><b>${aed(T0.B)}</b></div><div class="tot sale"><span>${esc(t('totSale'))}</span><b>${aed(T0.S)}</b></div>
  ${T0.N?`<p class="note">${esc(t('noPriceNote',{n:T0.N}))}</p>`:''}
  <label>${esc(t('name'))}<input id="bname" autocomplete="organization" value="${esc(buyer.name)}"></label>
  <label>${esc(t('notes'))}<textarea id="bnotes">${esc(buyer.notes)}</textarea></label>
  <a class="btn wa" id="wa" href="${esc(href)}" target="_blank" rel="noopener noreferrer" aria-disabled="${!cart.length}">${esc(t('send'))}</a>
  <p class="note">${esc(t('waNote',{w:WA_SHOW}))}</p>
  <button type="button" class="btn full" id="copy"${cart.length?'':' disabled'}>${esc(t('copy'))}</button><p class="note" id="cmsg" role="status"></p><div id="cpre"></div>
  ${cart.length?`<button type="button" class="rm" id="clear" style="color:#bbb">${esc(t('clear'))}</button>`:''}</aside></div></section>`;
}
function updateWa(){const a=document.getElementById('wa');if(a&&cart.length)a.href='https://wa.me/'+WA_NUM+'?text='+encodeURIComponent(message())}
/* routing */
function route(){
  const co=location.hash==='#pedido';
  document.getElementById('catalog').hidden=co; document.getElementById('checkout').hidden=!co;
  renderCartLink();
  if(co){renderCheckout();window.scrollTo(0,0)}
  else if(location.hash==='#linha'){window.scrollTo(0,0)}
  else if(location.hash){const s=document.getElementById(location.hash.slice(1));s&&s.scrollIntoView()}
}
function renderAll(){
  const lg=LANGS.find(l=>l[0]===L);
  document.documentElement.lang=lg[2].split('-u-')[0]; document.documentElement.dir=L==='ar'?'rtl':'ltr';
  document.title=t('title');
  document.getElementById('tagline').textContent=t('tag');
  document.getElementById('herosub').textContent=t('hero',{n:Object.keys(MODELS).length});
  document.getElementById('foot').innerHTML=['f1','f2','f3'].map(k=>`<p>${T[L][k]}</p>`).join('');
  renderLangs(); renderNav(); renderMain();
  if(location.hash==='#pedido') renderCheckout();
}
/* events */
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a'); if(!b) return;
  if(b.dataset.lang){L=b.dataset.lang;store.set('tpm-lang',L);renderAll();const nb=document.querySelector(`#langs [data-lang="${L}"]`);nb&&nb.focus();return}
  if(b.dataset.c){const code=b.closest('.var').dataset.code;st(code).c=b.dataset.c;redrawCard(code,`[data-c="${b.dataset.c}"]`);return}
  if(b.dataset.cq){const code=b.dataset.cq,z=b.dataset.z,s=st(code);s.q[z]=Math.max(0,Math.min(999,(s.q[z]||0)+ +b.dataset.d));
    if(s.err){if(!missing(code))s.err=false;redrawCard(code,`[data-cq="${code}"][data-z="${CSS.escape(z)}"][data-d="${b.dataset.d}"]`)}
    else b.parentNode.querySelector('output').textContent=s.q[z];return}
  if(b.dataset.add){addToCart(b.dataset.add);return}
  if(b.dataset.lq!==undefined){const i=+b.dataset.lq,l=cart[i],z=b.dataset.z;l.sizes[z]=Math.max(0,Math.min(999,(l.sizes[z]||0)+ +b.dataset.d));if(!l.sizes[z])delete l.sizes[z];if(!Object.keys(l.sizes).length)cart.splice(i,1);saveCart();renderCheckout();const nb=document.querySelector(`[data-lq="${i}"][data-z="${CSS.escape(z)}"][data-d="${b.dataset.d}"]`);nb&&nb.focus();return}
  if(b.dataset.rm!==undefined){cart.splice(+b.dataset.rm,1);saveCart();renderCheckout();return}
  if(b.id==='clear'){cart=[];saveCart();renderCheckout();return}
  if(b.id==='copy'){const txt=message(),msg=document.getElementById('cmsg'),pre=document.getElementById('cpre');
    const fail=()=>{msg.textContent=t('copyFail');pre.innerHTML='<pre></pre>';pre.firstChild.textContent=txt};
    try{navigator.clipboard.writeText(txt).then(()=>{msg.textContent=t('copied');pre.innerHTML=''},fail)}catch(err){fail()}return}
});
document.addEventListener('input',e=>{
  if(e.target.id==='bname'||e.target.id==='bnotes'){buyer[e.target.id==='bname'?'name':'notes']=e.target.value;store.set('tpm-buyer-v1',JSON.stringify(buyer));updateWa()}
});
window.addEventListener('hashchange',route);
renderAll(); route();
}
</script>
</body>
</html>
