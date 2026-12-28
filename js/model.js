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
 const T=h.reduce((a,x)=>a+(x==null?0:(x=clip(x,0,1),x*k[0]*Math.exp(k[1]*x))),0)*h.length/ok;
 let big=0,small=0,peak=0;h.forEach((x,i)=>{if(x==null)return;if(peak){peak=Math.max(peak,x);if(x<=peak-.1)peak=0;else return}if(i<3||x<.75)return;const b=h.slice(Math.max(0,i-3),i).filter(v=>v!=null);if(b.length&&x-Math.min(...b)>=.12){Math.max(...h.slice(i,i+3).map(v=>v??0))>=.85?big++:small++;peak=x}});
 const f=(v,b)=>+Math.min(5,v<b?v/b:1+Math.log2(v/b)).toFixed(1);return{ae:f(T+1.5*Math.min(16,hard),25),an:f(Math.min(4,near*.3)+big*1.3+small*.6,3),T:Math.round(T),hard,near,surges:big+small}};
const EFW=v=>['Little','Light','Maintains','Builds','Big session','Extreme'][Math.floor(v)];
/* points so far, even on a day with few readings, and the average of the 14 days before */
const pts=k=>zpts(zmin(series(start(k),start(k,1)),zones().b))+(lifted(k)?.add||0);
const usual14=k=>{const b=[];for(let i=1;i<=14;i++){const v=load(add(k,-i));if(v!=null)b.push(v)}return b.length>=5?avg(b):null};
const load=k=>{const v=hrLoad(k);return v==null?null:v+(lifted(k)?.add||0)};
const hrLoad=k=>memo('l'+k,()=>{const a=series(start(k),start(k,1)),n=a.filter(x=>x).length;if(n<360)return null;return zmin(a,zones().b).reduce((s,m,i)=>s+(i>1?m*i:0),0)});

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
  const w={s:g.s,e:g.e,gaps:g.gaps,parts:g.n,auto:!r.length,hot:ok.filter(x=>x>=T).length,h,zm,n:ok.length,x:{dist:sum('dist'),kcal:sum('kcal'),load:sum('load'),te:r.length?Math.max(...r.map(p=>p.x.te||0)):null,zt:one.zt,zm:one.zm},avg:one.avg||(ok.length?Math.round(avg(ok)):r[0]?.x.avg||null),max:Math.max(0,...r.map(p=>p.x.max||0),...ok)||null};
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
const sleepScore=k=>memo('s'+k,()=>{const s=D.sleep[k];if(!s)return null;const a=age(k)||40,t=asleep(s)+(s.nap||0),h=t/60,parts=[];
 const add1=(id,n,p,w,val,g,d,r)=>parts.push({id,n,p:Math.round(clip(p,1,99)),w,val,g,d,r});
 let p=Phi((Math.min(h,8)-6.77)/1)*100;const longer=Math.round(clip(Phi((h-6.77)/1)*100,1,99));if(h>9)p-=(h-9)*25;
 add1('dur','Time asleep',p,.5,hm(t),`Longer than ${longer}% of adults`,`UK Biobank measured 60,977 adults with wrist trackers. They averaged 6h 46m. Points stop rising at 8 hours and fall after 9, because the biggest pooled study (1.38 million people) linked both short and long sleep to higher mortality.`,['wind','capp']);
 const S=sri(k,7);if(S!=null){const q=interp(S,SRIP);add1('reg','Regular hours',q,.2,Math.round(S)+' / 100',`More regular than ${Math.round(q)}%`,`This is the Sleep Regularity Index: how often you’re in the same state, asleep or awake, at the same time on back-to-back days. The UK Biobank middle value is 81.`,['wind'])}
 if(!s.none){const aw=Math.min(s.awake*2,s.awake+60),e=(asleep(s)/(asleep(s)+aw))*100,sl=asleep(s),pc=x=>x/sl*100,ref=x=>interp(a,BOUL[x]);
  add1('eff','Staying asleep',Phi((e-ref('eff'))/8)*100,.08,Math.round(e)+'%',`Average for your age is ${Math.round(ref('eff'))}%`,`Bands miss about half of your time awake, so awake time is doubled here. The average comes from 5,273 healthy adults. The spread is my assumption, so this part counts least.`,['boul','chin']);
  add1('deep','Deep sleep',Phi((pc(s.deep)-ref('deep'))/8.5)*100,.11,Math.round(pc(s.deep))+'%',`Average for your age is ${Math.round(ref('deep'))}%`,`Share of time asleep, against pooled lab results from 5,273 healthy adults. The spread comes from a study of older men. Older studies agree that deep sleep falls about 2 points per decade.`,['boul','fung','ohay']);
  add1('rem','REM sleep',Phi((pc(s.rem)-ref('rem'))/6.2)*100,.11,Math.round(pc(s.rem))+'%',`Average for your age is ${Math.round(ref('rem'))}%`,`Share of time asleep, against pooled lab results from 5,273 healthy adults. The spread comes from a study of older men.`,['boul','fung'])}
 const v=Math.round(parts.reduce((x,q)=>x+q.p*q.w,0)/parts.reduce((x,q)=>x+q.w,0));return{v,parts,t,word:grade('sleep',v).w}});
