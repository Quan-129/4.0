import {gardenCurricula,health,dayKey,type GardenCourseCode} from './garden-domain';
import {projectTopics,projectQuestions} from './im1025-map-data';
import {marketingTopics,marketingQuestions} from './im1019-map-data';
import type {GardenStore} from './garden-store';
import type {GardenShadow} from './Garden';
import type {Course} from './domain';
type Supported=Record<GardenCourseCode,{store:GardenStore,shadow:GardenShadow}>;
export default function GardenCoursePicker({catalog,stores,open,exit}:{catalog:Course[],stores:Supported,open:(code:string)=>void,exit:()=>void}){
 const today=dayKey();
 const courses=[{code:'SP1037',title:gardenCurricula.SP1037.title},{code:'SP1007',title:gardenCurricula.SP1007.title},{code:'IM1019',title:'Marketing'},{code:'IM1025',title:'Quản lý dự án'},{code:'N2KANJI',title:'Hán tự N2'},...catalog.filter(c=>c.code!=='SP1037'&&c.code!=='SP1007'&&c.code!=='IM1019'&&c.code!=='IM1025'&&c.code!=='N2KANJI').map(c=>({code:c.code,title:c.title}))];
 return <section className="garden-shell garden-course-picker" aria-label="Chọn môn Vườn tri thức">
 <header className="garden-picker-heading"><div><small>KNOWLEDGE GARDEN</small><h1>Chọn môn học</h1></div><button onClick={exit}>← Học tập</button></header>
 <div className="garden-course-list">{courses.map(c=>{const active=c.code==='SP1037'||c.code==='SP1007',curriculum=active?gardenCurricula[c.code as GardenCourseCode]:null,s=active?stores[c.code as GardenCourseCode]:null,available=!!s&&s.store.ready&&s.shadow.ready,total=curriculum?.leaves.length??0;
 const done=available?curriculum!.leaves.filter(l=>{const x=s!.shadow.state(l.cluster.id);return health(s!.store.events,l.id,today,x.selfReported||x.done.has(l.index)).grown}).length:0;
 return <button key={c.code} className="garden-course-row" data-course={c.code} disabled={!available&&c.code!=='IM1019'&&c.code!=='IM1025'&&c.code!=='N2KANJI'} onClick={()=>open(c.code)}>
 <span className="garden-course-line"><strong>{c.title}</strong><span>{available?done+'/'+total+' lá':active?'Đang tải…':c.code==='IM1019'?marketingTopics.length+' cây · '+marketingQuestions.length+' câu':c.code==='IM1025'?projectTopics.length+' cây · '+projectQuestions.length+' nhiệm vụ':c.code==='N2KANJI'?'16 bài · 239 mục · 956 nhiệm vụ':'Chưa có cây'}</span></span>
 {available?<span className="garden-course-track" role="progressbar" aria-label={'Tiến độ '+c.title} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}><i style={{width:done/Math.max(1,total)*100+'%'}}/></span>:<span className="garden-course-track unavailable" aria-hidden="true"/>}
 {available&&<span className="garden-course-bottom"><span>{Math.round(done/Math.max(1,total)*100)}% đã học{c.code==='SP1007'?' · 6 chương · Ngày '+curriculum!.range:''}</span><span aria-hidden="true">→</span></span>}
 </button>})}</div></section>
}
