import {cloudAllowed} from './host-policy';
import {checkpointPort} from './host-checkpoint';
import {useEffect,useRef,useState} from 'react';
import {db} from '../db';
import {cloud} from '../cloud';
import {timeoutSignal} from '../compat';
import {validatePack} from '../n2-domain';
import {adaptKanjiPacks,type HostPack} from './host-adapter';
import {loadHostBank} from './host-loader';
import {mountQuickPlay} from './app';
import {clipIndex} from './audio';
import audioIndex from './audio-index.json?raw';
const audioFiles=import.meta.glob('./audio/*.mp3',{eager:true,query:'?url',import:'default'}) as Record<string,string>;
const audioClips=clipIndex(JSON.parse(audioIndex),f=>audioFiles['./'+f]);
import style from './style.css?inline';
function bounded<T>(promise:PromiseLike<T>,ms:number){return new Promise<T>((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Hết thời gian tải học liệu')),ms);Promise.resolve(promise).then(value=>{clearTimeout(timer);resolve(value);},err=>{clearTimeout(timer);reject(err);});});}
export default function KanjiQuickPlayHost({account,navigate}:{account:string;navigate:(s:string)=>void}){
 const ref=useRef<HTMLDivElement>(null);const [status,setStatus]=useState('Đang mở kho Kanji…'),[attempt,setAttempt]=useState(0),[failed,setFailed]=useState(false),[syncStatus,setSyncStatus]=useState('');
 useEffect(()=>{let alive=true;let cleanup:(()=>void)|undefined;const target=ref.current!;setFailed(false);setSyncStatus('');setStatus('Đang mở kho Kanji…');
 const shadow=target.shadowRoot??target.attachShadow({mode:'open'});const css=document.createElement('style');css.textContent=style+'\n:host{display:block;color-scheme:dark;background:#142b24;color:#f2eadd;font:16px system-ui,sans-serif;border-radius:12px;}';const root=document.createElement('main');shadow.replaceChildren(css,root);
 async function load(){const cacheKey='kqp-bank:'+account,client=cloud;
 const result=await loadHostBank({readCache:async()=> (await db.meta.get(cacheKey))?.value,readDay:async day=>{const row=await db.meta.get('n2:'+account+':kanji:'+day);return (row?.value as {pack?:{data?:unknown}}|undefined)?.pack?.data;},validate:(raw,day)=>validatePack(raw,'kanji',day) as HostPack,writeCache:async packs=>{if(alive)await db.meta.put({key:cacheKey,value:packs});},readRemote:client&&account!=='local-preview'&&navigator.onLine?async()=>{const auth=await bounded(client.auth.getUser(),8000);if(!alive||auth.error||auth.data.user?.id!==account)throw Error('Sai tài khoản');const r=await client.from('n2_study_records').select('day_no,payload').eq('user_id',account).eq('course','kanji').eq('record_key','pack').abortSignal(timeoutSignal(8000));if(!alive||r.error)throw Error('Không lấy được kho');return (r.data??[]).map(row=>({day:row.day_no,data:(row.payload as {data?:unknown})?.data}));}:undefined});
 if(!alive)return;const adapted=adaptKanjiPacks(result.packs);if(!adapted.words.length)throw Error('Chưa có học liệu Kanji hợp lệ. Kết nối mạng hoặc nhập gói từ đường dẫn khôi phục.');setStatus(`${result.packs.length}/7 gói · ${adapted.words.length} mục hợp lệ${adapted.skipped.length?' · '+adapted.skipped.length+' mục thiếu trường':''}${result.missing.length?' · Thiếu ngày '+result.missing.join(', '):''}${result.warnings.length?' · '+result.warnings.join('; '):''}`);const syncEnabled=cloudAllowed(import.meta.env.VITE_KANJI_QUICKPLAY_CLOUD,account,result.missing,adapted.skipped.length,result.remoteComplete);cleanup=mountQuickPlay(root,{account,words:adapted.words,audioClips,partialBank:result.missing.length>0||adapted.skipped.length>0||!result.remoteComplete,cloud:syncEnabled?checkpointPort(account):undefined,onSyncStatus:s=>{if(alive)setSyncStatus(s);}});}
 void load().catch(e=>{if(alive){setStatus(String(e));setFailed(true);}});return()=>{alive=false;cleanup?.();shadow.replaceChildren();};
 },[account,attempt]);
 return <section><div className="study-heading"><button className="quiet" aria-label="Về trang chủ" onClick={()=>navigate('/')}>←</button><h1>Hán tự N2</h1></div><p role="status" className="muted">{status}{syncStatus?` · ${syncStatus}`:' · Lưu trên thiết bị'}</p>{failed&&<div className="actions"><button onClick={()=>setAttempt(n=>n+1)}>Thử lại</button><button onClick={()=>navigate('/n2/kanji/1/legacy')}>Khôi phục học liệu</button></div>}<div ref={ref}/></section>;
}
