// End-to-end UI uses real Supabase Auth and PostgREST against a throwaway local stack.
// Deliberately refuse a non-loopback endpoint. Never use production accounts.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createClient} from '@supabase/supabase-js';
import {spawn} from 'node:child_process';
const api=process.env.VITE_SUPABASE_URL,key=process.env.VITE_SUPABASE_PUBLISHABLE_KEY,service=process.env.TEST_SERVICE_KEY;
assert.ok(api&&/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(api),'Local endpoint only');
assert.ok(key&&service,'Missing local keys');
const opts={auth:{persistSession:false,autoRefreshToken:false}};
const admin=createClient(api,service,opts);
const password='Synthetic-test-only-123!';
const make=async username=>{const {data,error}=await admin.auth.admin.createUser({email:username+'@lms.example.com',password,email_confirm:true,app_metadata:{lms_username:username}});if(error)throw error;return data.user.id;};
const uid=await make('im1025test_a'),uidB=await make('im1025test_b');
const table='im1025_shadowing_events';
const rows=async()=>{const {data,error}=await admin.from(table).select('*').eq('user_id',uid);if(error)throw error;return data;};
async function until(fn,label){for(let n=0;n<100;n++){if(await fn())return;await new Promise(r=>setTimeout(r,200));}throw Error('Timeout: '+label);}
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--config','apps/web/vite.config.ts','--host','127.0.0.1','--port','4175','--strictPort'],{stdio:'inherit'});
const url='http://127.0.0.1:4175';let browser;
try{
 await until(async()=>{try{return (await fetch(url)).ok;}catch{return false;}},'vite');
 browser=await chromium.launch({headless:true});
 const A=await browser.newContext({viewport:{width:1280,height:800}}),B=await browser.newContext({viewport:{width:390,height:844}}),C=await browser.newContext({viewport:{width:390,height:844}});
 const route=url+'/#/course/IM1025/111';
 const login=async(ctx,un)=>{const p=await ctx.newPage();await p.goto(route);await p.locator('input[autocomplete="username"]').fill(un);await p.locator('input[autocomplete="current-password"]').fill(password);await p.getByRole('button',{name:'Đăng nhập',exact:true}).click();await p.locator('.im1025-shadowing textarea').waitFor({timeout:30000});return p;};
 const a=await login(A,'im1025test_a'),b=await login(B,'im1025test_a'),c=await login(C,'im1025test_b');
 const input=p=>p.locator('.im1025-shadowing textarea');
 const textFor=async p=>(await input(p).getAttribute('aria-label')).replace('Gõ lại: ','');
 const type=async p=>{await input(p).fill(await textFor(p));};
 const progress=async p=>Number(await p.locator('.im1025-shadowing progress').getAttribute('value'));
 const waitProgress=(p,n)=>p.waitForFunction(v=>document.querySelector('.im1025-shadowing progress')?.value===v,n);
 const sync=async p=>{await p.getByRole('button',{name:'Đồng bộ',exact:true}).click();};
 const star=p=>p.locator('.im1025-shadowing .shadow-star').first();
 assert.equal(await progress(a),0);assert.equal(await progress(b),0);assert.equal(await progress(c),0);
 await star(a).click();await a.waitForFunction(()=>document.querySelector('.im1025-shadowing .shadow-star')?.getAttribute('aria-pressed')==='true');
 await type(a);await waitProgress(a,1);
 await until(async()=>{const r=await rows();return r.some(x=>x.kind==='segment'&&x.value===0)&&r.some(x=>x.kind==='segment_star'&&x.value===1);},'device A upload');
 await sync(b);await waitProgress(b,1);
 await b.goto(url+'/#/course/IM1025/121');await b.getByRole('button',{name:/Gõ lại tất cả/}).waitFor();
 await b.goto(route);await waitProgress(b,1);
 assert.equal(await progress(c),0);assert.equal(await star(c).getAttribute('aria-pressed'),'false');
 console.log('PASS: same account on two independent devices; other account isolated.');
 // Cold offline open in the cloud build, not only local-preview.
 await a.evaluate(async()=>{await navigator.serviceWorker.ready;});await a.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await input(a).fill('Phân tích');await a.waitForTimeout(250);
 await a.close();await A.setOffline(true);
 const ao=await A.newPage();await ao.goto(route);await waitProgress(ao,1);
 await ao.waitForFunction(()=>document.querySelector('.im1025-shadowing textarea')?.value==='Phân tích');
 await type(ao);await waitProgress(ao,2);assert.equal((await rows()).filter(r=>r.kind==='segment').length,1);
 await A.setOffline(false);await sync(ao);await until(async()=>(await rows()).filter(r=>r.kind==='segment').length===2,'offline outbox reconnect');await sync(b);await waitProgress(b,2);
 console.log('PASS: cloud-auth cold offline open, draft restoration, offline completion, reconnect and device B sync.');
 // Deliberate write failure: do not discard the outbox.
 await A.route('**/rest/v1/im1025_shadowing_events*',route=>route.request().method()==='POST'?route.abort('failed'):route.continue());
 await type(ao);await waitProgress(ao,3);await ao.getByText(/Chưa đồng bộ/).first().waitFor();
 assert.equal((await rows()).filter(r=>r.kind==='segment').length,2);
 await A.unroute('**/rest/v1/im1025_shadowing_events*');await sync(ao);await until(async()=>(await rows()).filter(r=>r.kind==='segment').length===3,'failed write retry');await sync(b);await waitProgress(b,3);
 // Two tabs share a single account cache; disjoint star toggles must both survive.
 const b2=await B.newPage();await b2.goto(route);await waitProgress(b2,3);
 await b.getByRole('button',{name:/Mở đoạn 2:/}).click();
 await b2.getByRole('button',{name:/Mở đoạn 3:/}).click();
 await Promise.all([star(b).click(),star(b2).click()]);
 await until(async()=>{const r=await rows();return r.some(x=>x.kind==='segment_star'&&x.value===3)&&r.some(x=>x.kind==='segment_star'&&x.value===5);},'two tabs union');
 // Real PostgREST policy, not a fake auth.uid().
 const other=createClient(api,key,opts);const auth=await other.auth.signInWithPassword({email:'im1025test_b@lms.example.com',password});assert.ifError(auth.error);assert.equal(auth.data.user.id,uidB);
 const foreign=await other.from(table).select('*').eq('user_id',uid);assert.ifError(foreign.error);assert.deepEqual(foreign.data,[]);
 const denied=await other.from(table).insert({user_id:uid,event_id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',cluster_id:11101,kind:'segment',value:4});assert.ok(denied.error,'cross-account insert must fail');
 const unauth=createClient(api,key,opts);const anon=await unauth.from(table).select('*');assert.ok(anon.error,'anonymous select must fail');
 assert.equal(await progress(c),0);
 console.log('PASS: failed write retry, two-tab union, real Auth/PostgREST RLS.');

 // Block an unsynced IM1025 logout rather than offering destructive discard.
 await A.route('**/rest/v1/im1025_shadowing_events*',route=>route.request().method()==='POST'?route.abort('failed'):route.continue());
 await type(ao);await waitProgress(ao,4);
 await ao.goto(url+'/#/account');
 await ao.getByRole('button',{name:'Đăng xuất',exact:true}).click();
 await ao.getByText(/IM1025 còn .*thay đổi chưa đồng bộ/).waitFor({timeout:30000});
 await ao.goto(route);await waitProgress(ao,4);
 assert.equal((await rows()).filter(r=>r.kind==='segment').length,3);
 await A.unroute('**/rest/v1/im1025_shadowing_events*');await sync(ao);
 await until(async()=>(await rows()).filter(r=>r.kind==='segment').length===4,'logout guard retry');
 await ao.goto(url+'/#/account');
 ao.on('dialog',d=>d.accept());
 await ao.getByRole('button',{name:'Đăng xuất',exact:true}).click();
 await ao.locator('input[autocomplete="username"]').waitFor({timeout:30000});
 await ao.locator('input[autocomplete="username"]').fill('im1025test_b');
 await ao.locator('input[autocomplete="current-password"]').fill(password);
 await ao.getByRole('button',{name:'Đăng nhập',exact:true}).click();
 await ao.goto(route);await waitProgress(ao,0);
 assert.equal(await star(ao).getAttribute('aria-pressed'),'false');
 await sync(b);await waitProgress(b,4);
 console.log('PASS: logout blocked with pending IM1025 events, retry, account switch isolation, other device preserves progress.');
 await A.close();await B.close();await C.close();
}finally{await browser?.close();server.kill();}
