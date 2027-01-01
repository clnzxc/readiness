/* ---------- everything below is computed for one day k ---------- */
let D=null,C={},P={};                       // data, cache, profile/settings
const memo=(n,f)=>C[n]??=f();
const win=(o,k,a,b)=>{const r=[];for(let i=a;i<=b;i++){const v=o[add(k,-i)];if(v!=null)r.push(v)}return r};   // a..b days before k
const prof=()=>{const u=D?.user||{},g=(x,y)=>P[x]!=null&&P[x]!==''?P[x]:y;return{by:+g('by',u.by)||null,sex:g('sex',u.sex)||null,h:+g('h',u.h)||null,w:+g('w',u.w)||null,need:+g('need',u.need)||8,max:+P.max||null,zm:P.zm||'max'}};
const age=k=>{const p=prof(),u=D.user||{};if(!p.by)return null;const b=u.bd&&new Date(u.bd).getFullYear()===p.by?u.bd:new Date(p.by,6,1).getTime();return(start(k)-b)/315576e5};
const hrAt=ms=>{const i=Math.floor(ms/6e4)-D.t0;return i>=0&&i<D.hr.length?Math.max(0,D.hr.charCodeAt(i)-200):0};
const series=(s,e)=>{const r=[];for(let t=Math.floor(s/6e4)*6e4;t<e;t+=6e4)r.push(hrAt(t));return r};

/* zones: tenths of maximum heart rate (classic), or of heart-rate reserve (Karvonen) */
const zones=()=>memo('z',()=>{const k=latest||key(Date.now()),rest=Math.round(avg(win(D.rhr,k,0,27))||60),a=age(k),pred=a?208-.7*a:185,p=prof(),max=p.max||Math.round(pred);
 return{rest,max,m:p.zm,b:[.5,.6,.7,.8,.9].map(x=>Math.round(p.zm==='res'?rest+x*(max-rest):x*max)),src:p.max?'your setting':a?'208 − 0.7 × age':'a default'}});
const zi=(h,b)=>h<b[0]?0:h<b[1]?1:h<b[2]?2:h<b[3]?3:h<b[4]?4:5;
const zmin=(a,b)=>{const r=[0,0,0,0,0,0];a.forEach(h=>{if(h)r[zi(h,b)]++});return r};
const ZN=['Below zones','Recovery','Easy','Moderate','Hard','Maximum'];

/* What one session does for aerobic and anaerobic fitness, 0-5 each. Strict on purpose: every extra point takes twice the work.
   Aerobic: Banister's training impulse (TRIMP), a published formula. Each minute counts as x * 0.64 * e^(1.92x) for men and
   x * 0.86 * e^(1.67x) for women, where x is the share of heart-rate reserve, so harder minutes count much more. Up to 16 hard
   minutes earn extra, because Wen 2019 found the largest VO2max gains with 15 or more a session.
   Anaerobic: sharp climbs to a high heart rate, plus a small capped amount for time near maximum, because Tabata 1996 found
   steady work didn't change anaerobic capacity. The 0-5 cut-offs are this app's own. No journal publishes a table for them. */
const effect=w=>{const z=zones(),R=z.max-z.rest,h=w.h.map(x=>x?(x-z.rest)/R:null),ok=h.filter(x=>x!=null).length;if(R<=0||ok<8||ok<h.length*.6)return null;
 const s=prof().sex,k=s==='f'?[.86,1.67]:s==='m'?[.64,1.92]:[.75,1.8],hard=h.filter(x=>x>=.8).length,near=w.h.filter(x=>x>=.9*z.max).length;
 const T=h.reduce((a,x)=>a+(x==null?0:(x=clip(x,0,1),x*k[0]*Math.exp(k[1]*x))),0);   /* minutes with no reading add nothing */
 let big=0,small=0,peak=0;h.forEach((x,i)=>{if(x==null)return;if(peak){peak=Math.max(peak,x);if(x<=peak-.1)peak=0;else return}if(i<3||x<.75)return;const b=h.slice(Math.max(0,i-3),i).filter(v=>v!=null);if(b.length&&x-Math.min(...b)>=.12){Math.max(...h.slice(i,i+3).map(v=>v??0))>=.85?big++:small++;peak=x}});
 const f=(v,b)=>+Math.min(5,v<b?v/b:1+Math.log2(v/b)).toFixed(1);return{ae:f(T+1.5*Math.min(16,hard),25),an:f(Math.min(4,near*.3)+big*1.3+small*.6,3),T:Math.round(T),hard,near,surges:big+small}};
const EFW=v=>['Little','Light','Maintains','Builds','Big session','Extreme'][Math.floor(v)];
/* points so far, even on a day with few readings, and the average of the 14 days before */
const pts=k=>bandFrom()?bandSum(k):zpts(zmin(series(start(k),start(k,1)),zones().b))+(lifted(k)?.add||0);
const usual14=k=>{const b=[];for(let i=1;i<=14;i++){const v=load(add(k,-i));if(v!=null)b.push(v)}return b.length>=5?avg(b):null};
/* Load is the band's own workout load, added up for the day. A worn day with no recorded workout is 0. Days before the first
   recorded workout count as unknown. Lifting effort is kept apart, because the two scales can't be added.
   With no band load at all, Strap falls back to minutes x heart rate zone, plus lifting. */
