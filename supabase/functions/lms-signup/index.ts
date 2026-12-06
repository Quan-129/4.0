import { createClient } from 'npm:@supabase/supabase-js@2.120.0';
const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};
const reply=(status:number,body:object)=>new Response(JSON.stringify(body),{status,headers});
Deno.serve(async(req:Request)=>{
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(req.method!=='POST')return reply(405,{code:'METHOD_NOT_ALLOWED'});
  try{
    if(!req.headers.get('content-type')?.includes('application/json'))return reply(415,{code:'INVALID_INPUT'});
    const raw=await req.text();
    if(raw.length>4096)return reply(413,{code:'INVALID_INPUT'});
    let body;try{body=JSON.parse(raw);}catch{return reply(400,{code:'INVALID_INPUT'});}
    if(typeof body?.username!=='string'||typeof body?.password!=='string')return reply(400,{code:'INVALID_INPUT'});
    const username=body.username.trim().toLowerCase();
    const password=body.password;
    if(!/^[a-z0-9_]{3,32}$/.test(username)||password.length<8||new TextEncoder().encode(password).length>72)return reply(400,{code:'INVALID_INPUT'});
    const url=Deno.env.get('SUPABASE_URL'), secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if(!url||!secret)return reply(503,{code:'SERVICE_UNAVAILABLE'});
    const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
    const allowed=await admin.rpc('lms_allow_signup');
    if(allowed.error)return reply(503,{code:'SERVICE_UNAVAILABLE'});
    if(allowed.data!==true)return reply(429,{code:'RATE_LIMIT'});
    const {data,error}=await admin.auth.admin.createUser({email:username+'@lms.example.com',password,email_confirm:true,app_metadata:{lms_username:username}});
    if(error){
      if(['email_exists','user_already_exists','identity_already_exists'].includes(error.code??''))return reply(409,{code:'USERNAME_TAKEN'});
      return reply(400,{code:'SIGNUP_FAILED'});
    }
    if(!data.user)return reply(503,{code:'SERVICE_UNAVAILABLE'});
    return reply(201,{ok:true});
  }catch{return reply(500,{code:'SERVICE_UNAVAILABLE'});}
});
