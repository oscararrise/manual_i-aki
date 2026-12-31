const VERSION="b2c775fdb9", files=["./", "app.css", "app.js", "assets/10.webp", "assets/115.webp", "assets/152.webp", "assets/155.webp", "assets/170.webp", "assets/171.webp", "assets/173.webp", "assets/192.webp", "assets/193.webp", "assets/201.webp", "assets/234.webp", "assets/252.webp", "assets/255.webp", "assets/303.webp", "assets/344.webp", "assets/350.webp", "assets/539.webp", "assets/629.webp", "assets/661.webp", "assets/7.webp", "assets/9.webp", "assets/golf.webp", "assets/lights.webp", "chat.js", "data/avisos.json", "data/ayuda.json", "data/cuidado.json", "data/golf.json", "data/guias.json", "data/mandos.json", "data/mapa.json", "data/problemas.json", "data/testigos.json", "icon.png", "index.html", "manifest.json", "search.js", "small.png"]
const cacheName='mi-golf-'+VERSION
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mi-golf-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>clients.claim())))
self.addEventListener('fetch',event=>{
 if(event.request.method==='GET'&&new URL(event.request.url).origin===location.origin)
 event.respondWith(caches.open(cacheName).then(c=>c.match(event.request,{ignoreSearch:true})).then(r=>r||fetch(event.request)))
})
