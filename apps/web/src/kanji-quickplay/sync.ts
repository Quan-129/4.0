import {copy,revisionOf,uuid,validateWords} from './core.js';
import {games,type PlayState} from './games.js';
export type Checkpoint={token:string;state:PlayState};
export type SyncMeta={base:string|null;ackRevision:number;pending?:Checkpoint};
export type Local={state?:PlayState;meta?:SyncMeta};
export type LocalPort={read():Promise<Local>;cas(expected:Local,meta:SyncMeta,state?:PlayState):Promise<boolean>};
export type CloudPort={read():Promise<Checkpoint|null>;write(base:string|null,value:Checkpoint):Promise<boolean>};
export type SyncResult='synced'|'local-only'|'remote-newer'|'conflict'|'retry';
const validObject=(v:unknown)=>!!v&&typeof v==='object'&&!Array.isArray(v);
export function validateCheckpoint(value:Checkpoint){const s=value?.state;if(typeof value?.token!=='string'||!value.token||!s||s.version!==1||!Number.isSafeInteger(s.round)||s.round<0||!Number.isSafeInteger(revisionOf(s))||revisionOf(s)<0||!validObject(s.memory)||typeof s.sound!=='boolean')throw Error('Checkpoint không hợp lệ');if(s.stage){const t=s.stage;validateWords(t.words);if(!t.words.length||typeof t.id!=='string'||!Array.isArray(t.board)||!Array.isArray(t.history)||!Array.isArray(t.help)||!Array.isArray(t.revealed)||!Array.isArray(t.credited)||!Array.isArray(t.noticed)||typeof t.completed!=='boolean')throw Error('Bàn lưu không hợp lệ');if(s.extra&&!games.includes(s.extra.game))throw Error('Game không hỗ trợ');}return value;}
// Single-writer optimistic checkpoint. No automatic overwrite on divergence.
// Durable pending is recorded before the network request, so a lost ACK is recoverable.
export async function syncOnce(local:LocalPort,cloud:CloudPort,allowPull:boolean):Promise<SyncResult>{
 let l=await local.read();const remote=await cloud.read();if(remote)validateCheckpoint(remote);
 let m=l.meta??{base:null,ackRevision:0};
 if(m.pending){
  const p=validateCheckpoint(m.pending);
  if(remote?.token!==p.token){if((remote?.token??null)!==m.base)return 'conflict';if(!await cloud.write(m.base,p))return 'retry';}
  // A local move can occur during network IO. Reload then acknowledge only the exact pending token.
  l=await local.read();if(l.meta?.pending?.token!==p.token)return 'retry';
  return await local.cas(l,{base:p.token,ackRevision:revisionOf(p.state)})?'synced':'retry';
 }
 const rev=revisionOf(l.state),remoteToken=remote?.token??null;
 const dirty=l.meta?rev!==m.ackRevision:!!l.state&&(l.state.round>0||Object.keys(l.state.memory).length>0||!!l.state.stage);
 if(remoteToken!==m.base){
  if(dirty)return 'conflict';
  if(!remote)return 'conflict'; // Remote deletion must not silently recreate or destroy data.
  if(!allowPull)return 'remote-newer';
  const next=copy(remote.state);next.revision=rev+1;
  return await local.cas(l,{base:remoteToken,ackRevision:next.revision},next)?'synced':'retry';
 }
 if(!dirty)return 'synced';if(!l.state)return 'conflict';
 const pending=validateCheckpoint({token:uuid(),state:copy(l.state)});
 if(!await local.cas(l,{...m,pending}))return 'retry';
 if(!await cloud.write(m.base,pending))return 'retry';
 l=await local.read();if(l.meta?.pending?.token!==pending.token)return 'retry';
 return await local.cas(l,{base:pending.token,ackRevision:revisionOf(pending.state)})?'synced':'retry';
}
// Compare both metadata and revision in one IndexedDB readwrite transaction.
export function idbSyncPort(db:IDBDatabase,key:string):LocalPort{const metaKey='sync:'+key;
 return {read:()=>new Promise<Local>((ok,no)=>{const tx=db.transaction('state'),store=tx.objectStore('state'),s=store.get(key),m=store.get(metaKey);tx.oncomplete=()=>ok({state:s.result,meta:m.result});tx.onabort=()=>no(tx.error);tx.onerror=()=>no(tx.error);}),cas:(expected,meta,state)=>new Promise<boolean>((ok,no)=>{const tx=db.transaction('state','readwrite'),store=tx.objectStore('state'),s=store.get(key),m=store.get(metaKey);let changed=false;const apply=()=>{if(changed||s.readyState!=='done'||m.readyState!=='done')return;if(revisionOf(s.result)!==revisionOf(expected.state)||JSON.stringify(m.result??null)!==JSON.stringify(expected.meta??null))return;store.put(meta,metaKey);if(state)store.put(state,key);changed=true;};s.onsuccess=apply;m.onsuccess=apply;tx.oncomplete=()=>ok(changed);tx.onabort=()=>no(tx.error);tx.onerror=()=>no(tx.error);})};
}
