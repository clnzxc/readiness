/* Works offline, and never mixes versions. Installing downloads one complete set straight from the server, skipping the browser's own cache.
   Pages are then served from that set only. If any file fails to download, the phone stays on the version it has.
   To release: raise V here and the ?v= numbers in index.html together. */
const V='readiness-19',FILES=['./','index.html','manifest.webmanifest','css/style.css','fonts/ibm-plex-sans.woff2','vendor/sql-asm.js','icons/icon-192.png',...['config','kinds','data','confidence','model','ui','age','log','fodmap','gut','gutui','poo','exercises','measure','energy','habits','strength','weather','water','sore','lift','cycle','coach','drive','folder','init'].map(x=>'js/'+x+'.js')];
addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting()))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x.startsWith('readiness-')).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin)return;
 if(e.request.method==='POST'&&u.pathname.endsWith('/share')){e.respondWith((async()=>{try{const f=(await e.request.formData()).get('file');if(f)await(await caches.open('shared')).put('file',new Response(f))}catch(x){}return Response.redirect('./?shared=1',303)})());return}
 if(e.request.method!=='GET')return;
 if(u.pathname.endsWith('/js/config.js')){e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;const c=r.clone();caches.open(V).then(k=>k.put('js/config.js',c));return r}).catch(()=>caches.match('js/config.js',{ignoreSearch:true}).then(r=>r||Response.error())));return}
 e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).catch(()=>e.request.mode==='navigate'?c.match('./'):Response.error()))))});
