// Permite abrir o programa sem internet. Com internet, usa sempre a versão mais recente publicada.
const CACHE='restradas-v1';
const LIBRARIES=['https://cdn.jsdelivr.net/','https://cdnjs.cloudflare.com/'];
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const own=req.url.startsWith(self.registration.scope),library=LIBRARIES.some(u=>req.url.startsWith(u));
  if(!own&&!library)return; // Os pedidos à base de dados nunca passam pela cópia local.
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    // Bibliotecas externas: pedidas com CORS para só guardar respostas válidas.
    const request=library?new Request(req.url,{mode:'cors',credentials:'omit'}):req;
    try{
      const res=await fetch(request,own?{cache:'no-cache'}:undefined);
      if(res.ok)await cache.put(req.url,res.clone());
      return res;
    }catch(err){
      const saved=await cache.match(req.url)||(req.mode==='navigate'?await cache.match(self.registration.scope):null);
      if(saved)return saved;
      throw err;
    }
  })());
});