const nightsIn=(k,n)=>win(D.sleep,k,0,n-1);
const habit=(k,n=14)=>memo('h'+k+n,()=>{const N=nightsIn(k,n);if(N.length<3)return null;return{bed:med(N.map(s=>rmin(s.s,key(s.e)))),wake:med(N.map(s=>rmin(s.e,key(s.e)))),len:med(N.map(asleep)),mids:N.map(mid),n:N.length}});
/* when you should sleep: your usual wake time, minus your target, allowing for time awake in bed */
const target=k=>memo('t'+k,()=>{const h=habit(k);if(!h)return null;const len=prof().need*60,ef=clip(med(nightsIn(k,14).filter(s=>!s.none).map(s=>asleep(s)/((s.e-s.s)/6e4)))||.93,.85,.97);const wake=Math.round(h.wake/5)*5;return{len,wake,bed:Math.round((wake-len/ef)/5)*5}});

/* one metric against its own earlier 28 days */
const rel=(o,k,fl,f=x=>x)=>{if(o[k]==null)return null;let b=win(o,k,7,34).map(f),w=win(o,k,0,6).map(f),early=false;if(b.length<7){b=win(o,k,1,28).map(f);early=true}if(b.length<5)return{now:o[k],n:b.length};
 const m=avg(b),s=Math.max(sd(b),fl);return{now:o[k],m,s,z1:(f(o[k])-m)/s,z7:early||w.length<4?null:(avg(w)-m)/s,wk:avg(w),n:b.length}};
const blend=r=>r.z7==null?r.z1:.6*r.z7*1.5+.4*r.z1;

const hrvInfo=k=>memo('v'+k,()=>{const r=rel(D.hrv,k,.06,Math.log);if(!r)return null;const w=win(D.hrv,k,0,27);return{...r,avg:avg(w),lo:Math.min(...w),hi:Math.max(...w),nights:w.length,wkms:r.wk!=null?Math.exp(r.wk):null,line:r.m!=null?Math.exp(r.m-.5*r.s):null,x:D.hvn[k],rs:r.m==null?null:Math.round(clip(72+22*blend(r),5,100)),score:r.m==null?null:Math.round(clip(72+22*r.z1,3,100)),band:r.m==null?null:[Math.exp(r.m-.5*r.s),Math.exp(r.m+.5*r.s)]}});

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

