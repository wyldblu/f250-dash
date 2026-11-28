// Saves the dashboard on the device so it opens with no internet.
const CACHE='f250dash-v6';
const FILES=['./','./index.html','./manifest.json','./icon.svg','./outback.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
// Try the network for updates, but give up after 3 s (e.g. Wi-Fi with no internet) and use the saved copy.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith((async()=>{
    const cached=await caches.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r});
    if(!cached)return net;
    const timeout=new Promise(res=>setTimeout(()=>res(cached),3000));
    return Promise.race([net.catch(()=>cached),timeout]);
  })());
});
