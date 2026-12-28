/* ---------- stress through the day, energy level and recovery between hard sessions ----------
   Stress is the band's own 0-100 reading, stored by Gadgetbridge. Kim 2018 (2,168 citations) supports HRV as a stress marker.
   Energy is this app's own estimate, not a validated score. The day starts lower after a poor night (Fullagar 2015, 795 citations),
   low readiness or a heavy week, and drains with time awake, stress and training load (Banister's TRIMP).
   Recovery windows come from Stanley 2013 (479 citations): up to 24 h after easy work, 24-48 h after threshold work and
   at least 48 h after high-intensity work. */
const SW=[['Calm',0,'--g4'],['Mild',40,'--g3'],['Medium',60,'--g2'],['High',80,'--g0']],swi=v=>v>=80?3:v>=60?2:v>=40?1:0;
const stressAt=ms=>{if(!D.str)return 0;const i=Math.floor(ms/3e5)-D.s0;return i>=0&&i<D.str.length?Math.max(0,D.str.charCodeAt(i)-200):0};
const stressDay=k=>memo('st'+k,()=>{const a=start(k),z=start(k,1),v=[];for(let t=a;t<z;t+=3e5)v.push(stressAt(t));const r=v.filter(Boolean);if(r.length<6)return null;
 const h=[];for(let i=0;i<v.length;i+=6){const x=v.slice(i,i+6).filter(Boolean);h.push(x.length?avg(x):null)}const m=[0,0,0,0];r.forEach(x=>m[swi(x)]++);
 let pk=null,lo=null;for(let i=0;i+4<=h.length;i++){const w=h.slice(i,i+4).filter(x=>x!=null);if(w.length<3)continue;const q=avg(w);if(!pk||q>pk[1])pk=[i,q];if(i>=14&&(!lo||q<lo[1]))lo=[i,q]}
 return{h,m,n:r.length,v:Math.round(avg(r)),pk,lo}});
const hh=i=>ck(i*30);
function stressCard(k){const s=stressDay(k);if(!s)return`<div class="card"><h3>Stress through the day</h3><p class="mut" style="margin-top:3px">${D.str?'Not enough stress readings on this day.':'No stress readings in your export. In Gadgetbridge, open your band’s settings and turn on stress monitoring. Then sync and export again.'}</p></div>`;
 const b=[];for(let i=1;i<=14;i++){const x=stressDay(add(k,-i));if(x)b.push(x.v)}const u=b.length>=5?Math.round(avg(b)):null,g=SW[swi(s.v)],Y=v=>112-v*1.04;
 return`<div class="card" style="--k:var(${g[2]})"><div class="hd"><h3>Stress through the day</h3><span class="pill">${g[0]}</span></div><div class="sc"><b>${s.v}</b><span class="mut">${u==null?'average, 0 to 100':Math.abs(s.v-u)<3?'average, same as usual':`average, ${Math.abs(s.v-u)} ${s.v>u?'above':'below'} usual`}</span></div>
 <svg class="cv" viewBox="0 0 340 134" role="img" aria-label="Stress by half hour. Average ${s.v}.${s.pk?` Highest around ${hh(s.pk[0])}.`:''}">${[40,60,80].map(v=>`<line x1="2" x2="308" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="313" y="${Y(v)+4}">${v}</text>`).join('')}${s.h.map((v,i)=>v==null?'':`<rect x="${(3+i*6.37).toFixed(1)}" width="4.8" y="${Y(v).toFixed(1)}" height="${(112-Y(v)).toFixed(1)}" rx="2" fill="var(${SW[swi(v)][2]})"/>`).join('')}<text x="2" y="129">12 am</text><text x="155" y="129" text-anchor="middle">12 pm</text><text x="308" y="129" text-anchor="end">12 am</text></svg>
 <div class="s4">${SW.map((w,i)=>`<span><i style="background:var(${w[2]})"></i><small>${w[0]}</small><b>${Math.round(s.m[i]/s.n*100)}%</b></span>`).join('')}</div>
 ${s.pk&&s.pk[1]>=45?`<p style="margin-top:9px">Highest from ${hh(s.pk[0])} to ${hh(s.pk[0]+4)}. A few minutes of slow breathing raises HRV while you do it.</p>`:'<p style="margin-top:9px">Mostly calm. No long stretch stood out.</p>'}
 <button class="cmpb lnk" data-more aria-expanded="false" style="padding:6px 0 0"><span class="mut">How this works</span>${ic('d')}</button><div class="more flat" hidden><p>Your band estimates this from heartbeat timing while you’re still. It can’t tell worry from coffee, illness or excitement.</p>${src(['kim','lab'])}</div></div>`}

