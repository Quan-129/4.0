import {forecastWorkload,type EffortStatus} from './garden-effort-domain';
import type {Event,Leaf} from './garden-domain';

export default function GardenForecast({all,events,legacy,today,status}:{all:Leaf[],events:Event[],legacy:(l:Leaf)=>boolean,today:string,status:EffortStatus}){
 const data=forecastWorkload(all,events,legacy,today,status);
 const horizon=data.length;
 const maximum=Math.max(1,...data.flatMap(d=>[d.newCount,d.reviewCount]));
 const scale=Math.max(5,Math.ceil(maximum/10)*10);
 return <section className="garden-forecast" aria-label="Dự kiến lịch học">
  <div className="garden-forecast-heading"><strong>Lịch học sắp tới</strong><small data-forecast-days={status.daysLeft}>{status.daysLeft?status.daysLeft+' ngày còn lại':horizon?'Ôn hôm nay':'Đã học hết cây'}</small></div>
  <div className="garden-forecast-legend"><span><i className="forecast-review"/>Ôn cũ</span><span><i className="forecast-new"/>Học mới</span><small>Đơn vị: lá</small></div>
  {horizon>0?<div className="garden-forecast-scroll"><div className="garden-forecast-chart" style={{minWidth:31+horizon*48}}>
   <div className="garden-forecast-axis" aria-hidden="true"><span>{scale}</span><span>{Math.round(scale/2)}</span><span>0</span></div>
   <div className="garden-forecast-days" style={{gridTemplateColumns:'repeat('+horizon+',minmax(45px,1fr))'}}>{data.map(d=><div key={d.day} className={'garden-forecast-day'+(d.day===today?' is-today':'')} data-day={d.day} data-new={d.newCount} data-review={d.reviewCount} aria-label={d.day+': ôn '+d.reviewCount+', học mới '+d.newCount+' lá'}>
    <div className="garden-forecast-bars">{([{value:d.reviewCount,kind:'review'},{value:d.newCount,kind:'new'}] as const).map(b=><div className="garden-forecast-column" key={b.kind} style={{height:b.value/scale*100+'%'}}><span className={'garden-forecast-value '+b.kind}>{b.value}</span><i className={'forecast-'+b.kind}/></div>)}</div>
    <span className="garden-forecast-date">{d.day===today?'Nay':d.day.slice(8)+'/'+d.day.slice(5,7)}</span>
   </div>)}</div>
  </div></div>:<small>Không còn mục tiêu học hoặc ôn hôm nay.</small>}
  <small>Hôm nay: phần còn lại. Các ngày sau là dự kiến nếu hoàn thành đúng kế hoạch; lịch ôn sẽ tự cập nhật theo kết quả học.</small>
 </section>
}
