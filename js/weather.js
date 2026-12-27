/* ---------- local weather on Today, from Open-Meteo (free, no key, CC BY 4.0) ----------
   The place is chosen by the user, rounded to about 1 km, and kept on this device only. The request carries nothing else.
   Sun: Cancer Council Australia asks for sun protection at UV 3 or more, whatever the temperature.
   Heat: 30 and 35 degrees are this app's own simple cut-offs. The Sports Medicine Australia tool gives risk by sport. */
let WX=get('rwx')||{},wxErr='',wxBusy=0;
const n1=x=>typeof x==='number'&&Number.isFinite(x);
const wxLink=(t,u)=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const wxOk=j=>j&&n1(j.off)&&Array.isArray(j.h)&&j.h.length>=24;
async function wxGet(u){const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{const r=await fetch(u,{signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(t)}}
async function wxLoad(force){if(!n1(WX.lat)||wxBusy||(!force&&WX.d&&Date.now()-WX.at<36e5&&WX.d.h[0]?.length>6))return;wxBusy=1;const la=WX.lat,lo=WX.lon;
 try{const j=await wxGet(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&hourly=temperature_2m,apparent_temperature,uv_index,precipitation_probability,wind_gusts_10m,relative_humidity_2m&timezone=auto&forecast_days=2`),H=j.hourly,
   d={off:j.utc_offset_seconds,h:H.time.map((t,i)=>[t,H.temperature_2m[i],H.apparent_temperature[i],H.uv_index[i]??0,H.precipitation_probability[i]??0,H.wind_gusts_10m[i]??0,H.relative_humidity_2m?.[i]??null]).filter(x=>n1(x[1])&&n1(x[2]))};
  if(!wxOk(d))throw 0;if(WX.lat===la&&WX.lon===lo){WX.d=d;WX.at=Date.now();wxErr='';save('rwx',WX)}}
 catch(e){wxErr='Couldn’t get the weather. It will try again next time you open the app.'}
 wxBusy=0;if(D&&page==='today'&&!$('dlg').open){const y=scrollY;draw();scrollTo(0,y)}}
/* What's left of today, or tomorrow once it's 8 pm. */
function wxDay(){const d=WX.d;if(!wxOk(d))return null;const now=new Date(Date.now()+d.off*1e3).toISOString(),hr=+now.slice(11,13),tom=hr>=20,date=tom?new Date(Date.now()+d.off*1e3+DAY).toISOString().slice(0,10):now.slice(0,10),
  all=d.h.filter(x=>x[0].slice(0,10)===date).map(x=>({h:+x[0].slice(11,13),t:x[1],f:x[2],u:x[3],r:x[4],g:x[5]})),L=all.filter(x=>tom||x.h>=hr);if(!L.length||all.length<20)return null;
 const mx=(a,k)=>Math.max(...a.map(x=>x[k])),sun=L.filter(x=>x.u>=3),D1=L.filter(x=>x.h>=5&&x.h<=20),ok=D1.filter(x=>x.f<28&&x.u<3),runs=[];ok.forEach(x=>{const r=runs.at(-1);r&&r[1]===x.h?r[1]++:runs.push([x.h,x.h+1])});
 return{tom,date,t:mx(L,'t'),f:mx(L,'f'),lo:Math.min(...L.map(x=>x.f)),u:mx(L,'u'),r:mx(L,'r'),g:mx(L,'g'),sun:sun.length?[sun[0].h,sun.at(-1).h+1]:null,runs,first:D1[0]?.h,cool:[...D1].sort((a,b)=>a.f-b.f)[0]}}
const h12=h=>`${h%12||12} ${h%24<12?'am':'pm'}`;
const wxWin=(r,first)=>r[0]<=first&&r[1]>=21?'Any time':r[0]<=first?`Before ${h12(r[1])}`:r[1]>=21?`After ${h12(r[0])}`:`${h12(r[0])}–${h12(r[1])}`;
function wxCard(k){if(k!==latest)return'';
 if(!n1(WX.lat))return WX.off?'':`<h3 class="sec">Weather</h3><div class="card"><h3>Add your local weather</h3><p class="mut" style="margin:3px 0 10px">Get heat, water and sunscreen reminders here.</p><button class="btn pri" data-a="weather">Choose your town</button></div>`;
 const w=wxDay(),day=w?.tom?'tomorrow':'today';if(!w||Date.now()-WX.at>432e5)return wxErr?`<h3 class="sec">Weather</h3><div class="card"><p class="mut">${wxErr}</p></div>`:'';
 const hot=Math.max(w.t,w.f)>=30,vhot=Math.max(w.t,w.f)>=35,T=Math.round(w.t),F=Math.round(w.f),U=Math.round(w.u),R=[];
 R.push(rw(esc(WX.n||'Your area'),`Feels like ${F}°${w.r>=20?`, ${Math.round(w.r)}% chance of rain`:''}`,`<span${hot?` style="color:var(--${vhot?'bad':'mid'})"`:''}>${T}°</span>`,`<p>Highest temperature for ${w.tom?'tomorrow':'the rest of today'}. ${w.g>=50?`Gusts up to ${Math.round(w.g)} km/h, so take care on the bike. `:''}</p><p>${wxLink('Weather data by Open-Meteo.com','https://open-meteo.com/')} (${wxLink('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/')}).</p><button class="btn" data-a="weather">Change town</button>`));
 if(hot)R.push(rw('Take water',vhot?'Very hot. Keep training short and easy':'Drink before, during and after',vhot?'Extra':'Yes',`<p>You sweat more in the heat, so start the day well hydrated, sip as you go and keep drinking afterwards. For more than an hour of hard exercise, have something salty or an electrolyte drink too.</p><p>Heart rate runs higher in the heat, so go by effort and slow down.</p><p><b class="tm">Stop and cool down</b> if you feel dizzy, sick or get a headache. Confusion or collapse is an emergency, so call for an ambulance.</p><p>${wxLink('Heat risk for your sport, Sports Medicine Australia','https://sma-heat-policy.sydney.edu.au/')}</p>`));
 if(w.sun)R.push(rw('Sunscreen and hat',`Needed ${h12(w.sun[0])}–${h12(w.sun[1])}`,`UV ${U}`,`<p>Use SPF 50 or higher and put it on 20 minutes before you go out. Reapply every 2 hours, and after sweating or swimming.</p><p>This goes by UV, not temperature. You can burn on a cool or cloudy day.</p><p>${wxLink('Cancer Council Australia','https://www.cancer.org.au/cancer-information/causes-and-prevention/sun-safety/sunscreen/basics')}</p>`));
 if((hot||w.u>=8)&&w.cool){const g=w.runs.map(r=>wxWin(r,w.first));R.push(rw('Best time outside',g.length>1?`Or ${g.at(-1).toLowerCase()}`:g.length?'Cooler, with low UV':`Coolest hour, feels like ${Math.round(w.cool.f)}°`,g.length?g[0]:`${h12(w.cool.h)}`,`<p>${g.length?'It feels under 28° and UV is below 3 at these times.':'It stays hot or sunny through the day, so indoors may be better for a hard session.'}</p>`))}
 if(w.f<=8)R.push(rw('Warm up for longer','It’s cold out',Math.round(w.lo)+'°','<p>Wear layers and add 5–10 minutes of easy movement first.</p>'));
 return`<h3 class="sec">Weather ${day}</h3><div class="card rows">${R.join('')}</div>`}
/* One chip beside the sleep and HRV chips, only when there's something to act on. */
const wxChip=k=>{if(k!==latest||!n1(WX.lat)||Date.now()-WX.at>432e5)return[];const w=wxDay();if(!w||w.tom)return[];const m=Math.max(w.t,w.f);return m>=30?[[`${Math.round(w.t)}° today, take water`,m>=35?-1:0]]:w.u>=3?[[`UV ${Math.round(w.u)}, wear sunscreen`,0]]:[]};
SH.weather=()=>{dlg('Local weather',`<p class="mut" style="margin-bottom:12px">Search for your suburb or town, or use your phone’s location.</p><form id="wxf" class="nf"><input id="wxq" aria-label="Suburb or town" autocomplete="off" placeholder="Suburb or town" maxlength="60"><button class="btn pri">Search</button></form><div id="wxr" class="rows" style="margin:10px 0"></div><p id="wx-err" role="alert" style="color:var(--bad)"></p><button class="btn" data-wx="here">Use my location</button> <button class="btn" data-wx="off">${n1(WX.lat)?'Turn weather off':'No thanks'}</button><p class="note" style="margin-top:16px">Your place is rounded to about 1 km, kept on this device and sent only to Open-Meteo to get the forecast. None of your health data is sent.</p>`)};
let wxHits=[];
function wxSet(la,lo,n){WX={lat:+la.toFixed(2),lon:+lo.toFixed(2),n:String(n).slice(0,60)};save('rwx',WX);wxErr='';$('dlg').close();draw();wxLoad(true)}
async function wxFind(q){q=q.trim();const E=$('wx-err');E.textContent='';$('wxr').innerHTML='';if(q.length<2)return E.textContent='Type at least 2 letters.';
 try{const j=await wxGet('https://geocoding-api.open-meteo.com/v1/search?count=6&language=en&format=json&name='+encodeURIComponent(q));wxHits=(j.results||[]).filter(x=>n1(x.latitude)&&n1(x.longitude));if(!$('wxr'))return;
  if(!wxHits.length)return E.textContent='No match. Try a nearby town or city.';$('wxr').innerHTML=wxHits.map((x,i)=>`<button class="rw all" data-wx="${i}"><span><b>${esc(x.name)}</b><small>${esc([x.admin1,x.country].filter(Boolean).join(', '))}</small></span>${ic('r')}</button>`).join('')}
 catch(e){if($('wx-err'))$('wx-err').textContent='Couldn’t search. Check your connection and try again.'}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-wx]');if(!b)return;const v=b.dataset.wx;
 if(v==='off'){WX={off:1};save('rwx',WX);$('dlg').close();return draw()}
 if(v==='here'){const E=$('wx-err');if(!navigator.geolocation)return E.textContent='This browser can’t share your location. Search instead.';E.textContent='';b.disabled=true;b.textContent='Finding you…';
  return navigator.geolocation.getCurrentPosition(p=>wxSet(p.coords.latitude,p.coords.longitude,'Your area'),()=>{if(!$('wx-err'))return;$('wx-err').textContent='Location wasn’t allowed or couldn’t be found. Search instead.';b.disabled=false;b.textContent='Use my location'},{timeout:12000,maximumAge:36e5})}
 const x=wxHits[+v];if(x)wxSet(x.latitude,x.longitude,x.name)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wxLoad()});
const wxSetCard=()=>`<div class="card"><h3>Local weather</h3><p class="mut" style="margin:3px 0 10px">${n1(WX.lat)?'Showing '+esc(WX.n)+'.':'Off.'} Heat, water and sunscreen reminders on Today.</p><button class="btn" data-a="weather">${n1(WX.lat)?'Change town':'Choose your town'}</button></div>`;
