import {db} from './db';
import {cloud} from './cloud';
import {newUuid,timeoutSignal} from './compat';
import {defaults,validPreference,type PreferenceKey,type PreferenceValues} from './music-domain';
type PartialPrefs=Partial<PreferenceValues>;
type Pending=Partial<Record<PreferenceKey,{value:PreferenceValues[PreferenceKey],token:string}>>;
const cacheKey=(u:string)=>'prefs-cache:'+u,pendingKey=(u:string)=>'prefs-pending:'+u;
async function cache(u:string):Promise<PartialPrefs>{return ((await db.meta.get(cacheKey(u)))?.value??{}) as PartialPrefs;}
async function pending(u:string):Promise<Pending>{return ((await db.meta.get(pendingKey(u)))?.value??{}) as Pending;}
export async function cachedPreferences(u:string):Promise<PreferenceValues>{const p=await pending(u);return {...defaults,...await cache(u),...Object.fromEntries(Object.entries(p).map(([k,v])=>[k,v.value]))};}
export async function preferencePendingCount(u:string){return Object.keys(await pending(u)).length;}
export async function queuePreference<K extends PreferenceKey>(u:string,k:K,value:PreferenceValues[K]){
 if(!validPreference(k,value))throw Error('Cài đặt không hợp lệ');
 await db.transaction('rw',db.meta,async()=>{const p=await pending(u);p[k]={value,token:newUuid()};await db.meta.put({key:pendingKey(u),value:p});});
}
const locks=new Map<string,Promise<PreferenceValues>>();
export function syncPreferences(u:string):Promise<PreferenceValues>{
 const prior=locks.get(u);if(prior)return prior;
 const run=async()=>{
  if(!cloud||!navigator.onLine)return cachedPreferences(u);
  const {data,error}=await cloud.auth.getUser();if(error||data.user?.id!==u)throw Error('Cần đăng nhập đúng tài khoản');
  const remote=await cloud.from('study_preferences').select('name,value').eq('user_id',u).abortSignal(timeoutSignal(12000));if(remote.error)throw remote.error;
  const server:PartialPrefs=Object.fromEntries((remote.data??[]).filter(r=>validPreference(r.name,r.value)).map(r=>[r.name,r.value]));
  // One-time migration of unscoped legacy device settings only when server has no value.
  const oldKeys={theme:'mt40-theme',target_speed:'mt40-moving-target-speed'} as const;
  for(const k of ['theme','target_speed'] as const){
   let old:string|null=null;try{old=localStorage.getItem(oldKeys[k]);}catch{}
   const value=k==='theme'?old:old===null?null:Number(old);
   if(old!==null&&server[k]===undefined&&!(await pending(u))[k]&&validPreference(k,value))await queuePreference(u,k,value as never);
  }
  const p=await pending(u);
  for(const [k,v] of Object.entries(p)){
   if(!validPreference(k,v.value))continue;
   const written=v.value===null&&k==='music_playlist'?await cloud.from('study_preferences').delete().eq('user_id',u).eq('name',k).abortSignal(timeoutSignal(12000)):await cloud.from('study_preferences').upsert({user_id:u,name:k,value:v.value,updated_at:new Date().toISOString()},{onConflict:'user_id,name'}).abortSignal(timeoutSignal(12000));if(written.error)throw written.error;
   Object.assign(server,{[k]:v.value});
   await db.transaction('rw',db.meta,async()=>{const newer=await pending(u);if(newer[k as PreferenceKey]?.token===v.token){delete newer[k as PreferenceKey];await db.meta.put({key:pendingKey(u),value:newer});}await db.meta.put({key:cacheKey(u),value:{...await cache(u),[k]:v.value}});});
  }
  await db.meta.put({key:cacheKey(u),value:server});
  for(const k of ['theme','target_speed'] as const)if(server[k]!==undefined)try{localStorage.removeItem(oldKeys[k]);}catch{}
  return cachedPreferences(u);
 };
 const task=run().finally(()=>{locks.delete(u);});locks.set(u,task);return task;
}
