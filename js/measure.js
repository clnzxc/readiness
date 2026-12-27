/* ---------- blood pressure, weight and notes ----------
   Readings live in the same log as food and symptoms, so backup and Drive sync already cover them.
   Notes ("Flew to Japan") light up on the charts to show what was going on when a trend began. */
const MS={bp:{n:'Blood pressure',u:'mmHg'},wt:{n:'Weight',u:'kg'},note:{n:'Notes'}};
const RNG=[[7,'W','week'],[30,'M','month'],[182,'6M','6 months'],[365,'Y','year'],[0,'All','']];
let mt=null,mr=30;
const of=k=>LOG.filter(e=>e.k===k),dm=(t,y)=>new Date(t).toLocaleDateString('en-AU',{day:'numeric',month:'short',...(y?{year:'numeric'}:{})});
const mval=e=>e.k==='bp'?`${e.s}/${e.d}`:e.k==='wt'?e.w.toFixed(1):e.x;
const mtext=e=>e.k==='sore'?soreT(e):e.k==='wat'?mlT(e.ml)+' to drink':e.k==='hab'?e.h==='-'?'No habits':e.h:e.k==='ex'?exN(e.x)+', '+sets(e):e.k==='bp'?`${e.s}/${e.d} mmHg${e.p?`, ${e.p} bpm`:''}`:e.k==='wt'?`${e.w.toFixed(1)} kg`:e.x;
const local=t=>{const d=new Date(t);return`${key(t)}T${p2(d.getHours())}:${p2(d.getMinutes())}`};
const defT=()=>logDay===key(Date.now())?Date.now():start(logDay)+432e5;