/* five colours: 0 red, 1 orange, 2 amber, 3 yellow, 4 green */
const GR={energy:[[25,45,65,80],['Empty','Low','Okay','Good','Full']],ready:[[30,45,57,67],['Rest','Easy','Steady','Steady','Ready']],sleep:[[25,40,55,70],['Poor','Low','Average','Good','Very good']],hrv:[[30,45,57,67],['Very low','Low','A bit low','Near normal','Normal or better']],gut:[[30,50,68,85],['Severe symptoms','Strong symptoms','Moderate symptoms','Mild symptoms','Comfortable']],load:[[50,80,130,150],['Very light','Light','On track','High','Spike'],[2,3,4,1,0]]};
const grade=(t,v)=>{const g=GR[t],i=g[0].filter(x=>v>=x).length;return{i,c:g[2]?g[2][i]:i,w:g[1][i]}};

/* load: this week against your usual week (last 28 days) */
const wkLoad=(e,add0=0)=>{const g=n=>{const a=[];for(let i=0;i<n;i++){const v=(liftOld()?load:hrLoad)(add(e,-i));if(v!=null)a.push(v)}return a};const a=g(7),c=g(28);if(a.length<4||c.length<14)return{n:c.length};if(add0)a[0]+=add0,c[0]+=add0;const A=avg(a)*7,U=Math.max(avg(c)*7,100);return{A,U,r:A/U,n:c.length}};
const loadInfo=k=>memo('L'+k,()=>{const y=wkLoad(add(k,-1)),t=load(k)!=null?wkLoad(k):{},b=(t.r||0)>(y.r||0)?t:y;if(b.r==null)return{need:Math.max(1,14-Math.max(y.n||0,t.n||0))};
 let hard=null;for(let i=0;i<90;i++){const e=add(k,-i),z=zmin(series(start(e),start(e,1)),zones().b);if(z[4]+z[5]>=8){hard=i;break}}
 return{p:Math.round(b.r*100),ry:y.r,A:b.A,U:b.U,n:b.n,hard}});
/* can I go hard? */
const jump=k=>{const l=loadInfo(k),r=ready(k),sick=health(k).f.length>=2;if(l.need)return null;const h=l.hard==null?99:l.hard,x=(c,t,g)=>({c,t,g});
 if(sick)return x(0,'Rest today','Body signals are off. Wait until they settle.');
 if(l.p>150)return x(0,'Ease off','This week is far above your usual.');
 const lg=legHold(k);if(lg&&!((nextMove(k)?.c??9)<2)&&!(r.v!=null&&r.lv===0))return x(lg.soft?3:2,lg.t,lg.d);
 if(h>=28)return x(2,'Rebuild first','Four weeks or more without a hard day. Start at about half your usual.');
 if(h>=14)return x(3,'Ease back in',`${h} days since a hard day. Do half a session, then two easy days.`);
 if(r.v!=null&&r.lv===0)return x(1,'Take it easy','Readiness is low, so keep it light.');
 const nm=nextMove(k);if(nm&&nm.c<3)return x(nm.c,nm.t,nm.d);   // hours since the last hard session, and energy left
 if(l.p>130)return x(2,'Hold steady','Load is high. Swap intensity for easy work.');
 if(r.v!=null&&r.lv===1)return x(3,'Moderate only','Load is fine, but readiness isn’t there yet.');
 const sg=seasonCap(k);if(sg)return x(sg.c,sg.t,sg.d);
 return x(4,'Go hard',l.p<80?'You’ve been light lately, so there’s room.':'Load and readiness both support it.')};

