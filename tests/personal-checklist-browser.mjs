// Synthetic browser fixture. All requests go to a loopback mock; never use a production account.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
const api='http://127.0.0.1:4188',url='http://127.0.0.1:4187';
assert.equal(process.env.VITE_SUPABASE_URL,api,'Use loopback mock only');
const owner='00000000-0000-4000-8000-000000000011',other='00000000-0000-4000-8000-000000000012',password='Synthetic-only-123!';
const user=id=>({id,aud:'authenticated',role:'authenticated',email:(id===owner?'test_owner':'test_other')+'@lms.example.com',app_metadata:{lms_username:id===owner?'test_owner':'test_other'},user_metadata:{},created_at:'2030-01-01T00:00:00Z'});
const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const token=id=>enc({alg:'HS256',typ:'JWT'})+'.'+enc({sub:id,role:'authenticated',exp:Math.floor(Date.now()/1000)+7200})+'.synthetic';
const getId=req=>{try{return JSON.parse(Buffer.from((req.headers.authorization??'').split('.')[1],'base64url').toString()).sub}catch{return ''}};
const plan={version:1,title:'Synthetic personal checklist',subtitle:'Test fixture only',timezone:'Asia/Ho_Chi_Minh',days:[{date:'2030-01-01',goal:'Test goal 1',tasks:['a','b','conditional','care']},{date:'2030-01-02',goal:'Test goal 2',tasks:['a','care']}],tasks:[{id:'a',time:'08:00',section:'Morning',title:'Synthetic A',kind:'med',drug:'x',before:['Before A'],during:['During A'],after:['After A']},{id:'b',time:'08:00',section:'Morning',title:'Synthetic B',kind:'med',drug:'y',before:['Before B'],during:['During B'],after:['After B']},{id:'conditional',time:'21:00',section:'Evening',title:'Synthetic conditional',kind:'epi',before:['Before'],during:['During'],after:['After']},{id:'care',time:'22:00',section:'Evening',title:'Synthetic care',kind:'care',before:['Before'],during:['During'],after:['After']}],medications:[{id:'x',name:'Test X',total:2},{id:'y',name:'Test Y',total:1}],warning:['Test only'],confirmLabel:'Test schedule confirmed',epiLabel:'Test doctor allowed',dayNotice:'Test notice',noteHint:'Test note',settingsHint:'Test setting',prescription:['Synthetic'],references:[],contact:{label:'Test',url:'tel:123'}};
let savedPlan=null;const entries=new Map();
const mock=createServer(async(req,res)=>{const u=new URL(req.url,api),id=getId(req);const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':req.headers['access-control-request-headers']??'*','Access-Control-Allow-Methods':'GET,POST,PATCH,DELETE,OPTIONS','Access-Control-Expose-Headers':'Content-Range','Content-Type':'application/json','Cache-Control':'no-store'};
 const send=(code,data)=>{res.writeHead(code,cors);res.end(JSON.stringify(data))};if(req.method==='OPTIONS'){res.writeHead(204,cors);res.end();return}
 let body={};if(req.method!=='GET'){let raw='';for await(const chunk of req)raw+=chunk;try{body=JSON.parse(raw)}catch{}}
 if(u.pathname==='/auth/v1/token'){const uid=body.email==='test_owner@lms.example.com'?owner:other;return send(200,{access_token:token(uid),refresh_token:'synthetic-refresh-'+uid,token_type:'bearer',expires_in:7200,user:user(uid)})}
 if(u.pathname==='/auth/v1/user')return id?send(200,user(id)):send(401,{message:'Unauthorized'});
 if(u.pathname==='/auth/v1/logout'){return send(200,{})}
 if(u.pathname==='/rest/v1/personal_checklist_plans'){
  if(!id)return send(401,{message:'Unauthorized'});if(id!==owner)return send(200,[]);
  if(req.method==='PATCH'){if(savedPlan)return send(200,null);savedPlan=body.plan;return send(200,{user_id:owner})}
  return send(200,[u.searchParams.get('select')==='user_id'?{user_id:owner}:{plan:savedPlan}]);
 }
 if(u.pathname==='/rest/v1/personal_checklist_entries'){
  if(id!==owner)return send(req.method==='GET'?200:403,req.method==='GET'?[]:{message:'Denied'});if(req.method==='GET')return send(200,[...entries.values()]);
  const k=req.method==='POST'?body.entry_key:u.searchParams.get('entry_key')?.slice(3),old=entries.get(k);
  if(req.method==='POST'&&old)return send(409,{code:'23505',message:'Duplicate'});
  if(req.method==='PATCH'&&String(old?.revision)!==u.searchParams.get('revision')?.slice(3))return send(200,null);
  const row={entry_key:k,value:body.value,revision:body.revision};entries.set(k,row);return send(req.method==='POST'?201:200,row);
 }
 if(u.pathname==='/rest/v1/rpc/lms_catalog')return send(200,[]);
 if(u.pathname.startsWith('/rest/v1/rpc/'))return send(200,{});
 if(u.pathname.startsWith('/rest/v1/'))return send(200,[]);
 return send(404,{message:'Mock only'});
});
await new Promise((resolve,reject)=>{mock.on('error',reject);mock.listen(4188,'127.0.0.1',resolve)});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--config','apps/web/vite.config.ts','--host','127.0.0.1','--port','4187','--strictPort'],{stdio:'inherit'});let browser;
async function until(fn,label){for(let i=0;i<120;i++){if(await fn())return;await new Promise(r=>setTimeout(r,250))}throw Error('Timeout: '+label)}
try{
 await until(async()=>{try{return (await fetch(url)).ok}catch{return false}},'vite');
 browser=await chromium.launch();const A=await browser.newContext({viewport:{width:1440,height:900}}),B=await browser.newContext({viewport:{width:390,height:844}}),C=await browser.newContext({viewport:{width:390,height:844}});
 const login=async(ctx,name)=>{const p=await ctx.newPage();await p.goto(url+'/#/personal/yag');await p.locator('input[autocomplete="username"]').fill(name);await p.locator('input[autocomplete="current-password"]').fill(password);await p.getByRole('button',{name:'Đăng nhập',exact:true}).click();return p};
 const a=await login(A,'test_owner');a.on('dialog',d=>d.accept());await a.getByRole('button',{name:'Nhập kế hoạch JSON'}).waitFor();await a.locator('.personal-checklist input[type=file]').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(plan))});await a.locator('.pc-daybar').waitFor();
 assert.equal(await a.locator('.pc-days button').count(),2);await a.getByRole('button',{name:'Mở YAG – Phục hồi da'}).waitFor();
 const b=await login(B,'test_owner');await b.locator('.pc-daybar').waitFor();assert.ok(await b.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'mobile viewport overflow');
 const c=await login(C,'test_other');await c.getByText('Tài khoản không có quyền truy cập.',{exact:true}).waitFor();assert.equal(await c.locator('.pc-stats').count(),0);assert.equal(await c.getByRole('button',{name:'Mở YAG – Phục hồi da'}).count(),0);
 const toolbar=async(p,allowed)=>{assert.equal(await p.locator('.header-right .study-ai-toggle').count(),1,'one AI launcher');assert.equal(await p.locator('.header-right .calculator-launch').count(),1,'one calculator launcher');assert.equal(await p.locator('.header-right .personal-checklist-launch').count(),allowed?1:0,'one authorized personal launcher')};
 await toolbar(a,true);await b.getByRole('button',{name:'Mở YAG – Phục hồi da'}).waitFor();await toolbar(b,true);await toolbar(c,false);
 for(let i=0;i<3;i++){await b.getByRole('button',{name:'Mở YAG – Phục hồi da'}).click();await b.locator('.screen-home').waitFor();await toolbar(b,true);await b.getByRole('button',{name:'Mở YAG – Phục hồi da'}).click();await b.locator('.pc-daybar').waitFor();await toolbar(b,true)}
 const first=p=>p.getByRole('button',{name:/Ngày 1, /}).click();await first(a);await first(b);
 const task=(p,id)=>p.locator('[data-task="'+id+'"]');
 await task(a,'a').getByRole('button',{name:'Đã uống đúng 1 viên',exact:true}).click();
 await until(()=>entries.get('outcome:0:a')?.value==='taken','A dose uploaded');assert.equal(entries.has('outcome:0:b'),false);
 await task(a,'b').getByRole('button',{name:/Không uống/}).click();await until(()=>entries.get('outcome:0:b')?.value==='skipped','B skip uploaded');
 assert.match(await a.locator('.pc-stats').innerText(),/1\/2/);assert.match(await a.locator('.pc-stats').innerText(),/0\/1/);
 await b.getByRole('button',{name:/Đồng bộ$/}).click();await b.waitForFunction(()=>document.querySelector('.pc-stats')?.textContent.includes('1/2'));
 assert.equal(await task(a,'conditional').getByRole('button',{name:'Đã bôi theo chỉ định',exact:true}).isDisabled(),true);
 await a.getByLabel('Test doctor allowed').click();await until(()=>entries.get('epiAllowed')?.value===true,'doctor flag');await task(a,'conditional').getByRole('button',{name:/Chưa bôi/}).click();await until(()=>entries.get('outcome:0:conditional')?.value==='paused','paused');
 await a.getByLabel('Test schedule confirmed').click();await until(()=>entries.get('schedule')?.value.confirmed===true,'schedule confirm');await a.waitForFunction(()=>Array.from(document.querySelectorAll('.pc-warning input')).some(e=>e.checked&&e.parentElement.textContent.includes('Test schedule confirmed')));await a.getByText('Cài đặt giờ và sao lưu',{exact:true}).click();await a.getByLabel('Giờ Synthetic A',{exact:true}).fill('09:15');await until(()=>entries.get('schedule')?.value.confirmed===false,'changed time invalidates confirm');
 const note=a.getByRole('textbox',{name:'Nhật ký hôm nay'});await note.fill('Synthetic note only');await note.blur();await until(()=>entries.get('note:0')?.value==='Synthetic note only','note upload');
 await a.evaluate(async()=>{await navigator.serviceWorker.ready});await a.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await A.setOffline(true);await a.reload();await a.locator('.pc-daybar').waitFor();await a.getByRole('button',{name:'Mở YAG – Phục hồi da'}).waitFor();await toolbar(a,true);await first(a);assert.match(await a.locator('.pc-stats').innerText(),/1\/2/);assert.equal(await a.getByRole('textbox',{name:'Nhật ký hôm nay'}).inputValue(),'Synthetic note only');
 await task(a,'a').locator('.pc-task-head').click();await task(a,'a').getByRole('button',{name:'Chưa ghi nhận',exact:true}).click();await a.waitForFunction(()=>document.querySelector('.pc-stats')?.textContent.includes('0/2'));assert.equal(entries.get('outcome:0:a').value,'taken');
 await A.setOffline(false);await until(()=>entries.get('outcome:0:a')?.value==='','offline changes synced');await b.getByRole('button',{name:/Đồng bộ$/}).click();await b.waitForFunction(()=>document.querySelector('.pc-stats')?.textContent.includes('0/2'));
 await a.getByRole('button',{name:'Mở YAG – Phục hồi da'}).waitFor();await toolbar(a,true);await toolbar(b,true);
 // Verify the scroll surface fills the available layout on desktop and phone.
 for(const p of [a,b]){const geometry=await p.locator('main.screen-personal').evaluate(el=>({right:el.getBoundingClientRect().right,parentRight:el.parentElement.getBoundingClientRect().right,maxWidth:getComputedStyle(el).maxWidth,scrollbar:getComputedStyle(el).scrollbarWidth}));assert.ok(Math.abs(geometry.right-geometry.parentRight)<=2,'scroll surface ends at layout edge');assert.equal(geometry.maxWidth,'none');assert.equal(geometry.scrollbar,'thin')}
 // Simulated calendar only, no real plan or account data. Offline avoids expiring mock tokens.
 await A.setOffline(true);await a.clock.setFixedTime(new Date('2030-01-01T16:59:59Z'));await a.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await a.waitForFunction(()=>document.querySelector('.pc-daybar h2')?.textContent.includes('01/01/2030'));
 await a.clock.setFixedTime(new Date('2030-01-01T17:00:00Z'));await a.waitForFunction(()=>document.querySelector('.pc-daybar h2')?.textContent.includes('02/01/2030'));assert.match(await a.locator('.pc-calendar-state').innerText(),/Hôm nay/);
 await first(a);await a.waitForTimeout(1100);assert.match(await a.locator('.pc-daybar h2').innerText(),/01\/01\/2030/);
 await a.clock.setFixedTime(new Date('2030-01-02T17:00:00Z'));await a.evaluate(()=>window.dispatchEvent(new Event('pageshow')));await a.waitForFunction(()=>document.querySelector('.pc-calendar-state')?.textContent.includes('Đã qua ngày cuối'));assert.match(await a.locator('.pc-daybar h2').innerText(),/02\/01\/2030/);
 console.log('PASS: full-width scroll surface, Vietnam midnight auto-rollover, manual navigation and end-of-plan boundary');
 console.log('PASS: unique toolbar launchers across permission changes, route switches, offline/reconnect');
 console.log('PASS: synthetic private import, 390px mobile, owner isolation, per-dose counts, conditional outcome, schedule invalidation, notes, offline/reconnect, second device');
}finally{await browser?.close();server.kill();await new Promise(resolve=>mock.close(resolve))}
