P=cleanSet(get('rp3'));
{const c=get('rd5');if(c?.v===5)use(c)}
openLog();draw();
if('serviceWorker'in navigator&&location.protocol!=='file:'){const had=navigator.serviceWorker.controller;let due=false;const go1=()=>{if(due&&!$('dlg').open&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'')&&(document.hidden||performance.now()<15e3)){due=false;location.reload()}};navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had){due=true;go1()}});document.addEventListener('visibilitychange',go1);navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{})}
wxLoad();startDrive();startFolder();takeShared();
