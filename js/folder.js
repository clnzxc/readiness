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
/* exports in the folder, newest first. Phones add " (1)" when a name is taken */
async function exportsIn(h){const L=[];for await(const x of h.values()){if(x.kind!=='file'||!(/\.(db|zip|sqlite3?)( ?\(\d+\))?$/i.test(x.name)||/^gadgetbridge[^.]*$/i.test(x.name)))continue;try{const f=await x.getFile();if(f.size)L.push(f)}catch(e){}}return L.sort((a,b)=>b.lastModified-a.lastModified)}
const READY=9e4;let lastOpen=0,bad=new Map,LT=0,due=0,HK=get('rhook')||{},asked=false,NF=null,hint='',waiting=false;
const ckt=t=>{const d=new Date(t);return(key(t)===key(Date.now())?'':dl(key(t),{day:'numeric',month:'short'})+', ')+ck(d.getHours()*60+d.getMinutes())};
const lastAct=()=>Math.max(0,...(D?.wk||[]).map(w=>w.e).filter(t=>t<=Date.now()+36e5));
/* a fresh export with old band data means the band itself hasn't synced */
const stale=()=>NF&&D&&NF.t-D.last>27e5&&!(asked&&NF.t<HK.t)?`Gadgetbridge exported at ${ckt(NF.t)}, but has no band data after ${ckt(D.last)}. Sync the band in Gadgetbridge.`:'';
const OLD='The export in your folder is older than what you’re seeing.';
async function latestFrom(quiet){if(!FH||FB)return;FB=true;try{
  let p=await FH.queryPermission({mode:'read'});if(p!=='granted'){if(quiet){stopWatch('Tap Load latest to let the app open your folder.');return}p=await FH.requestPermission({mode:'read'})}if(p!=='granted')return tell('Folder access wasn’t allowed.');
  const L=await exportsIn(FH);NF=L[0]?{n:L[0].name,t:L[0].lastModified}:null;if(!NF){hint=`No Gadgetbridge export in “${FH.name}”.`;if(!quiet)tell(hint);return}
  let unread=false;for(const f of L.slice(0,3)){const id=f.name+'|'+f.lastModified+'|'+f.size;
   if(D&&D.str!=null&&D.cf&&get('rfold')?.id===id){hint=unread?'The newest export can’t be read. Still showing the one before it.':stale();if(!quiet&&!hint&&!asked&&!HK.u)tell('Already showing the newest export, saved '+ckt(f.lastModified)+'.');return}
   if(quiet){if(bad.get(id)==='older'){hint=OLD;return}if(bad.has(id)){unread=true;continue}
    /* leave a file alone while Gadgetbridge may still be writing it, and don't interrupt typing */
    if(Date.now()-f.lastModified<5000){setTimeout(()=>{if(!document.hidden)latestFrom(true)},6000);return}if(typing()||page==='log'){waiting=true;return}}
   waiting=false;const r=await loadFile(f,quiet||!!D,D?.last);
   if(!r){bad.set(id,'unread');unread=true;continue}
   if(r==='older'){bad.set(id,'older');hint=OLD;return}
   save('rfold',{id});hint=stale();if(r==='newer'&&quiet&&NF.t<HK.t)wMsg='';
   if(hint)paintW();else if(r==='newer'&&!(asked&&NF.t<HK.t))stopWatch('Updated to '+ckt(D.last)+'.');return}
  if(unread){hint='The newest export can’t be read. Run the export again in Gadgetbridge.';if(!quiet)tell(hint)}}
 catch(e){if(!quiet)tell('That folder can’t be opened any more. Choose it again in Your details.')}finally{FB=false;paintW()}}

/* ---------- ask the phone for fresh data ----------
   A web page can't start another app. If the person adds a MacroDroid webhook link, opening the app calls it, their macro
   syncs the band and Gadgetbridge writes a new export. The app never polls: it looks in the folder once, 90 seconds after
   asking, or straight away if it didn't need to ask. After that it only looks when Load latest is tapped. The link stays
   on this device and the call carries no health data. */
