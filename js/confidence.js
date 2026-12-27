/* ---------- how far to trust a night's stages ----------
   This never changes the band's stages. It checks them against the per-minute heart rate and movement in the same export:
   deep sleep should be still with a low, steady heart rate, REM still with a livelier one, and awake should show movement or a rise.
   Walch 2019 found the spread of heart rate over 10 minutes is what helps most in telling stages apart.
   The weights and cut-offs are this app's own, and nothing here has been tested against a sleep lab. */
const CF={fit:[[0,5],[.2,30],[.4,55],[.6,75],[.85,100]],cov:[[.2,0],[.5,40],[.8,85],[.95,100]],time:[[.25,20],[.45,60],[.6,90],[.75,100]]};
/* X.hr and X.mv are per-minute arrays from X.t0; X.mv is movement 0-255, with any steps counted as 255. */
function confidence(sleep,X){const S=Object.values(sleep),q=(a,p)=>a.length?[...a].sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*p))]:null;
 /* what counts as moving is learned from every night, since the movement scale differs between bands */
 const all=[];S.forEach(s=>{const o=Math.floor(s.s/6e4)-X.t0;(s.st||[]).forEach(([a,b,t])=>{if(t!=='awake')for(let i=o+a;i<o+b;i++)if(i>=0&&i<X.mv.length&&X.kn[i])all.push(X.mv[i])})});
 all.sort((a,b)=>a-b);const lo=all[Math.floor(all.length/2)]??0,hi=all[Math.floor(all.length*.95)]??0,vary=hi>lo,cut=Math.max(hi,lo+8);
 S.forEach(s=>{delete s.cf;if(s.none||!s.st?.length)return;const L=Math.round((s.e-s.s)/6e4),o=Math.floor(s.s/6e4)-X.t0,st=Array(L).fill(null);s.st.forEach(([a,b,t])=>{for(let i=a;i<b&&i<L;i++)st[i]=t});
  const hr=i=>X.hr[o+i]||0,mv=i=>X.mv[o+i]||0,H=[];for(let i=0;i<L;i++)if(hr(i))H.push(hr(i));const cov=H.length/L;if(H.length<30)return;
  const mid=q(H,.5),W=[],loc=i=>{const a=[];for(let j=Math.max(0,i-5);j<=Math.min(L-1,i+5);j++)if(hr(j))a.push(hr(j));return a.length>=5?[avg(a),sd(a)]:null};for(let i=0;i<L;i++)W.push(loc(i));
  const sp=W.filter(Boolean).map(x=>x[1]),s50=q(sp,.5),s80=Math.max(q(sp,.8)||0,1.5);
  /* 1 fits, 0 doesn't, .5 can't tell */
  const one=(t,i)=>{const w=W[i];if(!t||(!w&&!vary))return null;const m=vary&&mv(i)>=cut,near=vary&&[-2,-1,0,1,2].some(d=>i+d>=0&&i+d<L&&mv(i+d)>=cut);let v=1;
   if(t==='deep')v=m?0:w?(w[0]>mid+4||w[1]>s80*1.25)?0:(w[0]>mid+1.5||w[1]>s80)?.5:1:.5;
   else if(t==='rem')v=m?0:w?(w[1]<s50*.6&&w[0]<mid-1)?.25:1:.5;
   else if(t==='light')v=m&&near?.6:w&&w[0]>mid+12?.25:1;
   else v=near||(w&&(w[0]>mid+3||w[1]>s80))?1:vary?.2:.5;
   return v},run=k=>{let n=0,a=0;const f=st.map((_,i)=>{const v=one(st[(i+k)%L],i);if(v!=null){n++;a+=v}return v});return{f,n,m:n?a/n:0}},{f,n,m:raw}=run(0);
  /* the same stages slid round the night show what a chance match would score here */
  const ch=n?avg([.17,.29,.38,.5,.62,.71,.83].map(x=>run(Math.round(L*x)).m)):0;
  if(n<L*.3)return;const half=L/2,share=(t,first)=>{let a=0,b=0;st.forEach((x,i)=>{if(x===t){b++;if((i<half)===first)a++}});return b>=10?a/b:null},T=[share('deep',true),share('rem',false)].filter(x=>x!=null);
  const fit=clip((raw-ch)/Math.max(.05,1-ch),0,1),F=interp(fit,CF.fit),C0=interp(cov,CF.cov),T0=T.length?interp(avg(T),CF.time):50;let v=Math.round(Math.min(F+25,.6*F+.2*C0+.2*T0)),why=null;
  if(s.est&&v>45){v=45;why='est'}
  /* stretches of 5 minutes or more that don't fit, joined across gaps of 2 minutes */
  const bad=[];f.forEach((x,i)=>{if(x==null||x>.3)return;const l=bad.at(-1);l&&i-l[1]<=2?l[1]=i+1:bad.push([i,i+1])});
  s.cf={v,f:Math.round(F),c:Math.round(C0),t:Math.round(T0),cov:Math.round(cov*100),d:T.length?share('deep',true):null,r:share('rem',false),mv:vary?1:0,why,bad:bad.filter(([a,b])=>b-a>=5)}})}
