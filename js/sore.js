/* ---------- soreness check-in: one line on Today from 10 pm, gone once answered ---------- */
const AREAS=['Neck','Shoulder','Arm','Back','Hip or groin','Quad','Hamstring','Knee','Calf','Ankle or foot'],SLV=['','Mild','Moderate','Strong'];
let sdraft=null;
/* after midnight it still belongs to the evening before */
const soreDay=()=>key(Date.now()-3*36e5),soreOn=k=>dayLog(k).filter(e=>e.k==='sore').at(-1);
const soreT=e=>Object.keys(e.y).length?Object.entries(e.y).map(([n,v])=>n+', '+SLV[v].toLowerCase()).join('; '):'No soreness';
function sorePick(k){const run=a=>{let n=0;for(let i=1;i<15&&soreOn(add(k,-i))?.y[a];i++)n++;return n},hot=Object.entries(sdraft).filter(([a,v])=>v>=3||run(a)>=2);
 return`<p class="mut" style="font-size:13px;margin:2px 0 8px">Tap an area. Tap again for moderate, then strong.</p><div class="chips" style="margin:0">${AREAS.map(a=>{const v=sdraft[a]||0;return`<button class="chip tap" data-sore="${a}" aria-pressed="${!!v}" aria-label="${a}: ${v?SLV[v]:'not sore'}" style="${v?`--k:var(--g${[0,2,1,0][v]});background:color-mix(in srgb,var(--k) 28%,var(--card));font-weight:600`:'background:var(--bg)'}">${a}${v?' '+'•'.repeat(v):''}</button>`}).join('')}</div>${hot.length?`<p style="font-size:13px;margin-top:9px">${hot.map(([a])=>a).join(', ')}: very sore, or sore more than one day in a row. See a physio or GP if pain changes how you move, there’s swelling, or it lasts more than a week or two.</p>`:''}<div class="row" style="margin-top:10px;gap:6px"><button class="btn sm pri" data-sore="*save">Save</button><button class="btn sm" data-sore="*cancel">Cancel</button></div>`}
function soreRow(k,log){const n=soreDay(),h=new Date().getHours(),e=soreOn(k);if(!log&&(k!==n&&!(k===latest&&latest<=n)||e||!(h>=22||h<3)))return'';if(log&&k>key(Date.now()))return'';const d=log?k:n;
 if(sdraft&&sdraft['*']===d){const s=sdraft;delete s['*'];const b=sorePick(d);s['*']=d;return`<div class="card slim"><h3>Where are you sore?</h3>${b}</div>`}
 return`<div class="card slim one"><b>${log?e?esc(soreT(e)):'Soreness':'Any soreness today?'}</b><span>${e&&log?'':`<button class="btn sm" data-sore="*none" data-d="${d}">None</button>`}<button class="btn sm" data-sore="*yes" data-d="${d}">${e&&log?'Change':'Yes'}</button></span></div>`}
function soreSave(d,y){dayLog(d).filter(e=>e.k==='sore').forEach(e=>logClick({del:e.id}));const n=Date.now();put({id:nid(),t:key(n)===d?n:start(d,1)-6e4,k:'sore',y});sdraft=null;keep()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sore]');if(!b)return;const v=b.dataset.sore,d=b.dataset.d;
 if(v==='*none')return soreSave(d,{});if(v==='*yes'){sdraft={...(soreOn(d)?.y||{}),'*':d};return keep()}if(v==='*cancel'){sdraft=null;return keep()}
 if(v==='*save'){const{'*':q,...y}=sdraft;return soreSave(q,y)}
 const c=((sdraft[v]||0)+1)%4;c?sdraft[v]=c:delete sdraft[v];keep()});
