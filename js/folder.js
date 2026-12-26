/* ---------- one-tap loading ----------
   Remembers a folder on this device (Chrome 132+ on Android, or desktop Chrome and Edge) and loads the newest
   Gadgetbridge export in it. If the browser has been allowed to keep access, newer exports load by themselves. */
const canFolder='showDirectoryPicker'in window;let FH=null,fdb=null,FB=false;
const fstore=(m,f)=>new Promise((ok,no)=>{if(!fdb)return ok();const t=fdb.transaction('h',m),q=f(t.objectStore('h'));t.oncomplete=()=>ok(q?.result);t.onerror=()=>no(t.error)});
const tell=t=>{const m=$('msg');if(m)m.textContent=t};
const loadBtn=()=>{const s='text-decoration:underline;text-underline-offset:3px;padding:10px 0;color:var(--fg);cursor:pointer';return!canFolder?`<label for="f" style="${s}">Load new export</label>`:`<button data-a="${FH?'latest':'loadopt'}" style="${s};min-height:40px">${FH?'Load latest':'Load new export'}</button>`};
const folderCard=()=>!canFolder?'':`<div class="card"><h3>Export folder</h3><p class="mut" style="margin:3px 0 12px">${FH?`Loads the newest export in “${esc(FH.name)}”.`:'Choose the folder Gadgetbridge exports to once. After that, loading takes one tap.'}</p><div class="row"><button class="btn${FH?'':' pri'}" data-a="folder">${FH?'Change folder':'Choose folder'}</button>${FH?'<button class="btn" data-a="nofolder">Forget folder</button>':''}</div></div>`;
SH.loadopt=()=>dlg('Load an export',`${folderCard()}<div class="card"><h3>Just this once</h3><p class="mut" style="margin:3px 0 12px">Pick a single .db or .zip file.</p><label class="btn" for="f">Choose file</label></div>`);
SH.folder=async()=>{let h;try{h=await showDirectoryPicker({id:'readiness',mode:'read'})}catch(e){if(e.name!=='AbortError'){$('dlg').close();tell('This browser couldn’t open that folder. Choose the file instead.')}return}
 FH=h;save('rfold',{});$('dlg').close();draw();try{await fstore('readwrite',s=>s.put(h,'dir'))}catch(e){}await SH.latest()};
SH.nofolder=()=>{FH=null;save('rfold',{});fstore('readwrite',s=>s.delete('dir')).catch(()=>{});$('dlg').close();draw()};
async function newest(h){let b=null;for await(const x of h.values()){if(x.kind!=='file'||!(/\.(db|zip|sqlite3?)$/i.test(x.name)||/^gadgetbridge[^.]*$/i.test(x.name)))continue;try{const f=await x.getFile();if(f.size&&(!b||f.lastModified>b.lastModified))b=f}catch(e){}}return b}
let bad='',WT=0,wEnd=0,HK=get('rhook')||{},asked=false;
async function latestFrom(quiet){if(!FH||FB)return;FB=true;try{
  let p=await FH.queryPermission({mode:'read'});if(p!=='granted'){if(quiet){stopWatch('Tap Load latest to let the app open your folder.');return}p=await FH.requestPermission({mode:'read'})}if(p!=='granted')return tell('Folder access wasn’t allowed.');
  const f=await newest(FH);if(!f){if(!quiet)tell(`No Gadgetbridge export found in “${FH.name}”.`);return}
  const id=f.name+'|'+f.lastModified+'|'+f.size;if(D&&get('rfold')?.id===id){if(!quiet)tell('Already showing the newest export, saved '+new Date(f.lastModified).toLocaleString('en-AU',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})+'.');return}
  /* leave a file alone while Gadgetbridge may still be writing it, and don't interrupt typing */
  if(quiet&&(id===bad||Date.now()-f.lastModified<5000||typing()||page==='log'))return;
  const had=!!D;if(await loadFile(f,quiet)){save('rfold',{id});if(quiet&&had)stopWatch('Updated just now.')}else bad=id}
 catch(e){if(!quiet)tell('That folder can’t be opened any more. Choose it again in Your details.')}finally{FB=false}}

/* ---------- ask the phone for fresh data ----------
   A web page can't start another app. If the person adds a MacroDroid webhook link, opening the app calls it, their macro
   syncs the band and Gadgetbridge writes a new export. The app then watches the folder for three minutes. The link stays
   on this device and the call carries no health data. */
const hookOk=u=>/^https:\/\/trigger\.macrodroid\.com\/[\w-]{8,80}\/[\w.~-]{1,60}$/.test(u);
const watchText=()=>wEnd?(asked?'Getting new data from your band…':'Checking for a newer export…'):wMsg;let wMsg='';
const paintW=()=>{const e=$('wt');if(e)e.textContent=watchText()};
function stopWatch(t=''){clearInterval(WT);wEnd=0;asked=false;wMsg=t;paintW()}
function watch(){if(!FH)return;clearInterval(WT);wEnd=Date.now()+18e4;wMsg='';paintW();WT=setInterval(()=>{if(document.hidden)return;if(Date.now()>wEnd)return stopWatch(asked?'No newer export arrived. Is the band in range?':'');latestFrom(true)},4000)}
/* opening the app asks at most once every 10 minutes to spare the band's battery; a tap always asks */
function ask(tap){if(!HK.u||!navigator.onLine||Date.now()-(HK.t||0)<(tap?2e4:6e5))return false;HK.t=Date.now();save('rhook',HK);fetch(HK.u,{mode:'no-cors',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{if(asked)stopWatch('Couldn’t reach MacroDroid.')});asked=true;return true}
const hookCard=()=>!canFolder?'':`<div class="card"><h3>Fetch new data when I open the app</h3><p class="mut" style="margin:3px 0 10px">Paste the webhook link from your MacroDroid sync macro. It stays on this device.</p><form id="hf" class="nf"><input id="hk" aria-label="MacroDroid webhook link" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="https://trigger.macrodroid.com/…" value="${esc(HK.u||'')}"><button class="btn pri">Save</button></form><p id="hk-err" role="alert" style="color:var(--bad)"></p></div>`;
function saveHook(v){v=v.trim();if(v&&!hookOk(v)){$('hk-err').textContent='That should look like https://trigger.macrodroid.com/your-id/sync';return}HK={u:v};save('rhook',HK);$('dlg').close();if(v){ask(true);watch()}}
SH.latest=async()=>{ask(true);await latestFrom(false);watch()};
const opened=()=>{if(!FH)return;ask(false);watch();latestFrom(true)};
function startFolder(){if(!canFolder)return;try{const q=indexedDB.open('readiness-folder',1);q.onupgradeneeded=()=>q.result.createObjectStore('h');q.onsuccess=async()=>{fdb=q.result;try{const h=await fstore('readonly',s=>s.get('dir'));if(h){FH=h;if(!typing()&&page!=='log')draw();opened()}}catch(e){}}}catch(e){}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)opened()})}