const bandFrom=()=>memo('bf',()=>{const w=D.wk.filter(w=>w.x?.load>0);return w.length?key(Math.min(...w.map(x=>x.s))):null});
const bandSum=k=>memo('bs'+k,()=>D.wk.reduce((a,w)=>a+(key(w.s)===k?w.x?.load||0:0),0));
const load=k=>{const v=hrLoad(k);return v==null?null:bandFrom()?v:v+(lifted(k)?.add||0)};
const hrLoad=k=>memo('l'+k,()=>{const bf=bandFrom();if(bf){if(k<bf||k>key(D.last))return null;const s=bandSum(k);if(s||start(k)<D.t0*6e4)return s;return series(start(k),start(k,1)).filter(x=>x).length<360?null:0}
 const a=series(start(k),start(k,1)),n=a.filter(x=>x).length;if(n<360)return null;return zmin(a,zones().b).reduce((s,m,i)=>s+(i>1?m*i:0),0)});

/* recorded workouts plus sustained efforts, joined when they are really one session */
const cutAt=(l,a,b)=>(l||[]).some(t=>t>=a-6e4&&t<=b+6e4);
const nameOf=w=>{let b=null,o=0;(P.names||[]).forEach(n=>{if(!n.n)return;const v=Math.min(n.e,w.e)-Math.max(n.s,w.s);if(v>o&&v>=.5*Math.min(n.e-n.s,w.e-w.s)){o=v;b=n}});return b};
const acts=k=>memo('a'+k,()=>{const z=zones(),s0=start(k),e0=start(k,1),L=D.wk.filter(w=>w.s>=s0&&w.s<e0).map(w=>({s:w.s,e:w.e,ps:[w]}));
 const a=series(s0,e0),T=Math.round(.6*z.max),sl=[D.sleep[k],D.sleep[add(k,1)]].filter(Boolean),runs=[];let c=null;
 a.forEach((h,i)=>{if(h>=T){if(c&&i-c[1]<=5)c[1]=i;else{if(c)runs.push(c);c=[i,i]}}});if(c)runs.push(c);
 runs.forEach(([x,y])=>{if(y-x<4)return;const s=s0+x*6e4,e=s0+(y+1)*6e4;if(sl.some(w=>w.s<e&&w.e>s))return;const o=L.find(w=>w.ps[0]&&w.s<e&&w.e>s);if(!o)L.push({s,e,ps:[]});else if(e-o.e>6e5||o.s-s>6e5){o.s=Math.min(o.s,s);o.e=Math.max(o.e,e)}});
 L.sort((p,q)=>p.s-q.s);const G=[];for(const w of L){const g=G.at(-1);if(g){const gap=w.s-g.e,both=g.ps.length&&w.ps.length,lim=both?(g.ps.at(-1).k===w.ps[0].k?18e5:0):g.ps.length||w.ps.length?12e5:27e5;
   if(cutAt(P.joins,g.e,w.s)||(gap<=lim&&!cutAt(P.cuts,g.e,w.s))){if(gap>12e4)g.gaps.push([g.e,w.s]);g.e=Math.max(g.e,w.e);g.ps.push(...w.ps);g.n++;continue}}G.push({...w,gaps:[],n:1})}
 return G.map(g=>{const h=series(g.s,g.e),ok=h.filter(x=>x),r=g.ps,sum=f=>{const v=r.map(p=>p.x[f]).filter(x=>x);return v.length?v.reduce((p,q)=>p+q,0):null},zm=zmin(h,z.b),one=r.length===1&&g.n===1?r[0].x:{};
  const w={s:g.s,e:g.e,gaps:g.gaps,parts:g.n,auto:!r.length,hot:ok.filter(x=>x>=T).length,h,zm,n:ok.length,x:{dist:sum('dist'),kcal:sum('kcal'),load:sum('load'),te:r.length?Math.max(...r.map(p=>p.x.te||0)):null,an:r.some(p=>p.x.an!=null)?Math.max(...r.map(p=>p.x.an||0)):null,zt:one.zt,zm:one.zm},avg:one.avg||(ok.length?Math.round(avg(ok)):r[0]?.x.avg||null),max:Math.max(0,...r.map(p=>p.x.max||0),...ok)||null};
  w.pause=g.gaps.reduce((p,q)=>p+q[1]-q[0],0)/6e4;w.rec=recov(w,z);const nm=nameOf(w);w.named=!!nm;w.name=nm?nm.n:r.length?r[0].nm||KIND[r[0].k]||'Workout':'Unnamed activity';return w}).filter(w=>!w.auto||w.hot>=15)});
/* biggest one-minute fall from a hard minute, in or just after the session */
const recov=(w,z)=>{const h=series(w.s,w.e+3*6e4);let b=null;for(let i=0;i<h.length-1;i++)if(h[i]>=z.b[2]&&h[i+1]){const d=h[i]-h[i+1];if(b==null||d>b)b=d}return b>0?b:null};

