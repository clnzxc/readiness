'use strict';
const DAY=864e5,avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null,
sd=a=>{const m=avg(a);return a.length>1?Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1)):0},
med=a=>{if(!a.length)return null;const b=[...a].sort((x,y)=>x-y),m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2},
clip=(x,a,b)=>Math.min(b,Math.max(a,x)),p2=n=>String(n).padStart(2,'0');
const key=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const start=(k,n=0)=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d+n).getTime()};
const add=(k,n)=>key(start(k,n)+36e5);
const nightKey=ms=>key(ms+72e5);

/* ---------- workout summary (Zepp OS protobuf) ---------- */
function pb(b){const o={};let i=0;const dv=new DataView(b.buffer,b.byteOffset,b.length);
 const vi=()=>{let r=0,m=1,x;do{x=b[i++];r+=(x&127)*m;m*=128}while(x>127&&i<b.length);return r};
 while(i<b.length){const t=vi(),f=Math.floor(t/8),w=t%8;let v;if(w===0)v=vi();else if(w===2){const n=vi();v=b.subarray(i,i+n);i+=n}else if(w===5){v=dv.getFloat32(i,true);i+=4}else if(w===1){v=dv.getFloat64(i,true);i+=8}else break;(o[f]??=[]).push(v)}return o}
const packed=l=>{const r=[];(l||[]).forEach(v=>{if(typeof v==='number')return r.push(v);let i=0;while(i<v.length){let n=0,m=1,x;do{x=v[i++];n+=(x&127)*m;m*=128}while(x>127&&i<v.length);r.push(n)}});return r};
function summary(raw,json){const s={};
 try{if(json){const j=JSON.parse(json),g=k=>{const v=j[k]?.value;return typeof v==='number'?v:undefined};Object.assign(s,{avg:g('averageHR'),max:g('maxHR'),dist:g('distanceMeters'),kcal:g('caloriesBurnt'),te:g('aerobicTrainingEffect'),an:g('anaerobicTrainingEffect'),load:g('currentWorkoutLoad'),vo2:g('maximumOxygenUptake')})}}catch(e){}
 try{if(raw&&raw.length>4&&(raw[0]|raw[1]<<8)===0x8000){const m=pb(raw.subarray(2)),sub=f=>m[f]?pb(m[f][0]):{};
  const h=sub(19),t=sub(21),z=sub(22),q=(o,f)=>o[f]?.[0];
  const n={avg:q(h,1),max:q(h,2),dist:q(sub(4),1),kcal:q(sub(16),1),te:q(t,4),an:q(t,5),load:q(t,6),vo2:q(t,7)};for(const k in n)if(n[k]!=null)s[k]=n[k];
  const zm=packed(z[2]),zt=packed(z[3]);if(zt.length===6){s.zt=zt;s.zm=zm}}}catch(e){}
 return s}

/* ---------- sleep session record: 594 bytes ---------- */
/* The band stores clock times, not dates. Try each way of dating them on every night at once and keep the
   one that best matches the minute-by-minute data. A night can't end after the export. */
const RULE=[(t,c,n)=>{for(let k=1;k>=-2;k--){const a=start(key(t),k)+c;if(a+n<=t+18e5)return a}},(t,c)=>[-1,0,1].map(k=>start(key(t),k)+c).reduce((p,q)=>Math.abs(q-t)<Math.abs(p-t)?q:p),(t,c)=>[0,1,2].map(k=>start(key(t),k)+c).find(a=>a>=t-6e5),(t,c)=>start(key(t),0)+c,(t,c)=>start(key(t),-1)+c];
function rule(recs,X){const fit=f=>{let sum=0;for(const[t,b]of recs){if(!b||b.length<14)continue;const s=b[10]|b[11]<<8,len=(b[12]|b[13]<<8)-s;if(len<120||len>1080)continue;const a=f(t,(s%1440)*6e4,len*6e4);if(a==null){sum-=3;continue}if(a+len*6e4>X.last+18e5){sum-=5;continue}
  const i0=Math.floor(a/6e4)-X.t0,g=(p,q)=>{let k=0,h=0,m=0,n=0;for(let i=Math.max(0,p);i<Math.min(X.hr.length,q);i++){n++;k+=X.kd[i];if(X.hr[i]){h+=X.hr[i];m++}}return{k:n?k/n:0,h:m>10?h/m:null}},I=g(i0,i0+len),A=g(i0-45,i0),B=g(i0+len,i0+len+45);
  sum+=I.k-(A.k+B.k)/2;if(I.h&&A.h&&B.h)sum+=clip(((A.h+B.h)/2-I.h)/20,-1,1)}return sum};
 const v=RULE.map(fit);return RULE[v.indexOf(Math.max(...v))]}
