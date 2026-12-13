import {useRef,useState} from 'react';
import {forecastWorkload,type EffortStatus} from './garden-effort-domain';
import type {Event,Leaf} from './garden-domain';

export default function GardenForecast({all,events,legacy,today,status}:{all:Leaf[],events:Event[],legacy:(l:Leaf)=>boolean,today:string,status:EffortStatus}){
 return <GardenForecastDialog data={forecastWorkload(all,events,legacy,today,status)} today={today} daysLeft={status.daysLeft} unit="lá" note={status.reviewMode?'Học mới chia đều theo ngày; ôn theo chế độ đã chọn. Lá chưa ôn không được tính là đã nhớ.':'Cân bằng theo công sức: học mới ×3, ôn chưa vững ×2, ôn đã vững ×1.'}/>;
}
export function GardenForecastDialog({data,today,daysLeft,unit,note}:{data:{day:string,newCount:number,reviewCount:number,work:number,reviewDeferred:number}[],today:string,daysLeft:number,unit:string,note:string}){
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null),[opened,setOpened]=useState(false);
 const horizon=data.length;
 const maximum=Math.max(1,...data.flatMap(d=>[d.newCount,d.reviewCount]));
 const scale=Math.max(5,Math.ceil(maximum/10)*10);
 const duration=daysLeft?daysLeft+' ngày còn lại':horizon?'Ôn hôm nay':'Đã học hết cây';
 return <section className="garden-forecast-launcher" aria-label="Dự kiến lịch học">
  <button ref={trigger} className="garden-forecast-launch" aria-label="Mở lịch học sắp tới" aria-haspopup="dialog" aria-expanded={opened} onClick={()=>{dialog.current?.showModal();setOpened(true)}}>
   <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18M7 17v-5m5 5V7m5 10V4"/></svg><span><strong>Lịch học sắp tới</strong><small data-forecast-days={daysLeft}>{duration}</small></span><span aria-hidden="true">↗</span>
  </button>
  <dialog ref={dialog} className="garden-forecast-dialog" aria-label="Biểu đồ lịch học sắp tới" onClose={()=>{setOpened(false);trigger.current?.focus()}} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
  <section className="garden-forecast">
  <div className="garden-forecast-heading"><div><h2>Lịch học sắp tới</h2><small>{duration}</small></div><button className="garden-forecast-close" aria-label="Đóng biểu đồ" onClick={()=>dialog.current?.close()} autoFocus>✕</button></div>
  <div className="garden-forecast-legend"><span><i className="forecast-review"/>Ôn cũ</span><span><i className="forecast-new"/>Học mới</span><small>Đơn vị: {unit}</small></div>
  {horizon>0?<div className="garden-forecast-scroll"><div className="garden-forecast-chart" style={{minWidth:42+horizon*64}}>
   <div className="garden-forecast-axis" aria-hidden="true"><span>{scale}</span><span>{Math.round(scale/2)}</span><span>0</span></div>
   <div className="garden-forecast-days" style={{gridTemplateColumns:'repeat('+horizon+',minmax(60px,1fr))'}}>{data.map(d=><div key={d.day} className={'garden-forecast-day'+(d.day===today?' is-today':'')} data-day={d.day} data-new={d.newCount} data-review={d.reviewCount} data-work={d.work} data-review-deferred={d.reviewDeferred} aria-label={d.day+': ôn '+d.reviewCount+', học mới '+d.newCount+' '+unit}>
    <div className="garden-forecast-bars">{([{value:d.reviewCount,kind:'review'},{value:d.newCount,kind:'new'}] as const).map(b=><div className="garden-forecast-column" key={b.kind} style={{height:b.value/scale*100+'%'}}><span className={'garden-forecast-value '+b.kind}>{b.value}</span><i className={'forecast-'+b.kind}/></div>)}</div>
    <span className="garden-forecast-date">{d.day===today?'Nay':d.day.slice(8)+'/'+d.day.slice(5,7)}</span><span className="garden-forecast-date" title="Khối lượng công sức dự kiến">{d.work} đv</span>
   </div>)}</div>
  </div></div>:<small>Không còn mục tiêu học hoặc ôn hôm nay.</small>}
  <small>{note} Hôm nay là phần còn lại; ngày sau giả định hoàn thành đúng kế hoạch.</small>
  </section>
  </dialog>
 </section>
}