/* ---------- energy ----------
   Where the day starts: 100 needs high readiness, a very good sleep score and a load at or under your usual. Each part that
   falls short takes points off. The weights are this app's own choice. */
const EW=[['Readiness',.5,k=>ready(k).v,[[0,0],[45,45],[67,72],[75,80],[90,100]]],['Sleep',.3,k=>sleepScore(k)?.v,[[0,10],[25,35],[50,62],[70,82],[85,100]]],['Load',.2,k=>loadInfo(k).p,[[80,100],[100,90],[130,70],[150,50],[200,20]]]];
const dawn=k=>memo('dw'+k,()=>{const L=EW.map(([n,w,f,m])=>{const v=f(k);return v==null?null:{n,w,v,s:interp(v,m)}}).filter(Boolean);if(!L.length)return{v:75,L:[]};const W=L.reduce((a,x)=>a+x.w,0);L.forEach(x=>x.off=(100-x.s)*x.w/W);return{v:Math.round(100-L.reduce((a,x)=>a+x.off,0)),L}});
const EN=()=>memo('EN',()=>{const z=zones(),R=z.max-z.rest,s=prof().sex,q=s==='f'?[.86,1.67]:s==='m'?[.64,1.92]:[.75,1.8],end=D.last,t0=Math.max(D.t0*6e4,end-60*DAY),a=Math.floor(t0/3e5)*3e5,n=Math.max(0,Math.floor((end-a)/3e5)+1),v=new Float32Array(n),tr=new Float32Array(n),st=new Float32Array(n),zz=new Uint8Array(n),wake=new Map;
 const seg=Object.entries(D.sleep).filter(([,x])=>x.e>a).map(([k,x])=>({k,i:Math.max(0,Math.floor((x.s-a)/3e5)),j:Math.min(n-1,Math.ceil((x.e-a)/3e5))})).filter(x=>x.i<n&&x.j>x.i).sort((p,q)=>p.i-q.i);
 /* lifting that heart rate missed, spread over the session at the same rate as other training */
 const lf=new Map;for(let k=key(a);k<=key(end);k=add(k,1)){const f=lifted(k);if(!f?.add)continue;const j=Math.floor((f.t-a)/3e5),c=Math.max(1,Math.round(f.m/5));for(let i=j-c+1;i<=j;i++)lf.set(i,(lf.get(i)||0)+f.add*.1/c)}
 let e=70,g=0;for(let i=0;i<n;i++){while(seg[g]&&i>seg[g].j)g++;const S=seg[g];
  if(S&&i>=S.i){if(S.e0==null){S.e0=e;S.to=dawn(S.k).v}const x=(i-S.i)/(S.j-S.i);zz[i]=1;e=S.e0+(S.to-S.e0)*(1-Math.exp(-3*x))/(1-Math.exp(-3));if(i===S.j)wake.set(S.k,i)}
  else{const t=a+i*3e5;let T=0;for(let m=0;m<5;m++){const h=hrAt(t+m*6e4),x=h?(h-z.rest)/R:0;if(x>=.35)T+=Math.min(1,x)*q[0]*Math.exp(q[1]*Math.min(1,x))}
   tr[i]=T*.22+(lf.get(i)||0);const w=stressAt(t);st[i]=w&&!T?Math.max(0,(w-40)/60*.12):0;e-=.165+tr[i]+st[i]}
  e=clip(e,5,100);v[i]=e}return{a,n,v,tr,st,zz,wake}});