function session(b,t,X){if(!b||b.length<14)return null;const u=o=>b[o]|b[o+1]<<8,s=u(10),e=u(12),len=e-s;if(len<20||len>1080)return null;
 const best=X.rule(t,(s%1440)*6e4,len*6e4);if(best==null)return null;
 const r={s:best,e:best+len*6e4,st:[],hr:b[21]||null,band:b[22]&&b[22]<=100?b[22]:null},T={4:'light',5:'deep',7:'awake',8:'rem'};
 if(b.length>=86){const n=b[84];for(let i=0;i<n&&86+5*i+5<=b.length;i++){const o=86+5*i;let x=u(o),y=u(o+2);const k=T[b[o+4]];if(!k||y<x)continue;x=clip(x-s,0,len);y=clip(y-s,0,len);if(y>x)r.st.push([x,y,k])}}
 r.st.sort((a,b)=>a[0]-b[0]);const sum={deep:0,light:0,rem:0,awake:0};r.st.forEach(([x,y,k])=>sum[k]+=y-x);
 const tot=o=>o.deep+o.light+o.rem+o.awake;
 if(tot(sum)<len*.6){r.st=[];if(b.length>=594){sum.rem=u(586);sum.light=u(588);sum.deep=u(590);sum.awake=u(592)}if(tot(sum)<len*.6||tot(sum)>len*1.3)return Object.assign(r,{none:1,deep:0,light:0,rem:0,awake:0})}
 return Object.assign(r,sum)}
function fromMinutes(rows,gap=3600){const out=[];let c=null;for(const[t,,k,,d,m]of rows){if(k!==120)continue;const ty=(m&127)>55?'rem':(d&127)>42?'deep':'light';
  if(c&&t-c.last<=gap){const g=(t-c.last)/60-1;if(g>0)c.m.push(...Array(Math.round(g)).fill('awake'))}else{if(c)out.push(c);c={t0:t,m:[]}}c.m.push(ty);c.last=t}
 if(c)out.push(c);return out.filter(x=>x.m.length>=20).map(x=>{const r={s:x.t0*1e3,e:x.last*1e3+6e4,st:[],deep:0,light:0,rem:0,awake:0,est:1};x.m.forEach((k,i)=>{r[k]++;const l=r.st.at(-1);l&&l[2]===k?l[1]=i+1:r.st.push([i,i+1,k])});return r})}

