import test from 'node:test';
import assert from 'node:assert/strict';
import worker,{normalizePayload,TutorQuota} from '../workers/study-tutor.mjs';
const context={key:'IM1025:map:14',course:'IM1025',title:'Cây 14 · PERT',source:'Quiz 10',knowledge:'TE=28',question:'Tính Z',answer:'-0.44',explanation:'(26−28)/√21',answered:false,table:{headers:['a'],rows:[['4']]}};
const payload={context,question:'Giải thích giúp tôi',history:[]};
test('context normalization and role allowlist',()=>{const m=normalizePayload({...payload,history:[{role:'system',content:'bad'},{role:'user',content:'follow up'}]});assert.equal(m[0].role,'system');assert.match(m[1].content,/Quiz 10/);assert.match(m[1].content,/Tính Z/);assert.equal(m.length,4);assert.equal(normalizePayload({...payload,context:{...context,course:'other'}}),null);assert.equal(normalizePayload({...payload,question:'x'.repeat(1501)}),null)});
test('AI worker authenticates, limits and delegates assets',async()=>{const old=globalThis.fetch;let called=0;const env={AI:{run:async(model,args)=>{called++;assert.match(model,/llama/);assert.match(args.messages[1].content,/PERT/);assert.equal(args.max_tokens,650);return {response:'Gợi ý: dùng Z.'}}},TUTOR_LIMIT:{limit:async()=>({success:true})},TUTOR_GLOBAL:{limit:async()=>({success:true})},TUTOR_QUOTA:{idFromName:x=>x,get:()=>({fetch:async()=>Response.json({allowed:true})})},TUTOR_SUPABASE_URL:'https://example.supabase.co',TUTOR_SUPABASE_KEY:'public-test',ASSETS:{fetch:async()=>new Response('static')}};
const request=(headers={},body=payload)=>new Request('https://example.test/api/study-tutor',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
try{globalThis.fetch=async(url,opts)=>{assert.equal(url,'https://example.supabase.co/auth/v1/user');assert.equal(opts.headers.Authorization,'Bearer test.jwt');return Response.json({id:'uid',email:'tester@lms.example.com',app_metadata:{lms_username:'tester'}})};
assert.equal((await worker.fetch(request(),env)).status,401);assert.equal(called,0);
assert.equal((await worker.fetch(request({Authorization:'Bearer test.jwt',Origin:'https://elsewhere.test'}),env)).status,403);
assert.equal((await worker.fetch(request({Authorization:'Bearer test.jwt'}),{...env,TUTOR_LIMIT:{limit:async()=>({success:false})}})).status,429);assert.equal(called,0);
assert.equal((await worker.fetch(request({Authorization:'Bearer test.jwt'}),{...env,TUTOR_QUOTA:{idFromName:x=>x,get:()=>({fetch:async()=>Response.json({allowed:false},{status:429})})}})).status,429);assert.equal(called,0);
const ok=await worker.fetch(request({Authorization:'Bearer test.jwt'}),env);assert.equal(ok.status,200);assert.equal((await ok.json()).answer,'Gợi ý: dùng Z.');assert.equal(called,1);
assert.equal((await worker.fetch(request({Authorization:'Bearer test.jwt'},{...payload,question:'x'.repeat(25000)}),env)).status,413);
assert.equal(await (await worker.fetch(new Request('https://example.test/'),env)).text(),'static');
}finally{globalThis.fetch=old}});

test('Durable quota allows 80 reservations and blocks the 81st',async()=>{let daily;const tx={get:async()=>daily,put:async(k,v)=>{daily=v}};const quota=new TutorQuota({storage:{transaction:async fn=>fn(tx)}});const reserve=()=>quota.fetch(new Request('https://quota.internal/reserve',{method:'POST'}));for(let i=0;i<80;i++)assert.equal((await reserve()).status,200);assert.equal((await reserve()).status,429);daily.day='2000-01-01';assert.equal((await reserve()).status,200);assert.equal(daily.count,1)});
