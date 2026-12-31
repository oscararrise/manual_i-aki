const version='inaki-v5';
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','./index.html','./p180.png','./p190.png','./p200.png','./p251.png','./p310.png','./p330.png','./p340.png','./p341.png','./p342.png','./p650.png','./p170.png','./icon.svg','./icon192.png','./icon512.png','./manifest.webmanifest','./pdf.min.mjs','./pdf.worker.min.mjs','./manual.pdf'])).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('inaki-')&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim()));
self.onfetch=e=>{if(new URL(e.request.url).origin===location.origin)e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))};