function readDb(db){
 const q=s=>{try{return db.exec(s)[0]?.values||[]}catch(e){return[]}};
 const last=q('select max(TIMESTAMP) from HUAMI_EXTENDED_ACTIVITY_SAMPLE')[0]?.[0]||0;
 const each=(s,f)=>{let st;try{st=db.prepare(s);while(st.step())f(st.get())}catch(e){}finally{st?.free()}};
 const d={v:5,last:last*1e3,loaded:Date.now(),hrv:{},resp:{},spo:{},temp:{},rhr:{},sleep:{},steps:{},wk:[]};
 /* stress: 5-minute slots for the last 60 days */
 const sm=q('select max(TIMESTAMP) from HUAMI_STRESS_SAMPLE')[0]?.[0]||0;d.str='';if(sm){const e=Math.floor(sm/3e5),b=e-60*288,A=new Uint8Array(e-b+1),N=new Uint8Array(e-b+1),S=new Uint32Array(e-b+1);each('select TIMESTAMP,STRESS from HUAMI_STRESS_SAMPLE where TIMESTAMP>='+b*3e5,r=>{const i=Math.floor(r[0]/3e5)-b;if(i>=0&&i<A.length&&r[1]>0&&r[1]<=100){S[i]+=r[1];N[i]++}});for(let i=0;i<A.length;i++)if(N[i])A[i]=Math.round(S[i]/N[i]);d.s0=b;d.str=pack(A)}
 const bt=q('select LEVEL,TIMESTAMP from BATTERY_LEVEL where BATTERY_INDEX=0 and LEVEL between 0 and 100 and DEVICE_ID=(select DEVICE_ID from HUAMI_EXTENDED_ACTIVITY_SAMPLE order by TIMESTAMP desc limit 1) order by TIMESTAMP desc limit 4000');if(bt.length)d.bat=[bt[0][0],bt[0][1]*1e3,drain(bt)]
 const from=last-400*86400;d.t0=Math.floor(from/60);const first=q(`select min(TIMESTAMP) from HUAMI_EXTENDED_ACTIVITY_SAMPLE where TIMESTAMP>=${from}`)[0]?.[0]||last;d.t0=Math.floor(first/60);
 const n=last?Math.floor(last/60)-d.t0+1:0,hr=new Uint8Array(n),kd=new Uint8Array(n),mv=new Uint8Array(n),kn=new Uint8Array(n),sl=[];
 each(`select TIMESTAMP,HEART_RATE,RAW_KIND,STEPS,DEEP_SLEEP,REM_SLEEP,RAW_INTENSITY from HUAMI_EXTENDED_ACTIVITY_SAMPLE where TIMESTAMP>=${from} order by 1`,r=>{const[t,h,k,s]=r,i=Math.floor(t/60)-d.t0;if(i<0||i>=n)return;kn[i]=1;mv[i]=s>0?255:clip(r[6]||0,0,254);if(h>30&&h<240)hr[i]=Math.max(hr[i],h);if(k===120){kd[i]=1;sl.push(r)}if(s>0){const y=key(t*1e3);d.steps[y]=(d.steps[y]||0)+s}});
 d.hr=pack(hr);const X={t0:d.t0,hr,kd,last:d.last};
 /* naps: any other sleep on the same day with 20 minutes or more asleep, kept with its times and stages */
 const addNap=(a,r)=>{const t=r.deep+r.light+r.rem;if(t<20||Math.min(a.e,r.e)>Math.max(a.s,r.s)||(a.naps||[]).some(n=>Math.min(n.e,r.e)>Math.max(n.s,r.s)))return;(a.naps??=[]).push({s:r.s,e:r.e,st:r.st,deep:r.deep,light:r.light,rem:r.rem,awake:r.awake,est:r.est});a.naps.sort((x,y)=>x.s-y.s);a.nap=(a.nap||0)+t};
 const put=r=>{if(!r)return;const k=key(r.e),o=d.sleep[k];if(!o)return d.sleep[k]=r;const a=o.e-o.s>=r.e-r.s?o:r,b=a===o?r:o;const old=o.naps||[];delete o.naps;delete o.nap;if(!b.none)addNap(a,b);old.forEach(n=>addNap(a,n));d.sleep[k]=a};
 const recs=q('select TIMESTAMP,DATA from HUAMI_SLEEP_SESSION_SAMPLE order by 1');X.rule=rule(recs,X);recs.forEach(([t,b])=>{const r=session(b,t,X);if(r&&r.e<=d.last+18e5)put(r)});
 const have=new Set(Object.keys(d.sleep).filter(k=>d.sleep[k].e-d.sleep[k].s>=9e6));
 const mins=fromMinutes(sl).filter(r=>!have.has(key(r.e)));mins.forEach(r=>{const k=key(r.e);if(d.sleep[k]&&!d.sleep[k].est&&!have.has(k))delete d.sleep[k]});mins.forEach(put);/* on days with a full night from the band, look only at sleep minutes outside it. A 30-minute break starts a new nap.
    Anything closer than that to the night is its edge, not a nap */
 const main=[...have].map(k=>d.sleep[k]),outN=new Uint8Array(n);main.forEach(m=>{for(let i=Math.max(0,Math.floor(m.s/6e4)-d.t0);i<Math.min(n,Math.ceil(m.e/6e4)-d.t0);i++)outN[i]=1});
 fromMinutes(sl.filter(r=>!outN[Math.floor(r[0]/60)-d.t0]),1800).forEach(r=>{const k=key(r.e);if(have.has(k)&&main.every(m=>r.s-m.e>=18e5||m.s-r.e>=18e5))addNap(d.sleep[k],r)});
 for(const k in d.sleep)if(d.sleep[k].e-d.sleep[k].s<72e5)delete d.sleep[k];
 /* overnight readings belong to the night whose sleep they fall in */
 const end=key(d.last||Date.now()),
  /* the date, hour and night are the same for any reading in one 15-minute slot, so they're worked out once per slot */
  slots=new Map,slot=t=>{const i=Math.floor(t/9e5);let o=slots.get(i);if(!o){const a=key(t);slots.set(i,o=[a,add(a,1),new Date(t).getHours(),nightKey(t)])}return o},
  nights=t=>{const S=slot(t);for(let i=0;i<2;i++){const s=d.sleep[S[i]];if(s&&t>=s.s-6e5&&t<=s.e+6e5)return S[i]}const h=S[2],k=S[3];return(h<10||h>=22)&&!d.sleep[k]&&k<=end&&start(k)+36e6<=d.last?k:null};
 const nightly=(tb,col,cond,need)=>{const g={};each(`select TIMESTAMP,${col} from ${tb} where ${cond}`,([t,v])=>{const k=nights(t);if(k)(g[k]??=[]).push(v)});const e=Object.entries(g);for(const m of need){const f=e.filter(x=>x[1].length>=m);if(f.length)return Object.fromEntries(f.map(([k,a])=>[k,avg(a)]))}return{}};
 /* HRV: plain average of the readings taken while actually asleep, awake spells left out */
 d.hvn={};{const g={};each('select TIMESTAMP,VALUE from GENERIC_HRV_VALUE_SAMPLE where VALUE>0 and VALUE<250 order by 1',([t,v])=>{const S=slot(t);for(let i=0;i<2;i++){const k=S[i],s=d.sleep[k];if(s&&t>=s.s&&t<=s.e){const m=(t-s.s)/6e4;if(!s.st.some(([a,b,y])=>y==='awake'&&m>=a&&m<b))(g[k]??=[]).push([m,v]);break}}});
  const ks=Object.keys(g).sort();ks.forEach((k,i)=>{const a=g[k];if(a.length<6)return;const v=a.map(x=>x[1]);d.hrv[k]=avg(v);const o={n:v.length,lo:Math.min(...v),hi:Math.max(...v)};if(i>=ks.length-60){const b={};a.forEach(([m,x])=>(b[Math.floor(m/15)]??=[]).push(x));o.p=Object.entries(b).map(([i,x])=>[i*15,Math.round(avg(x))])}d.hvn[k]=o})}
 d.resp=nightly('HUAMI_SLEEP_RESPIRATORY_RATE_SAMPLE','RATE','RATE>0',[1]);d.spo=nightly('HUAMI_SPO2_SAMPLE','SPO2','SPO2>50',[1]);d.temp=nightly('GENERIC_TEMPERATURE_SAMPLE','TEMPERATURE','TEMPERATURE between 25 and 40',[60,10]);
 q('select TIMESTAMP,HEART_RATE from HUAMI_HEART_RATE_RESTING_SAMPLE where HEART_RATE between 25 and 130 order by 1').forEach(([t,v])=>{const k=key(t);if(k<=end)d.rhr[k]=v});
 q(`select NAME,START_TIME,END_TIME,ACTIVITY_KIND,SUMMARY_DATA,RAW_SUMMARY_DATA from BASE_ACTIVITY_SUMMARY order by START_TIME`).forEach(([nm,s,e,k,j,raw])=>{if(e-s<6e4||e-s>864e5)return;d.wk.push({nm:nm||'',s,e,k,x:summary(raw,j)})});
 const u=q('select BIRTHDAY,GENDER from USER order by _id desc limit 1')[0],a=q('select HEIGHT_CM,WEIGHT_KG,SLEEP_GOAL_HPD from USER_ATTRIBUTES order by VALID_FROM_UTC desc,_id desc limit 1')[0];
 d.user={};if(u&&Math.abs(u[0])>2*DAY){d.user.bd=u[0];d.user.by=new Date(u[0]).getFullYear();d.user.sex=u[1]===0?'f':u[1]===1?'m':'o'}if(a){d.user.h=a[0];d.user.w=a[1];if(a[2]>=5&&a[2]<=11)d.user.need=a[2]}
 confidence(d.sleep,{t0:d.t0,hr,mv,kn});d.cf=1;
 return d}
