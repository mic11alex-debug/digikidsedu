// Service worker μόνο για τον Ψηφιακό Πίνακα: πρώτα δίκτυο, αλλιώς αποθηκευμένο αντίγραφο (λειτουργεί χωρίς ίντερνετ)
const C='dk-pinakas-v2',U='/ek/pinakas.html';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll([U,'/ek/pinakas-192.png','/ek/pinakas-512.png','/ek/pinakas.webmanifest']).catch(()=>{})))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(u.pathname.startsWith('/ek/vendor/pk/')){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x})));return}
 if(u.pathname!==U)return;
 e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(U,y))}return x}).catch(()=>caches.match(U).then(m=>m||new Response('Χωρίς σύνδεση',{status:503}))))});
