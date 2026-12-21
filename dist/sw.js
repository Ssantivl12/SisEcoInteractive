const key='chronos-95f09a7e0e39'
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.add('./index.html')).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('chronos-')&&k!==key).map(k=>caches.delete(k)))).then(()=>clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.mode==='navigate'&&new URL(e.request.url).origin===location.origin)e.respondWith(fetch(e.request).catch(()=>caches.open(key).then(c=>c.match('./index.html'))))
})