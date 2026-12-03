(function(){
'use strict';
const E=window.EMV,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=E.fmt,CFG=E.cfg,page=document.body.dataset.page,qs=new URLSearchParams(location.search);
if(E.s.split)CFG.distributorSubaccount=E.s.split;if(E.s.pk)CFG.paystackKey=E.s.pk;
const toast=m=>{let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.className='show';clearTimeout(toast.i);toast.i=setTimeout(()=>t.className='',3200)};
const LOGO_SRC=['/icons/logo.png','/logo.png'],LOGO_FALLBACK='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#fff" stroke="#168A43" stroke-width="3"/><text x="32" y="43" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="32" fill="#000066">E</text></svg>');
$$('[data-logo]').forEach(a=>{a.innerHTML='<img class="logo-img" width="48" height="48" alt="Emevine logo"><span class="lt"><span class="lw">EMEVINE</span><small>Embrace Exquisite Elegance</small></span>';
 const im=$('img',a);let n=0;im.addEventListener('error',()=>{if(n<LOGO_SRC.length-1)im.src=LOGO_SRC[++n];else if(im.src!==LOGO_FALLBACK)im.src=LOGO_FALLBACK});im.src=LOGO_SRC[0]});
const roleName=s=>E.GROUPS[E.ROLE_GROUP[s.role]]+(s.role==='sales'?' · Sales':s.role==='dispatch'?' · Dispatch':'');
const bottle=(c,h=120)=>{const id='g'+c.slice(1);return `<svg viewBox="0 0 80 120" width="${h*.67}" height="${h}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${c}" stop-opacity=".75"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".8"/></linearGradient></defs><rect x="31" y="4" width="18" height="16" rx="3" fill="#1E293B"/><rect x="35" y="20" width="10" height="8" fill="#cbd5e1"/><rect x="12" y="28" width="56" height="86" rx="12" fill="url(#${id})"/><rect x="24" y="52" width="32" height="34" rx="3" fill="#fff" opacity=".93"/><text x="40" y="75" text-anchor="middle" font-family="Georgia,serif" font-size="16" fill="${c}">E</text></svg>`};
const PREVIEW={};
const art=(p,h=120)=>{if(!p.img)return bottle(p.color,h);const z=h<80?h:Math.round(h*1.2);return `<img class="pimg" src="${esc(PREVIEW[p.img]||p.img)}" alt="${esc(p.name)}" width="${z}" height="${z}">`};
const shrink=(file,max=640)=>new Promise((ok,no)=>{const fr=new FileReader();fr.onerror=no;fr.onload=()=>{const im=new Image();im.onerror=no;im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.82))};im.src=fr.result};fr.readAsDataURL(file)});
const dlg=$('#dlg'),modal=h=>{$('#dlgBody').innerHTML=h;if(!dlg.open)dlg.showModal()};
$('#dlgX').onclick=()=>dlg.close();dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
const dt=d=>new Date(d).toLocaleDateString('en-NG',{day:'numeric',month:'short',year:'numeric'});
const copy=t=>{(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Copied'),()=>toast('Copy failed. Select and copy manually.'))};

E.invoice=(o,type)=>{const w=window.open('','_blank');if(!w){toast('Allow pop-ups to open this document');return}
 const slip=type==='Packing slip';
 const rows=o.items.map(i=>`<tr><td>${esc(i.name)}</td><td>${i.qty}</td>${slip?'':`<td>${fmt(i.unit)}</td><td>${fmt(i.unit*i.qty)}</td>`}</tr>`).join('');
 w.document.write(`<!doctype html><meta charset="utf-8"><title>${type} ${o.id}</title><style>body{font:14px system-ui,sans-serif;color:#1E293B;max-width:720px;margin:32px auto;padding:0 16px}h1{font:700 28px Georgia,serif;color:#000066;letter-spacing:.14em;margin:0}.g{color:#168A43;margin:0}table{width:100%;border-collapse:collapse;margin:16px 0}td,th{padding:8px;border-bottom:1px solid #e2e8f0;text-align:left}.r{text-align:right}button{padding:8px 18px;background:#000066;color:#fff;border:0;border-radius:6px;cursor:pointer}@media print{button{display:none}}</style>
 <h1>EMEVINE</h1><p class="g">Emevine Perfumes · Lagos, Nigeria</p><h2>${type}</h2>
 <p><b>${esc(o.id)}</b> · ${dt(o.date)}<br>${esc(o.name)}${o.biz?' ('+esc(o.biz)+')':''}<br>${esc(o.phone)} · ${esc(o.email)}<br>${esc(o.address||'')}</p>
 <table><tr><th>Item</th><th>Qty</th>${slip?'':'<th>Unit</th><th>Total</th>'}</tr>${rows}</table>
 ${slip?`<p>Rider: ${esc(o.rider||'-')} · Waybill: ${esc(o.waybill||'-')}</p>`:`<p class="r">Retail value ${fmt(o.retail||0)}<br>Wholesale discount −${fmt(o.tierOff||0)}<br>${o.promoOff?`Promo ${esc(o.promoCode||'')} −${fmt(o.promoOff)}<br>`:''}Delivery ${fmt(o.shipping||0)}<br><b>Total ${fmt(o.total)}</b><br>${o.payStatus?`Payment: ${o.payStatus}${o.ref?' ('+esc(o.ref)+')':''}`:'Valid for 7 days'}</p>`}
 <button onclick="print()">Print or save as PDF</button>`);w.document.close()};

// ---------- PWA ----------
if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('/service-worker.js').catch(()=>{}));
let dp;const ib=$('#install');
if(ib){const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone,SNZ='emvInstallSnooze',
  snoozed=()=>{try{return Date.now()-(+localStorage.getItem(SNZ)||0)<6048e5}catch(e){return false}},
  snooze=()=>{try{localStorage.setItem(SNZ,Date.now())}catch(e){}},
  close=()=>{ib.hidden=true},
  show=m=>{if(standalone||snoozed())return;if(m)$('#installMsg').textContent=m;ib.hidden=false};
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;setTimeout(()=>show(),1500)});
 addEventListener('appinstalled',()=>{dp=null;close();toast('Emevine installed. Find it on your home screen.')});
 if(/iphone|ipad/i.test(navigator.userAgent)&&!standalone){setTimeout(()=>{$('#installBtn').hidden=true;$('#installX').textContent='Got it';show('On iPhone: tap Share, then Add to Home Screen to install Emevine.')},4000)}
 // Install Emevine: starts the browser install flow straight away
 $('#installBtn').addEventListener('click',async()=>{
  if(dp){const p=dp;dp=null;close();p.prompt();try{const r=await p.userChoice;if(r.outcome!=='accepted')snooze()}catch(e){}return}
  // Browser has not offered a native prompt (already used, unsupported or already installed): show the manual steps
  $('#installMsg').textContent='To install: open your browser menu (the three dots, or Share) and choose Install app or Add to Home screen.';$('#installBtn').hidden=true;$('#installX').textContent='Got it'});
 // Not now: closes the popup immediately
 $('#installX').addEventListener('click',()=>{close();snooze()})}