const pack=a=>{let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...Array.from(a.subarray(i,i+8192),x=>x?x+200:46));return s};

async function unzip(buf){const u=new Uint8Array(buf);if(u[0]!==0x50||u[1]!==0x4b)return u;const v=new DataView(buf);let e=u.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('That zip looks incomplete. Try exporting again.');
 let p=v.getUint32(e+16,true),best=null;for(let i=v.getUint16(e+10,true);i--;){const nl=v.getUint16(p+28,true),nm=new TextDecoder().decode(u.subarray(p+46,p+46+nl)),f={nm,m:v.getUint16(p+10,true),c:v.getUint32(p+20,true),o:v.getUint32(p+42,true)};if(/(^|\/)Gadgetbridge(\.db)?$|\.db$/i.test(nm)&&(!best||f.c>best.c))best=f;p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true)}
 if(!best)throw Error('No Gadgetbridge database inside that zip.');const s=best.o+30+v.getUint16(best.o+26,true)+v.getUint16(best.o+28,true),raw=u.subarray(s,s+best.c);
 return best.m===0?raw:new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}
/* the band's usual battery use, % a day. Every stretch between charges in the last two weeks counts, recent days most,
   so charging it doesn't wipe the estimate. R is newest first: [level, seconds] */
function drain(R){const A=R.filter(r=>R[0][1]-r[1]<12096e2).reverse(),n=A.length;let u=0,h=0,rh=0,ru=0;for(let i=1;i<n;){
  /* a climb of 3 or more is a charge, a smaller one is the reading wobbling */
  let j=i;while(j<n&&A[j][0]>=A[j-1][0]&&A[j][1]-A[j-1][1]<216e2)j++;if(j>i&&A[j-1][0]-A[i-1][0]>=3){i=j;continue}
  const a=A[i-1],b=A[i],dt=(b[1]-a[1])/3600,w=Math.exp(-(A[n-1][1]-b[1])/432e3);if(b[0]-a[0]<3&&dt<72){u+=w*(a[0]-b[0]);h+=w*dt;ru+=a[0]-b[0];rh+=dt}i++}
 return rh>=6&&ru>=2&&u>0?u/h*24:0}