const ready=k=>memo('r'+k,()=>{const hv=hrvInfo(k),h=rel(D.rhr,k,1.5),sl=sleepScore(k),parts=[],y=add(k,-1);
 if(hv?.score!=null)parts.push({n:'HRV',v:hv.rs,ms:Math.round(hv.now),w:.4,k:'--hrv',d:`${Math.round(hv.wkms)} this week, ${Math.round(Math.exp(hv.m))} usually.`});
 if(h?.m!=null)parts.push({n:'Resting heart rate',v:Math.round(clip(72-22*blend(h),0,100)),w:.2,k:'--bad',d:`${Math.round(h.now)} bpm against a usual ${Math.round(h.m)}.`});
 if(sl){const w=win(D.sleep,k,0,6).map(s=>asleep(s)+(s.nap||0)),need=prof().need*60,debt=clip(100-Math.max(0,need-avg(w))*.6,0,100);parts.push({n:'Sleep',v:Math.round(.7*clip(72+(sl.v-50)*.6,0,100)+.3*debt),w:.25,k:'--sleep',d:`${hm(sl.t)} last night. Average ${hm(avg(w))}.`})}
 const L=load(y),b=[];for(let i=2;i<=29;i++){const v=load(add(k,-i));if(v!=null)b.push(v)}
 let lz=null;if(L!=null&&b.length>=7){lz=(L-avg(b))/Math.max(sd(b),25);parts.push({n:'Yesterday’s load',v:Math.round(clip(80-16*Math.max(lz,-1),0,100)),w:.15,k:'--load',d:`${Math.round(L)} points against a usual ${Math.round(avg(b))}.`})}
 const core=parts.some(p=>p.n==='HRV')||parts.length>=3;if(!core)return{need:Math.max(0,5-(hv?.n||0)),nights:hv?.n||0,parts};
 let v=parts.reduce((a,p)=>a+p.v*p.w,0)/parts.reduce((a,p)=>a+p.w,0);const caps=[],cap=(m,t)=>{if(v>m){v=m;caps.push(t)}},H=health(k);
 if(hv?.z7!=null&&hv.z7<-.5)cap(66,'Your 7-night HRV is below your normal band, so hard training is off the table.');
 if(sl&&sl.t<300)cap(60,'You slept under 5 hours.');
 if(H.f.length>=3)cap(35,'Three or more body signals are out of range.');else if(H.f.length===2)cap(55,'Two body signals are out of range.');
 if(loadInfo(k).ry>1.5)cap(66,'Your weekly load has spiked above 150% of usual.');
 v=Math.round(v);let lv=v>=67?2:v>=45?1:0,adj=null;const c=P.feel?.[k];if(c==='bad'&&lv){lv--;adj='Dropped one level because you said you feel rough.'}
 return{v,lv,parts,caps,adj,lz,early:hv?.z7==null}});
const VERD=[['easy','Take it easy'],['steady','Keep it steady'],['hard','Go hard']];

/* skimmable insights: v = headline, l = label, g = tagline, d = detail on tap */
function chips(k){const r=ready(k),hv=hrvInfo(k),h=rel(D.rhr,k,1.5),s=sleepScore(k),o=[];
 if(s)o.push([`Slept ${hm(s.t)}`,s.t>=420?1:s.t>=360?0:-1]);
 if(hv?.m!=null){const x=hv.z7??hv.z1;o.push([(hv.z7==null?'HRV ':'7-night HRV ')+(x<-.5?'low':x>.5?'high':'normal'),x<-.5?-1:1])}
 if(h?.m!=null){const d=Math.round(h.now-h.m);o.push([Math.abs(d)<2?'Resting HR normal':`Resting HR ${d>0?'+':'−'}${Math.abs(d)}`,d>=5?-1:d>=2?0:1])}
 if(r.lz!=null)o.push([r.lz>1?'Big day yesterday':r.lz<-.6?'Light day yesterday':'Usual load yesterday',r.lz>1?0:1]);return o}
