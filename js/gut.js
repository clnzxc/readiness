/* ---------- which foods go with symptoms: the statistics ----------
   gutStats() is plain maths with no page code, so tests can run it on made-up people.
   1. Each symptom is tested on its own.
   2. Each check-in is matched to the total dose eaten 1-6 h before (early) and 6-48 h before (late), or split at 8 h for slower groups. `on` says which of the two apply to a group, and `cut` moves the hour where one ends and the other starts.
   3. Time of day, slow drifts (fortnight blocks) and sleep are removed first.
   4. Each group must stand out both alone and with all the other groups held constant.
   5. Chance is measured by swapping whole symptom days between nearby days 2,000 times. Food habits, meal times
      and links between symptoms all stay intact. The largest result across every group and symptom in each swap
      sets the bar, which corrects for testing many things (Westfall and Young's max-T method).
   6. It only re-tests at set milestones, so checking daily can't turn chance into a finding. */
const LOOKS=[21,28,42,56,84,112,140,168],lookAt=n=>n>168?168+28*Math.floor((n-168)/28):LOOKS.filter(x=>x<=n).at(-1)||0,lookNext=n=>LOOKS.find(x=>x>n)||168+28*(Math.floor((n-168)/28)+1);
const GH=36e5,WIN1=[GH,6*GH],WIN2=[6*GH,48*GH];
/* w is each food's dose as a multiple of the low-FODMAP limit. Doses eaten close together are added first (stacking), then put on a
   doubling scale: 1x the limit = 1, 3x = 2, 7x = 3, 15x or more = 4. Symptoms rise with dose but level off */