const energy=k=>memo('en'+k,()=>{const E=EN(),i0=Math.max(0,Math.ceil((start(k)-E.a)/3e5)),i1=Math.min(E.n,Math.ceil((start(k,1)-E.a)/3e5));if(!E.n||i1-i0<12||start(k)-E.a<2*DAY)return null;
 const s=D.sleep[k],w=s?clip(E.wake.get(k)??Math.ceil((s.e-E.a)/3e5),i0,i1-1):i0;let tr=0,st=0,base=0,got=0;for(let i=w;i<i1;i++){tr+=E.tr[i];st+=E.st[i];if(!E.zz[i])base+=.165}if(s){const b=clip(Math.floor((s.s-E.a)/3e5),0,i1-1);got=E.v[w]-E.v[b]}
 const P2=[];for(let i=i0;i<i1;i+=2)P2.push([E.a+i*3e5,E.v[i],E.zz[i]]);
 return{now:Math.round(E.v[i1-1]),top:Math.round(E.v[w]),wake:E.a+w*3e5,at:E.a+(i1-1)*3e5,tr:Math.round(tr),st:Math.round(st),base:Math.round(base),got:Math.round(got),pts:P2,slept:!!s}});

/* hard sessions: 8+ minutes in zones 4-5 is high intensity, 15+ in zone 3 and up is threshold-like */
const bout=w=>!w.n?0:w.zm[4]+w.zm[5]>=8?2:w.zm[3]+w.zm[4]+w.zm[5]>=15?1:0;
const recover=k=>memo('rc'+k,()=>{const now=k===key(D.last)?D.last:start(k,1)-1;let last=null;for(let i=0;i<14&&!last;i++){const L=acts(add(k,-i)).filter(w=>w.e<=now&&bout(w));if(L.length)last=L.reduce((a,b)=>bout(b)>bout(a)?b:a)}
 /* how many nights this person's HRV took to return to normal after past high-intensity days */
 const N=[];for(let i=2;i<90;i++){const d=add(k,-i);if(!acts(d).some(w=>bout(w)===2))continue;let r=0;for(let j=1;j<=4;j++){const h=hrvInfo(add(d,j));if(h?.z1==null)continue;if(h.z1>-.5){r=j;break}}if(r||hrvInfo(add(d,4))?.z1!=null)N.push(r||5)}
 const h=last?(now-last.e)/36e5:null,t=last?bout(last):0,need=t===2?48:24;return{last,h,t,need,left:h==null?0:Math.max(0,need-h),n:N.length,med:N.length>=4?med(N):null}});
function nextMove(k){const e=energy(k),c=recover(k),r=ready(k),sick=health(k).f.length>=2;if(!e)return null;const hrs=Math.round(c.left),X=(c1,t,d)=>({c:c1,t,d});
 if(sick)return X(0,'Rest','Several body signals are off, so skip training until they settle.');
 if(e.now<25)return X(0,'Rest now','Your battery is nearly empty. Sleep will do more for you than another session.');
 if(c.left>0&&c.t===2)return X(e.now<45||c.left>24?1:2,c.left>24?'Easy only':'Easy to moderate',`Your last hard session ended ${Math.round(c.h)} hours ago. Give it about ${hrs} more before going hard again.`);
 if(r.v!=null&&r.lv===0)return X(1,'Easy only','You’ve had enough hours since your last hard session, but readiness is still low.');
 if(e.now<45)return X(1,'Easy only','Enough time has passed since your last hard session, but today has used most of your battery.');
 const lg=legHold(k);if(lg)return X(lg.soft?3:2,lg.t,lg.d);
 if(c.left>0)return X(2,'Keep it moderate',`Your last solid session ended ${Math.round(c.h)} hours ago. Hard work is better after about ${hrs} more.`);
 if(r.v!=null&&r.lv===1)return X(3,'Moderate is fine','You’ve recovered from your last hard session. Readiness suggests holding a little back.');
 return X(4,'Good to go hard',c.last?`It’s been ${c.h>72?Math.round(c.h/24)+' days':Math.round(c.h)+' hours'} since your last hard session and you have energy left.`:'No hard session in two weeks and you have energy left. Build back up gradually.')}
