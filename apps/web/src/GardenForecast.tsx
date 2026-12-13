import {useState} from 'react';
import {forecastWorkload,type EffortStatus} from './garden-effort-domain';
import type {Event,Leaf} from './garden-domain';

export default function GardenForecast({all,events,legacy,today,status}:{all:Leaf[],events:Event[],legacy:(l:Leaf)=>boolean,today:string,status:EffortStatus}){
 const [horizon,setHorizon]=useState(7);
 const data=forecastWorkload(all,events,legacy,today,status,horizon);
 const maximum=Math.max(1,...data.flatMap(d=>[d.newCount,d.reviewCount]));
 const scale=Math.max(5,Math.ceil(maximum/5)*5);
 return <section className="garden-forecast" aria-label="Dự kiến lịch học">
  <div className="garden-forecast-heading"><strong>Lịch học sắp tới</strong><div className="garden-forecast-switch" aria-label="Khoảng dự báo">{[7,15].map(n=><button key={n} aria-pressed={horizon===n} onClick={()=>setHorizon(n)}>{n} ngày</button>)}</div></div>
  <div className="garden-forecast-legend"><span><i className="forecast-review"/>Ôn cũ</span><span><i className="forecast-new"/>Học mới</span><small>Đơn vị: lá</small></div>
  <div className="garden-forecast-scroll"><div className="garden-forecast-chart" style={{minWidth:horizon===7?336:690}}>
   <div className="garden-forecast-axis" aria-hidden="true"><span>{scale}</span><span>{Math.round(scale/2)}</span><span>0</span></div>
   <div className="garden-forecast-days" style={{gridTemplateColumns:'repeat('+horizon+',minmax(38px,1fr))'}}>{data.map(d=><div key={d.day} className={'garden-forecast-day'+(d.day===today?' is-today':'')} data-day={d.day} data-new={d.newCount} data-review={d.reviewCount} aria-label={d.day+': ôn '+d.reviewCount+', học mới '+d.newCount+' lá'}>
    <div className="garden-forecast-bars">{([{value:d.reviewCount,kind:'review'},{value:d.newCount,kind:'new'}] as const).map(b=><div className="garden-forecast-column" key={b.kind} style={{height:b.value/scale*100+'%'}}><span className={'garden-forecast-value '+b.kind}>{b.value}</span><i className={'forecast-'+b.kind}/></div>)}</div>
    <span className="garden-forecast-date">{d.day===today?'Nay':d.day.slice(8)+'/'+d.day.slice(5,7)}</span>
   </div>)}</div>
  </div></div>
  <small>Hôm nay: phần còn lại. Các ngày sau là dự kiến nếu hoàn thành đúng kế hoạch; lịch ôn sẽ tự cập nhật theo kết quả học.</small>
 </section>
}