const dz=x=>Math.min(4,Math.log2(1+x));
/* days: [{t0, food:[{t,w:[...]}], chk:[{t,y:{}}], z:number|null}] in order, one per calendar day, t0 = local midnight */
function gutStats(days,K,{perms=2000,seed=7,alpha=.006,minDay=6,win=[WIN1,WIN2],lin=[],on=null,cut=null}={}){
 const nK=K.length,good=[],Ln=new Set(lin);days.forEach((d,i)=>{if(d.food.length>=2&&d.chk.length)good.push(i)});const ND=good.length;if(ND<21)return null;
 const syn={};good.forEach(i=>days[i].chk.forEach(c=>Object.keys(c.y).forEach(s=>syn[s]=(syn[s]||0)+1)));
 const rowsAll=[];good.forEach((i,g)=>days[i].chk.forEach(c=>rowsAll.push({g,o:c.t-days[i].t0,y:c.y,z:days[i].z})));
 const O=Object.keys(syn).filter(s=>{const v=rowsAll.map(r=>r.y[s]).filter(x=>x!=null);return v.length>=21&&v.filter(x=>x>0).length>=5&&new Set(v).size>1}).slice(0,6);if(!O.length)return{none:1,nd:ND};
 /* fortnight blocks: swaps stay inside a block, and each block has its own average */
 const nb=Math.max(1,Math.round(ND/14)),bl=g=>Math.min(nb-1,Math.floor(g*nb/ND)),B=[...Array(nb)].map(()=>[]);for(let g=0;g<ND;g++)B[bl(g)].push(g);
 /* things in nearly every meal, like fat, would max out the doubling scale. They're measured against the person's own day-to-day spread instead */
 const sc=K.map((_,j)=>{if(!Ln.has(j))return 1;const v=good.map(i=>days[i].food.reduce((a,f)=>a+f.w[j],0)),m=v.reduce((a,b)=>a+b,0)/v.length;return Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/v.length)||1}),ds=(x,j)=>Ln.has(j)?x/sc[j]:dz(x);
 const n=rowsAll.length,W=2;
 /* dose for every check-in as if it had happened on each day of its block */
 const E=rowsAll.map(r=>{const b=B[bl(r.g)],m=new Float64Array(b.length*nK*W);b.forEach((g,bi)=>{const di=good[g],T=days[di].t0+r.o;for(let k=di-Math.ceil(win[1][1]/GH/24);k<=di;k++){const D=days[k];if(!D)continue;for(const f of D.food){const a=T-f.t;if(a<win[0][0]||a>=win[1][1])continue;for(let j=0;j<nK;j++){const c0=cut?.[j]?cut[j]*GH:0;if(a<(c0||win[0][1]))m[bi*W*nK+j]+=f.w[j];if(a>=(c0||win[1][0]))m[(bi*W+1)*nK+j]+=f.w[j]}}}
  for(let j=0;j<nK;j++){const q=bi*W*nK;m[q+j]=ds(m[q+j],j);m[q+nK+j]=ds(m[q+nK+j],j)}});return m});
 const dd=(g,j)=>ds(days[good[g]].food.reduce((a,f)=>a+f.w[j],0),j),wi=K.map((_,j)=>{const v=good.map((_,g)=>Ln.has(j)?dd(g,j):Math.min(4,dd(g,j))),o=v.slice().sort((x,y)=>x-y),lo=o[minDay-1],hi=o[ND-minDay];return[v.filter(x=>x>=lo+1).length,v.filter(x=>x<lo+1).length,hi-lo>=1&&1,o[ND>>1]]}),
  use=K.map((_,j)=>j).filter(j=>new Set(good.map((_,g)=>dd(g,j))).size>1)   /* everything that varies stays in the model, so an untestable group can't push its effect onto another */,nU=use.length;
 let s0=seed>>>0;const rnd=()=>{s0=s0+0x6D2B79F5|0;let t=Math.imul(s0^s0>>>15,1|s0);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const zs=rowsAll.map(r=>r.z).filter(x=>x!=null&&Number.isFinite(x)),zm=zs.length?zs.reduce((a,b)=>a+b,0)/zs.length:0;
 const S=O.map(s=>{const R=rowsAll.map((r,i)=>i).filter(i=>rowsAll[i].y[s]!=null),m=R.length,cols=[];for(let b=0;b<nb;b++)cols.push(R.map(i=>bl(rowsAll[i].g)===b?1:0));cols.push(R.map(i=>Math.sin(rowsAll[i].o/GH/24*2*Math.PI)),R.map(i=>Math.cos(rowsAll[i].o/GH/24*2*Math.PI)));if(zs.length>=ND*.6)cols.push(R.map(i=>rowsAll[i].z??zm));
  const Q=[];cols.forEach(c=>{const v=Float64Array.from(c),n0=Math.hypot(...v);for(let k=0;k<2;k++)Q.forEach(q=>{let d=0;for(let i=0;i<m;i++)d+=q[i]*v[i];for(let i=0;i<m;i++)v[i]-=d*q[i]});const l=Math.hypot(...v);if(l>1e-6*(n0||1)&&l>1e-9)Q.push(v.map(x=>x/l))});
  const y=Float64Array.from(R,i=>rowsAll[i].y[s]);Q.forEach(q=>{let d=0;for(let i=0;i<m;i++)d+=q[i]*y[i];for(let i=0;i<m;i++)y[i]-=d*q[i]});let yy=0;y.forEach(v=>yy+=v*v);return{s,R,m,Q,y,yy,df:m-Q.length}});
 const posA=new Int32Array(ND);B.forEach(b=>b.forEach((g,i)=>posA[g]=i));
 /* returns, for each symptom, window and group: [score, slope, standard error]. Symptoms logged at the same check-ins share the heavy part */
 const mk=S.map(q=>q.R.join()),first=mk.map(k=>mk.indexOf(k));
 function run(day,full){const out=new Array(S.length*W);for(let w=0;w<W;w++){const memo=[];S.forEach((q,si)=>{const{R,m,Q,y,yy,df}=q;let H0=memo[first[si]];
  if(!H0){const x=q.X??=use.map(()=>new Float64Array(m)),G=[];for(let u=0;u<nU;u++){const v=x[u],j=use[u];for(let i=0;i<m;i++){const r=R[i],g=rowsAll[r].g;v[i]=E[r][(posA[day[g]]*W+w)*nK+j]}for(const z of Q){let d=0;for(let i=0;i<m;i++)d+=z[i]*v[i];for(let i=0;i<m;i++)v[i]-=d*z[i]}}
   for(let a=0;a<nU;a++){G[a]=[];for(let b=0;b<=a;b++){const p=x[a],r=x[b];let e=0;for(let i=0;i<m;i++)e+=p[i]*r[i];G[a][b]=e;G[b][a]=e}}
   const ok=[];for(let a=0;a<nU;a++)if(G[a][a]>1e-6)ok.push(a);const p=ok.length,M=ok.map((a,i)=>[...ok.map(b=>G[a][b]*(a===b?1.02:1)),...ok.map((_,k)=>i===k?1:0)]);
   for(let i=0;i<p;i++){const d=M[i][i];for(let k=i;k<2*p;k++)M[i][k]/=d;for(let r=0;r<p;r++)if(r!==i){const f=M[r][i];if(f)for(let k=i;k<2*p;k++)M[r][k]-=f*M[i][k]}}
   H0=memo[si]={x,G,ok,M,p}}
  const{x,G,ok,M,p}=H0,c=new Array(nU);for(let a=0;a<nU;a++){const v=x[a];let d=0;for(let i=0;i<m;i++)d+=v[i]*y[i];c[a]=d}
  const be=ok.map((_,i)=>{let t=0;for(let k=0;k<p;k++)t+=M[i][p+k]*c[ok[k]];return t});let rs=yy;ok.forEach((a,i)=>rs-=be[i]*c[a]);const s2=Math.max(1e-9,rs/Math.max(1,df-p)),row=new Array(nU).fill(null);
  ok.forEach((a,i)=>{const b1=c[a]/G[a][a],v1=Math.max(1e-9,(yy-b1*c[a])/Math.max(1,df-1)),t1=b1/Math.sqrt(v1/G[a][a]),se=Math.sqrt(s2*M[i][p+i]),t2=be[i]/se;row[a]=full?[Math.min(t1,t2),be[i],se]:Math.min(t1,t2)});if(on)for(let a=0;a<nU;a++)if(!on[use[a]]?.[w]&&on[use[a]])row[a]=null;out[si*W+w]=row})}return out}
 const id=[...Array(ND).keys()],obs=run(id,1);
 const ge=obs.map(r=>r.map(()=>0)),gm=obs.map(r=>r.map(()=>0)),gj=use.map(()=>0),oj=use.map((_,u)=>Math.max(...obs.map(r=>r[u]?r[u][0]:-9)));
 let done=0;for(let k=0;k<perms;k++){
  /* stop early once nothing can reach even the weakest label */
  if(k===400&&!gm.some(r=>r.some(v=>v<120))&&!gj.some(v=>v<60))break;done=k+1;
  const day=id.slice();B.forEach(b=>{for(let i=b.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1)),t=day[b[i]];day[b[i]]=day[b[j]];day[b[j]]=t}});const o=run(day);let mx=-9;const mj=use.map(()=>-9);o.forEach((r,a)=>r.forEach((v,u)=>{if(v==null)return;if(v>mx&&wi[use[u]][2])mx=v;if(v>mj[u])mj[u]=v;if(obs[a][u]&&v>=obs[a][u][0])ge[a][u]++}));obs.forEach((r,a)=>r.forEach((v,u)=>{if(!v||mx>=v[0])gm[a][u]++}));oj.forEach((v,u)=>{if(mj[u]>=v)gj[u]++})}
 /* which other things rise and fall with this one, day by day */
 const VV=K.map((_,j)=>good.map((_,g)=>dd(g,j))),cor=(a,b)=>{const n=a.length,x=a.reduce((p,q)=>p+q,0)/n,y=b.reduce((p,q)=>p+q,0)/n;let p=0,q=0,r=0;for(let i=0;i<n;i++){p+=(a[i]-x)*(b[i]-y);q+=(a[i]-x)**2;r+=(b[i]-y)**2}return q&&r?p/Math.sqrt(q*r):0};
 const mixOf=j=>K.map((k,i)=>[k,i===j?0:cor(VV[j],VV[i])]).filter(x=>x[1]>=.45).sort((a,b)=>b[1]-a[1]).slice(0,2);
 const P1=v=>(v+1)/(done+1);
 const G=K.map((name,j)=>{const u=use.indexOf(j),[yes,no]=wi[j];if(u<0||!wi[j][2])return{name,j,yes,no,v:wi[j][3]>=1?'always':'rare'};const L=[];obs.forEach((r,a)=>{if(!r[u])return;const q=S[a>>1],w=a&1;L.push({s:q.s,w,t:r[u][0],b:r[u][1],se:r[u][2],p:P1(ge[a][u]),pa:P1(gm[a][u])})});L.sort((a,b)=>b.t-a.t);const top=L[0];if(!top)return{name,j,yes,no,v:'rare'};
  const raw=(()=>{const A=[],N=[],xs=rowsAll.map((r,i)=>E[i][(posA[r.g]*W+top.w)*nK+j]),md=Math.max(.3,xs.slice().sort((a,b)=>a-b)[xs.length>>1]),top0=!xs.some(x=>x>md);rowsAll.forEach((r,i)=>{const v=r.y[top.s];if(v!=null)(xs[i]>md||top0&&xs[i]>=md?A:N).push(v)});const av=x=>x.length?x.reduce((a,b)=>a+b,0)/x.length:null;return[av(A),av(N),A.length,N.length]})();
  const hi=Math.max(...L.map(x=>x.b+1.645*x.se)),v=top.pa<alpha&&top.b>=.15&&yes>=8&&no>=8?'likely':top.pa<.1&&top.b>.1?'possible':ND>=42&&hi<.45?'fine':'unclear';
  return{name,j,yes,no,v,mix:mixOf(j),top,L,raw,p1:P1(gj[u]),hi}});
 return{nd:ND,nc:n,G,sym:O,z:zs.length>=ND*.6,perms:done}}

/* in a background worker, so the page never freezes: [{days, names, options}, ...] in, results out */
if(typeof document==='undefined'&&typeof importScripts==='function')onmessage=e=>postMessage(e.data.map(j=>gutStats(j.days,j.K,j.o)));
