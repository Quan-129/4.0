import {leaves,health,dayKey} from './garden-domain';
import type {GardenStore} from './garden-store';
import type {ShadowStore} from './SP1037Shadowing';
import type {Course} from './domain';

export default function GardenCoursePicker({catalog,store,shadow,open,exit}:{catalog:Course[],store:GardenStore,shadow:ShadowStore,open:(code:string)=>void,exit:()=>void}){
 const ready=store.ready&&shadow.ready,today=dayKey();
 const done=ready?leaves.filter(l=>{const s=shadow.state(l.cluster.id);return health(store.events,l.id,today,s.selfReported||s.done.has(l.index)).grown}).length:0;
 const courses=[{code:'SP1037',title:'Tư tưởng Hồ Chí Minh'},...catalog.filter(c=>c.code!=='SP1037').map(c=>({code:c.code,title:c.title}))];
 return <section className="garden-shell garden-course-picker" aria-label="Chọn môn Vườn tri thức">
 <header className="garden-picker-heading"><div><small>KNOWLEDGE GARDEN</small><h1>Chọn môn học</h1></div><button onClick={exit}>← Học tập</button></header>
 <div className="garden-course-list">{courses.map(c=>{const active=c.code==='SP1037',available=active&&ready;return <button key={c.code} className="garden-course-row" data-course={c.code} disabled={!available} onClick={()=>open(c.code)}>
 <span className="garden-course-line"><strong>{c.title}</strong><span>{available?done+'/'+leaves.length+' lá':active?'Đang tải…':'Chưa có cây'}</span></span>
 {available?<span className="garden-course-track" role="progressbar" aria-label={'Tiến độ '+c.title} aria-valuemin={0} aria-valuemax={leaves.length} aria-valuenow={done}><i style={{width:done/leaves.length*100+'%'}}/></span>:<span className="garden-course-track unavailable" aria-hidden="true"/>}
 {available&&<span className="garden-course-bottom"><span>{Math.round(done/leaves.length*100)}% đã học</span><span aria-hidden="true">→</span></span>}
 </button>})}</div></section>
}
