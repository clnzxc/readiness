/* Keeps METHODS.md in step with the code. Needs Node, no packages. Not used by the app itself.
     node tools/methods.mjs          lists what is out of date and stops with an error if anything is
     node tools/methods.mjs --write  refreshes the version, session table and source list
     node tools/methods.mjs --write --reviewed   also records that the written formulas were checked against the code
   The formulas in METHODS.md are written by hand. This can only say which files changed, so read those before using --reviewed. */
import fs from 'node:fs';import crypto from 'node:crypto';import{fileURLToPath}from'node:url';
const root=fileURLToPath(new URL('..',import.meta.url)),rd=f=>fs.readFileSync(root+f,'utf8').replace(/\r\n/g,'\n'),arg=x=>process.argv.includes(x);
const FILES=['data','model','energy','confidence','coach','cycle','lift','strength','water','weather','habits','gut','gutui','fodmap','poo','log','sore','measure'].map(f=>`js/${f}.js`);
const V=rd('sw.js').match(/readiness-(\d+)/)[1],code=fs.readdirSync(root+'js').filter(f=>f.endsWith('.js')&&f!=='config.js').map(f=>rd('js/'+f)).join('\n');
/* Crossref counts, looked up October to December 2026. Counts for the week plan are read from js/coach.js */
const COUNT={brok:236,moll:80,mesa:48,keyt:247,wind:307,yin:625,nsfq:1206,prat:349,chin:430,boul:304,kim:2168,full:795,scho:556,...Object.fromEntries([...code.match(/CITED=\{([^}]*)\}/)[1].matchAll(/(\w+):(\d+)/g)].map(m=>[m[1],+m[2]]))};
const own=new Set([...code.match(/MINE=\[([^\]]*)\]/)[1].matchAll(/'(\w+)'/g)].map(m=>m[1]));['prat','garc','debt','murr','janz','schn','murm','majr','wang'].forEach(x=>own.add(x));
const gone=new Set([...(code.match(/\[([^\]]*)\]\.forEach\(x=>delete REF/)?.[1]||'').matchAll(/'(\w+)'/g)].map(m=>m[1]));
const S0=[...code.matchAll(/[{,\s](\w+):\['([^']*)','(https[^']*)','([^']*)'\]/g)].filter(m=>!gone.has(m[1])).map(m=>({id:m[1],d:m[2],u:m[3],n:m[4]})),S=[...new Map(S0.map(s=>[s.id,s])).values()];   // a later entry replaces an earlier one, as in the app
const W=[...code.match(/WREF=\[(.*?)\]\];/s)[1].matchAll(/\['([^']*)','([^']*)','([^']*)'/g)].map(m=>({id:m[1]==='Keytel 2005'?'keyt':'',n:m[1],u:m[2],d:m[3]})).filter(w=>!S.some(s=>s.n===w.n));
const cell=x=>x.replace(/\|/g,'\\|'),row=s=>`| [${cell(s.n)}](${s.u.replace(/\(/g,'%28').replace(/\)/g,'%29')}) | ${cell(s.d)} | ${COUNT[s.id]?COUNT[s.id].toLocaleString('en-AU'):own.has(s.id)?'Owner’s list':'Not checked'} |`;
const all=[...S,...W].sort((a,b)=>a.n.localeCompare(b.n)),sources=`${all.length} sources are listed in the app.\n\n| Source | What the app says about it | Citations |\n|---|---|---|\n${all.map(row).join('\n')}`;
const ACS=code.match(/const ACS='([^']*)'/)[1],MENU=new Function('ACS','return '+code.match(/const MENU=(\{[\s\S]*?\n\s*[^\n]*\});\nObject\.values\(MENU\)/)[1])(ACS),nm=Object.fromEntries(S.map(s=>[s.id,s.n]));
const menu=`| Session | Amount | Sources | What the studies don’t say |\n|---|---|---|---|\n${Object.values(MENU).map(q=>`| ${q.n} | ${cell(q.dose)} | ${q.w.map(w=>nm[w[0]]).join('; ')} | ${q.miss||'–'} |`).join('\n')}`;
const sig=Object.fromEntries(FILES.map(f=>[f,crypto.createHash('sha256').update(rd(f)).digest('hex').slice(0,12)]));
let M=rd('METHODS.md');const old=JSON.parse(M.match(/<!-- reviewed (\{.*?\}) -->/)?.[1]||'{}'),changed=FILES.filter(f=>old[f]!==sig[f]);
const put=(n,t)=>{const a=`<!-- auto:${n} -->`,b=`<!-- /auto:${n} -->`,i=M.indexOf(a),j=M.indexOf(b);if(i<0||j<i)throw Error('Missing marker '+n);M=M.slice(0,i+a.length)+'\n'+t+'\n'+M.slice(j)};
const before=M;put('version',`**Describes Strap version ${V}.**`);put('sessions',menu);put('sources',sources);
if(arg('--write')){if(arg('--reviewed'))M=M.replace(/<!-- reviewed .*? -->/,()=>`<!-- reviewed ${JSON.stringify(sig)} -->`);fs.writeFileSync(root+'METHODS.md',M)}
const bad=[];if(M!==before&&!arg('--write'))bad.push('The version, session table or source list is out of date. Run with --write.');
if(changed.length&&!(arg('--write')&&arg('--reviewed')))bad.push('Changed since the formulas were last checked: '+changed.join(', '));
if(!new RegExp(`^\\| ${V} \\|`,'m').test(M))bad.push(`Version ${V} has no line under Version history.`);
console.log(bad.length?bad.join('\n'):`METHODS.md matches version ${V}. ${all.length} sources.`);process.exitCode=bad.length?1:0;
