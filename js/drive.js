/* ---------- Google Drive sync ----------
   No server: this browser talks straight to the signed-in person's own Drive. The drive.file permission only
   reaches files this app made. Two files live in a "Readiness" folder: the log and settings, and the band data. */
const SCOPE='https://www.googleapis.com/auth/drive.file',API='https://www.googleapis.com/drive/v3/files',UP='https://www.googleapis.com/upload/drive/v3/files';
let tok=null,tokEnd=0,autoT=0,gis=null,busy=false,again=false,err='',timer=0,SY=get('rsync')||{};
const driveReady=()=>typeof GOOGLE_CLIENT_ID==='string'&&GOOGLE_CLIENT_ID.endsWith('.apps.googleusercontent.com'),driveOn=()=>driveReady()&&!!SY.on,live=()=>tok&&Date.now()<tokEnd-6e4;
const note=o=>{SY={...SY,...o};save('rsync',SY)};
onChange=()=>{if(!driveOn())return;note({dirty:(SY.dirty||0)+1});if(live()){clearTimeout(timer);timer=setTimeout(()=>sync(),6000)}
 /* the hour is up: renew on the same tap that logged something. Google's window closes itself when it remembers the account */
 else if(gis&&navigator.onLine&&navigator.userActivation?.isActive&&Date.now()-autoT>6e5){autoT=Date.now();SH.sync()}paint()};
const ago=t=>{const d=new Date(t);return key(t)===key(Date.now())?ck(d.getHours()*60+d.getMinutes()):d.toLocaleDateString('en-AU',{day:'numeric',month:'short'})};
function status(){if(busy)return['--g3','Syncing with Drive…'];if(err)return['--g0',err];if(!navigator.onLine)return['--g2','Offline. Changes are saved here.'];if(SY.dirty)return['--g2',live()?'Saving to Drive…':'Changes not in Drive yet'];return SY.at?['--g4','In Drive, '+ago(SY.at)]:['--g2','Not synced yet']}
const syncInner=()=>{const[c,t]=status(),b=!busy&&navigator.onLine&&!(SY.dirty&&live()&&!err);return`<button class="syn" data-a="sync" style="--k:var(${c})" ${b?'':'disabled'}><span>${t}${b?' <u>'+(err?'Try again':'Sync')+'</u>':''}</span></button>`};
const syncLine=()=>driveOn()?`<div id="syn" role="status">${syncInner()}</div>`:'';
const paint=()=>{const e=$('syn');if(e)e.innerHTML=syncInner()};
const driveCard=()=>!driveReady()?'<div class="card"><h3>Google Drive sync</h3><p class="mut">Not set up on this copy of the app. The setup guide in the repository shows how.</p></div>':driveOn()?`<div class="card"><h3>Google Drive sync is on</h3><p class="mut" style="margin:3px 0 12px">Your log, settings and band data are kept in the “Readiness” folder in your Drive. Changes save by themselves. Google ends each sign-in after an hour, so the first thing you log after that may briefly open a Google window that closes itself.</p><div class="row"><button class="btn pri" data-a="sync">Sync now</button><button class="btn" data-a="driveoff">Turn off on this device</button></div></div>`:`<div class="card"><h3>Keep it in your Google Drive</h3><p class="mut" style="margin:3px 0 12px">Use the same data on every device. The app can only see the files it creates.</p><button class="btn pri" data-a="sync">Connect Google Drive</button></div>`;

function startDrive(){if(!driveReady())return;const T=get('rtok');if(driveOn()&&T&&typeof T.t==='string'&&T.e>Date.now()+12e4){tok=T.t;tokEnd=T.e;setTimeout(()=>sync(),1200)}
 const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>{gis=google.accounts.oauth2.initTokenClient({client_id:GOOGLE_CLIENT_ID,scope:SCOPE,callback:r=>{if(r.error||!r.access_token||!google.accounts.oauth2.hasGrantedAllScopes(r,SCOPE))return fail(r.error==='access_denied'||!r.error?'Drive access wasn’t allowed.':'Google sign-in didn’t work.');tok=r.access_token;tokEnd=Date.now()+(+r.expires_in||3600)*1e3;save('rtok',{t:tok,e:tokEnd});err='';note({on:1});sync()},error_callback:e=>fail(e?.type==='popup_failed_to_open'?'Your browser blocked the Google window.':'Google sign-in was closed.')})};s.onerror=()=>{};document.head.append(s);
 addEventListener('online',()=>{paint();if(live()&&SY.dirty)sync()});addEventListener('offline',paint)}
