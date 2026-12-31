/* ---------- what lifting adds to load, readiness and sprint advice ----------
   Heart rate misses most of the work in heavy sets, so load is effort (1-10) x minutes: session RPE, Foster 2001 (423 citations). Futsal coaches use it too (Albalad-Aiguabella 2025, owner's list).
   LK, which puts that on the same scale as zone points, and the guess for unrated sessions are this app's own. They size a number; they aren't advice.
   Entry: {k:'lift', r:1-10, m:minutes, t}, one a day. */
const LK=.5,LEG=new Set([9,10,11,12]),RW=['','Very easy','Easy','Easy','Moderate','Moderate','Hard','Hard','Very hard','Very hard','All out'];
const isLift=w=>/strength|weight|lifting|\bgym\b|kettlebell|functional/i.test(w.name),liftE=k=>dayLog(k).filter(e=>e.k==='lift').at(-1),exE=k=>dayLog(k).filter(e=>e.k==='ex');
const zpts=z=>z.reduce((s,m,i)=>s+(i>1?m*i:0),0);
const lifted=k=>memo('lf'+k,()=>{const E=exE(k),q=liftE(k);if(!E.length&&!q)return null;const n=E.reduce((a,e)=>a+e.s.length,0),nW=E.filter(e=>!rehab(e.x)).reduce((a,e)=>a+e.s.length,0),r=q?.r||6,m=q?.m||(nW?clip(nW*3,5,120):0),t=q?.t||E.at(-1).t;
 const W=D?acts(k).filter(isLift):[],hr=!D||!m?0:W.length?W.reduce((a,w)=>a+zpts(w.zm),0):zpts(zmin(series(t-m*6e4,t),zones().b)),full=Math.round(r*m*LK);
 const isL=e=>!rehab(e.x)&&EXM.get(e.x)?.[3].some(i=>LEG.has(i)),J=E.filter(e=>isL(e)&&isJump(e.x)),B=E.filter(e=>isL(e)&&!isJump(e.x)),legs=B.reduce((a,e)=>a+e.s.length,0),jumps=J.reduce((a,e)=>a+e.s.length,0);
 /* near-max sets: 85% or more of the best estimated 1-rep max so far */
 const heavy=B.filter(e=>!timed(e.x)&&topW(e)).reduce((a,e)=>{const b=Math.max(...exLast(e.x).filter(q=>q.t<=e.t&&q.t>e.t-84*DAY).map(score1));return a+e.s.filter(x=>x[0]>=.85*b).length},0);
 return{n,r,m,t,est:!q,full,hr:Math.round(hr),add:Math.max(0,Math.round(full-hr)),legs,jumps,heavy}});
/* sets and ratings change the scores, so forget worked-out results when those entries change */
let lfSig='',lfRef=null,lfN=0;
function liftSync(){if(LOG===lfRef&&LOG.length===lfN)return;lfRef=LOG;lfN=LOG.length;const L=LOG.filter(e=>e.k==='lift'||e.k==='ex'||e.k==='sore'||e.k==='spr'),s=L.length+'|'+L.map(e=>e.id).join();if(s!==lfSig){lfSig=s;C={}}}
/* the weekly comparison leaves lifting out until there are four weeks of it, or starting to log would look like a spike */
const liftOld=()=>memo('lo',()=>{const f=LOG.find(e=>e.k==='ex'&&!rehab(e.x)||e.k==='lift');return!!f&&D&&start(latest,1)-f.t>=28*DAY});
/* rating form and summary inside the strength card */
let lr=null;
function liftBox(k){const f=lifted(k);if(!f||!f.n&&f.est)return'';const w=D&&acts(k).find(isLift);
 if(!lr&&!f.est)return`<div class="lfs"><div><b>Effort ${f.r} of 10, ${f.m} min</b><p class="mut">${bandFrom()?'Kept apart from load, on its own scale.':f.add?`Adds ${f.add} load points${f.hr?` on top of ${f.hr} from heart rate`:''}.`:'Your heart rate already covers this session.'}</p></div><button class="btn sm" data-lf="edit" data-k="${k}">Change</button></div>`;
 if(!lr||lr.k!==k)lr={k,r:f.est?null:f.r,m:f.est?w?Math.round((w.e-w.s)/6e4):'':f.m};
 return`<div class="lfb"><b class="f1" style="margin-top:4px" id="lf-h">How hard was the whole session?</b><div class="lfr" role="group" aria-labelledby="lf-h">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<button data-lf="${n}" aria-pressed="${lr.r===n}" aria-label="${n}, ${RW[n]}">${n}</button>`).join('')}</div><p class="mut pbt">${lr.r?`<b>${lr.r}. ${RW[lr.r]}</b>`:'1 is very easy, 10 is all you had.'}</p>
 <label class="f1" for="lf-m">How long, in minutes?</label><div class="nf"><input id="lf-m" inputmode="numeric" value="${lr.m}" placeholder="Including rests" style="max-width:150px;flex:none"><button class="btn pri" data-lf="save" style="flex:1;justify-content:center">Save effort</button></div><p id="lf-e" class="fe" role="alert"></p></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-lf]');if(!b)return;const v=b.dataset.lf;if(v==='edit'){const f=lifted(b.dataset.k);lr={k:b.dataset.k,r:f.r,m:f.m};return keep()}
 if(!lr)return;lr.m=$('lf-m').value.trim();if(v!=='save'){lr.r=+v;keep();return document.querySelector(`[data-lf="${v}"]`)?.focus({preventScroll:true})}
 const m=Math.round(+lr.m);if(!lr.r)return $('lf-e').textContent='Choose how hard it was.';if(!(m>=5&&m<=240))return $('lf-e').textContent='Enter 5 to 240 minutes.';
 const k=lr.k,r=lr.r,t=exE(k).at(-1)?.t||start(k)+432e5;dayLog(k).filter(e=>e.k==='lift').forEach(e=>logClick({del:e.id}));lr=null;put({id:nid(),t,k:'lift',r,m});keep()});
