const V='emv-v4',STATIC=['/','/index.html','/dashboard.html','/styles.css','/catalog.js','/state.js','/app.js','/offline.html','/manifest.json','/icons/icon.svg','/icons/logo-mark.png','/icons/logo.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(STATIC)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const live=u=>u.pathname==='/products.json'||u.pathname.startsWith('/api/')||u.pathname.startsWith('/.netlify/')||u.hostname.includes('paystack');
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(live(u)){ // Network-first: live catalogue (products.json), pricing, orders, payments
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r)));return}
  if(r.mode==='navigate'){ // Pages: network-first, offline fallback
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('/offline.html'))));return}
  if(u.origin===location.origin||u.hostname.includes('gstatic')||u.hostname.includes('googleapis')){ // Static + images: cache-first
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})))}
});
