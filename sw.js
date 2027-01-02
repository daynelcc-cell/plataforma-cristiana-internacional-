const CACHE_NAME="pci-shell-v1";
const APP_SHELL=["./","./manifest.webmanifest","./icon.svg"];
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(APP_SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("pci-shell-")&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});

self.addEventListener("push",event=>{
 let data={};try{data=event.data?event.data.json():{}}catch{data={body:event.data?.text?.()||""}}
 const title=String(data.title||"Plataforma Cristiana Internacional").slice(0,100);
 event.waitUntil(self.registration.showNotification(title,{body:String(data.body||"Tienes un nuevo aviso.").slice(0,300),icon:"./icon.svg",badge:"./icon.svg",tag:String(data.tag||"pci-notice"),data:{url:String(data.url||"./")}}));
});
self.addEventListener("notificationclick",event=>{
 event.notification.close();
 const target=new URL(event.notification.data?.url||"./",self.location.origin);
 if(target.origin!==self.location.origin||!target.pathname.startsWith("/plataforma-cristiana-internacional-/"))return;
 event.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
  for(const client of list){const u=new URL(client.url);if(u.origin===target.origin&&u.pathname.startsWith("/plataforma-cristiana-internacional-/"))return client.navigate(target.href).then(c=>c?.focus());}
  return clients.openWindow(target.href);
 }));
});
\nself.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET"||new URL(request.url).origin!==self.location.origin)return;
 if(request.mode==="navigate"){
  event.respondWith(fetch(request).then(response=>{const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put("./",copy));return response;}).catch(()=>caches.match("./")));
  return;
 }
 event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}return response;})));
});