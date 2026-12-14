import {timeoutSignal} from './compat';
import {useEffect,useState,type ReactNode,type FormEvent} from 'react';
import type {User} from '@supabase/supabase-js';
import {cloud} from './cloud';
import {authStorage} from './auth-storage';
import {pendingPrivateChecklist,clearPrivateChecklist} from './personal-checklist-store';
import {syncPreferences,preferencePendingCount} from './preferences-store';
import {useAccount,clearAccount,pendingCount,syncNow} from './db';
export type Identity={id:string,username:string};
const CACHE='mt40-identity-v2';
const pattern=/^[a-z0-9_]{3,32}$/;
const canonical=(s:string)=>s.trim().toLowerCase();
const alias=(s:string)=>s+'@lms.example.com';
function identity(u:User):Identity|null{
  const un=u.app_metadata?.lms_username;
  return typeof un==='string'&&pattern.test(un)&&u.email===alias(un)?{id:u.id,username:un}:null;
}
const messages:Record<string,string>={USERNAME_TAKEN:'Tên đăng nhập đã tồn tại. Hãy chọn tên khác.',RATE_LIMIT:'Đã đạt giới hạn đăng ký. Hãy thử lại sau.',INVALID_INPUT:'Tên đăng nhập hoặc mật khẩu không hợp lệ.',SIGNUP_FAILED:'Chưa tạo được tài khoản. Hãy thử lại.',SERVICE_UNAVAILABLE:'Dịch vụ đăng ký đang bận. Hãy thử lại.'};
function PasswordField({label,value,onChange,autoComplete,minLength}:{label:string,value:string,onChange:(value:string)=>void,autoComplete:string,minLength:number}){
 const [shown,setShown]=useState(false);
 return <label>{label}<span className="password-field"><input type={shown?'text':'password'} autoComplete={autoComplete} required minLength={minLength} value={value} onChange={e=>onChange(e.target.value)}/><button type="button" className="password-toggle" aria-label={shown?'Ẩn '+label.toLowerCase():'Hiện '+label.toLowerCase()} aria-pressed={shown} onClick={()=>setShown(v=>!v)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>{shown&&<path d="M3 3l18 18"/>}</svg></button></span></label>;
}
export default function Auth({children}:{children:(user:Identity|null,logout:()=>Promise<void>)=>ReactNode}){
 const [user,setUser]=useState<Identity|null>(null);
 const [checking,setChecking]=useState(!!cloud);
 const [mode,setMode]=useState<'login'|'signup'>('login');
 const [username,setUsername]=useState('');
 const [password,setPassword]=useState('');
 const [confirmPassword,setConfirmPassword]=useState('');
 const [note,setNote]=useState('');
 const [busy,setBusy]=useState(false);
 function accept(u:Identity){useAccount(u.id);setUser(u);void authStorage.setItem(CACHE,JSON.stringify(u)).catch(()=>{});setChecking(false);}
 function lock(){setUser(null);useAccount('locked');void authStorage.removeItem(CACHE).catch(()=>{});void authStorage.removeItem('mt40-verified').catch(()=>{});}
 useEffect(()=>{
   if(!cloud)return;
   const c=cloud;let live=true;
   const init=async()=>{
     try{
       await authStorage.removeItem('mt40-verified');
       if(!navigator.onLine){
         const cached=JSON.parse(await authStorage.getItem(CACHE)??'null') as Identity|null;
         if(live&&cached&&typeof cached.id==='string'&&pattern.test(cached.username)){accept(cached);return;}
       }
       const {data,error}=await Promise.race([c.auth.getUser(),new Promise<never>((_,reject)=>window.setTimeout(()=>reject(new Error('AUTH_TIMEOUT')),12000))]);
       if(!live)return;
       const u=!error&&data.user?identity(data.user):null;
       if(u)accept(u);else if(error&&error.status!==401&&error.status!==403&&error.code!=='session_not_found'&&error.name!=='AuthSessionMissingError'){setNote('Không kiểm tra được phiên. Hãy thử đăng nhập lại hoặc tải lại trang.');}else lock();
     }catch{if(live)setNote('Không kiểm tra được phiên đăng nhập.');}finally{if(live)setChecking(false);}
   };
   void init();
   const {data:{subscription}}=c.auth.onAuthStateChange((event,session)=>{
     if(!live)return;
     if(event==='SIGNED_OUT'){lock();return;}
     if(event==='SIGNED_IN'&&session?.user){
       window.setTimeout(async()=>{
         if(!live)return;
         const {data,error}=await c.auth.getUser();
         if(!live)return;
         const u=!error&&data.user?identity(data.user):null;
         if(u)accept(u);
       },0);
     }
   });
   return()=>{live=false;subscription.unsubscribe();};
 },[]);
 async function submit(e:FormEvent){
   e.preventDefault();if(!cloud||busy)return;setNote('');
   const un=canonical(username);
   if(!pattern.test(un)){setNote('Tên đăng nhập gồm 3–32 ký tự: chữ cái không dấu, số hoặc dấu gạch dưới.');return;}
   if(mode==='signup'&&(password.length<8||new TextEncoder().encode(password).length>72)){setNote('Mật khẩu cần ít nhất 8 ký tự và không quá 72 byte.');return;}
   if(mode==='signup'&&password!==confirmPassword){setNote('Hai mật khẩu không khớp.');return;}
   setBusy(true);let created=false;
   try{
     if(mode==='signup'){
       const res=await fetch(import.meta.env.VITE_SUPABASE_URL+'/functions/v1/lms-signup',{method:'POST',headers:{'Content-Type':'application/json','apikey':import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY},body:JSON.stringify({username:un,password}),signal:timeoutSignal(20000)});
       const json=await res.json().catch(()=>({}));
       if(!res.ok||json.ok!==true){setNote(messages[json.code]??'Không kết nối được dịch vụ đăng ký.');return;}
       created=true;
     }
     const r=await cloud.auth.signInWithPassword({email:alias(un),password});
     if(r.error||!r.data.user){
       setNote(created?'Đã tạo tài khoản. Hãy đăng nhập lại bằng tên vừa tạo.':'Tên đăng nhập hoặc mật khẩu không đúng.');
       if(created)setMode('login');return;
     }
     const u=identity(r.data.user);
     if(!u){await cloud.auth.signOut({scope:'local'});setNote('Tài khoản không thuộc hệ thống đăng nhập mới.');return;}
     accept(u);setPassword('');setConfirmPassword('');
   }catch{if(created)setMode('login');setNote(created?'Đã tạo tài khoản; hãy thử đăng nhập lại.':'Không kết nối được. Hãy thử lại khi có mạng.');}finally{setBusy(false);}
 }
 async function logout(){
   if(!user||!cloud)return;const uid=user.id;
   try{if(navigator.onLine)await syncNow();}catch{}
   try{if(navigator.onLine)await syncPreferences(uid);}catch{}
   if((await pendingCount(uid)>0||await preferencePendingCount(uid)>0)&&!confirm('Còn dữ liệu chưa đồng bộ. Đăng xuất sẽ xóa dữ liệu học local chưa gửi. Tiếp tục?'))return;
   try{if(await pendingPrivateChecklist(uid)>0&&!confirm('Nhật ký cá nhân còn thay đổi chưa đồng bộ. Chỉ tiếp tục nếu đã xuất sao lưu hoặc chấp nhận mất các thay đổi trên thiết bị.'))return;}catch{setNote('Không kiểm tra được nhật ký cá nhân. Hãy sao lưu trước khi đăng xuất.');return;}
   if(!confirm('Đăng xuất và xóa học liệu đã tải trên thiết bị?'))return;
   try{const r=await cloud.auth.signOut({scope:'local'});if(r.error)throw r.error;await clearPrivateChecklist(uid);await clearAccount(uid);lock();}catch{setNote('Không đăng xuất an toàn được. Thử lại khi có mạng.');}
 }
 if(!cloud)return children(null,async()=>{});
 if(checking)return <main><p role="status">Đang kiểm tra tài khoản…</p></main>;
 if(user)return children(user,logout);
 return <main className="auth-page"><div className="panel auth-panel"><div className="eyebrow">MỤC TIÊU 4.0</div><h1>{mode==='signup'?'Tạo tài khoản':'Đăng nhập'}</h1><p className="muted">{mode==='signup'?'Chọn tên đăng nhập duy nhất và mật khẩu. Không cần email.':'Đăng nhập để tiếp tục học và đồng bộ tiến độ.'}</p><form onSubmit={submit}>
 <label>Tên đăng nhập<input type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} required minLength={3} maxLength={32} value={username} onChange={e=>setUsername(e.target.value)}/></label>
 <PasswordField key={mode} label="Mật khẩu" autoComplete={mode==='login'?'current-password':'new-password'} minLength={mode==='login'?1:8} value={password} onChange={setPassword}/>
 {mode==='signup'&&<PasswordField label="Nhập lại mật khẩu" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={setConfirmPassword}/>}
 <button className="primary" disabled={busy} type="submit">{busy?'Đang xử lý…':mode==='signup'?'Tạo tài khoản và vào học':'Đăng nhập'}</button></form>
 {note&&<p role="status">{note}</p>}<div className="actions"><button disabled={busy} onClick={()=>{setMode(mode==='login'?'signup':'login');setPassword('');setConfirmPassword('');setNote('');}}>{mode==='login'?'Tạo tài khoản':'Về đăng nhập'}</button></div>
 {mode==='signup'&&<p className="muted">Hãy lưu mật khẩu an toàn. Hệ thống không có chức năng khôi phục bằng email.</p>}</div></main>;
}