const hookOk=u=>/^https:\/\/trigger\.macrodroid\.com\/[\w-]{8,80}\/[\w.~-]{1,60}$/.test(u);
let wMsg='';const watchText=()=>hint||(due?`Getting new data. Checking at ${ckt(due+3e4)}.`:waiting?'New export ready. It will load when you leave this page.':wMsg);
const watchInner=()=>{const t=watchText();return t?`<button data-a="flow">${esc(t)}</button>`:''};
const paintW=()=>{const e=$('wt'),h=watchInner();if(e&&e.innerHTML!==h)e.innerHTML=h};
function stopWatch(t=''){clearTimeout(LT);due=0;asked=false;wMsg=t;paintW()}
function later(){clearTimeout(LT);due=Date.now()+READY;wMsg='';paintW();LT=setTimeout(look,READY+200)}
/* the one look after asking; if the app is in the background then, it happens on return */
async function look(){if(!due||Date.now()<due||document.hidden)return;due=0;await latestFrom(true);if(asked){asked=false;if(!waiting&&!hint)wMsg='No new export yet. Tap Load latest to try again.'}paintW()}
/* where fresh data is getting stuck, step by step */
SH.flow=()=>{const row=(a,b,c)=>`<div class="sg"><span>${a}${c?`<br><small>${c}</small>`:''}</span><b>${b}</b></div>`,la=lastAct();
 const next=!FH?'Choose the folder Gadgetbridge exports to.':!NF?`Nothing found in “${esc(FH.name)}”. Check the export location in Gadgetbridge, or choose the right folder here.`:stale()?'The export works, but the band hasn’t handed over newer data. Open Gadgetbridge, check the band is connected and sync it. Then run the export and tap Load latest. If syncing by hand fixes it, turn on Auto fetch in Gadgetbridge.':Date.now()-NF.t>54e5?'No export for a while. In Gadgetbridge, sync the band and tap Run AutoExport now, then tap Load latest here.':'Everything looks up to date.';
 dlg('Where your data is up to',`<div class="card">${row('Asked MacroDroid',HK.u?HK.t?ckt(HK.t):'Not yet':'Not set up',HK.u?'The app can’t see whether it answered':'')}${row('Newest export',NF?ckt(NF.t):'None',NF?esc(NF.n):'')}${row('Band data up to',D?.last?ckt(D.last):'None')}${la?row('Last activity ended',ckt(la)):''}</div><div class="card"><h3>What to do next</h3><p style="margin-top:3px">${next}</p></div>${FH?'<button class="btn pri" data-a="flowload">Load latest</button>':''}`)};
SH.flowload=()=>{$('dlg').close();SH.latest()};
/* opening the app asks once, and not again within 15 minutes, so flicking between apps doesn't sync each time; a tap always asks */
function ask(tap){if(!HK.u||!navigator.onLine||Date.now()-(HK.t||0)<(tap?2e4:9e5))return false;hint='';HK.t=Date.now();save('rhook',HK);fetch(HK.u,{mode:'no-cors',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{if(asked)stopWatch('Couldn’t reach MacroDroid.')});asked=true;return true}
const hookCard=()=>!canFolder?'':`<div class="card"><h3>Fetch new data when I open the app</h3><p class="mut" style="margin:3px 0 10px">Paste the webhook link from your MacroDroid sync macro. It stays on this device.</p><form id="hf" class="nf"><input id="hk" aria-label="MacroDroid webhook link" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="https://trigger.macrodroid.com/…" value="${esc(HK.u||'')}"><button class="btn pri">Save</button></form><p id="hk-err" role="alert" style="color:var(--bad)"></p></div>`;
function saveHook(v){v=v.trim();if(v&&!hookOk(v)){$('hk-err').textContent='That should look like https://trigger.macrodroid.com/your-id/sync';return}HK={u:v};save('rhook',HK);$('dlg').close();if(v&&ask(true))later()}
$('dlg').addEventListener('close',()=>{if(waiting&&page!=='log')latestFrom(true)});
/* a tap looks right away, then asks the band for more unless that export is only minutes old or one is on its way */
SH.latest=async()=>{const was=D?.last;await latestFrom(false);if(due)return;if(NF&&Date.now()-NF.t<12e4){if(D?.last===was&&!hint)stopWatch('Already up to date.');return}if(FH&&ask(true))later()};
const opened=async()=>{if(!FH)return;if(due)return look();if(Date.now()-lastOpen<3e4)return;lastOpen=Date.now();
 try{if(await FH.queryPermission({mode:'read'})!=='granted')return stopWatch('Tap Load latest to let the app open your folder.')}catch(e){return}
 if(ask(false))later();else latestFrom(true)};
document.addEventListener('click',e=>{if(waiting&&e.target.closest('nav [data-go]')&&page!=='log')latestFrom(true)});
function startFolder(){if(!canFolder)return;try{const q=indexedDB.open('readiness-folder',1);q.onupgradeneeded=()=>q.result.createObjectStore('h');q.onsuccess=async()=>{fdb=q.result;try{const h=await fstore('readonly',s=>s.get('dir'));if(h){FH=h;if(!typing()&&page!=='log')draw();opened()}}catch(e){}}}catch(e){}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)opened()})}
