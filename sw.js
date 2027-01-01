const C='passaporte-v13';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['app.html','app.js','dados.js','recomendador.js','config.js','estilo.css','conteudo.json','arte/mascote.jpg'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('passaporte-')&&x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||u.pathname.endsWith('acessos.json'))return;
const rede=()=>fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(e.request,c)))}return r});
e.respondWith(u.pathname.includes('/arte/')?caches.match(e.request).then(r=>r||rede()):rede().catch(async()=>await caches.match(e.request,{ignoreSearch:true})||Response.error()))});
