const CACHE='x15-v2';
const ASSETS=["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png", "./icons/apple-touch-icon.png", "./privacy.html"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==location.origin)return;
  u.search='';u.hash='';
  const key=u.href;
  // pages and the manifest refresh themselves in the background; images are served from the cache
  const fresh=r.mode==='navigate'||u.pathname.endsWith('/')||/\.(html|webmanifest)$/.test(u.pathname);
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const hit=await c.match(key);
    const net=()=>fetch(r).then(res=>{if(res&&res.ok)c.put(key,res.clone()).catch(()=>{});return res}).catch(()=>null);
    if(hit){if(fresh)e.waitUntil(net().then(()=>{}));return hit}
    const res=await net();
    if(res)return res;
    if(r.mode==='navigate'){const idx=await c.match(new URL('./index.html',location).href);if(idx)return idx}
    return new Response('',{status:504});
  })());
});
