import React,{useEffect,useState} from 'react';
import {cloud} from './cloud';
import type {Course} from './domain';

const bucket='source-archives';
const fileName=(day:number)=>'day-'+String(day).padStart(2,'0')+'.zip';
export default function SourceArchives({catalog}:{catalog:Course[]}){
 const days=[...new Set(catalog.flatMap(c=>c.days.map(m=>m.dayNo)))].filter(n=>Number.isSafeInteger(n)&&n>0).sort((a,b)=>a-b);
 const [available,setAvailable]=useState<Set<string>>(new Set());
 const [loading,setLoading]=useState(true),[error,setError]=useState(''),[refresh,setRefresh]=useState(0),[busy,setBusy]=useState<number|null>(null);
 useEffect(()=>{let live=true;setLoading(true);setError('');setAvailable(new Set());
  const run=async()=>{if(!cloud)throw Error('Tải SRC chỉ có trên bản trực tuyến.');if(!navigator.onLine)throw Error('Cần kết nối mạng để tải ZIP.');
   const names=new Set<string>();for(let offset=0;;offset+=100){const {data,error}=await cloud.storage.from(bucket).list('',{limit:100,offset,sortBy:{column:'name',order:'asc'}});if(error)throw error;for(const row of data??[])if(/^day-\d{2,}\.zip$/.test(row.name))names.add(row.name);if((data?.length??0)<100)break;if(!live)return;}
   if(live)setAvailable(names);
  };void run().catch(e=>{if(live)setError(e instanceof Error?e.message:String(e.message??e));}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};
 },[refresh]);
 async function pull(day:number){if(!cloud||busy!==null)return;setBusy(day);setError('');try{
  const {data,error}=await cloud.storage.from(bucket).createSignedUrl(fileName(day),120,{download:'MUC_TIEU_4_0_SRC_NGAY_'+String(day).padStart(2,'0')+'.zip'});
  if(error||!data?.signedUrl)throw Error('Chưa lấy được ZIP. Hãy thử lại.');
  const a=document.createElement('a');a.href=data.signedUrl;a.rel='noopener';document.body.appendChild(a);a.click();a.remove();
 }catch(e){setError(e instanceof Error?e.message:String(e));}finally{setBusy(null);}}
 return <><h1>Tải SRC theo ngày</h1><p className="muted">Mỗi ZIP chứa các gói nguồn gốc của tất cả môn đã có tài liệu ngày đó. Khác với chế độ học offline; không chứa tài khoản hay tiến độ học.</p>
 <div className="panel"><div className="line wrap"><h2>Gói học liệu gốc</h2><button disabled={loading||busy!==null} onClick={()=>setRefresh(x=>x+1)}>Làm mới</button></div>
 {error&&<p role="alert" className="bad">{error}</p>}{loading&&<p role="status">Đang kiểm tra gói ZIP…</p>}
 {!days.length&&!loading&&<p>Chưa có ngày học.</p>}
 {days.map(day=><div className="line download-line" key={day}><div><strong>Ngày {String(day).padStart(2,'0')}</strong><small>{loading?'Đang kiểm tra':available.has(fileName(day))?'ZIP nguồn · danh sách môn trong MANIFEST.json':'Chưa có ZIP nguồn'}</small></div><button className="primary" disabled={loading||busy!==null||!available.has(fileName(day))} onClick={()=>void pull(day)}>{busy===day?'Đang mở…':'↓ Tải ZIP'}</button></div>)}
 </div></>;
}
