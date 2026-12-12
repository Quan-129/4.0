import {cloud} from '../cloud';
import {timeoutSignal} from '../compat';
import {validateCheckpoint,type CloudPort,type Checkpoint} from './sync';
function bounded<T>(p:PromiseLike<T>){return new Promise<T>((ok,no)=>{const timer=setTimeout(()=>no(Error('Hết thời gian xác minh tài khoản')),8000);Promise.resolve(p).then(v=>{clearTimeout(timer);ok(v);},e=>{clearTimeout(timer);no(e);});});}
export function checkpointPort(account:string):CloudPort|undefined{
 const client=cloud;if(!client||account==='local-preview')return undefined;
 async function verify(){if(!navigator.onLine)throw Error('Offline');const r=await bounded(client!.auth.getUser());if(r.error||r.data.user?.id!==account)throw Error('Sai tài khoản');}
 return {async read(){await verify();const r=await client.from('kanji_quickplay_checkpoints').select('token,snapshot').eq('user_id',account).maybeSingle().abortSignal(timeoutSignal(8000));if(r.error)throw r.error;return r.data?validateCheckpoint({token:r.data.token,state:r.data.snapshot} as Checkpoint):null;},async write(base,value){await verify();const row={user_id:account,token:value.token,snapshot:value.state,updated_at:new Date().toISOString()};if(base===null){const r=await client.from('kanji_quickplay_checkpoints').insert(row).abortSignal(timeoutSignal(8000));if(r.error?.code==='23505')return false;if(r.error)throw r.error;return true;}const r=await client.from('kanji_quickplay_checkpoints').update({token:row.token,snapshot:row.snapshot,updated_at:row.updated_at}).eq('user_id',account).eq('token',base).select('token').abortSignal(timeoutSignal(8000));if(r.error)throw r.error;return r.data?.length===1&&r.data[0].token===value.token;}};
}
