// Synthetic Kanji only. Verify actual host, IndexedDB, app-shell PWA and automatic game rotation.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
await mkdir('apps/web/dist/local-content',{recursive:true});
await writeFile('apps/web/dist/local-content/catalog.json','[]');
const url='http://127.0.0.1:4175';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--config','apps/web/vite.config.ts','--host','127.0.0.1','--port','4175','--strictPort'],{stdio:'inherit'});
const entries=[['改善','かいぜん','kaizen','Cải thiện','Cải thiện'],['判断','はんだん','handan','Phán đoán','Nhận định'],['維持','いじ','iji','Duy trì','Giữ gìn'],['対策','たいさく','taisaku','Đối sách','Biện pháp']];
const pack={schema:'n2-day-1',course:'kanji',day:1,source:'Synthetic test fixture',groups:[{title:'Fixture',items:entries.map(([jp,furigana,romaji,hanviet,meaning],i)=>({id:'fixture-'+i,jp,furigana,romaji,hanviet,meaning,source:'Synthetic fixture',steps:['Fixture'],styles:Array.from({length:4},()=>[{text:'Fixture'}])}))}]};
const getState=()=>new Promise((resolve,reject)=>{const req=indexedDB.open('kanji-water-slice-v1');req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result;if(!db.objectStoreNames.contains('state')){db.close();resolve(null);return;}const r=db.transaction('state').objectStore('state').get('host:local-preview');r.onsuccess=()=>{db.close();resolve(r.result??null);};r.onerror=()=>{db.close();reject(r.error);};};});
const full=t=>t.length===4&&t.every(x=>x.id===t[0].id)&&new Set(t.map(x=>x.f)).size===4;
function solve(board){const seen=new Set();let count=0;function dfs(b){if(b.every(t=>!t.length||full(t)))return [];if(++count>50000)return null;const key=b.map(t=>t.map(x=>x.id).join(',')).sort().join('|');if(seen.has(key))return null;seen.add(key);for(let i=0;i<b.length;i++){let emptyTried=false;for(let j=0;j<b.length;j++){if(i===j||!b[i].length||b[j].length>=4||full(b[i])||b[j].length&&b[i].at(-1).id!==b[j].at(-1).id)continue;if(!b[j].length){if(emptyTried||b[i].length===1)continue;emptyTried=true;}const n=structuredClone(b);n[j].push(n[i].pop());const rest=dfs(n);if(rest)return [[i,j],...rest];}}return null;}return dfs(board);}
let browser;
try{
 for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
 let page=await context.newPage();const errors=[];const watch=p=>p.on('pageerror',e=>errors.push(e.message));watch(page);
 await page.goto(url+'/#/n2/kanji/1/legacy');
 await page.getByText('Nhập tệp dự phòng',{exact:true}).click();
 await page.getByLabel('Nhập gói ngày').setInputFiles({name:'synthetic-kanji.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(pack))});
 // Wait for the real import to complete; the import section disappears once the pack is valid.
 await page.getByText('Chưa có học liệu trên thiết bị',{exact:true}).waitFor({state:'hidden'});
 await page.goto(url+'/#/n2/kanji/1');
 await page.locator('[data-act=play]').waitFor();
 assert.match(await page.locator('.kqp-stage .home').innerText(),/4 mục từ từ kho 4.0/);
 await page.locator('[data-act=play]').click();
 await page.locator('.kqp-stage[data-game=water]').waitFor();
 let state=await page.evaluate(getState);assert.ok(state.stage);assert.equal(state.extra.game,'water');
 assert.ok(state.stage.words.every(w=>w.id.startsWith('n2:kanji:1:fixture-')));
 const solution=solve(state.stage.board);assert.ok(solution?.length);
 async function move(pair){const before=await page.evaluate(getState);await page.locator('[data-tube="'+pair[0]+'"]').click();await page.locator('[data-tube="'+pair[1]+'"]').click();await page.waitForFunction(async ({id,moves})=>{const r=await new Promise(resolve=>{const q=indexedDB.open('kanji-water-slice-v1');q.onsuccess=()=>{const d=q.result;const g=d.transaction('state').objectStore('state').get('host:local-preview');g.onsuccess=()=>{d.close();resolve(g.result);};};});return r.stage.id!==id||r.stage.moves>moves;},{id:before.stage.id,moves:before.stage.moves});}
 await move(solution[0]);const saved=await page.evaluate(getState);
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.close();await context.setOffline(true);page=await context.newPage();watch(page);
 await page.goto(url+'/#/n2/kanji/1');
 await page.locator('[data-act=play]').click();
 await page.locator('.kqp-stage[data-game=water]').waitFor();
 const resumed=await page.evaluate(getState);assert.deepEqual(resumed.stage.board,saved.stage.board);assert.equal(resumed.stage.id,saved.stage.id);
 const remaining=solve(resumed.stage.board);assert.ok(remaining);for(const pair of remaining)await move(pair);
 await page.waitForFunction(()=>document.querySelector('main')!==null&&Array.from(document.querySelectorAll('*')).some(e=>e.shadowRoot?.querySelector('.kqp-stage[data-game]:not([data-game=water]):not([data-game=home])')));
 const visited=new Set(['water']);for(let i=0;i<6;i++){
  const s=await page.evaluate(getState);visited.add(s.extra.game);
  for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width);}
  if(i<5){const next=s.round+1;await page.locator('[data-act=skip]').click();await page.locator('.kqp-stage .status').getByText('Màn '+next,{exact:true}).waitFor();}
 }
 assert.equal(visited.size,7);assert.deepEqual(errors,[]);console.log('PASS: real host import, actual IndexedDB, offline service-worker reload, Water Sort completion, seven automatic game choices, responsive UI');
 await context.setOffline(false);
 await page.goto(url+'/#/n2/kanji/1/legacy');await page.getByRole('heading',{name:'Hán tự N2'}).waitFor();assert.equal(await page.locator('[data-act=play]').count(),0);
}finally{await browser?.close();server.kill();}
