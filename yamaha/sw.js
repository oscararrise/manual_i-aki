const version='inaki-v1';
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','./index.html','./grizzly.png','./icon.svg','./icon192.png','./icon512.png','./manifest.webmanifest'])).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('inaki-')&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim()));
self.onfetch=e=>{if(new URL(e.request.url).origin===location.origin)e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))};