/* smooth line that never overshoots a reading */
function smooth(p){if(p.length<2)return'';const n=p.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((p[i+1][1]-p[i][1])/((p[i+1][0]-p[i][0])||1e-6));m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
 let s=`M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;for(let i=0;i<n-1;i++){const h=(p[i+1][0]-p[i][0])/3;s+=`C${(p[i][0]+h).toFixed(1)} ${(p[i][1]+m[i]*h).toFixed(1)} ${(p[i+1][0]-h).toFixed(1)} ${(p[i+1][1]-m[i+1]*h).toFixed(1)} ${p[i+1][0].toFixed(1)} ${p[i+1][1].toFixed(1)}`}return s}
/* long ranges with many readings show weekly or monthly averages */
function group(L,k,days){if(L.length<=40)return{L,by:''};const span=(L.at(-1).t-L[0].t)/DAY,mo=span>200,G=new Map;L.forEach(e=>{const d=new Date(e.t),g=mo?d.getFullYear()*12+d.getMonth():Math.floor((start(key(e.t))/DAY+3)/7);(G.get(g)||G.set(g,[]).get(g)).push(e)});
 return{by:mo?'Monthly averages':'Weekly averages',L:[...G.values()].map(a=>k==='bp'?{k,t:avg(a.map(e=>e.t)),s:Math.round(avg(a.map(e=>e.s))),d:Math.round(avg(a.map(e=>e.d)))}:{k,t:avg(a.map(e=>e.t)),w:+avg(a.map(e=>e.w)).toFixed(1)})}}

function mChart(k){const A=of(k),now=Math.max(Date.now(),A.at(-1).t),t1=now,t0=mr?now-mr*DAY:Math.min(A[0].t,now-DAY),R=A.filter(e=>e.t>=t0),bp=k==='bp';
 const seg=`<div class="seg" role="group" aria-label="Time range">${RNG.map(([d,l,w])=>`<button data-mr="${d}" aria-pressed="${mr===d}" aria-label="${w?'Last '+w:'All readings'}">${l}</button>`).join('')}</div>`;
 if(!R.length)return seg+`<p class="mut" style="padding:26px 0;text-align:center">No readings in this period.</p>`;
 const{L,by}=group(R,k),hiV=e=>bp?e.s:e.w,loV=e=>bp?e.d:e.w,mn=Math.min(...L.map(loV)),mx=Math.max(...L.map(hiV)),st=bp?20:[.5,1,2,5,10,20,50].find(s=>(mx-mn+s*.6)/s<=4)||100;
 let lo=Math.floor((mn-(bp?6:st*.3))/st)*st,hi=Math.ceil((mx+(bp?4:st*.3))/st)*st;if(hi-lo<st*2)lo-=st;
 const H=204,T=30,B=172,X=t=>4+(t-t0)/(t1-t0)*300,Y=v=>B-(v-lo)/(hi-lo)*(B-T),P1=L.map(e=>[X(e.t),Y(hiV(e))]),P2=L.map(e=>[X(e.t),Y(loV(e))]);
 let g='';for(let v=lo;v<=hi+1e-9;v+=st)g+=`<line x1="4" x2="304" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="310" y="${Y(v)+4}">${+v.toFixed(1)}</text>`;
 const long=(t1-t0)/DAY>120;[.04,.35,.66,.97].forEach((f,i)=>{const t=t0+(t1-t0)*f,x=X(t);g+=`<line x1="${x}" x2="${x}" y1="${T}" y2="${B}" stroke="var(--line)" stroke-dasharray="2 3"/><text x="${x}" y="190" text-anchor="${i===0?'start':i===3?'end':'middle'}">${new Date(t).toLocaleDateString('en-AU',long?{month:'short',year:'2-digit'}:{day:'numeric',month:'short'})}</text>`});
 const c1=smooth(P1),c2=smooth(P2),dots=(P,c,hollow)=>P.map(([x,y])=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${P.length>25?2.4:3.8}" fill="${hollow?'var(--card)':`var(${c})`}" stroke="var(${c})" stroke-width="${hollow?2:0}"/>`).join('');
 const area=(P,c,id)=>P.length>1?`<path d="${c} L${P.at(-1)[0].toFixed(1)} ${B} L${P[0][0].toFixed(1)} ${B}Z" fill="url(#${id})"/>`:'';
 const defs=`<defs>${[['ga','--sys'],['gb','--dia'],['gw','--m-ready']].map(([i,c])=>`<linearGradient id="${i}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(${c})" stop-opacity=".3"/><stop offset="1" stop-color="var(${c})" stop-opacity=".02"/></linearGradient>`).join('')}<radialGradient id="gn"><stop offset="0" stop-color="var(--glow)" stop-opacity=".95"/><stop offset=".35" stop-color="var(--glow)" stop-opacity=".45"/><stop offset="1" stop-color="var(--glow)" stop-opacity="0"/></radialGradient></defs>`;
 /* notes: a glowing point on the line at the day it happened */
 const yAt=(P,x)=>{if(x<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(x<=P[i][0])return P[i-1][1]+(P[i][1]-P[i-1][1])*(x-P[i-1][0])/((P[i][0]-P[i-1][0])||1);return P.at(-1)[1]};
 const NT=of('note').filter(e=>e.t>=t0&&e.t<=t1);let end=-9,nn='';NT.forEach(e=>{const x=X(e.t),y=yAt(P1,x),tx=e.x.length>17?e.x.slice(0,16).trim()+'…':e.x,w=tx.length*5.9,a=x+w/2>334?'end':x-w/2<2?'start':'middle',l=a==='end'?Math.min(x+8,336)-w:a==='start'?Math.max(x-4,2):x-w/2,fit=l>end+7;
  nn+=`<line x1="${x}" x2="${x}" y1="${fit?20:T}" y2="${B}" stroke="var(--glow)" stroke-width="1.2" opacity=".75"/><circle class="glow" cx="${x}" cy="${y}" r="15" fill="url(#gn)"/><circle cx="${x}" cy="${y}" r="4.6" fill="var(--glow)" stroke="var(--card)" stroke-width="1.6"/>`;
  if(fit){nn+=`<text x="${l.toFixed(1)}" y="14" class="nt">${esc(tx)}</text>`;end=l+w}});
 const near=px=>{let b=null,bd=1e9;L.forEach((e,i)=>{const d=Math.abs(P1[i][0]-px);if(d<bd){bd=d;b={x:P1[i][0],e}}});NT.forEach(e=>{const d=Math.abs(X(e.t)-px);if(d<bd-1||d<4&&d<=bd){bd=d;b={x:X(e.t),e}}});return b};
 CH.ms={n:301,X:i=>near(4+i).x,txt:i=>{const{e}=near(4+i);return dm(e.t,1)+': '+mtext(e)}};
 const last=A.at(-1),chg=!bp&&R.length>1?+(R.at(-1).w-R[0].w).toFixed(1):0;
 return seg+`<div class="mh"><span><small>Average</small><b>${bp?`${Math.round(avg(R.map(e=>e.s)))}/${Math.round(avg(R.map(e=>e.d)))}`:avg(R.map(e=>e.w)).toFixed(1)} <i>${MS[k].u}</i></b></span><small>${dm(t0,long)} – ${dm(t1,long)}</small></div>
 <div class="tip" id="t-ms" aria-live="off">${by||'Touch to read a point'}</div>
 <svg class="cv" data-scrub="ms" viewBox="0 0 340 ${H}" role="img" aria-label="${MS[k].n}, ${R.length} reading${R.length===1?'':'s'}, latest ${mtext(last)}${NT.length?'. Notes: '+esc(NT.map(e=>dm(e.t)+' '+e.x).join(', ')):''}">${defs}${g}${bp?area(P1,c1,'ga')+area(P2,c2,'gb'):area(P1,c1,'gw')}${bp?`<path d="${c1}" fill="none" stroke="var(--sys)" stroke-width="2.4"/><path d="${c2}" fill="none" stroke="var(--dia)" stroke-width="2.4"/>`:`<path d="${c1}" fill="none" stroke="var(--m-ready)" stroke-width="2.4"/>`}${nn}${bp?dots(P1,'--sys')+dots(P2,'--dia'):dots(P1,'--m-ready',1)}<line class="cur" y1="${T}" y2="${B}" stroke="var(--fg)" stroke-width="1" visibility="hidden"/></svg>
 ${bp?'<div class="key dotk"><span><i style="background:var(--sys)"></i>Systolic</span><span><i style="background:var(--dia)"></i>Diastolic</span></div>':''}
 <div class="mf"><span><small>Latest, ${dm(last.t)}</small><b>${mval(last)} <i>${MS[k].u}</i></b></span>${bp?(last.p?`<span><small>Heart rate</small><b>${last.p} <i>bpm</i></b></span>`:''):R.length>1?`<span><small>Change</small><b>${chg>0?'+':chg<0?'−':''}${Math.abs(chg)} <i>kg</i></b></span>`:''}</div>`}

