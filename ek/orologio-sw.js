// Service worker του κελύφους «Ωρολόγιο σχολείου»: πρώτα δίκτυο, αλλιώς αποθηκευμένο αντίγραφο (λειτουργία χωρίς ίντερνετ).
const C='dk-orologio-v1',U='/ek/orologio.html';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll([U,'/ek/orologio-192.png','/ek/orologio-512.png','/ek/orologio.webmanifest']).catch(()=>{})))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin||u.pathname!==U)return;
 e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(U,y))}return x}).catch(()=>caches.match(U).then(m=>m||new Response('Χωρίς σύνδεση.',{status:503}))))});
