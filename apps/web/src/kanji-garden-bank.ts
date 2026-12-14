import {useEffect,useState} from 'react';
import {db} from './db';
import {cloud} from './cloud';
import {timeoutSignal} from './compat';
import {validatePack} from './n2-domain';
import type {HostPack} from './kanji-quickplay/host-adapter';
import {loadHostBank,type BankPort} from './kanji-quickplay/host-loader';
import {buildKanjiGarden} from './kanji-garden-domain';
export function useKanjiGardenBank(account:string){
 const [bank,setBank]=useState<ReturnType<typeof buildKanjiGarden>|null>(null),[status,setStatus]=useState('Đang đọc 7 gói Hán tự…'),[attempt,retry]=useState(0);
 useEffect(()=>{let alive=true;const client=cloud,key='kqp-bank:'+account;setStatus('Đang đọc 7 gói Hán tự…');
 const port:BankPort={readCache:async()=>(await db.meta.get(key))?.value,readDay:async day=>((await db.meta.get('n2:'+account+':kanji:'+day))?.value as {pack?:{data?:unknown}}|undefined)?.pack?.data,validate:(p,d)=>validatePack(p,'kanji',d) as HostPack,writeCache:async packs=>{if(alive&&packs.length===7)await db.meta.put({key,value:packs})},readRemote:client&&account!=='local-preview'&&navigator.onLine?async()=>{const auth=await client.auth.getUser();if(!alive||auth.error||auth.data.user?.id!==account)throw Error('Cần đăng nhập đúng tài khoản');const r=await client.from('n2_study_records').select('day_no,payload').eq('user_id',account).eq('course','kanji').eq('record_key','pack').abortSignal(timeoutSignal(10000));if(r.error)throw r.error;return (r.data??[]).map(row=>({day:row.day_no,data:(row.payload as {data?:unknown})?.data}))}:undefined};
 void loadHostBank(port).then(result=>{if(!alive)return;const next=buildKanjiGarden(result.packs);setBank(next);setStatus('16 bài · 239 mục · '+(result.remoteComplete?'Đã tải từ tài khoản':'Dùng học liệu offline đã lưu'))}).catch(e=>{if(alive)setStatus(String(e.message??e))});
 return()=>{alive=false};
 },[account,attempt]);return {bank,status,retry:()=>retry(x=>x+1)};
}