/* a very high reading needs plain advice, not a chart */
const urgent=e=>e&&e.k==='bp'&&(e.s>=180||e.d>=120)&&Date.now()-e.t<DAY?`<div class="card" role="alert" style="box-shadow:inset 0 0 0 1.5px var(--bad)"><h3 style="color:var(--bad)">That’s a very high reading</h3><p>Sit quietly for 5 minutes and measure again. If it’s still this high, get medical advice today.</p><p style="margin-top:6px">Call 000 now if you also have chest pain, trouble breathing, weakness or numbness, or trouble seeing or speaking.</p></div>`:'';
const num=(id,l,ph,v='')=>`<label class="f">${l}<input id="${id}" inputmode="decimal" autocomplete="off" placeholder="${ph}" value="${v}"></label>`;
const when=t=>`<label class="f">When<input id="m-t" type="datetime-local" value="${local(t)}" max="${local(Date.now())}"></label>`;
const noteForm=()=>`<div class="card"><h3>${mt==='note'?'Add a note':'Add a note to the chart'}</h3><p class="mut" style="margin:1px 0 9px">What changed? It glows on your blood pressure and weight charts.</p><form id="m-note"><input id="n-x" maxlength="80" placeholder="Flew to Japan" aria-label="Note" autocomplete="off"><div class="nf" style="margin-top:8px"><input id="n-d" type="date" value="${logDay}" max="${key(Date.now())}" aria-label="Date of note"><button class="btn pri">Add note</button></div><p id="n-e" class="fe" role="alert"></p></form></div>`;
const mList=(k,t)=>{const L=[...of(k)].reverse(),r=e=>`<div class="li en"><small>${dm(e.t,new Date(e.t).getFullYear()!==new Date().getFullYear())}</small><span><b>${esc(mtext(e))}</b></span><button class="ic" data-del="${e.id}" aria-label="Delete ${esc(mtext(e))}, ${dm(e.t)}">${ic('x')}</button></div>`;return L.length?`<div class="card rows"><div class="hd"><h3>${t}</h3><span class="r">${L.length}</span></div>${L.slice(0,5).map(r).join('')}${L.length>5?`<button class="rw all" data-more aria-expanded="false"><span><b>${L.length-5} more</b></span>${ic('d')}</button><div class="more flat" hidden>${L.slice(5,200).map(r).join('')}</div>`:''}</div>`:''};
function mSheet(k,top=0){mt=k;const A=k==='note'?[]:of(k),l=A.at(-1);if(A.length&&mr&&!A.some(e=>e.t>=Date.now()-mr*DAY))mr=0;
 dlg(MS[k].n,k==='note'?noteForm()+(mList('note','Your notes')||''):`${A.length?urgent(l)+`<div class="card" id="mc">${mChart(k)}</div>`:''}
 <div class="card"><h3>Add a reading</h3><form id="m-${k}" style="margin-top:8px">${k==='bp'?`<div class="g3">${num('b-s','Systolic','120')}${num('b-d','Diastolic','80')}${num('b-p','Heart rate','Optional')}</div>`:num('w-w','Weight, kg','75.0')}${when(defT())}<button class="btn pri" style="width:100%;justify-content:center">Save reading</button><p id="m-e" class="fe" role="alert"></p></form></div>
 ${A.length?noteForm():''}${mList(k,'All readings')}${mList('note','Notes')}${k==='bp'?'<p class="note">For a fair comparison, sit for 5 minutes first and measure at the same time each day. Your GP can tell you what range suits you.</p>':''}`);$('dlg').scrollTop=top}
