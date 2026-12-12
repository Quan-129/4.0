// Public GET requests only; no credentials, no account data, no writes to production.
const origin='https://4-0.minhquan12092005.workers.dev';
async function fetchText(path){
 const u=new URL(path,origin);
 if(u.origin!==origin)throw Error('Unexpected cross-origin asset');
 u.searchParams.set('kqp_smoke',String(Date.now()));
 const r=await fetch(u,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw Error('HTTP '+r.status+' '+u.pathname);
 return await r.text();
}
async function check(){
 const html=await fetchText('/');
 const paths=[...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+\.js)"/g)].map(m=>m[1]);
 if(!paths.length)throw Error('No JS entry found');
 const visited=new Set();let found=false,entry=false;
 for(const p of paths){const main=await fetchText(p);visited.add(p);if(main.includes('KanjiQuickPlayHost'))entry=true;
  const assets=[...new Set([...main.matchAll(/(?:\.\/|\/assets\/)([A-Za-z0-9_.-]+\.js)/g)].map(m=>'/assets/'+m[1]))];
  const kqp=assets.filter(p=>p.includes('KanjiQuickPlayHost'));
  for(const path of kqp){const chunk=await fetchText(path);if(chunk.includes('QUICK PLAY v0.11')&&chunk.includes('Kanji Quick Play'))found=true;}
 }
 if(!entry||!found)throw Error('Current production bundles do not yet contain Quick Play v0.11');
 const sw=await fetchText('/sw.js');
 if(!sw.includes('KanjiQuickPlayHost'))throw Error('Quick Play not in production app-shell precache');
 console.log('PASS: production HTTP 200, real Kanji Quick Play v0.11 lazy chunk and service worker precache verified at '+origin);
}
for(let i=1;i<=12;i++){try{await check();process.exit(0);}catch(e){console.log('Attempt '+i+': '+e.message);if(i<12)await new Promise(r=>setTimeout(r,10000));}}
throw Error('Could not verify current production Quick Play deployment');