const fail=t=>{busy=false;err=t;if($('syn'))paint();else{const m=$('msg');if(m)m.textContent=t}};
SH.sync=()=>{err='';if(!driveReady())return;if(live())return sync();if(!gis)return fail(navigator.onLine?'Google hasn’t loaded yet. Wait a moment and try again.':'You’re offline.');gis.requestAccessToken({prompt:'',...(SY.who?{login_hint:SY.who}:{})})};
SH.driveoff=()=>{clearTimeout(timer);tok=null;localStorage.removeItem('rtok');SY={};save('rsync',SY);err='';keep()};

async function call(u,o={}){const r=await fetch(u,{...o,headers:{Authorization:'Bearer '+tok,...o.headers}});if(r.status===401){tok=null;localStorage.removeItem('rtok');throw Error('Google sign-in ran out.')}if(r.status===403){const t=await r.text();throw Error(/storageQuota/i.test(t)?'Your Google Drive is full.':/accessNotConfigured|has not been used|disabled/i.test(t)?'The Drive API isn’t turned on for your Google project.':'Google Drive refused the request.')}if(!r.ok)throw Error('Google Drive had a problem ('+r.status+').');return r}
const meta=async()=>(await(await call(API+'?'+new URLSearchParams({q:"appProperties has { key='app' and value='readiness' } and trashed=false",fields:'files(id,createdTime,md5Checksum,appProperties)',orderBy:'createdTime',pageSize:'50'}))).json()).files||[];
const body=async id=>(await call(API+'/'+id+'?alt=media')).json();
async function write(id,name,kind,data,extra,folder){const m={appProperties:{app:'readiness',kind,...extra}};if(!id)Object.assign(m,{name,parents:[folder],mimeType:'application/json'});const B='readiness'+Math.random().toString(36).slice(2),b=`--${B}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(m)}\r\n--${B}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(data)}\r\n--${B}--`;
 return call(UP+(id?'/'+id:'')+'?uploadType=multipart&fields=id,md5Checksum',{method:id?'PATCH':'POST',headers:{'Content-Type':'multipart/related; boundary='+B},body:b})}

/* Join two copies. Log entries: keep everything from both, minus deletions. Names: newest wins. Settings: newest wins,
   except that a device which has never synced can't overrule what's already in Drive. */
function join2(r,first){const S=cleanSet(r.set),L=cleanLog(r.log),mine=!first&&(P.u||0)>=(S.u||0),A=mine?S:P,B=mine?P:S,del={...S.del,...P.del};
 const set={...A,...B,names:mergeNames(S.names,P.names),sym:[...new Set([...(S.sym||[]),...(P.sym||[])])],hab:[...new Set([...(S.hab||[]),...(P.hab||[])])],feel:{...A.feel,...B.feel},...(A.rec||B.rec?{rec:{...A.rec,...B.rec}}:{}),del,u:Math.max(P.u||0,S.u||0)};Object.keys(set.feel).forEach(k=>set.feel[k]===undefined&&delete set.feel[k]);
 const M=new Map([...L,...LOG].filter(x=>!del[x.id]).map(x=>[x.id,x]));return{set,log:[...M.values()].sort(byT)}}
const typing=()=>$('dlg').open||['INPUT','SELECT'].includes(document.activeElement?.tagName)&&document.activeElement.type!=='file';