const cfWord=v=>v>=75?['High','--g4']:v>=50?['Medium','--g2']:['Low','--g1'];
function cfCard(s){if(s.none)return'';if(!s.cf)return D.cf?'':`<div class="card"><h3>Stage confidence</h3><p class="mut" style="margin-top:3px">Load a new export to score how far to trust each night’s stages.</p></div>`;
 const c=s.cf,[w,k]=cfWord(c.v),mins=c.bad.reduce((a,[x,y])=>a+y-x,0),P=x=>x==null?null:Math.round(x*100),R=(n,g,v)=>`<div class="br" style="--k:var(${cfWord(v)[1]});display:block;padding:9px 0"><span style="display:flex;justify-content:space-between"><b class="tm">${n}</b><strong>${v}</strong></span><span class="bar" style="display:block;margin:5px 0 4px"><i style="width:${v}%"></i></span><small class="mut" style="display:block;white-space:normal;line-height:1.4">${g}</small></div>`;
 return`<div class="card" style="--k:var(${k})"><div class="hd"><h3>Stage confidence</h3><span class="pill">${w}</span></div><span class="sc"><b style="font-size:40px;font-weight:600;letter-spacing:-.03em">${c.v}</b> <span class="mut">out of 100</span></span>
 <p style="margin-top:4px">${c.v>=75?'The stages fit your heart rate and movement well.':c.v>=50?'The stages mostly fit. Read the split between deep, REM and light loosely.':'The stages don’t fit well on this night. Go by your total sleep instead.'}${mins?` ${hm(mins)} looks doubtful and is marked on the timeline.`:''}</p>
 <button class="cmpb lnk" data-more aria-expanded="false" style="padding:8px 0 0"><span class="mut">How it’s scored</span>${ic('d')}</button><div class="more flat" hidden>
 ${R('Fits your body',`Deep should be ${c.mv?'still, with ':''}a low, steady heart rate. REM should be livelier. Scored against what random stages would get. Counts for 60%.`,c.f)}${R('Heart rate coverage',`Your band had a reading for ${c.cov}% of the night. Counts for 20%.`,c.c)}${R('Usual pattern',`${[P(c.d)==null?'':P(c.d)+'% of deep came in the first half',P(c.r)==null?'':P(c.r)+'% of REM in the second'].filter(Boolean).join(', ')||'Not enough deep or REM to tell'}. Counts for 20%.`,c.t)}
 ${c.why==='est'?'<p>Your band saved no full sleep record for this night, so the score can’t go above 45.</p>':''}${c.mv?'':'<p>Your export has no useful movement readings, so this uses heart rate only.</p>'}<p>This checks whether the stages are believable. It isn’t the chance that they’re right, and it hasn’t been tested against a sleep lab. It doesn’t change your sleep score.</p><p><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6930135" target="_blank" rel="noopener noreferrer">Walch 2019</a></p></div></div>`}
