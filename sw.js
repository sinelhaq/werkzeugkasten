/* Werkzeugkasten - Service Worker. Speichert NUR die App-Dateien, keine Eingaben. */
var V='20261222123423', CACHE='wk-'+V;
var FILES=['./','./index.html','./manifest.webmanifest','./icon-180-f63a030d.png','./icon-192-f63a030d.png','./icon-512-f63a030d.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(FILES.map(function(f){return fetch(f,{cache:'no-store'}).then(function(r){if(r.ok)return r.blob().then(function(b){return c.put(f,new Response(b,{headers:{'Content-Type':r.headers.get('Content-Type')||''}}))})})}));
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var req=e.request, url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==location.origin)return;
  if(url.pathname.endsWith('/version.txt')||url.pathname.endsWith('/sw.js'))return;
  var isPage=req.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('/index.html');
  if(isPage){
    /* Immer zuerst die neueste Fassung aus dem Netz holen; nur ohne Internet die gespeicherte nehmen. */
    e.respondWith(fetch(url.href,{cache:'no-store'}).then(function(r){
      if(r.ok){var cp=r.clone();caches.open(CACHE).then(function(c){c.put('./index.html',cp)})}
      return r;
    }).catch(function(){
      return caches.open(CACHE).then(function(c){return c.match('./index.html')});
    }));
    return;
  }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(function(m){return m||fetch(req)}));
});