const tagline=k=>{const r=ready(k),H=health(k);return H.f.length>=2?'Several signs are off. Rest comes first.':['Your body needs a lighter day.','Train, but keep it comfortable.','Your body can handle a hard session.'][r.lv]};
function plan(k){const j=jump(k),r0=ready(k),r={...r0,lv:Math.min(r0.lv,j?(j.c===4?2:j.c>=2?1:0):2)},ease=j&&j.c>=2&&j.c<4&&r0.lv===2&&(loadInfo(k).hard??99)>=14,z=zones(),h=habit(k,7)||habit(k),g=target(k),s=sleepScore(k),H=health(k),A=[],T=[],sick=H.f.length>=2,hv=hrvInfo(k),p=(l,v,t,g,d,r)=>l.push({v,l:t,g,d,r});
 if(sick)p(A,'Rest','Training','Gentle walking only','Stop if you feel worse. Heart rate, temperature and breathing tend to shift before you feel ill.',['ill']);
 else if(ease)p(A,'Half session','Ease back into intensity','For example, 2 × 4 minutes hard',`It’s been a while since a hard day. Fitness starts to drop within 2–4 weeks off, so build back over a few sessions instead of repeating your old best.`,['det2','det']);
 else if(r.lv===2)p(A,`${Math.round(z.max*.85)}–${Math.round(z.max*.95)} bpm`,'Hard intervals','4 × 4 minutes','Take 3 easy minutes between each. Swap in your own key session if you have one planned. Studies that time hard days by HRV do them when it’s in the normal band, as yours is.',['guide','meta']);
 else if(r.lv===1)p(A,`${z.b[1]}–${z.b[2]-1} bpm`,'Zone 2 training','45–60 minutes, easy talking pace','Keeps you moving while recovery or load catches up. HRV-guided plans swap hard sessions for easy ones on days like this.',['guide']);
 else p(A,`Under ${z.b[1]} bpm`,'Easy movement','20–40 minutes','A walk, easy spin or mobility work. Leave intervals and heavy lifting for another day.',['guide']);
 if(s&&s.t<prof().need*60-60)p(A,'20–30 min','Nap before 3 pm','Covers last night’s short sleep','Keeping it short and early protects tonight’s sleep.',[]);
 if((hv?.z1<-.5||r.lv<2)&&A.length<4)p(A,'10 min','Slow breathing','6 breaths a minute','It raises HRV in the short term and helps you wind down.',['breath']);
 if(h&&g){const bed=clip(g.bed,h.bed-45,h.bed+30),b5=Math.round(bed/5)*5,df=Math.round(h.bed-b5);
  p(T,ck(b5),'In bed by',Math.abs(df)<8?'Your usual time':`${hm(Math.abs(df))} ${df>0?'earlier':'later'} than usual`,`You need ${hm(g.len)} and usually wake at ${ck(g.wake)}, which makes ${ck(g.bed)} the ideal bedtime.${b5>g.bed+8?' This is a first step towards it, because big jumps rarely stick.':''}`,['wind','capp']);
  const cf=Math.round((b5-530)/15)*15,ex=Math.round((b5-240)/15)*15;
  p(T,ck(cf),'Last coffee','9 hours before bed','Pooled results from 24 studies: coffee closer to bed than about 9 hours cuts into total sleep.',['caf']);
  if(r.lv>0&&!sick)p(T,ck(ex),'Finish hard exercise','4 hours before bed','Across 4 million nights, hard sessions ending later were linked with less sleep, lower HRV and a higher overnight heart rate.',['late']);
  if(sd(h.mids)>45)p(T,ck(g.wake),'Get up at',`Your timing swings by ${Math.round(sd(h.mids))} min`,'A fixed wake time is the easiest way to become regular. Regular sleepers had a 20–48% lower risk of dying in UK Biobank.',['wind'])}
 p(T,'None','Alcohol tonight','Protects tomorrow’s HRV','Alcohol breaks up the second half of the night.',['alc']);
 if(H.L.some(x=>x.n==='Skin temperature'&&x.bad))p(T,'Cooler','Bedroom','Your skin ran warm','Try lighter bedding or a fan.',[]);
 return{A,T}}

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
 ad('Fitness (VO₂max)',-clip((vo-ref)/3.5,-4,4)*YR(1/.86),`${vo.toFixed(0)} ml/kg/min, ${src}. Average for your age: ${ref.toFixed(0)}.`,'Two or three zone 2 sessions a week plus one interval session is the biggest lever you have.');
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