logLoaded=()=>{if(SY.dirty&&live())sync()};
async function sync(){if(busy){again=true;return}if(!logReady){clearTimeout(timer);timer=setTimeout(()=>sync(),500);return}if(!live()){paint();return}busy=true;err='';paint();let changed=false;
 try{const F=await meta(),of=k=>F.filter(f=>f.appProperties.kind===k);let dir=of('folder')[0]?.id;
  if(!dir)dir=(await(await call(API+'?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Readiness',mimeType:'application/vnd.google-apps.folder',appProperties:{app:'readiness',kind:'folder'}})})).json()).id;
  /* The diary is one file a year, so logging today never re-sends old years. This year's file also holds the settings.
     A file is skipped only when neither copy has changed since the last sync. If this phone's copy changed, Drive's is read and joined first */
  const seen=SY.dirty||0,yr=new Date().getFullYear(),kindOf=y=>y>=yr?'log':'log-'+y,parts=()=>{const m=new Map([['log',[]]]);let y0,a=0,b=0;LOG.forEach(e=>{if(!(e.t>=a&&e.t<b)){y0=new Date(e.t).getFullYear();a=new Date(y0,0,1).getTime();b=new Date(y0+1,0,1).getTime()}const k=kindOf(y0);let l=m.get(k);if(!l)m.set(k,l=[]);l.push(e)});return m},
   sum=t=>{let a=5381,b=52711;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=a*33^c;b=b*31+c|0}return(a>>>0).toString(36)+(b>>>0).toString(36)+t.length},text=(k,l)=>JSON.stringify(k==='log'?{app:'readiness',v:1,set:cleanSet(P),log:l}:{app:'readiness',v:1,log:l}),
   old=SY.f||{},ids0=new Set(LOG.map(x=>x.id)),kinds=[...new Set(['log',...F.map(f=>f.appProperties.kind).filter(k=>/^log-\d{4}$/.test(k))])],start0=parts(),P0=JSON.stringify(P),n0=LOG.length;let read=false;const got={};
  for(const k of kinds){const fs=of(k),l=start0.get(k)||[];if(fs.length===1&&old[k]&&fs[0].md5Checksum&&old[k].m===fs[0].md5Checksum&&old[k].h===sum(text(k,l)))continue;
   for(const f of fs){const r=await body(f.id);if(r?.app!=='readiness')throw Error('The log file in Drive can’t be read.');read=true;if(k==='log'){const j=join2(r,!SY.at);P=j.set;LOG=j.log}else{const M=new Map([...cleanLog(r.log),...LOG].filter(x=>!P.del?.[x.id]).map(x=>[x.id,x]));LOG=[...M.values()].sort(byT)}
    if(fs.length===1)got[k]=sum(k==='log'?JSON.stringify({app:'readiness',v:1,set:cleanSet(r.set),log:r.log}):text(k,r.log))}}
  const ids=new Set(LOG.map(x=>x.id));if(read&&(LOG.length!==n0||JSON.stringify(P)!==P0||LOG.some(x=>!ids0.has(x.id)))){changed=true;C={};fClear();save('rp3',P);mirror();const gone=Object.keys(P.del||{});tx('readwrite',s=>{LOG.forEach(x=>ids0.has(x.id)||s.put(x));gone.forEach(i=>ids.has(i)||s.delete(i))})}
  /* older years first, so an entry is always in Drive somewhere if this stops halfway */
  const now=parts(),fresh={};for(const k of[...new Set([...now.keys(),...kinds])].sort((a,b)=>(a==='log')-(b==='log')||a.localeCompare(b))){const fs=of(k),l=now.get(k)||[],t=text(k,l),h=sum(t);if(fs.length===1&&old[k]?.h===h&&old[k].m===fs[0].md5Checksum&&fs[0].md5Checksum){fresh[k]=old[k];continue}if(got[k]===h&&fs[0].md5Checksum){fresh[k]={m:fs[0].md5Checksum,h};continue}if(!fs.length&&k!=='log'&&!l.length)continue;
   const w=await(await write(fs[0]?.id,k==='log'?'readiness-log.json':'readiness-'+k+'.json',k,JSON.parse(t),{},dir)).json();fresh[k]={m:w.md5Checksum,h};
   for(const f of fs.slice(1))await call(API+'/'+f.id,{method:'PATCH',headers:{'Content-Type':'application/json'},body:'{"trashed":true}'})}
  note({f:fresh});
  const band=of('band')[0],bl=+band?.appProperties.last||0;
  if(band&&bl>(D?.last||0)){let d=await body(band.id);if(d?.v===5&&typeof d.hr==='string'&&d.sleep){d=joinBand(D,d);use(d);save('rd5',d);changed=true}}
  else if(D&&D.last>bl){if(band&&!(SY.bj>=1)){const o=await body(band.id);if(o?.v===5&&typeof o.hr==='string'&&o.sleep){const j=joinBand(o,D);if(j.kept){use(j);save('rd5',j);changed=true}}note({bj:1})}
   await write(band?.id,'readiness-band.json','band',D,{last:String(D.last)},dir);}
  if(!SY.who)try{const w=(await(await call('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)')).json()).user?.emailAddress;if(typeof w==='string'&&w.length<200)note({who:w})}catch(e){}
  note({at:Date.now(),dirty:(SY.dirty||0)===seen?0:1});if(SY.dirty)again=true}
 catch(e){err=e instanceof TypeError?'Couldn’t reach Google Drive.':e.message}
 busy=false;if((changed||!$('syn'))&&!typing())keep();else paint();if(again&&!err){again=false;clearTimeout(timer);timer=setTimeout(()=>sync(),800)}else again=false}

/* a file shared to the installed app from Gadgetbridge or a file manager */
async function takeShared(){if(!new URLSearchParams(location.search).has('shared'))return;history.replaceState(null,'','./');try{const c=await caches.open('shared'),r=await c.match('file');if(!r)return;const f=new File([await r.blob()],'export');await c.delete('file');await loadFile(f)}catch(e){}}
