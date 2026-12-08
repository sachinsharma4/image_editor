const SHELL=['./','index.html','manifest.webmanifest','icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open('shell-v1').then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method==='POST'&&u.pathname.endsWith('/share-target')){
    e.respondWith((async()=>{
      const f=(await e.request.formData()).get('image');
      if(f)await (await caches.open('share')).put(new URL('shared-image',self.registration.scope),new Response(f));
      return Response.redirect(new URL('./?shared=1',self.registration.scope).href,303);
    })());return;
  }
  if(e.request.method!=='GET')return;
  // cache-first for app shell + CDN libraries (model weights are cached by transformers.js itself)
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{
    if(res.ok&&(u.origin===location.origin||u.hostname==='cdn.jsdelivr.net')){const cl=res.clone();caches.open('rt-v1').then(c=>c.put(e.request,cl))}
    return res;
  })));
});