SH.bp=()=>mSheet('bp');SH.wt=()=>mSheet('wt');SH.note=()=>mSheet('note');
const reSheet=()=>{if(mt&&$('dlg').open&&$('dlg').querySelector('[id^="m-"]'))mSheet(mt,$('dlg').scrollTop)};
function setRange(d){mr=+d;$('mc').innerHTML=mChart(mt);scrub()}

function saveMeasure(id){const er=t=>{$(id==='m-note'?'n-e':'m-e').textContent=t},v=i=>+$(i).value.trim().replace(',','.');
 if(id==='m-note'){const x=$('n-x').value.trim().replace(/\s+/g,' ').slice(0,80),d=$('n-d').value;if(!x)return er('Type a note first.');if(!/^\d{4}-\d\d-\d\d$/.test(d)||d>key(Date.now()))return er('Pick today or an earlier date.');put({id:nid(),t:Math.min(start(d)+432e5,Date.now()),k:'note',x});keep();return mSheet(mt)}
 const t=new Date($('m-t').value).getTime();if(!t||t>Date.now()+6e4)return er('Pick a time that isn’t in the future.');let e;
 if(id==='m-bp'){const s=Math.round(v('b-s')),d=Math.round(v('b-d')),p=$('b-p').value.trim()?Math.round(v('b-p')):0;if(!(s>=60&&s<=280))return er('Systolic, the top number, should be between 60 and 280.');if(!(d>=30&&d<=180))return er('Diastolic, the bottom number, should be between 30 and 180.');if(d>=s)return er('Systolic should be higher than diastolic. Check they aren’t swapped.');if(p!==0&&!(p>=25&&p<=230))return er('Heart rate should be between 25 and 230, or leave it blank.');e={id:nid(),t,k:'bp',s,d,...(p?{p}:{})}}
 else{const w=Math.round(v('w-w')*10)/10;if(!(w>=30&&w<=250))return er('Weight should be between 30 and 250 kg.');e={id:nid(),t,k:'wt',w}}
 put(e);if(e.k==='wt'&&of('wt').at(-1).id===e.id){P.w=e.w;store('rp3',P);C={}}keep();mSheet(mt)}

/* rows on the Log page */
const mspark=k=>{const L=of(k).slice(-12);if(L.length<3)return'<i></i>';const f=k==='bp'?[['s','--sys'],['d','--dia']]:[['w','--m-ready']],v=L.flatMap(e=>f.map(x=>e[x[0]])),lo=Math.min(...v),hi=Math.max(...v),a=L[0].t,b=L.at(-1).t;return`<svg class="spk" viewBox="0 0 72 24" aria-hidden="true">${f.map(([q,c])=>`<path d="${smooth(L.map(e=>[3+(e.t-a)/(b-a||1)*66,21-(e[q]-lo)/(hi-lo||1)*18]))}" fill="none" stroke="var(${c})" stroke-width="1.7"/>`).join('')}</svg>`};
const measureCard=()=>`<h3 class="sec">Measurements</h3><div class="card rows ms">${['bp','wt','note'].map(k=>{const l=of(k).at(-1);return`<button class="rw" data-a="${k}"><span><b>${MS[k].n}</b><small>${l?(k==='note'?esc(l.x)+', ':'')+dm(l.t):k==='note'?'Trips, illness, new medicine':'Add your first reading'}</small></span>${k==='note'?'<i></i>':mspark(k)}<strong>${l?(k==='note'?of(k).length:`${mval(l)}<small> ${MS[k].u}</small>`):'Add'}</strong>${ic('r')}</button>`}).join('')}</div>`;