// ---------- STOREFRONT ----------
function store(){
 const F={cat:'All',fam:'',vibe:'',max:0},cats=['All','Perfumes','Oil Perfumes','Body Mists','Body Sprays'];
 const hf=$('[data-hero]'),hn=$('#heroCount');if(hn)hn.textContent=E.s.products.length;
  if(hf){let k=0,timer;const picks=()=>E.s.products.filter(p=>p.tag&&p.stock>0),
   draw=()=>{const L=picks();if(!L.length){hf.innerHTML='';return}const p=L[k%L.length],n=[...p.notes.top,...p.notes.heart,...p.notes.base].slice(0,5);
    hf.innerHTML=`<div class="hf" style="--c:${esc(p.color)}"><span class="hf-k">Scent of the moment</span><div class="hf-top"><i class="hf-orb" aria-hidden="true"></i><div><h3>${esc(p.name)}</h3><p class="hf-m">${esc(p.family)} · ${esc(p.cat)} · ${esc(p.size)}</p></div></div><div class="hf-notes">${n.map(x=>`<span>${esc(x)}</span>`).join('')}</div><div class="hf-row"><b>${fmt(E.unit(p,1))}</b><button class="btn white sm" data-open="${p.id}">Discover</button></div><div class="hf-dots" role="group" aria-label="Choose spotlight scent">${L.map((_,i)=>`<button type="button" data-hf="${i}" aria-label="Show scent ${i+1}" class="${i===k%L.length?'on':''}"></button>`).join('')}</div></div>`},
   play=()=>{clearInterval(timer);if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;timer=setInterval(()=>{if(!hf.contains(document.activeElement)&&!hf.matches(':hover')){k++;draw()}},6000)};
   hf.addEventListener('click',e=>{const b=e.target.closest('[data-hf]');if(b){k=+b.dataset.hf;draw();play()}});draw();play()}
  const mb=$('#menuBtn'),nv=$('.nav');if(mb&&nv){const set=o=>{nv.classList.toggle('open',o);mb.setAttribute('aria-expanded',o)};mb.addEventListener('click',()=>set(!nv.classList.contains('open')));nv.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)})}
 const wished=id=>{const u=E.user();return !!u&&u.wishlist.includes(id)};
 const card=p=>{const st=E.stockState(p),u=E.unit(p,1);return `<article class="card pc" data-open="${p.id}" tabindex="0"><div class="art">${art(p)}<button class="heart" data-wish="${p.id}" aria-label="Save to wishlist">${wished(p.id)?'♥':'♡'}</button></div><div><span class="badge ${st==='In Stock'?'':st==='Low Stock'?'warn':'bad'}">${st}</span>${p.tag?' <span class="badge blue">'+p.tag+'</span>':''}</div><h3>${esc(p.name)}</h3><div class="mute small">${p.cat} · ${p.size} · ${p.family}</div><div class="price">${fmt(u)}${u<p.price?`<s>${fmt(p.price)}</s>`:''}</div><button class="btn sm" data-add="${p.id}" ${p.stock<=0?'disabled':''}>${p.stock<=0?'Out of stock':'Add to cart'}</button></article>`};
 const grids=()=>{const P=E.s.products;$('#bestGrid').innerHTML=P.filter(p=>p.tag).map(card).join('');
  const l=P.filter(p=>(F.cat==='All'||p.cat===F.cat)&&(!F.fam||p.family===F.fam)&&(!F.vibe||p.vibe===F.vibe)&&(!F.max||p.price<=F.max));
  $('#grid').innerHTML=l.map(card).join('');$('#empty').hidden=!!l.length;
  $('#catChips').innerHTML=cats.map(c=>`<button class="chip ${F.cat===c?'on':''}" data-cat="${c}">${c}</button>`).join('')};
 const head=()=>{const u=E.user(),s=E.staff();$('#acctBtn').textContent=s?'Staff portal':u?'Hi, '+u.name.split(' ')[0]:'Sign in'};
 const cart=()=>{const c=E.cartCalc(),s=E.s;$('#cartN').textContent=s.cart.reduce((a,l)=>a+l.qty,0);
  if(!s.cart.length){$('#cartBody').innerHTML='<p class="mute">Your cart is empty. Add a fragrance to get started.</p>';return}
  const need=Math.max(0,CFG.freeShipAbove-c.after);
  $('#cartBody').innerHTML=c.items.map(i=>{const p=E.prod(i.id),o=i.off;return `<div class="line">${art(p,52)}<div><b>${esc(i.name)}</b><div class="qty"><button data-q="${i.id}" data-d="-1" aria-label="Decrease quantity">−</button>${i.qty}<button data-q="${i.id}" data-d="1" aria-label="Increase quantity">+</button></div><div class="small mute">${fmt(i.unit)} each${o>0?` <s>${fmt(i.retail)}</s>`:''}</div>${o>0?`<span class="badge">${Math.round(o*100)}% wholesale</span>`:''}</div><div>${fmt(i.unit*i.qty)}</div></div>`}).join('')+
  `<div class="prog"><i style="width:${Math.min(100,c.after/CFG.freeShipAbove*100)}%"></i></div><p class="small mute">${need?`Add ${fmt(need)} more for free delivery`:'You get free delivery'}</p>
  <label class="f">Delivery area<select id="zone">${Object.keys(CFG.zones).map(z=>`<option ${z===s.zone?'selected':''}>${z}</option>`).join('')}</select></label>
  <p class="small mute">Standard savings: 5% off 6+ of an item, 15% off 24+. Anything higher needs an authorized promo or referral code.</p>
   <div class="row" style="flex-wrap:nowrap"><input id="promo" placeholder="Promo or referral code" value="${esc(s.promo)}"><button class="btn ghost sm" id="applyPromo">Apply</button></div><br>
  <div class="tot"><span>Items at retail</span><span>${fmt(c.retail)}</span></div>${c.tierOff?`<div class="tot"><span>Wholesale discount</span><span>−${fmt(c.tierOff)}</span></div>`:''}${c.promoOff?`<div class="tot"><span>Promo ${esc(c.pr.code)}</span><span>−${fmt(c.promoOff)}</span></div>`:''}<div class="tot"><span>Delivery</span><span>${c.ship?fmt(c.ship):'Free'}</span></div><div class="tot big"><span>Total</span><span>${fmt(c.total)}</span></div>
  <button class="btn" style="width:100%;margin-top:12px" id="checkoutBtn">Checkout</button>`};
 const drawer=on=>{$('#drawer').classList.toggle('open',on);$('#scrim').classList.toggle('on',on);if(on)cart()};
 const refresh=()=>{grids();head();cart()};

 const product=id=>{const p=E.prod(id),st=E.stockState(p),m=n=>`<div class="meter" aria-label="${n} out of 10">${[...Array(10)].map((_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>`,r=(a,b)=>fmt(Math.round(p.price*(1-E.off(a,false)))) ;
  modal(`<div class="two"><div style="background:var(--cool);border-radius:12px;display:flex;justify-content:center;padding:16px">${art(p,210)}</div><div><h3>${esc(p.name)}</h3><p class="mute small">${p.cat} · ${p.size} · ${p.family} · ${p.vibe}</p><div class="price" id="pPrice">${fmt(E.unit(p,1))}</div><span class="badge ${st==='In Stock'?'':st==='Low Stock'?'warn':'bad'}">${st}</span>
  <div class="pyr"><div><b>Top</b>${p.notes.top.join(', ')}</div><div><b>Heart</b>${p.notes.heart.join(', ')}</div><div><b>Base</b>${p.notes.base.join(', ')}</div></div>
  <span class="small">Longevity</span>${m(p.longevity)}<span class="small">Sillage</span>${m(p.sillage)}
  <p class="small"><span class="badge blue">Batch ${esc(p.batch)}</span> <span class="badge">Exp ${esc(p.expiry)}</span> <span class="badge">${esc(p.nafdac||'NAFDAC reg. no.: add in catalog.js')}</span></p></div></div>
  <h3>Wholesale tier pricing</h3><table class="t"><tr><th>Quantity</th><th>Price each</th><th>Saving</th></tr>${(()=>{const [a,b]=[CFG.tiers[1],CFG.tiers[0]],row=(l,q)=>`<tr><td>${l}</td><td>${fmt(E.unit(p,q))}</td><td>${E.off(q)?Math.round(E.off(q)*100)+'% off':'Retail'}</td></tr>`;return row('1–'+(a.min-1),1)+row(a.min+'–'+(b.min-1),a.min)+row(b.min+'+',b.min)})()}</table>
  <div class="row" style="margin-top:14px"><input id="pq" type="number" min="1" max="${Math.max(1,p.stock)}" value="1" style="width:90px" aria-label="Quantity"><span class="small mute" id="pTot" style="align-self:center"></span><button class="btn" data-add="${p.id}" ${p.stock<=0?'disabled':''}>Add to cart</button></div>`)};

 const quiz=()=>{const Q=[{q:'When will you wear it most?',o:[['Work and daytime',['Fresh','Floral']],['Evenings out',['Woody','Oriental']],['Date nights',['Gourmand','Oriental']],['Weekends and errands',['Fresh','Gourmand']]]},
  {q:'Who is it for?',o:[['Her','Feminine'],['Him','Masculine'],['Anyone, unisex','Unisex']]},{q:'What format do you want?',o:[['A statement bottle','Perfumes'],['A strong, long-lasting oil','Oil Perfumes'],['A light daily mist','Body Mists'],['A fresh body spray','Body Sprays']]}],A=[];
  const step=()=>{if(A.length===3)return result();const q=Q[A.length];modal(`<h3>${q.q}</h3><p class="mute small">Question ${A.length+1} of 3</p><div class="q">${q.o.map((o,i)=>`<button data-qz="${i}">${o[0]}</button>`).join('')}</div>`)};
  const result=()=>{const sc=E.s.products.filter(p=>p.stock>0).map(p=>({p,s:(A[0].includes(p.family)?3:0)+(p.vibe===A[1]||p.vibe==='Unisex'?2:0)+(p.cat===A[2]?3:0)})).sort((a,b)=>b.s-a.s)[0].p;
   modal(`<h3>Your match: ${esc(sc.name)}</h3><div style="display:flex;gap:16px;align-items:center">${art(sc,130)}<div><p>${sc.family} · ${sc.cat} · ${sc.size}</p><p class="mute small">Top notes: ${sc.notes.top.join(', ')}. Base: ${sc.notes.base.join(', ')}.</p><div class="price">${fmt(E.unit(sc,1))}</div><button class="btn" data-add="${sc.id}">Add to cart</button> <button class="btn ghost" data-open="${sc.id}">See details</button></div></div>`)};
  quiz.pick=i=>{A.push(Q[A.length].o[i][1]);step()};step()};

 const authModal=(mode='in',type='individual')=>{const demo=CFG.demoAccess?`<p class="mute small">Demo accounts, no password needed:</p><div class="row" style="margin-bottom:12px"><button class="btn ghost sm" data-demo="U1">Individual</button><button class="btn ghost sm" data-demo="U2">Business</button>${E.s.staff.map(s=>`<button class="btn ghost sm" data-demo="${s.id}">${esc(roleName(s))}</button>`).join('')}</div>`:'';
  const b=type==='business';
  modal(`<h3>${mode==='in'?'Sign in':'Create your account'}</h3><div class="seg"><button class="${mode==='in'?'on':''}" data-auth="in">Sign in</button><button class="${mode==='up'?'on':''}" data-auth="up">Register</button></div>${demo}`+
  (mode==='in'?`<form id="loginF"><label class="f">Email<input name="email" type="email" required autocomplete="email"></label><label class="f">Password<input name="pass" type="password" required autocomplete="current-password"></label><button class="btn">Sign in</button></form>`:
  `<div class="seg"><button class="${!b?'on':''}" data-auth="up" data-type="individual">Individual</button><button class="${b?'on':''}" data-auth="up" data-type="business">Business / Wholesale</button></div><form id="regF"><input type="hidden" name="type" value="${type}">
  <label class="f">${b?'Contact person':'Full name'}<input name="name" required></label>${b?`<label class="f">Registered business name<input name="biz" required></label><label class="f">Business type<select name="bizType"><option>Boutique</option><option>Pharmacy</option><option>Supermarket</option><option>Salon</option><option>Reseller</option></select></label><label class="f">State<input name="state" required></label>`:''}
  <label class="f">Email<input name="email" type="email" required></label><label class="f">Phone (WhatsApp)<input name="phone" type="tel" required></label><label class="f">${b?'Business address':'Delivery address'}<input name="addr" required></label><label class="f">Password<input name="pass" type="password" minlength="6" required autocomplete="new-password"></label><button class="btn">Create account</button></form>`))};

 const payOrder=(o,done)=>{const k=CFG.paystackKey,ok=r=>{E.markPaid(o.id,r&&r.reference||'');done&&done(o)};
  if(window.PaystackPop&&!/xxxx/.test(k)){PaystackPop.setup({key:k,email:o.email,amount:Math.round(o.total*100),currency:'NGN',ref:o.id+'-'+Date.now(),channels:['card','bank_transfer','ussd'],...(o.subaccount?{subaccount:o.subaccount}:{}),metadata:{order_id:o.id,rep:o.rep||''},callback:function(r){ok(r)},onClose:function(){toast('Payment window closed. You can pay from your order.');done&&done(o)}}).openIframe()}
  else if(confirm('Demo mode: no live Paystack key is set. Simulate a successful payment of '+fmt(o.total)+'?'))ok({reference:'DEMO-'+Date.now()});else done&&done(o)};
 const placed=o=>{const paid=o.payStatus==='Paid';drawer(false);cart();grids();
  modal(`<h3>${paid?'Payment received':'Order placed'}: ${o.id}</h3><p>${paid?'Thank you. Your order is confirmed and will be packaged shortly.':o.method==='transfer'?'We will confirm your order once your transfer is verified. Use '+o.id+' as the payment reference.':'Your order is saved. Complete payment to confirm it.'}</p><div class="tot big"><span>Total</span><span>${fmt(o.total)}</span></div><div class="row" style="margin-top:12px">${!paid&&o.method!=='transfer'?`<button class="btn green" data-pay="${o.id}">Pay now</button>`:''}<button class="btn" data-inv="${o.id}">Download invoice</button><button class="btn ghost" data-track="${o.id}">Track order</button></div>`)};
 const checkout=()=>{if(!E.s.cart.length)return;const u=E.user(),c=E.cartCalc();
  modal(`<h3>Checkout</h3><form id="coF"><label class="f">Full name<input name="name" required value="${esc(u?u.name:'')}"></label><label class="f">Email<input name="email" type="email" required value="${esc(u?u.email:'')}"></label><label class="f">Phone (WhatsApp)<input name="phone" type="tel" required value="${esc(u?u.phone:'')}"></label><label class="f">Delivery address<input name="address" required value="${esc(u&&u.addresses[0]||'')}"></label>
  <fieldset><legend class="small mute">Payment method</legend><label><input type="radio" name="method" value="paystack" checked>Pay online: card, bank transfer or USSD</label><label><input type="radio" name="method" value="transfer">Corporate bank transfer</label></fieldset>
  <div class="bank" id="bankBox" hidden><b>${esc(CFG.bank.name)}</b><br>${esc(CFG.bank.bank)} · <span id="acctNo">${esc(CFG.bank.acct)}</span> <button type="button" class="btn ghost sm" data-copy="${esc(CFG.bank.acct)}">Copy</button><label class="f" style="margin-top:8px">Upload payment receipt<input type="file" name="receipt" accept="image/*,application/pdf"></label></div>
  <div class="tot big"><span>Total</span><span>${fmt(c.total)}</span></div><button class="btn" style="width:100%">Place order</button></form>`)};

 // events
 document.addEventListener('click',e=>{const t=e.target.closest('[data-add],[data-wish],[data-open],[data-cat],[data-q],[data-pay],[data-inv],[data-copy],[data-qz],[data-demo],[data-auth],[data-track],#cartBtn,#cartX,#scrim,#quizBtn,#quizBtn2,#acctBtn,#bizBtn,#applyPromo,#checkoutBtn');if(!t)return;const d=t.dataset;
  if(d.add){const q=dlg.open&&$('#pq')?Math.max(1,+$('#pq').value||1):1;E.addCart(d.add,q)?(toast('Added to cart'),refresh()):toast('This fragrance is out of stock');return}
  if(d.wish){const u=E.user();if(!u){authModal();return}const i=u.wishlist.indexOf(d.wish);i<0?u.wishlist.push(d.wish):u.wishlist.splice(i,1);E.save();grids();return}
  if(d.open){product(d.open);return}
  if(d.cat){F.cat=d.cat;grids();return}
  if(d.q){const l=E.s.cart.find(x=>x.id===d.q),p=E.prod(d.q);l.qty=Math.min(p.stock,l.qty+ +d.d);if(l.qty<1)E.s.cart=E.s.cart.filter(x=>x!==l);E.save();refresh();return}
  if(d.pay){const o=E.s.orders.find(x=>x.id===d.pay);dlg.close();payOrder(o,placed);return}
  if(d.inv){E.invoice(E.s.orders.find(x=>x.id===d.inv),'Invoice');return}
  if(d.copy){copy(d.copy);return}
  if(d.qz!==undefined){quiz.pick(+d.qz);return}
  if(d.demo){if(!CFG.demoAccess)return;const s=E.s;s.session=/^S/.test(d.demo)?{kind:'staff',id:d.demo}:{kind:'user',id:d.demo};E.save();if(/^S/.test(d.demo))E.log('Staff sign-in (demo)',d.demo);dlg.close();if(/^S/.test(d.demo)){location.href='/dashboard.html';return}refresh();toast('Signed in');return}
  if(d.auth){authModal(d.auth,d.type||'individual');return}
  if(d.track){dlg.close();$('#trackForm').id.value=d.track;$('#track').scrollIntoView();return}
  switch(t.id){case'cartBtn':drawer(true);break;case'cartX':case'scrim':drawer(false);break;case'quizBtn':case'quizBtn2':quiz();break;case'bizBtn':authModal('up','business');break;
   case'acctBtn':E.user()||E.staff()?location.href='/dashboard.html':authModal();break;
   case'applyPromo':{const v=$('#promo').value.trim().toUpperCase();if(v&&!E.s.promos.some(p=>p.code===v)){toast('Code not recognised');break}E.s.promo=v;E.save();cart();toast(v?'Code applied':'Code removed');break}
   case'checkoutBtn':drawer(false);checkout();break}});
 document.addEventListener('input',e=>{if(e.target.id!=='pq')return;const m=$('[data-add]',dlg),p=m&&E.prod(m.dataset.add);if(!p)return;const q=Math.min(Math.max(1,p.stock),Math.max(1,Math.floor(+e.target.value)||1)),u=E.unit(p,q);$('#pPrice').innerHTML=fmt(u)+(u<p.price?`<s>${fmt(p.price)}</s>`:'');$('#pTot').textContent=q>1?q+' × '+fmt(u)+' = '+fmt(u*q):''});
 document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.open)product(e.target.dataset.open)});
 document.addEventListener('change',e=>{if(e.target.id==='zone'){E.s.zone=e.target.value;E.save();cart()}
  if(e.target.name==='method'){$('#bankBox').hidden=e.target.value!=='transfer'}
  if(e.target.id==='fFam'){F.fam=e.target.value;grids()}if(e.target.id==='fVibe'){F.vibe=e.target.value;grids()}if(e.target.id==='fMax'){F.max=+e.target.value;grids()}});
 document.addEventListener('submit',e=>{const f=e.target;
  if(f.id==='loginF'){e.preventDefault();const d=new FormData(f);if(E.login(d.get('email'),d.get('pass'))){dlg.close();refresh();toast('Signed in')}else toast('Email or password is wrong')}
  if(f.id==='regF'){e.preventDefault();const d=Object.fromEntries(new FormData(f));const err=E.register(d);if(err)toast(err);else{dlg.close();refresh();toast(d.type==='business'?'Business account ready. Wholesale prices are on.':'Account created')}}
  if(f.id==='coF'){e.preventDefault();const d=new FormData(f),m=d.get('method'),u=E.user(),rc=d.get('receipt');
   const o=E.createOrder({name:d.get('name'),email:d.get('email'),phone:d.get('phone'),address:d.get('address'),zone:E.s.zone,lines:E.s.cart,promo:E.s.promo,method:m,receipt:rc&&rc.name||'',distributor:!!u&&u.bizType==='Reseller'});
   E.s.cart=[];E.s.promo='';E.save();refresh();m==='paystack'?(dlg.close(),payOrder(o,placed)):placed(o)}
  if(f.id==='trackForm'){e.preventDefault();const d=new FormData(f),id=d.get('id').trim().toUpperCase(),w=d.get('who').trim().toLowerCase().replace(/\s/g,''),o=E.s.orders.find(x=>x.id===id&&(x.email.toLowerCase()===w||x.phone.replace(/\s/g,'')===w));
   $('#trackOut').innerHTML=!o?'<p class="alert">We could not find that order. Check the Order ID and the email or phone you used.</p>':`<div class="card"><h3>${o.id}</h3><p class="mute small">Placed ${dt(o.date)} · ${fmt(o.total)} · ${o.payStatus}</p><div class="stages">${E.STAGES.map((s,i)=>{const n=E.STAGES.indexOf(o.status);return `<span class="${i<n||(i===n&&n===4)?'done':i===n?'now':''}">${s}</span>`}).join('')}</div>${o.waybill?`<p>Waybill: ${esc(o.waybill)}${o.rider?' · Rider: '+esc(o.rider):''}</p>`:''}<ul class="small">${o.trail.slice().reverse().map(t=>`<li>${esc(t.s)} · ${new Date(t.t).toLocaleString('en-NG')}</li>`).join('')}</ul></div>`}
  if(f.id==='distForm'){e.preventDefault();const d=new FormData(f);fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(d).toString()}).catch(()=>{}).finally(()=>{toast('Application sent. Opening WhatsApp.');window.open('https://wa.me/'+CFG.whatsapp+'?text='+encodeURIComponent(`Hello Emevine, I just applied as a ${d.get('tier')}. Name: ${d.get('name')}, State: ${d.get('state')}.`),'_blank');f.reset()})}});
 // distributor calculator
 const T=[{c:300000,m:.25},{c:1500000,m:.35},{c:5000000,m:.42}],calc=()=>{const t=T[+$('#dTier').value],rev=t.c/(1-t.m);$('#dOut').innerHTML=`<dt>Starting capital</dt><dd>${fmt(t.c)}</dd><dt>Projected revenue per cycle</dt><dd>${fmt(rev)}</dd><dt>Profit</dt><dd>${fmt(rev-t.c)}</dd><dt>Margin</dt><dd>${Math.round(t.m*100)}%</dd>`};
 $('#dTier').onchange=calc;calc();
 refresh();
 if(location.hash==='#cart')drawer(true);
 if(location.pathname==='/track'||qs.get('o')&&location.pathname!=='/pay'){$('#track').scrollIntoView();if(qs.get('o'))$('#trackForm').id.value=qs.get('o')}
 if(location.pathname==='/distributors')$('#distributors').scrollIntoView();
 const po=location.pathname==='/pay'&&qs.get('o');if(po){const o=E.s.orders.find(x=>x.id===po);if(o&&o.payStatus!=='Paid')placed(o);else toast('That payment link is invalid or already paid')}
}