function energyChart(k,e){const a=start(k),X=t=>4+(t-a)/DAY*300,Y=v=>118-v*1.06,p=e.pts.map(q=>[X(q[0]),Y(q[1])]),d='M'+p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L'),W=acts(k);
 CH.en={n:e.pts.length,val:i=>Math.round(e.pts[i][1]),X:i=>p[i][0],txt:i=>ckt(e.pts[i][0])+': '+Math.round(e.pts[i][1])+(e.pts[i][2]?', asleep':'')};
 return`<div class="tip" id="t-en" aria-live="off">Touch to read a point</div><svg class="cv" data-scrub="en" viewBox="0 0 340 140" role="img" aria-label="Energy through the day, from ${e.top} on waking to ${e.now}"><defs><linearGradient id="gen" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--m-energy)" stop-opacity=".42"/><stop offset="1" stop-color="var(--m-energy)" stop-opacity=".02"/></linearGradient></defs>${[25,50,75,100].map(v=>`<line x1="4" x2="304" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="310" y="${Y(v)+4}">${v}</text>`).join('')}${W.map(w=>`<rect x="${X(w.s)}" width="${Math.max(3,X(w.e)-X(w.s))}" y="12" height="106" rx="3" fill="var(--load)" opacity=".16"/>`).join('')}<path d="${d}L${p.at(-1)[0].toFixed(1)} 118L${p[0][0].toFixed(1)} 118Z" fill="url(#gen)"/><path d="${d}" fill="none" stroke="var(--m-energy)" stroke-width="2.4" stroke-linejoin="round"/><circle cx="${p.at(-1)[0]}" cy="${p.at(-1)[1]}" r="4.5" fill="var(--m-energy)" stroke="var(--card)" stroke-width="2"/><text x="4" y="135">12 am</text><text x="154" y="135" text-anchor="middle">12 pm</text><text x="304" y="135" text-anchor="end">12 am</text><line class="cur" y1="12" y2="118" stroke="var(--fg)" stroke-width="1" visibility="hidden"/></svg>`}
function energyCard(k){const e=energy(k);if(!e)return'<div class="card"><h3>Energy level</h3><p class="mut" style="margin-top:3px">Needs about 2 days of wear first.</p></div>';const g=grade('energy',e.now),m=nextMove(k),c=recover(k),tot=Math.max(1,e.tr+e.st+e.base),L=[['Training',e.tr,'--load'],['Stress',e.st,'--g1'],['Being awake',e.base,'--mut']];
 return`<div class="card" id="encard" style="--k:${CO(g.c)}"><div class="hd"><h3>Energy level</h3><span class="pill">${g.w}</span></div><div class="sc"><b>${e.now}</b><span class="mut">at ${ck((e.at-start(k))/6e4)}${e.slept?`, from ${e.top} on waking`:''}</span></div>${energyChart(k,e)}
 <div class="use" role="img" aria-label="Used today: ${L.map(x=>x[0]+' '+x[1]).join(', ')}">${L.map(x=>x[1]?`<i style="flex:${x[1]};background:var(${x[2]})"></i>`:'').join('')}</div><div class="s4 three">${L.map(x=>`<span><i style="background:var(${x[2]})"></i><small>${x[0]}</small><b>−${x[1]}</b></span>`).join('')}</div>
 ${e.slept&&dawn(k).L.length?`<div class="st0"><b>You started at ${e.top}</b>${dawn(k).L.map(x=>`<span>${x.n} ${x.n==='Load'?ldScore(x.v):x.v}<b>${Math.round(x.off)?'−'+Math.round(x.off):'full'}</b></span>`).join('')}</div>`:''}<p style="margin-top:9px">${e.tr>=8?`Today’s training used ${e.tr} points, about ${Math.round(e.tr/tot*100)}% of what you’ve spent.`:'Training has barely touched your battery today.'}</p>
 <div class="mv" style="--k:${CO(m.c)}"><b>${m.t}</b><p>${m.d}</p>${c.med!=null?`<p class="mut">After your last ${c.n} hard days, your HRV was usually back to normal within ${c.med<1.5?'1 night':c.med>4?'more than 4 nights':Math.round(c.med)+' nights'}.</p>`:''}</div>
 <button class="cmpb lnk" data-more aria-expanded="false" style="padding:6px 0 0"><span class="mut">How this works</span>${ic('d')}</button><div class="more flat" hidden><p>Your morning level comes from readiness (half), sleep score (30%) and load (20%). Starting at 100 needs all three to be excellent. After that, time awake, stress and training drain it at the same rate every day.</p><p>In a review of recovery studies, heart rhythm took up to 24 hours to settle after easy work, 24–48 after threshold work and at least 48 after high-intensity work.</p><p>The points are this app’s own estimate and haven’t been tested against lab measures.</p>${src(['stan','full','trimp'])}</div></div>`}
SH.energy=()=>{page='body';draw();const e=$('encard');if(e)scrollTo(0,e.getBoundingClientRect().top+scrollY-70)};