/* sleep */
const asleep=s=>s.none?(s.e-s.s)/6e4*.9:s.deep+s.light+s.rem;
const rmin=(ms,k)=>(ms-start(k))/6e4, mid=s=>rmin((s.s+s.e)/2,key(s.e));
const Phi=z=>{const t=1/(1+.2316419*Math.abs(z)),p=.3989423*Math.exp(-z*z/2)*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p};
const interp=(x,T)=>{if(x<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(x<=T[i][0]){const[a,b]=T[i-1],[c,d]=T[i];return b+(d-b)*(x-a)/(c-a)}return T.at(-1)[1]};
/* Boulos 2019 pooled averages at the middle of each age group: efficiency %, deep %, REM % */
const BOUL={eff:[[26,89],[42,85.4],[57,83.2],[72,77.5]],deep:[[26,21.4],[42,20.4],[57,18.1],[72,19.9]],rem:[[26,19.8],[42,19.3],[57,18.7],[72,17.7]]};
/* Windred 2024, regularity index at each percentile of UK Biobank */
const SRIP=[[2.46,0],[71.65,20],[73.8,25],[78.56,40],[81,50],[83.16,60],[86.3,75],[87.31,80],[98.53,100]];
const awakeMap=k=>memo('w'+k,()=>{const s=D.sleep[k],n=D.sleep[add(k,1)];if(!s)return null;const a=new Uint8Array(1440),t0=start(k);[s,n].forEach(x=>{if(!x)return;const f=(p,q,v)=>{for(let i=Math.max(0,Math.round((p-t0)/6e4));i<Math.min(1440,(q-t0)/6e4);i++)a[i]=v};f(x.s,x.e,1);x.st.forEach(([p,q,t])=>t==='awake'&&f(x.s+p*6e4,x.s+q*6e4,0))});return a});
const sri=(k,n)=>memo('i'+k+n,()=>{let same=0,tot=0;const lim=D.sleep[k]?.e||0;for(let i=1;i<=n;i++){const a=awakeMap(add(k,-i)),b=awakeMap(add(k,-i+1));if(!a||!b||!D.sleep[add(k,-i+1)]||(i>1&&!D.sleep[add(k,-i+2)]))continue;const m=i===1?Math.min(1440,Math.round(rmin(lim,k))):1440;for(let j=0;j<m;j++){same+=a[j]===b[j];tot++}}return tot>=1440*4?-100+200*same/tot:null});
/* ---------- sleep score ----------
   Last night: points for time asleep, less points for time awake.
   7 nights: half the average nightly score, a quarter sleep debt, a quarter regularity.
   7 hours comes from the adult sleep guideline (Watson 2015). Every other number here is this app's own choice. */
const r1=v=>Number(v.toFixed(1));
const durPts=h=>h>=7&&h<=8.5?100:h>8.5?100-(h-8.5)*8:h>=6?100-(7-h)*12:88-(6-h)*20;
/* a night with no stages has no awake time to go on, so nothing comes off */
const awakeOff=s=>s.none||s.awake<=30?0:s.awake<=60?10:20;
const nightPts=s=>{const h=asleep(s)/60,d=durPts(h),off=awakeOff(s);return{h,d:r1(d),off,x:r1(clip(d-off,0,100))}};
/* the same score if nap minutes are added to the night. Mollicone 2008: over 10 days, alertness followed total sleep time per 24 hours,
   however it was split. Used for sleep debt and earlier nights in readiness, never for last night's own score */
const withNap=(s,m=s.nap||0)=>r1(clip(Math.max(durPts(asleep(s)/60),durPts((asleep(s)+m)/60))-awakeOff(s),0,100));
const sleepScore=k=>memo('s'+k,()=>{const s=D.sleep[k];if(!s)return null;const n=nightPts(s),v=Math.round(n.x);return{...n,v,all:Math.round(withNap(s)),t:asleep(s),tn:asleep(s)+(s.nap||0),word:grade('sleep',v).w}});
/* hours after noon, so 11 pm and 12:30 am sit 1.5 hours apart */
const fromNoon=t=>{const d=new Date(t);return(d.getHours()+d.getMinutes()/60+12)%24};
const psd=a=>{const m=avg(a);return Math.sqrt(avg(a.map(x=>(x-m)**2)))};
const sleepWeek=k=>memo('sw'+k,()=>{const N=win(D.sleep,k,0,6),n=N.length;if(n<3)return{n};const P=N.map(nightPts),mean=avg(P.map(p=>p.x)),H=P.map(p=>p.h),debt=N.reduce((a,s)=>a+Math.max(0,7-(asleep(s)+(s.nap||0))/60),0),paid=H.reduce((a,h)=>a+Math.max(0,7-h),0)-debt,ds=Math.max(0,100-debt*(7/n)*12),vl=psd(H),vb=psd(N.map(s=>fromNoon(s.s))),rg=Math.max(0,100-(15*vl+15*vb)),x=r1(.5*mean+.25*ds+.25*rg);
 return{n,x,v:Math.round(x),mean,debt,paid,ds,vl,vb,rg}});
const nightsIn=(k,n)=>win(D.sleep,k,0,n-1);
const habit=(k,n=14)=>memo('h'+k+n,()=>{const N=nightsIn(k,n);if(N.length<3)return null;return{bed:med(N.map(s=>rmin(s.s,key(s.e)))),wake:med(N.map(s=>rmin(s.e,key(s.e)))),len:med(N.map(asleep)),mids:N.map(mid),n:N.length}});
/* when you should sleep: your usual wake time, minus your target, allowing for time awake in bed */
const target=k=>memo('t'+k,()=>{const h=habit(k);if(!h)return null;const len=prof().need*60,ef=clip(med(nightsIn(k,14).filter(s=>!s.none).map(s=>asleep(s)/((s.e-s.s)/6e4)))||.93,.85,.97);const wake=Math.round(h.wake/5)*5;return{len,wake,bed:Math.round((wake-len/ef)/5)*5}});

/* one metric against its own earlier 28 days */
const rel=(o,k,fl,f=x=>x)=>{if(o[k]==null)return null;let b=win(o,k,7,34).map(f),w=win(o,k,0,6).map(f),early=false;if(b.length<7){b=win(o,k,1,28).map(f);early=true}if(b.length<5)return{now:o[k],n:b.length};
 const m=avg(b),s=Math.max(sd(b),fl);return{now:o[k],m,s,z1:(f(o[k])-m)/s,z7:early||w.length<4?null:(avg(w)-m)/s,wk:avg(w),n:b.length}};
const blend=r=>r.z7==null?r.z1:.6*r.z7*1.5+.4*r.z1;

const hrvInfo=k=>memo('v'+k,()=>{const r=rel(D.hrv,k,.06,Math.log);if(!r)return null;const w=win(D.hrv,k,0,27);return{...r,avg:avg(w),lo:Math.min(...w),hi:Math.max(...w),nights:w.length,wkms:r.wk!=null?Math.exp(r.wk):null,line:r.m!=null?Math.exp(r.m-.5*r.s):null,x:D.hvn[k],score:r.m==null?null:Math.round(clip(72+22*r.z1,3,100)),band:r.m==null?null:[Math.exp(r.m-.5*r.s),Math.exp(r.m+.5*r.s)]}});

const health=k=>memo('f'+k,()=>{const f=[],hv=hrvInfo(k),h=rel(D.rhr,k,1.5),t=rel(D.temp,k,.2),b=rel(D.resp,k,.4),o=rel(D.spo,k,.7),L=[];
 const row=(n,v,u,r,dp,bad,why)=>{if(v==null)return;L.push({n,v:v.toFixed(dp)+u,d:r?.m!=null?v-r.m:null,dp,bad:!!bad});if(bad)f.push(why)};
 row('Resting heart rate',D.rhr[k],' bpm',h,0,h?.m!=null&&(h.now-h.m>=5||h.z1>=2),'resting heart rate is up '+Math.round(h?.now-h?.m)+' bpm');
 row('Breathing rate',D.resp[k],' /min',b,1,b?.m!=null&&(b.now-b.m>=1.5||(b.z1>=2.5&&b.now-b.m>=1)),'breathing is faster by '+(b?.now-b?.m).toFixed(1)+' a minute');
 row('Skin temperature',D.temp[k],' °C',t,1,t?.m!=null&&t.now-t.m>=.5&&t.z1>=1.5,'skin temperature is up '+(t?.now-t?.m).toFixed(1)+' °C');
 row('Overnight SpO₂',D.spo[k],' %',o,0,o?.m!=null&&(o.now-o.m<=-2||o.now<92),'blood oxygen is lower than usual');
 if(hv)L.unshift({n:'HRV',v:Math.round(hv.now)+' ms',d:hv.m!=null?Math.round(hv.now)-Math.round(hv.avg):null,dp:0,bad:hv.z1<=-1.5});if(hv?.z1<=-1.5)f.push('HRV is well below your normal');
 const lowO=win(D.spo,k,0,6).filter(x=>x<92).length,hiR=win(D.rhr,k,0,6),notes=[];
 if(lowO>=3)notes.push('Your overnight blood oxygen averaged under 92% on '+lowO+' of the last 7 nights. Bands often read low, but mention it to a GP, sooner if you snore heavily or wake up tired.');
 if(hiR.length>=5&&avg(hiR)>=100)notes.push('Your resting heart rate has averaged 100 bpm or more this week. See a GP.');
 const known=L.filter(x=>x.d!=null).length;return{f,L,notes,known}});

/* five colours: 0 red, 1 orange, 2 amber, 3 yellow, 4 green. The words describe a number. They never say what to do: that's js/coach.js */
const GR={energy:[[25,45,65,80],['Empty','Low','Okay','Good','Full']],ready:[[60,80],['Low','Moderate','Optimal'],[0,2,4]],sleep:[[50,70,85],['Poor','Fair','Good','Optimal'],[0,2,3,4]],hrv:[[30,45,57,67],['Very low','Low','A bit low','Near normal','Normal or better']],sym:[[15,35],['Low','Moderate','High'],[4,2,0]],load:[[50,80,130,150],['Far below','Below usual','Usual','Above usual','Far above'],[2,3,4,1,0]]};
const grade=(t,v)=>{const g=GR[t],i=g[0].filter(x=>v>=x).length;return{i,c:g[2]?g[2][i]:i,w:g[1][i]}};

/* Foster 1998: monotony = average daily load / how much it varies (SD), strain = the week's load x monotony. Seven days ending on k.
   There is no published safe line. Foster compared athletes with their own past weeks, so this does too */
const strain=k=>memo('sn'+k,()=>{const v=[];for(let i=0;i<7;i++){const x=load(add(k,-i));if(x==null)return null;v.push(x)}const t=v.reduce((a,x)=>a+x,0),s=psd(v);return t&&s?{t:Math.round(t),m:avg(v)/s,s:Math.round(t*avg(v)/s)}:{t:Math.round(t),m:null,s:null}});
/* load: recent days against your usual, both as exponentially weighted averages, so yesterday counts more than last week.
   Murray 2017 found this picked up injury risk better than plain averages. Decay is 2/(7+1) and 2/(28+1).
   Days without enough readings are skipped. Each average starts from the first week, not one day, so one big day can't set the level */
const EWA=2/8,EWC=2/29;
const wkLoad=e=>{const L=[];let a=0,c=0;for(let i=119;i>=0;i--){const v=(liftOld()?load:hrLoad)(add(e,-i));if(v==null)continue;L.push(v);if(i<7)a++;if(i<28)c++}if(a<4||c<14)return{n:c};
 let A=avg(L.slice(0,7)),U=A;L.forEach(v=>{A=v*EWA+A*(1-EWA);U=v*EWC+U*(1-EWC)});A*=7;U=Math.max(U*7,100);return{A,U,r:A/U,n:c}};
const loadInfo=k=>memo('L'+k,()=>{const y=wkLoad(add(k,-1)),t=load(k)!=null?wkLoad(k):{},b=(t.r||0)>(y.r||0)?t:y;if(b.r==null)return{need:Math.max(1,14-Math.max(y.n||0,t.n||0))};
 let hard=null;for(let i=0;i<90;i++){const e=add(k,-i),z=zmin(series(start(e),start(e,1)),zones().b);if(z[4]+z[5]>=8){hard=i;break}}
 return{p:Math.round(b.r*100),ry:y.r,A:b.A,U:b.U,n:b.n,hard}});
/* ---------- readiness ----------
   The owner's Athlete Readiness Index, version 3: body, sleep, load and stress, each 0-100, multiplied together as a weighted geometric mean,
   so one poor part pulls the score down more than it would in a plain average. Usual is 70 and each SD is worth 15.
   Sleep and stress look back 3 days at 50, 30 and 20%. Weights start fixed and can be learned from "How do you feel?" (see learnW).
   Weights, scales and cut-offs are the index's own. No study tested them. */
const RW4={ans:.35,sleep:.25,load:.25,stress:.15},LB=[.5,.3,.2],zSub=z=>clip(70+15*z,5,100);
/* the latest day must be there. A missing earlier day is left out and the others count for more */
const back3=f=>{const a=LB.map((w,i)=>[w,f(i)]).filter(x=>x[1]!=null);if(f(0)==null)return null;return a.reduce((s,[w,v])=>s+w*v,0)/a.reduce((s,[w])=>s+w,0)};
const zOf=(now,b,fl)=>now==null||b.length<5?null:(now-avg(b))/Math.max(sd(b),fl);
const loadSub=x=>clip(x>1.3?77.5-(x-1.3)*120:x<.8?77.5-(.8-x)*80:85-Math.abs(x-1.05)*30,5,100);
const rparts=k=>memo('q'+k,()=>{const hv=hrvInfo(k),sl=sleepScore(k),y=add(k,-1),parts=[],B=win(D.hrv,k,1,28),Rb=win(D.rhr,k,1,28),zh=zOf(D.hrv[k]&&Math.log(D.hrv[k]),B.map(Math.log),.06),zr0=zOf(D.rhr[k],Rb,1.5),zr=zr0==null?null:-zr0;
 const za=zh==null?zr:zr==null?zh:.6*zh+.4*zr;
 if(za!=null)parts.push({n:zh==null?'Resting heart rate':zr==null?'HRV':'HRV and resting heart rate',v:zSub(za),id:'ans',k:'--hrv',d:[zh!=null&&`HRV ${Math.round(D.hrv[k])} ms, usually ${Math.round(Math.exp(avg(B.map(Math.log))))}.`,zr!=null&&`Resting heart rate ${Math.round(D.rhr[k])} bpm, usually ${Math.round(avg(Rb))}.`].filter(Boolean).join(' ')});
 if(sl){const N=i=>sleepScore(add(k,-i)),sv=i=>i?N(i)?.all:N(i)?.v,s3=back3(sv),debt=back3(i=>N(i)?Math.max(0,420-(i?N(i).tn:N(i).t)):null),pen=debt>60?(debt-60)*.15:0;
  parts.push({n:'Sleep, last 3 nights',v:clip(s3-pen,5,100),id:'sleep',k:'--sleep',d:`Sleep scores ${[0,1,2].map(sv).filter(x=>x!=null).join(', ')}, newest first. Last night counts half.${[1,2].some(i=>N(i)?.all>N(i)?.v)?' Earlier nights include naps.':''}${pen>=.5?` Less ${Math.round(pen)} for being over an hour short of 7 hours a night.`:''}`})}
 const li=loadInfo(k),x=li.ry;if(x!=null)parts.push({n:'Load',v:loadSub(x),id:'load',k:'--load',d:`Up to yesterday, recent training was ${Math.round(x*100)}% of your usual. Best is near 105%.`});
 const st=stressDay(y),sb=[];for(let i=2;i<=29;i++){const q=stressDay(add(k,-i));if(q)sb.push(q.v)}const s3=back3(i=>stressDay(add(y,-i))?.v),zs=zOf(s3,sb,2);
 if(zs!=null)parts.push({n:'Stress, last 3 days',v:zSub(-zs),id:'stress',k:'--mid',d:`Up to yesterday, about ${Math.round(s3)} of 100, usually ${Math.round(avg(sb))}. Yesterday counts half.`});
 return{hv,x,y,zh,za,parts}});
const ready=k=>memo('r'+k,()=>{const{hv,x,y,zh,za,parts:P0}=rparts(k),RW=learnW().w,parts=P0.map(p=>({...p,w:RW[p.id]}));
 /* how yesterday compared with your own days, for the chip on Today */
 const L=load(y),b=[];for(let i=2;i<=29;i++){const v=load(add(k,-i));if(v!=null)b.push(v)}const lz=L!=null&&b.length>=7?(L-avg(b))/Math.max(sd(b),25):null;
 if(!(zh!=null||parts.length>=3))return{need:Math.max(0,5-(hv?.n||0)),nights:hv?.n||0,parts};
 /* a missing part is left out and the others count for more */
 const W=parts.reduce((a,p)=>a+p.w,0);let v=Math.exp(parts.reduce((a,p)=>a+p.w*Math.log(p.v),0)/W);parts.forEach(p=>{p.v=Math.round(p.v);p.w/=W});
 const caps=[],cap=(m,t)=>{if(v>m){v=m;caps.push(t)}},H=health(k);
 if(H.f.length>=3)cap(35,'Three or more body signals are out of range.');else if(H.f.length===2)cap(55,'Two body signals are out of range.');
 if(x>=1.5)cap(59,'Your recent load is 150% or more of your usual.');else if(x>1.3)cap(79,'Your recent load is over 130% of your usual.');
 if(za<=-1.5)cap(59,'HRV and resting heart rate are far from your usual.');else if(za<-.5)cap(79,'HRV and resting heart rate are a little off your usual.');
 v=Math.round(v);return{v,parts,caps,lz,za,early:hv?.z7==null}});

/* ---------- weights learned from "How do you feel?" ----------
   Ridge regression from the four parts to your own 1-10 answers, as in the owner's version 3, with four repairs:
   - both sides are centred first. Without that the fit mostly described the average answer, and in made-up diaries found the right part only a third of the time
   - a part that points the wrong way (worse sleep, better day) gets the smallest weight, where the original flipped its sign and counted it in full
   - it waits for 30 answered days, as the original's notes say (its code used 14)
   - learned weights are only used if they fit your answers better than 99% of 400 shuffles of those answers. Otherwise the starting weights stay.
   30 days, 180 days and 99% are this app's own. Answers from before version 22 count as 2, 5 and 8 */
const FEEL0={bad:2,ok:5,good:8},feelN=v=>typeof v==='number'?v:FEEL0[v]??null,LID=['ans','sleep','load','stress'],LMIN=30;
const ridge=(A,B)=>{const M=A.map((r,i)=>[...r,...B[i]]),n=A.length;for(let i=0;i<n;i++){let q=i;for(let r=i+1;r<n;r++)if(Math.abs(M[r][i])>Math.abs(M[q][i]))q=r;[M[i],M[q]]=[M[q],M[i]];const d=M[i][i];M[i]=M[i].map(x=>x/d);for(let r=0;r<n;r++)if(r!==i){const f=M[r][i];M[r]=M[r].map((x,c)=>x-f*M[i][c])}}return M.map(r=>r.slice(n))};
const fitW=(X,Y)=>{const n=Y.length,cs=a=>{const m=avg(a),s=sd(a)||1;return a.map(v=>(v-m)/s)},Z=[0,1,2,3].map(j=>cs(X.map(r=>r[j]))),y=cs(Y),
 inv=ridge([0,1,2,3].map(i=>[0,1,2,3].map(j=>Z[i].reduce((a,v,q)=>a+v*Z[j][q],0)+(i===j?.5:0))),[0,1,2,3].map(i=>[0,1,2,3].map(j=>+(i===j))));
 const go=y=>{const c=Z.map(z=>z.reduce((a,v,q)=>a+v*y[q],0)),b=inv.map(r=>Math.max(0,r.reduce((a,v,q)=>a+v*c[q],0)));let xy=0,xx=0;for(let q=0;q<n;q++){const p=b[0]*Z[0][q]+b[1]*Z[1][q]+b[2]*Z[2][q]+b[3]*Z[3][q];xy+=p*y[q];xx+=p*p}return{b,r:xx?xy/Math.sqrt(xx*n):0}};
 const T=go(y);let s=11,hit=0;const u=[...y];for(let t=0;t<400;t++){for(let i=n-1;i>0;i--){s=s*16807%2147483647;const j=s%(i+1);[u[i],u[j]]=[u[j],u[i]]}if(go(u).r>=T.r)hit++}
 const f=T.b.map(v=>Math.max(v,.05)),S=f.reduce((a,v)=>a+v,0);return{w:f.map(v=>v/S),r:T.r,p:(hit+1)/401}};
const learnW=()=>memo('LW',()=>{const X=[],Y=[];Object.keys(P.feel||{}).sort().slice(-180).forEach(k=>{const f=feelN(P.feel[k]);if(f==null)return;const q=rparts(k).parts;if(q.length<4)return;X.push(LID.map(i=>q.find(p=>p.id===i).v));Y.push(f)});
 const n=Y.length;if(n<LMIN||new Set(Y).size<2)return{w:RW4,n};const F=fitW(X,Y);return F.p<=.01?{w:Object.fromEntries(LID.map((i,j)=>[i,F.w[j]])),n,on:1}:{w:RW4,n,tried:1}});

/* skimmable insights: v = headline, l = label, g = tagline, d = detail on tap */
function chips(k){const r=ready(k),hv=hrvInfo(k),h=rel(D.rhr,k,1.5),s=sleepScore(k),o=[];
 if(s)o.push([`Slept ${hm(s.t)}`,s.t>=420?1:s.t>=360?0:-1]);
 if(hv?.m!=null){const x=hv.z7??hv.z1;o.push([(hv.z7==null?'HRV ':'7-night HRV ')+(x<-.5?'low':x>.5?'high':'normal'),x<-.5?-1:1])}
 if(h?.m!=null){const d=Math.round(h.now-h.m);o.push([Math.abs(d)<2?'Resting HR normal':`Resting HR ${d>0?'+':'−'}${Math.abs(d)}`,d>=5?-1:d>=2?0:1])}
 if(r.lz!=null)o.push([r.lz>1?'Big day yesterday':r.lz<-.6?'Light day yesterday':'Usual load yesterday',r.lz>1?0:1]);return o}
/* sleep: one published guideline, one athlete study, and arithmetic from your own nights */
const sleepGuide=k=>{const g=target(k),o=[{l:'Sleep 7 hours or more',v:'7h +',g:'Every night, for adults',d:'Two sleep societies agreed on this for healthy adults.',r:['wats']},{l:'Longer nights for athletes',v:'10h',g:'Time in bed, in one study',d:'College basketball players who aimed for 10 hours in bed sprinted faster. It had no comparison group.',r:['mah']}];
 if(g)o.unshift({l:'In bed by',v:ck(g.bed),g:`For ${hm(g.len)} asleep and your usual ${ck(g.wake)} start`,d:'This is a sum from your sleep target and your own nights, not a study. Change the target in Your details.',r:[]});return o};

/* body age: published risk figures turned into years (risk roughly doubles every 8 years) */
const YR=x=>Math.log(x)/.0866;
const N={vo2:{m:[[25,54],[35,49],[45,47],[55,42],[65,39],[75,34]],f:[[25,43],[35,40],[45,38],[55,34],[65,31],[75,27]]},hrv:{m:[[25,52],[35,45],[45,40],[55,37],[65,36]],f:[[25,46],[35,41],[45,35],[55,33],[65,32]]}};
const norm=(t,a,sex)=>sex==='o'?(interp(a,N[t].m)+interp(a,N[t].f))/2:interp(a,N[t][sex]);
const bodyAge=k=>memo('g'+k,()=>{const p=prof(),a=age(k);if(!a||!p.sex||!p.h||!p.w)return{ask:1};if(a<18)return{young:1};
 const R=win(D.rhr,k,0,27),V=win(D.hrv,k,0,27),S=win(D.sleep,k,0,27);if(R.length<7||V.length<7)return{few:Math.min(R.length,V.length)};
 const rhr=avg(R),hrv=Math.exp(avg(V.map(Math.log))),bmi=p.w/(p.h/100)**2;let ss=[];for(let i=0;i<28;i++)ss.push(...acts(add(k,-i)).filter(w=>w.e-w.s>=6e5));
 const z=zones(),per=ss.length/4,hard=ss.filter(w=>w.zm[4]+w.zm[5]>=8).length/4,dur=avg(ss.map(w=>(w.e-w.s)/6e4))||0;
 /* Nes scoring, blended between its steps so one extra session can't make body age jump. Top marks need about half your sessions to be hard */
 const fr=interp(per,[[0,0],[1,1],[2.5,2],[5,3]]),zs=ss.length?ss.filter(w=>w.avg>=z.b[1]).length/ss.length:0,hs=ss.length?hard*4/ss.length:0,pa=(5*clip(zs/.5,0,1)+5*clip(hs/.5,0,1))*clip(per/.75,0,1)+fr+interp(dur,[[15,1],[30,1.5]]);
 const nes={m:92.05-.327*a-.933*bmi-.167*rhr+.257*pa,f:70.77-.244*a-.749*bmi-.107*rhr+.213*pa};let see=p.sex==='f'?5.14:5.7;   /* published standard error, Nes 2011 */
 let vo=p.sex==='o'?(nes.m+nes.f)/2:nes[p.sex],src='estimated from resting heart rate, activity, height and weight';
 const bv=D.wk.filter(w=>w.x.vo2>=15&&w.x.vo2<=90&&w.s<start(k,1)&&w.s>start(k,-60)).map(w=>w.x.vo2);if(bv.length){vo=med(bv.slice(-5));src='from your band’s recent workouts';see=4.6}
 if(P.vo2>=15&&P.vo2t&&start(k,1)>P.vo2t-30*DAY&&start(k)-P.vo2t<365*DAY){vo=P.vo2;src='from your lab test';see=2.2}
 const ref=norm('vo2',a,p.sex),hr=norm('hrv',a,p.sex),out=[],ad=(n,y,d,t)=>out.push({n,y,d,t});
 ad('Fitness (VO₂max)',-clip((vo-ref)/3.5,-4,4)*YR(1/.86),`${vo.toFixed(0)} ml/kg/min, ${src}. Average for your age: ${ref.toFixed(0)}.`,'This is the part training changes. Your week on Today has the plan.');
 ad('HRV',-clip(Math.log(hrv/hr)/.45*1.5,-3,3),`${hrv.toFixed(0)} ms over 28 nights. Typical overnight figure for your age: ${hr.toFixed(0)} ms.`,'Regular sleep, less alcohol and steady easy training tend to lift HRV over months.');
 ad('Resting heart rate',clip((rhr-65)/10*YR(1.09)/2,-1.5,1.5),`${rhr.toFixed(0)} bpm. Counted at half weight because fitness already includes it.`,'More easy aerobic time brings this down.');
 const rc=[];for(let i=0;i<42;i++)acts(add(k,-i)).forEach(w=>w.rec&&rc.push(w.rec));if(rc.length>=2){const m=med(rc);ad('Recovery after hard efforts',-clip((m-25)/10*YR(1.09),-2,2),`Heart rate falls about ${Math.round(m)} bpm in a minute (${rc.length} sessions). Estimated from one reading a minute.`,'Interval training improves how fast your heart rate settles.')}
 if(S.length>=7){const t=avg(S.map(s=>asleep(s)+(s.nap||0))),v=sd(S.map(mid));ad('Sleep length',t<420?clip((420-t)/60,0,1.5)*YR(1.06):0,`${hm(t)} a night. Under 7 hours adds years here.`,'Move bedtime earlier in 15-minute steps.');const Q=sri(k,28);if(Q!=null){const q=interp(Q,SRIP);ad('Sleep regularity',YR(interp(q,[[10,1],[30,.8],[50,.75],[70,.72],[90,.7]])/.75),`Regularity index ${Math.round(Q)}. More regular than ${Math.round(q)}% of UK Biobank.`,'Fix your wake time first, weekends included.')}}
 const y=out.reduce((s,x)=>s+x.y,0),T=N.vo2;let fa=20;for(let q=20;q<=85;q+=.5){const e=q<=75?norm('vo2',q,p.sex):norm('vo2',75,p.sex)-(q-75)*.5;if(e>=vo)fa=q}
 /* 1 SD: error in the fitness estimate, plus smaller allowances for HRV, recovery and the study slopes (this app's own) */
 const s=Math.sqrt((see/3.5*YR(1/.86))**2+.33**2+(rc.length>=2?(8/Math.sqrt(rc.length)/10*YR(1.09))**2:0)+out.reduce((q,x)=>q+(x.y*.15)**2,0));
 return{age:a,v:Math.max(18,a+clip(y,-15,15)),out,vo,fa,see,s,src,rc:rc.length}});

/* one body-age point per day, and the pace it is changing at */
const ageTrend=()=>memo('T',()=>{const ks=Object.keys(D.rhr).sort();if(!ks.length)return[];const o=[];for(let k=ks[0];k<=latest;k=add(k,1)){const g=bodyAge(k);if(g.v&&win(D.rhr,k,0,27).length>=14)o.push({k,v:g.v,a:g.age})}return o});
const pace=p=>{if(p.length<14)return null;const x=p.map(q=>start(q.k)/315576e5),y=p.map(q=>q.v),a=avg(x),b=avg(y);let n=0,d=0;x.forEach((v,i)=>{n+=(v-a)*(y[i]-b);d+=(v-a)**2});return{r:n/d,days:Math.round((x.at(-1)-x[0])*365.25)+1}};