/* A new export can start later than the history already here, for example after changing phones or clearing Gadgetbridge.
   Then the older days are kept and the new ones added. From the first full day of the new file onwards, the new file always wins */
function joinBand(o,n){if(!o||!n||o.v!==n.v||!o.last||!n.last||n.last<o.last||typeof o.hr!=='string'||typeof n.hr!=='string')return n;
 const days=x=>[...Object.keys(x.sleep||{}),...Object.keys(x.steps||{})].sort()[0],a=days(o),b=days(n);if(!a||!b||a>=b)return n;
 const r={...n},cut=add(b,1);
 /* nights before the switch keep their first reading: it was worked out with weeks of history, and a new file has only a few nights to go on */
 r.nt0=n.t0;r.sw=o.nt0!=null&&Math.abs(n.t0-o.nt0)<2880?o.sw:o.last;const early=add(b,14),keepOld=d=>d<early&&o.sleep?.[d]&&!o.sleep[d].none&&o.sleep[d].e<=r.sw-36e5;for(const k of['hrv','hvn','resp','spo','temp','rhr','sleep','steps']){const old={};for(const[d,v]of Object.entries(o[k]||{}))if(d<cut&&n[k]?.[d]===undefined)old[d]=v;r[k]={...old,...n[k]};if(k!=='steps'&&k!=='rhr')for(const d in o[k])if(keepOld(d))r[k][d]=o[k][d]}
 /* a night or a day's steps cut in half by the switch: keep the fuller one */
 for(const k of Object.keys(o.steps||{}))if(k<=cut&&n.steps?.[k])r.steps[k]=Math.max(o.steps[k],n.steps[k]);
 const m0=n.wk?.length?Math.min(...n.wk.map(w=>w.s)):Infinity,have=new Set((n.wk||[]).map(w=>w.s));r.wk=[...(o.wk||[]).filter(w=>!have.has(w.s)&&(w.e<=m0||w.e<=n.t0*6e4)),...(n.wk||[])].sort((x,y)=>x.s-y.s);
 /* minute heart rate: old minutes, a gap if there is one, then the new minutes. 400 days at most */
 const gap=n.t0-o.t0,E='.';if(gap>0){let h=o.hr.slice(0,gap);if(h.length<gap)h+=E.repeat(gap-h.length);h+=n.hr;/* fill minutes the new file doesn't have from the old one */
  if(o.hr.length>gap){const t=o.hr.slice(gap),u=[...h.slice(gap,gap+t.length)];for(let i=0;i<u.length;i++)if(u[i]===E&&t[i])u[i]=t[i];h=h.slice(0,gap)+u.join('')+h.slice(gap+t.length)}
  const over=Math.max(0,h.length-400*1440);r.hr=h.slice(over);r.t0=o.t0+over}
 if(!n.bat&&o.bat)r.bat=o.bat;if(!n.user?.by&&o.user?.by)r.user=o.user;r.kept=a;return r}
