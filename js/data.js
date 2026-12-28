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
 try{if(json){const j=JSON.parse(json),g=k=>{const v=j[k]?.value;return typeof v==='number'?v:undefined};Object.assign(s,{avg:g('averageHR'),max:g('maxHR'),dist:g('distanceMeters'),kcal:g('caloriesBurnt'),te:g('aerobicTrainingEffect'),load:g('currentWorkoutLoad'),vo2:g('maximumOxygenUptake')})}}catch(e){}
 try{if(raw&&raw.length>4&&(raw[0]|raw[1]<<8)===0x8000){const m=pb(raw.subarray(2)),sub=f=>m[f]?pb(m[f][0]):{};
  const h=sub(19),t=sub(21),z=sub(22),q=(o,f)=>o[f]?.[0];
  const n={avg:q(h,1),max:q(h,2),dist:q(sub(4),1),kcal:q(sub(16),1),te:q(t,4),load:q(t,6),vo2:q(t,7)};for(const k in n)if(n[k]!=null)s[k]=n[k];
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
function fromMinutes(rows){const out=[];let c=null;for(const[t,,k,,d,m]of rows){if(k!==120)continue;const ty=(m&127)>55?'rem':(d&127)>42?'deep':'light';
  if(c&&t-c.last<=3600){const g=(t-c.last)/60-1;if(g>0)c.m.push(...Array(Math.round(g)).fill('awake'))}else{if(c)out.push(c);c={t0:t,m:[]}}c.m.push(ty);c.last=t}
 if(c)out.push(c);return out.filter(x=>x.m.length>=20).map(x=>{const r={s:x.t0*1e3,e:x.last*1e3+6e4,st:[],deep:0,light:0,rem:0,awake:0,est:1};x.m.forEach((k,i)=>{r[k]++;const l=r.st.at(-1);l&&l[2]===k?l[1]=i+1:r.st.push([i,i+1,k])});return r})}

function readDb(db){
 const q=s=>{try{return db.exec(s)[0]?.values||[]}catch(e){return[]}};
 const last=q('select max(TIMESTAMP) from HUAMI_EXTENDED_ACTIVITY_SAMPLE')[0]?.[0]||0;
 const each=(s,f)=>{let st;try{st=db.prepare(s);while(st.step())f(st.get())}catch(e){}finally{st?.free()}};
 const d={v:5,last:last*1e3,loaded:Date.now(),hrv:{},resp:{},spo:{},temp:{},rhr:{},sleep:{},steps:{},wk:[]};
 /* stress: 5-minute slots for the last 60 days */
 const sm=q('select max(TIMESTAMP) from HUAMI_STRESS_SAMPLE')[0]?.[0]||0;d.str='';if(sm){const e=Math.floor(sm/3e5),b=e-60*288,A=new Uint8Array(e-b+1),N=new Uint8Array(e-b+1),S=new Uint32Array(e-b+1);each('select TIMESTAMP,STRESS from HUAMI_STRESS_SAMPLE where TIMESTAMP>='+b*3e5,r=>{const i=Math.floor(r[0]/3e5)-b;if(i>=0&&i<A.length&&r[1]>0&&r[1]<=100){S[i]+=r[1];N[i]++}});for(let i=0;i<A.length;i++)if(N[i])A[i]=Math.round(S[i]/N[i]);d.s0=b;d.str=pack(A)}
 const bt=q('select LEVEL,TIMESTAMP from BATTERY_LEVEL where BATTERY_INDEX=0 and LEVEL between 0 and 100 and DEVICE_ID=(select DEVICE_ID from HUAMI_EXTENDED_ACTIVITY_SAMPLE order by TIMESTAMP desc limit 1) order by TIMESTAMP desc limit 4000');if(bt.length){let i=0;while(bt[i+1]&&bt[i+1][0]>=bt[i][0]&&bt[0][1]-bt[i+1][1]<6048e2)i++;const h=(bt[0][1]-bt[i][1])/3600,u=bt[i][0]-bt[0][0];d.bat=[bt[0][0],bt[0][1]*1e3,h>=6&&u>=2?u/h*24:0]}   /* % a day since it last charged, up to a week back */
 const from=last-400*86400;d.t0=Math.floor(from/60);const first=q(`select min(TIMESTAMP) from HUAMI_EXTENDED_ACTIVITY_SAMPLE where TIMESTAMP>=${from}`)[0]?.[0]||last;d.t0=Math.floor(first/60);
 const n=last?Math.floor(last/60)-d.t0+1:0,hr=new Uint8Array(n),kd=new Uint8Array(n),mv=new Uint8Array(n),kn=new Uint8Array(n),sl=[];
 each(`select TIMESTAMP,HEART_RATE,RAW_KIND,STEPS,DEEP_SLEEP,REM_SLEEP,RAW_INTENSITY from HUAMI_EXTENDED_ACTIVITY_SAMPLE where TIMESTAMP>=${from} order by 1`,r=>{const[t,h,k,s]=r,i=Math.floor(t/60)-d.t0;if(i<0||i>=n)return;kn[i]=1;mv[i]=s>0?255:clip(r[6]||0,0,254);if(h>30&&h<240)hr[i]=Math.max(hr[i],h);if(k===120){kd[i]=1;sl.push(r)}if(s>0){const y=key(t*1e3);d.steps[y]=(d.steps[y]||0)+s}});
 d.hr=pack(hr);const X={t0:d.t0,hr,kd,last:d.last};
 const put=r=>{if(!r)return;const k=key(r.e),o=d.sleep[k];if(!o)return d.sleep[k]=r;const a=o.e-o.s>=r.e-r.s?o:r,b=a===o?r:o;const ov=Math.min(a.e,b.e)-Math.max(a.s,b.s);a.nap=(o.nap||0)+(r.nap||0);if(ov<=0&&!b.none)a.nap+=b.deep+b.light+b.rem;d.sleep[k]=a};
 const recs=q('select TIMESTAMP,DATA from HUAMI_SLEEP_SESSION_SAMPLE order by 1');X.rule=rule(recs,X);recs.forEach(([t,b])=>{const r=session(b,t,X);if(r&&r.e<=d.last+18e5)put(r)});
 const have=new Set(Object.keys(d.sleep).filter(k=>d.sleep[k].e-d.sleep[k].s>=9e6));
 const mins=fromMinutes(sl).filter(r=>!have.has(key(r.e)));mins.forEach(r=>{const k=key(r.e);if(d.sleep[k]&&!d.sleep[k].est&&!have.has(k))delete d.sleep[k]});mins.forEach(put);
 for(const k in d.sleep)if(d.sleep[k].e-d.sleep[k].s<72e5)delete d.sleep[k];
 /* overnight readings belong to the night whose sleep they fall in */
 const end=key(d.last||Date.now()),nights=t=>{for(const k of[key(t),add(key(t),1)]){const s=d.sleep[k];if(s&&t>=s.s-6e5&&t<=s.e+6e5)return k}const h=new Date(t).getHours(),k=nightKey(t);return(h<10||h>=22)&&!d.sleep[k]&&k<=end&&start(k)+36e6<=d.last?k:null};
 const nightly=(tb,col,cond,need)=>{const g={};each(`select TIMESTAMP,${col} from ${tb} where ${cond}`,([t,v])=>{const k=nights(t);if(k)(g[k]??=[]).push(v)});const e=Object.entries(g);for(const m of need){const f=e.filter(x=>x[1].length>=m);if(f.length)return Object.fromEntries(f.map(([k,a])=>[k,avg(a)]))}return{}};
 /* HRV: plain average of the readings taken while actually asleep, awake spells left out */
 d.hvn={};{const g={};each('select TIMESTAMP,VALUE from GENERIC_HRV_VALUE_SAMPLE where VALUE>0 and VALUE<250 order by 1',([t,v])=>{for(const k of[key(t),add(key(t),1)]){const s=d.sleep[k];if(s&&t>=s.s&&t<=s.e){const m=(t-s.s)/6e4;if(!s.st.some(([a,b,y])=>y==='awake'&&m>=a&&m<b))(g[k]??=[]).push([m,v]);break}}});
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
