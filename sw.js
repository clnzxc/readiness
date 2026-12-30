/* Works offline: fetch the newest version when online, fall back to the saved copy when not. */
const V='readiness-18',FILES=['./','index.html','manifest.webmanifest','css/style.css','fonts/ibm-plex-sans.woff2','vendor/sql-asm.js','icons/icon-192.png',...['config','kinds','data','confidence','model','ui','age','log','fodmap','gut','gutui','poo','exercises','measure','energy','habits','strength','weather','water','sore','lift','cycle','coach','drive','folder','init'].map(x=>'js/'+x+'.js')];
addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)));skipWaiting()});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x.startsWith('readiness-')).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin)return;
 if(e.request.method==='POST'&&u.pathname.endsWith('/share')){e.respondWith((async()=>{try{const f=(await e.request.formData()).get('file');if(f)await(await caches.open('shared')).put('file',new Response(f))}catch(x){}return Response.redirect('./?shared=1',303)})());return}
 if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&!u.search){const c=r.clone();caches.open(V).then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});
