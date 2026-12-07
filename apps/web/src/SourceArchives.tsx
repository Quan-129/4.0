import React,{useEffect,useState} from 'react';
import {cloud} from './cloud';
import type {Course} from './domain';

type Archive={day_no:number;object_key:string;bytes:number;courses:string[]};
const fileName=(day:number)=>'day-'+String(day).padStart(2,'0')+'.zip';
export default function SourceArchives({catalog}:{catalog:Course[]}){
 const days=[...new Set(catalog.flatMap(c=>c.days.map(m=>m.dayNo)))].filter(n=>Number.isSafeInteger(n)&&n>0).sort((a,b)=>a-b);
 const [archives,setArchives]=useState<Record<number,Archive>>({});
 const [loading,setLoading]=useState(true),[error,setError]=useState(''),[refresh,setRefresh]=useState(0),[busy,setBusy]=useState<number|null>(null);
 useEffect(()=>{let live=true;setLoading(true);setError('');setArchives({});
  const run=async()=>{if(!cloud)throw Error('Tải SRC chỉ có trên bản trực tuyến.');if(!navigator.onLine)throw Error('Cần kết nối mạng để tải ZIP.');
   const rows:Archive[]=[];for(let offset=0;;offset+=100){const {data,error}=await cloud.from('day_src_archives').select('day_no,object_key,bytes,courses').order('day_no').range(offset,offset+99);if(error)throw error;for(const row of (data??[]) as Archive[])if(Number.isSafeInteger(row.day_no)&&row.day_no>0&&row.object_key==='src/'+fileName(row.day_no))rows.push(row);if((data?.length??0)<100)break;if(!live)return;}
   if(live)setArchives(Object.fromEntries(rows.map(a=>[a.day_no,a])));
  };void run().catch(e=>{if(live)setError(e instanceof Error?e.message:String(e?.message??e));}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};
 },[refresh,days.join(',')]);
 async function pull(day:number){if(!cloud||busy!==null||!archives[day])return;setBusy(day);setError('');try{
  const {data,error}=await cloud.storage.from('course-content').createSignedUrl(archives[day].object_key,120,{download:'MUC_TIEU_4_0_SRC_NGAY_'+String(day).padStart(2,'0')+'.zip'});
  if(error||!data?.signedUrl)throw Error('Chưa lấy được ZIP. Hãy thử lại.');
  const a=document.createElement('a');a.href=data.signedUrl;a.rel='noopener';document.body.appendChild(a);a.click();a.remove();
 }catch(e){setError(e instanceof Error?e.message:String(e));}finally{setBusy(null);}}
 return <><h1>Tải SRC theo ngày</h1><p className="muted">Tải một ZIP tổng hợp học liệu các môn trong ngày. Khác với chế độ học offline; không chứa tiến độ học cá nhân.</p>
 <div className="panel"><div className="line wrap"><h2>Gói học liệu theo ngày</h2><button disabled={loading||busy!==null} onClick={()=>setRefresh(x=>x+1)}>Làm mới</button></div>
 {error&&<p role="alert" className="bad">{error}</p>}{loading&&<p role="status">Đang kiểm tra gói ZIP…</p>}
 {!days.length&&!loading&&<p>Chưa có ngày học.</p>}
 {days.map(day=>{const a=archives[day];return <div className="line download-line" key={day}><div><strong>Ngày {String(day).padStart(2,'0')}</strong><small>{loading?'Đang kiểm tra':a?String(a.courses.length)+' môn · '+(a.bytes/1024/1024).toFixed(2)+' MB':'Chưa có ZIP nguồn'}</small></div><button className="primary" disabled={loading||busy!==null||!a} onClick={()=>void pull(day)}>{busy===day?'Đang mở…':'↓ Tải ZIP'}</button></div>;})}
 </div></>;
}