// ---------- DASHBOARD ----------
function dash(){
 const root=$('#dash'),LBL={orders:'Orders',wishlist:'Wishlist',loyalty:'Loyalty and addresses',quick:'Quick order',account:'Business account',overview:'Overview',inventory:'Inventory',pricing:'Prices, promos and splits',staff:'Staff accounts',audit:'Audit trail',pos:'New walk-in order',mysales:'My sales',dispatch:'Dispatch'},
 TABS={admin:['overview','orders','inventory','pricing','staff','audit'],sales:['pos','orders','mysales'],inventory:['inventory'],dispatch:['dispatch']},
 ROLES={admin:'Super Admin',sales:'Staff · Sales and POS',inventory:'Procurement',dispatch:'Staff · Dispatch and Logistics'},
 GINFO={admin:'Full access: overview, all orders, inventory, prices and promo codes, staff accounts and the audit trail.',staff:'Sales reps raise walk-in orders and see their own sales. Dispatch officers update delivery status.',procurement:'Stock levels, production batches and product images only.'};
 let GRP='admin';
 let T='',POS={lines:[],sel:[],zone:Object.keys(CFG.zones)[0],biz:false,pid:E.s.products[0].id,q:1};const S=E.s,st=()=>E.staff(),us=()=>E.user();
 const staffMode=/staff-portal/.test(location.pathname)||qs.get('mode')==='staff';
 const demoBtns=CFG.demoAccess?`<p class="mute small">Demo access:</p><div class="row">${S.users.map(u=>`<button class="btn ghost sm" data-demo="${u.id}">${esc(u.type)}</button>`).join('')}${S.staff.map(s=>`<button class="btn ghost sm" data-demo="${s.id}">${esc(roleName(s))}</button>`).join('')}</div>`:'';
 const login=()=>staffMode?`<div class="card narrow"><h2>Staff portal</h2><div class="seg" role="tablist" aria-label="Account type">${Object.keys(E.GROUPS).map(g=>`<button type="button" role="tab" aria-selected="${g===GRP}" class="${g===GRP?'on':''}" data-grp="${g}">${E.GROUPS[g]}</button>`).join('')}</div><p class="mute small">${GINFO[GRP]}</p><form data-form="staffLogin"><input type="hidden" name="grp" value="${GRP}"><label class="f">${E.GROUPS[GRP]} account<select name="id">${S.staff.filter(s=>s.active&&E.ROLE_GROUP[s.role]===GRP).map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></label><label class="f">PIN<input name="pin" type="password" inputmode="numeric" required autocomplete="off"></label><button class="btn">Sign in as ${E.GROUPS[GRP]}</button></form>${CFG.demoAccess?`<br>${demoBtns}<p class="mute small">Demo PINs: 1111 (Super Admin), 2222 and 4444 (Staff), 3333 (Procurement). Set demoAccess to false in state.js before going live.</p>`:''}</div>`:
  `<div class="card narrow"><h2>Sign in</h2><form data-form="custLogin"><label class="f">Email<input name="email" type="email" required></label><label class="f">Password<input name="pass" type="password" required></label><button class="btn">Sign in</button></form><p class="small">No account? <a href="/">Register in the store</a>.</p>${demoBtns}</div>`;
 const slug=o=>o;
 const ordTable=(list,mode)=>!list.length?'<p class="mute">No orders yet.</p>':`<div class="tw"><table class="t"><tr><th>Order</th><th>Date</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th><th>Actions</th></tr>${list.map(o=>{const u=us(),act=mode==='dispatch'?`<button class="btn ghost sm" data-act="slip" data-id="${o.id}">Packing slip</button> <button class="btn sm" data-act="save" data-id="${o.id}">Save</button>`:`<button class="btn ghost sm" data-act="inv" data-id="${o.id}">Invoice</button>${o.payStatus==='Paid'?` <button class="btn ghost sm" data-act="rcp" data-id="${o.id}">${u&&u.type==='business'?'Corporate receipt':'Receipt'}</button>`:''}${mode==='cust'?` <button class="btn ghost sm" data-act="reorder" data-id="${o.id}">Reorder</button> <a class="btn ghost sm" href="/track?o=${o.id}">Track</a>`:''}${mode==='sales'&&o.payStatus!=='Paid'?` <button class="btn ghost sm" data-act="acct" data-id="${o.id}">Bank account</button>`:''}${mode==='admin'&&(o.method==='transfer'||o.method==='pos')&&o.payStatus!=='Paid'?` <button class="btn green sm" data-act="confirm" data-id="${o.id}">Confirm transfer</button>`:''}`;
  const status=mode==='dispatch'?`<select data-st="${o.id}">${E.STAGES.slice(1).map(s=>`<option ${s===o.status?'selected':''}>${s}</option>`).join('')}</select><input data-rd="${o.id}" placeholder="Rider" value="${esc(o.rider)}"><input data-wb="${o.id}" placeholder="Waybill no." value="${esc(o.waybill)}">`:`<span class="badge blue">${o.status}</span>`;
  return `<tr><td>${o.id}</td><td>${dt(o.date)}</td><td>${esc(o.name)}</td><td>${fmt(o.total)}</td><td><span class="badge ${o.payStatus==='Paid'?'':'warn'}">${o.payStatus}</span></td><td>${status}</td><td>${act}</td></tr>`}).join('')}</table></div>`;
 const opts=()=>S.products.map(p=>`<option value="${p.id}">${esc(p.name)} ${p.size}</option>`).join('');
 const posOpts=()=>S.products.map(p=>`<option value="${p.id}" ${p.stock<=0?'disabled':''} ${p.id===POS.pid?'selected':''}>${esc(p.name)} ${p.size} · ${fmt(p.price)}${p.stock<=0?' (out of stock)':''}</option>`).join('');
 const posCalc=extra=>E.calc({lines:extra?[...POS.lines.filter(l=>l.id!==extra.id),{id:extra.id,qty:(POS.lines.find(l=>l.id===extra.id)||{qty:0}).qty+extra.qty}]:POS.lines,zone:POS.zone,biz:POS.biz});
 const posPrev=()=>{const p=E.prod(POS.pid);if(!p||p.stock<=0)return '<span class="mute">Select an item that is in stock.</span>';const q=Math.min(Math.max(1,POS.q),p.stock),i=posCalc({id:p.id,qty:q}).items.find(x=>x.id===p.id);
  return `<b>${fmt(i.unit)}</b> each${i.off?` <s class="mute">${fmt(i.retail)}</s> <span class="badge">${Math.round(i.off*100)}% off</span>`:''} · ${q} × ${fmt(i.unit)} = <b>${fmt(i.unit*q)}</b>`};
 const posLines=()=>{if(!POS.lines.length)return '<p class="mute small">No items added yet. Choose a fragrance above and press Add item.</p>';const c=posCalc();
  return `<div class="tw"><table class="t"><tr><th><input type="checkbox" data-psel="all" aria-label="Select all items" ${POS.sel.length===POS.lines.length?'checked':''}></th><th>Item</th><th>Qty</th><th>Price each</th><th>Total</th></tr>${c.items.map(i=>`<tr><td><input type="checkbox" data-psel="${i.id}" aria-label="Select ${esc(i.name)}" ${POS.sel.includes(i.id)?'checked':''}></td><td>${esc(i.name)}</td><td>${i.qty}</td><td>${fmt(i.unit)}${i.off?` <s class="mute">${fmt(i.retail)}</s>`:''}</td><td>${fmt(i.unit*i.qty)}</td></tr>`).join('')}</table></div>
  <button type="button" class="btn ghost sm danger-t" data-act="posDel" ${POS.sel.length?'':'disabled'}>Delete selected${POS.sel.length?' ('+POS.sel.length+')':''}</button>
  <div style="margin-top:10px"><div class="tot"><span>Items at retail</span><span>${fmt(c.retail)}</span></div>${c.tierOff?`<div class="tot"><span>${POS.biz?'Wholesale':'Quantity'} discount</span><span>−${fmt(c.tierOff)}</span></div>`:''}<div class="tot"><span>Delivery (${esc(POS.zone)})</span><span>${c.ship?fmt(c.ship):'Free'}</span></div><div class="tot big"><span>Total</span><span>${fmt(c.total)}</span></div></div>`};
 const posDraw=()=>{const a=$('#posLines'),b=$('#posPrev');if(a)a.innerHTML=posLines();if(b)b.innerHTML=posPrev()};
 const qkDraw=()=>{const lines=$$('[data-qk]').map(i=>{const p=E.prod(i.dataset.qk);return{id:p.id,qty:Math.min(p.stock,Math.max(0,Math.floor(+i.value)||0))}}).filter(l=>l.qty>0),c=E.calc({lines,biz:true,zone:'Lagos Mainland'});
  $$('[data-qt]').forEach(td=>{const i=c.items.find(x=>x.id===td.dataset.qt);td.textContent=i?fmt(i.unit*i.qty):'-'});const t=$('#qkTot');if(t)t.textContent=fmt(c.sub)};
 const showAcct=async(o,box)=>{if(!box)return;
  if(o.payStatus!=='Paid'&&(!o.account||o.account.live&&o.account.expires&&new Date(o.account.expires)<new Date())){box.innerHTML='<div class="card" style="margin-top:14px">Generating bank account…</div>';
   try{const r=await fetch('/api/paystack-account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({order:o.id,email:o.email,amount:o.total,subaccount:o.subaccount||''})}),j=await r.json();if(!r.ok||!j.account_number)throw new Error(j.error||'no account');
    o.account={live:true,bank:j.bank,number:j.account_number,name:j.account_name,ref:j.reference,expires:j.expires||''}}
   catch(err){o.account={live:false,bank:CFG.bank.bank,number:CFG.bank.acct,name:CFG.bank.name,ref:o.id,expires:''}}
   E.log('Bank account generated',o.id+(o.account.live?' '+o.account.number:' (company account, manual confirmation)'));E.save()}
  const a=o.account,paid=o.payStatus==='Paid',txt=`Pay ${fmt(o.total)} for Emevine order ${o.id}\nBank: ${a.bank}\nAccount number: ${a.number}\nAccount name: ${a.name}${a.live?'':'\nNarration/reference: '+o.id}`;
  box.innerHTML=`<div class="card" style="margin-top:14px"><b>${esc(o.id)} · ${fmt(o.total)}</b> ${paid?'<span class="badge">Paid</span>':'<span class="badge warn">Awaiting payment</span>'}
   ${paid?'<p>Payment has been received. This order is confirmed.</p>':`<dl class="kv"><dt>Bank</dt><dd>${esc(a.bank)}</dd><dt>Account number</dt><dd style="font-size:1.3rem;letter-spacing:.08em">${esc(a.number)}</dd><dt>Account name</dt><dd>${esc(a.name)}</dd><dt>Amount to transfer</dt><dd>${fmt(o.total)}</dd></dl>
   <p class="small mute">${a.live?'This account was generated for this order only'+(a.expires?' and expires '+new Date(a.expires).toLocaleString('en-NG'):'')+'. The customer must transfer the exact amount.':'Live account generation is not switched on yet (set PAYSTACK_SECRET_KEY in Netlify), so the company account is shown. The customer must use <b>'+esc(o.id)+'</b> as the narration, and the admin confirms the transfer.'}</p>
   <div class="row"><button class="btn sm" data-copytxt="${esc(txt)}">Copy account details</button><a class="btn green sm" target="_blank" rel="noopener" href="https://wa.me/${String(o.phone).replace(/\D/g,'').replace(/^0/,'234')}?text=${encodeURIComponent('Hello '+o.name+', '+txt)}">Send on WhatsApp</a><button class="btn ghost sm" data-act="chk" data-id="${o.id}">Check payment</button></div>`}</div>`};
 const V={
  overview(){const paid=S.orders.filter(o=>o.payStatus==='Paid'),rev=paid.reduce((a,o)=>a+o.total,0),low=S.products.filter(p=>p.stock<=p.low);
   return `<div class="stats"><div class="stat"><b>${fmt(rev)}</b>Paid revenue</div><div class="stat"><b>${S.orders.length}</b>Orders</div><div class="stat"><b>${S.orders.filter(o=>o.payStatus!=='Paid').length}</b>Awaiting payment</div><div class="stat"><b>${low.length}</b>Low or out of stock</div></div><h3>Orders by stage</h3>${E.STAGES.map(s=>{const n=S.orders.filter(o=>o.status===s).length;return `<div class="small">${s} (${n})</div><div class="prog"><i style="width:${S.orders.length?n/S.orders.length*100:0}%"></i></div>`}).join('')}${low.length?`<div class="alert">Restock soon: ${low.map(p=>esc(p.name)+' ('+p.stock+')').join(', ')}</div>`:''}`},
  orders(){const s=st(),u=us();if(u)return ordTable(S.orders.filter(o=>o.customerId===u.id),'cust');if(s.role==='sales')return ordTable(S.orders.filter(o=>o.rep===s.id),'sales');return ordTable(S.orders,'admin')},
  pos(){POS.q=1;return `<form data-form="pos" class="card"><div class="two"><div><label class="f">Customer name<input name="name" required></label><label class="f">Phone<input name="phone" required></label><label class="f">Email<input name="email" type="email" required></label><label class="f">Address<input name="address" required></label></div><div><label class="f">Delivery area<select name="zone">${Object.keys(CFG.zones).map(z=>`<option ${z===POS.zone?'selected':''}>${z}</option>`).join('')}</select></label><label><input type="checkbox" name="biz" ${POS.biz?'checked':''}>Business customer (wholesale pricing)</label><br><br><label class="f">Fragrance<select id="posP">${posOpts()}</select></label><label class="f">Quantity<input id="posQ" type="number" min="1" value="1"></label><p id="posPrev" class="small" style="margin:0 0 10px">${posPrev()}</p><button type="button" class="btn ghost sm" data-act="posAdd">Add item</button></div></div><div id="posLines" style="margin:14px 0">${posLines()}</div><button class="btn">Generate bank account for payment</button></form><div id="posOut" data-acctbox></div>`},
  mysales(){const s=st(),mine=S.orders.filter(o=>o.rep===s.id),paid=mine.filter(o=>o.payStatus==='Paid'),wait=mine.filter(o=>o.payStatus!=='Paid'),sum=l=>l.reduce((a,o)=>a+o.total-o.shipping,0),n=new Date(),
   month=paid.filter(o=>{const d=new Date(o.date);return d.getMonth()===n.getMonth()&&d.getFullYear()===n.getFullYear()}),top={};
   paid.forEach(o=>o.items.forEach(i=>top[i.name]=(top[i.name]||0)+i.qty));const tp=Object.entries(top).sort((a,b)=>b[1]-a[1]).slice(0,5);
   return `<div class="stats"><div class="stat"><b>${fmt(sum(month))}</b>Sales this month</div><div class="stat"><b>${paid.length}</b>Paid orders</div><div class="stat"><b>${paid.reduce((a,o)=>a+o.items.reduce((x,i)=>x+i.qty,0),0)}</b>Units sold</div><div class="stat"><b>${fmt(sum(wait))}</b>Awaiting payment (${wait.length})</div></div>
   <h3>Follow up on unpaid orders</h3>${wait.length?`<div class="tw"><table class="t"><tr><th>Order</th><th>Customer</th><th>Phone</th><th>Total</th><th></th></tr>${wait.map(o=>`<tr><td>${o.id}</td><td>${esc(o.name)}</td><td>${esc(o.phone)}</td><td>${fmt(o.total)}</td><td><button class="btn ghost sm" data-act="acct" data-id="${o.id}">Bank account</button></td></tr>`).join('')}</table></div>`:'<p class="mute">Nothing outstanding. Every order you created has been paid.</p>'}
   <h3 style="margin-top:24px">Your top sellers</h3>${tp.length?`<div class="tw"><table class="t"><tr><th>Product</th><th>Units sold</th></tr>${tp.map(x=>`<tr><td>${esc(x[0])}</td><td>${x[1]}</td></tr>`).join('')}</table></div>`:'<p class="mute">Sales will show here once your orders are paid.</p>'}
   <p class="mute small">Your sales code: <b>${esc(s.code||'None')}</b>. Orders from customers who use it at checkout are credited to you.</p>`},
  dispatch(){const l=S.orders.filter(o=>o.payStatus==='Paid'&&o.status!=='Delivered');return l.length?ordTable(l,'dispatch'):'<p class="mute">No paid orders are waiting for delivery.</p>'},
  inventory(){const low=S.products.filter(p=>p.stock<=p.low);return `${low.length?`<div class="alert">Low stock alert: ${low.map(p=>esc(p.name)+' ('+p.stock+')').join(', ')}</div>`:''}<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0">Product catalogue</h3><button class="btn" data-act="padd">Add new product</button></div><p class="mute small">Photos and product details are published to GitHub and appear on the live site after the next deploy (about a minute).</p><div class="tw"><table class="t"><tr><th>Image</th><th>Product</th><th>Batch</th><th>Expiry</th><th>Stock</th><th>Status</th><th></th></tr>${S.products.map(p=>`<tr><td><div style="display:flex;align-items:center;gap:8px"><span class="thumb">${art(p,44)}</span><button class="btn ghost sm" style="white-space:nowrap" data-act="pedit" data-id="${p.id}">${p.img?'Edit':'Add photo'}</button></div></td><td>${esc(p.name)} ${p.size}</td><td>${esc(p.batch)}</td><td>${esc(p.expiry)}</td><td><input type="number" min="0" data-stk="${p.id}" value="${p.stock}"></td><td><span class="badge ${p.stock<=0?'bad':p.stock<=p.low?'warn':''}">${E.stockState(p)}</span></td><td><button class="btn sm" data-act="stock" data-id="${p.id}">Save</button></td></tr>`).join('')}</table></div><h3 style="margin-top:24px">Log a production batch</h3><form data-form="batch" class="card"><div class="two"><div><label class="f">Fragrance<select name="id">${opts()}</select></label><label class="f">Batch number<input name="batch" required></label></div><div><label class="f">Expiry (month)<input name="exp" type="month" required></label><label class="f">Units produced<input name="qty" type="number" min="1" required></label></div></div><button class="btn">Log batch</button></form>${S.batches.length?`<div class="tw"><table class="t"><tr><th>Date</th><th>Product</th><th>Batch</th><th>Expiry</th><th>Units</th></tr>${S.batches.map(b=>`<tr><td>${dt(b.t)}</td><td>${esc(b.name)}</td><td>${esc(b.batch)}</td><td>${esc(b.exp)}</td><td>${b.qty}</td></tr>`).join('')}</table></div>`:''}`},
  pricing(){return `<h3>Retail prices</h3><div class="tw"><table class="t">${S.products.map(p=>`<tr><td>${esc(p.name)} ${p.size}</td><td><input type="number" min="0" data-prc="${p.id}" value="${p.price}"></td><td><button class="btn sm" data-act="price" data-id="${p.id}">Save</button></td></tr>`).join('')}</table></div><h3 style="margin-top:24px">Promo and referral codes</h3><p class="mute small">Discount policy: standard quantity discounts are 5% (6+ of an item) and 15% (24+), and 15% is the maximum. A promo or referral code is the only way to go higher, so only the Super Admin can create one.</p><div class="tw"><table class="t"><tr><th>Code</th><th>Discount</th><th>Staff credited</th><th>Authorized by</th></tr>${S.promos.map(p=>`<tr><td>${esc(p.code)}</td><td>${p.pct}%</td><td>${esc((S.staff.find(s=>s.id===p.staff)||{}).name||'-')}</td><td>${esc(p.by||'Super Admin')}</td></tr>`).join('')}</table></div><form data-form="promo" class="row" style="margin-top:10px"><input name="code" placeholder="CODE" required style="width:160px"><input name="pct" type="number" min="1" max="50" placeholder="% off" required style="width:110px"><button class="btn sm">Add code</button></form><h3 style="margin-top:24px">Paystack configuration</h3><form data-form="split" class="card"><label class="f">Paystack public key<input name="pk" value="${esc(CFG.paystackKey)}"></label><label class="f">Distributor subaccount_code (settlement split)<input name="split" value="${esc(CFG.distributorSubaccount)}"></label><p class="mute small">Staff subaccount codes are set per person under Staff accounts. Never put your secret key here; use the Netlify environment variable.</p><button class="btn">Save configuration</button></form>`},
  staff(){const me=st();return `<div class="tw"><table class="t"><tr><th>Name</th><th>Role</th><th>Sales code</th><th>Paystack subaccount</th><th>Status</th><th></th></tr>${S.staff.map(s=>`<tr><td>${esc(s.name)}</td><td>${ROLES[s.role]}</td><td>${esc(s.code||'-')}</td><td>${esc(s.sub||'-')}</td><td><span class="badge ${s.active?'':'bad'}">${s.active?'Active':'Suspended'}</span></td><td>${s.id===me.id?'':`<button class="btn ghost sm" data-act="toggle" data-id="${s.id}">${s.active?'Suspend':'Reactivate'}</button>`}</td></tr>`).join('')}</table></div><h3 style="margin-top:24px">Add staff subaccount</h3><form data-form="staffAdd" class="card"><div class="two"><div><label class="f">Name<input name="name" required></label><label class="f">Account type<select name="role"><optgroup label="Staff"><option value="sales">Staff · Sales and POS</option><option value="dispatch">Staff · Dispatch and Logistics</option></optgroup><optgroup label="Procurement"><option value="inventory">Procurement</option></optgroup><optgroup label="Full access"><option value="admin">Super Admin</option></optgroup></select></label></div><div><label class="f">4-digit PIN<input name="pin" pattern="[0-9]{4}" required></label><label class="f">Sales code (sales reps)<input name="code"></label><label class="f">Paystack subaccount_code (optional)<input name="sub"></label></div></div><button class="btn">Create subaccount</button></form>`},
  audit(){return `<div class="tw"><table class="t"><tr><th>Time</th><th>By</th><th>Action</th><th>Detail</th></tr>${S.audit.map(a=>`<tr><td>${new Date(a.t).toLocaleString('en-NG')}</td><td>${esc(a.by)}</td><td>${esc(a.action)}</td><td>${esc(a.detail)}</td></tr>`).join('')}</table></div>`},
  wishlist(){const u=us();return u.wishlist.length?`<div class="grid">${u.wishlist.map(id=>E.prod(id)).map(p=>`<div class="card"><b>${esc(p.name)}</b><div class="mute small">${p.cat} · ${p.size}</div><div class="price">${fmt(E.unit(p,1))}</div><button class="btn sm" data-act="wadd" data-id="${p.id}" ${p.stock<=0?'disabled':''}>Add to cart</button></div>`).join('')}</div>`:'<p class="mute">Nothing saved yet. Tap the heart on any fragrance in the store.</p>'},
  loyalty(){const u=us();return `<div class="stats"><div class="stat"><b>${u.points}</b>Loyalty points</div></div><p class="mute small">You earn 1 point for every ₦1,000 on paid orders.</p><h3>Saved addresses</h3><ul>${u.addresses.map(a=>`<li>${esc(a)}</li>`).join('')||'<li class="mute">None yet</li>'}</ul><form data-form="addr" class="row"><input name="addr" placeholder="Add a delivery address" required style="flex:1"><button class="btn sm">Save address</button></form>`},
  quick(){return `<p class="mute">Enter quantities for any products. Wholesale tiers apply automatically.</p><div class="tw"><table class="t"><tr><th>Product</th><th>Stock</th><th>Qty 1–5</th><th>Qty 6–23</th><th>Qty 24+</th><th>Order qty</th><th>Line total</th></tr>${S.products.map(p=>`<tr><td>${esc(p.name)} ${p.size}</td><td>${E.stockState(p)}</td><td>${fmt(E.unit(p,1))}</td><td>${fmt(E.unit(p,6))}</td><td>${fmt(E.unit(p,24))}</td><td><input type="number" min="0" max="${p.stock}" data-qk="${p.id}" value="0" ${p.stock<=0?'disabled':''}></td><td data-qt="${p.id}">-</td></tr>`).join('')}</table></div><div class="tot big"><span>Order total (excl. delivery)</span><span id="qkTot">₦0</span></div><div class="row" style="margin-top:12px"><button class="btn" data-act="qAdd">Add to cart</button><button class="btn ghost" data-act="qPro">Download proforma invoice</button></div>`},
  account(){const u=us();return `<div class="card"><dl class="kv"><dt>Business</dt><dd>${esc(u.biz)}</dd><dt>Type</dt><dd>${esc(u.bizType)}</dd><dt>Address</dt><dd>${esc(u.addr)}, ${esc(u.state)}</dd><dt>Account manager</dt><dd>${esc(u.manager||'Assigned after verification')}</dd></dl></div>`}};
 const render=()=>{const s=st(),u=us();$('#outBtn').hidden=!(s||u);if(!s&&!u){root.innerHTML=login();return}
  const tabs=s?TABS[s.role]:u.type==='business'?['orders','quick','wishlist','account']:['orders','wishlist','loyalty'];if(!tabs.includes(T))T=tabs[0];
  root.innerHTML=`<h1>${s?esc(s.name):'Hello, '+esc(u.name.split(' ')[0])}</h1><p class="mute">${s?ROLES[s.role]:u.type==='business'?esc(u.biz)+' · wholesale pricing active':'Individual account'}</p><div class="tabs" role="tablist">${tabs.map(t=>`<button role="tab" class="${t===T?'on':''}" data-tab="${t}">${LBL[t]}</button>`).join('')}</div><div>${V[T]()}</div>`};
 const allow=(...r)=>{const s=st();if(s&&r.includes(s.role))return true;toast('Your role cannot do this');return false};
 $('#outBtn').onclick=()=>{E.logout();render()};
 root.addEventListener('click',e=>{const t=e.target.closest('[data-tab],[data-act],[data-demo],[data-copytxt],[data-grp]');if(!t)return;const d=t.dataset,o=d.id&&S.orders.find(x=>x.id===d.id);
  if(d.grp){GRP=d.grp;render();return}
  if(d.tab){T=d.tab;render();return}
  if(d.copytxt){copy(d.copytxt);return}
  if(d.demo){if(!CFG.demoAccess)return;S.session=/^S/.test(d.demo)?{kind:'staff',id:d.demo}:{kind:'user',id:d.demo};E.save();T='';render();return}
  switch(d.act){
   case'inv':E.invoice(o,'Invoice');break;case'rcp':E.invoice(o,'Receipt');break;case'slip':E.invoice(o,'Packing slip');break;
   case'reorder':S.cart=o.items.map(i=>({id:i.id,qty:Math.min(i.qty,E.prod(i.id).stock)})).filter(l=>l.qty>0);E.save();location.href='/#cart';break;
   case'acct':if(o){modal('<h3>Pay by bank transfer</h3><div data-acctbox></div>');showAcct(o,$('[data-acctbox]',dlg))}break;
   case'chk':{const box=t.closest('[data-acctbox]');if(!o.account||!o.account.live){toast('This transfer is confirmed manually by the admin');break}
    fetch('/api/paystack-verify?ref='+encodeURIComponent(o.account.ref)).then(r=>r.json()).then(j=>{if(j.paid&&j.amount>=o.total){E.markPaid(o.id,o.account.ref);toast('Payment received');showAcct(o,box)}else toast('Payment not received yet. Try again shortly.')}).catch(()=>toast('Could not check payment. Try again.'));break}
   case'posDel':{if(!POS.sel.length){toast('Tick the items you want to delete');break}POS.lines=POS.lines.filter(l=>!POS.sel.includes(l.id));POS.sel=[];posDraw();toast('Selected items deleted');break}
   case'padd':if(allow('admin','inventory'))modal(pform());break;
   case'pedit':if(allow('admin','inventory'))modal(pform(E.prod(d.id)));break;
   case'confirm':if(allow('admin')){E.markPaid(o.id,'TRANSFER');render()}break;
   case'save':if(allow('dispatch')){const g=a=>$(`[data-${a}="${o.id}"]`);E.setStatus(o.id,g('st').value,{rider:g('rd').value.trim(),waybill:g('wb').value.trim()});toast('Order updated');render()}break;
   case'stock':if(allow('admin','inventory')){const p=E.prod(d.id),n=Math.max(0,+$(`[data-stk="${d.id}"]`).value||0);E.log('Stock changed',p.name+': '+p.stock+' → '+n);p.stock=n;E.save();render()}break;
   case'price':if(allow('admin')){const p=E.prod(d.id),n=Math.max(0,+$(`[data-prc="${d.id}"]`).value||0);E.log('Price changed',p.name+': '+fmt(p.price)+' → '+fmt(n));p.price=n;E.save();toast('Price saved')}break;
   case'toggle':if(allow('admin')){const s=S.staff.find(x=>x.id===d.id);s.active=!s.active;E.log(s.active?'Staff reactivated':'Staff suspended',s.name);E.save();render()}break;
   case'posAdd':{const p=E.prod($('#posP').value),q=Math.max(1,Math.floor(+$('#posQ').value)||1);if(!p||p.stock<=0){toast('Out of stock');break}const l=POS.lines.find(x=>x.id===p.id);if(l)l.qty=Math.min(p.stock,l.qty+q);else POS.lines.push({id:p.id,qty:Math.min(p.stock,q)});POS.q=1;$('#posQ').value=1;posDraw();break}
   case'wadd':E.addCart(d.id,1);toast('Added to cart');break;
   case'qAdd':case'qPro':{const lines=$$('[data-qk]').map(i=>({id:i.dataset.qk,qty:+i.value||0})).filter(l=>l.qty>0);if(!lines.length){toast('Enter at least one quantity');break}
    if(d.act==='qAdd'){lines.forEach(l=>E.addCart(l.id,l.qty));location.href='/#cart'}else{const u=us(),c=E.calc({lines,zone:u.state==='Lagos'?'Lagos Mainland':'Other States',biz:true});E.invoice({id:'PF-'+String(Date.now()).slice(-6),date:new Date().toISOString(),name:u.name,biz:u.biz,email:u.email,phone:u.phone,address:u.addr,items:c.items,retail:c.retail,tierOff:c.tierOff,promoOff:0,shipping:c.ship,total:c.total},'Proforma Invoice')}break}}});
 root.addEventListener('input',e=>{const t=e.target;if(t.id==='posQ'){POS.q=Math.max(1,Math.floor(+t.value)||1);posDraw()}if(t.dataset.qk!==undefined)qkDraw()});
 root.addEventListener('change',e=>{const t=e.target;
  if(t.name==='zone'&&t.closest('[data-form=pos]')){POS.zone=t.value;posDraw()}
  if(t.name==='biz'&&t.closest('[data-form=pos]')){POS.biz=t.checked;posDraw()}
  if(t.id==='posP'){POS.pid=t.value;posDraw()}
  if(t.dataset.psel){const id=t.dataset.psel;POS.sel=id==='all'?(t.checked?POS.lines.map(l=>l.id):[]):t.checked?[...new Set([...POS.sel,id])]:POS.sel.filter(x=>x!==id);posDraw()}});
 root.addEventListener('submit',e=>{e.preventDefault();const f=e.target.dataset.form,d=new FormData(e.target);if(!f)return;
  if(f==='staffLogin'){E.staffLogin(d.get('id'),d.get('pin'),d.get('grp'))?(T='',render()):toast('Wrong PIN, suspended account, or wrong account type')}
  if(f==='custLogin'){E.login(d.get('email'),d.get('pass'))?(T='',render()):toast('Email or password is wrong')}
  if(f==='pos'&&allow('sales')){if(!POS.lines.length){toast('Add at least one item');return}const s=st(),biz=POS.biz;
   const o=E.createOrder({name:d.get('name'),phone:d.get('phone'),email:d.get('email'),address:d.get('address'),zone:POS.zone,lines:POS.lines,method:'pos',rep:s.id,customerId:null,biz,bizName:biz?d.get('name'):''});POS.lines=[];POS.sel=[];
   render();showAcct(o,$('#posOut'))}
  if(f==='batch'&&allow('admin','inventory')){const p=E.prod(d.get('id')),q=+d.get('qty');p.stock+=q;p.batch=d.get('batch');p.expiry=d.get('exp');S.batches.unshift({t:new Date().toISOString(),name:p.name,batch:p.batch,exp:p.expiry,qty:q});E.log('Batch logged',p.name+' '+p.batch+' +'+q);E.save();toast('Batch logged');render()}
  if(f==='promo'&&allow('admin')){const c=d.get('code').trim().toUpperCase();if(S.promos.some(p=>p.code===c)){toast('That code exists');return}const pc=Math.min(50,Math.max(1,Math.floor(+d.get('pct'))||0));S.promos.push({code:c,pct:pc,by:st().name});E.log('Promo created',c+' '+pc+'%');E.save();render()}
  if(f==='split'&&allow('admin')){CFG.paystackKey=S.pk=d.get('pk').trim();CFG.distributorSubaccount=S.split=d.get('split').trim();E.log('Paystack config changed','key and distributor subaccount');E.save();toast('Saved')}
  if(f==='staffAdd'&&allow('admin')){const id='S'+Date.now(),code=d.get('code').trim().toUpperCase();S.staff.push({id,name:d.get('name'),role:d.get('role'),pin:d.get('pin'),active:true,code,sub:d.get('sub').trim()});if(code)S.promos.push({code,pct:5,staff:id,by:st().name});E.log('Staff created',d.get('name')+' ('+d.get('role')+')');E.save();render()}
  if(f==='addr'){const u=us();u.addresses.push(d.get('addr'));E.save();render()}});
 // ---- Product publishing (Super Admin + Procurement): photos and details are committed to GitHub through /api/product-save
 const CATS=['Perfumes','Oil Perfumes','Body Mists','Body Sprays'],FAMS=['Woody','Floral','Gourmand','Fresh','Oriental'],VIBES=['Unisex','Feminine','Masculine'];
 const prep=file=>new Promise((ok,no)=>{const url=URL.createObjectURL(file),im=new Image();
  im.onerror=()=>{URL.revokeObjectURL(url);no(new Error('That image could not be read. Use a JPG, PNG or WebP photo.'))};
  im.onload=()=>{URL.revokeObjectURL(url);const k=Math.min(1,1200/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
   const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
   let u=c.toDataURL('image/webp',.86),t='image/webp';if(!u.startsWith('data:image/webp')){u=c.toDataURL('image/jpeg',.88);t='image/jpeg'}
   ok({type:t,data:u.split(',')[1]})};im.src=url});
 const pform=p=>{const adm=st().role==='admin',v=(k,d='')=>esc(p&&p[k]!=null?p[k]:d),nt=k=>esc(((p&&p.notes&&p.notes[k])||[]).join(', ')),
  sel=(n,l,c)=>`<select name="${n}">${l.map(x=>`<option${x===c?' selected':''}>${x}</option>`).join('')}</select>`;
  return `<h3>${p?'Edit '+esc(p.name):'Add a new product'}</h3>
  <form data-form="prod" autocomplete="off"><input type="hidden" name="id" value="${p?p.id:''}">
   <div style="display:flex;gap:14px;align-items:center;margin-bottom:10px"><span class="thumb" id="pfPrev" style="width:96px;height:96px;flex:none">${p?art(p,96):''}</span>
    <div><label class="f">Bottle photo (JPG, PNG or WebP)<input type="file" name="photo" id="pfFile" accept="image/jpeg,image/png,image/webp"></label>
    <p class="mute small" style="margin:0">Resized automatically. A square photo on a plain background looks best.</p>
    ${p&&p.img?'<label class="small"><input type="checkbox" name="rmimg"> Remove current photo</label>':''}</div></div>
   <div class="two"><div>
    <label class="f">Product name<input name="name" required maxlength="60" value="${v('name')}"></label>
    <label class="f">Category${sel('cat',CATS,p&&p.cat)}</label>
    <label class="f">Size<input name="size" required maxlength="20" placeholder="50ml" value="${v('size')}"></label>
    <label class="f">Scent family${sel('family',FAMS,p&&p.family)}</label>
    <label class="f">Vibe${sel('vibe',VIBES,p&&p.vibe)}</label>
    <label class="f">Price (₦)<input name="price" type="number" min="0" step="1" required value="${p?p.price:''}" ${p&&!adm?'readonly title="Only the Super Admin can change prices"':''}></label>
   </div><div>
    <label class="f">Top notes (comma separated)<input name="top" value="${nt('top')}"></label>
    <label class="f">Heart notes<input name="heart" value="${nt('heart')}"></label>
    <label class="f">Base notes<input name="base" value="${nt('base')}"></label>
    <label class="f">Longevity (1 to 10)<input name="longevity" type="number" min="1" max="10" required value="${v('longevity',7)}"></label>
    <label class="f">Sillage (1 to 10)<input name="sillage" type="number" min="1" max="10" required value="${v('sillage',6)}"></label>
    <label class="f">Badge (optional, e.g. Bestseller)<input name="tag" maxlength="20" value="${v('tag')}"></label>
    <label class="f">Accent colour<input name="color" type="color" value="${v('color','#000066')}" style="height:44px;padding:3px;cursor:pointer"></label>
   </div></div>
   ${p?'<p class="mute small">Stock, batch and expiry are managed in the inventory table and batch log.</p>':`<div class="two"><div><label class="f">Opening stock<input name="stock" type="number" min="0" value="0"></label><label class="f">Low-stock alert at<input name="low" type="number" min="0" value="10"></label></div><div><label class="f">Batch number<input name="batch"></label><label class="f">Expiry (month)<input name="expiry" type="month"></label></div></div>`}
   <label class="f">Your PIN (confirms it is you publishing)<input name="pin" type="password" required autocomplete="off" inputmode="numeric"></label>
   <p id="pfMsg" class="small" role="status" aria-live="polite"></p>
   <div class="row"><button class="btn" type="submit">${p?'Save and publish':'Publish product'}</button>${p&&adm?'<button type="button" class="btn ghost" data-pf="del">Delete product</button>':''}</div>
  </form>`};
 const publish=async(payload,f)=>{const s=st(),msg=$('#pfMsg',f),btns=$$('button',f);btns.forEach(b=>b.disabled=true);msg.className='small';msg.textContent='Publishing to GitHub…';
  try{const r=await fetch('/api/product-save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,auth:{id:s.id,pin:new FormData(f).get('pin')}})});
   let j={};try{j=await r.json()}catch(_){}
   if(!r.ok||!j.ok)throw new Error(j.error||(r.status===404?'Publishing service not found. Deploy on Netlify with the product-save function (see SETUP).':'Could not publish (error '+r.status+').'));
   return j}catch(err){msg.className='alert';msg.textContent=err.message||'Network problem. Check your connection and try again.';btns.forEach(b=>b.disabled=false);return null}};
 dlg.addEventListener('change',e=>{if(e.target.id!=='pfFile')return;const f=e.target.files[0],pv=$('#pfPrev');if(!f||!pv)return;
  if(!/^image\/(jpeg|png|webp)$/.test(f.type)){toast('Choose a JPG, PNG or WebP photo');e.target.value='';return}
  pv.innerHTML=`<img class="pimg" alt="Preview" style="width:100%;height:100%;object-fit:cover" src="${URL.createObjectURL(f)}">`});
 dlg.addEventListener('click',async e=>{const b=e.target.closest('[data-pf="del"]');if(!b||!st()||st().role!=='admin')return;
  const f=b.closest('form'),id=f.elements.id.value,p=E.prod(id);if(!p||!confirm('Delete '+p.name+' from the catalogue? This removes it and its photo from GitHub.'))return;
  const j=await publish({action:'delete',product:{id}},f);if(!j)return;
  E.mergeCatalog(j.products);E.log('Product deleted',p.name+' (published to GitHub)');dlg.close();toast('Product deleted. '+j.note);render()});
 dlg.addEventListener('submit',async e=>{const f=e.target;if(f.dataset.form!=='prod')return;e.preventDefault();
  const s=st();if(!s||!['admin','inventory'].includes(s.role)){toast('Your role cannot do this');return}
  const d=new FormData(f),msg=$('#pfMsg',f),file=d.get('photo');let image=null;
  try{if(file&&file.size)image=await prep(file)}catch(err){msg.className='alert';msg.textContent=err.message;return}
  const product=Object.fromEntries(['id','name','cat','size','family','vibe','price','top','heart','base','longevity','sillage','tag','color','stock','low','batch','expiry'].filter(k=>d.has(k)).map(k=>[k,d.get(k)]));
  if(!product.id)delete product.id;
  const j=await publish({action:'save',product,image,removeImage:!!d.get('rmimg')},f);if(!j)return;
  if(image&&j.product.img)PREVIEW[j.product.img]='data:'+image.type+';base64,'+image.data;
  E.mergeCatalog(j.products);E.log(j.created?'Product added':'Product updated',j.product.name+(image?' with new photo':'')+' (published to GitHub)');
  dlg.close();toast(j.note);render()});
 render()}
E.syncCatalog().finally(()=>{if(page==='store')store();else if(page==='dash')dash()});
})();
