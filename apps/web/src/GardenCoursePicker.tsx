import {useEffect,useMemo,useState,type CSSProperties} from 'react';
import {gardenCurricula,dayKey} from './garden-domain';
import {useGarden,type GardenStore} from './garden-store';
import {lawMapQuizDomain,type MapQuizDomain} from './garden-map-quiz-domain';
import {thoughtMapQuizDomain} from './sp1037-map-domain';
import {marketingMapQuizDomain} from './im1019-map-domain';
import {projectMapQuizDomain} from './im1025-map-domain';
import {useKanjiGardenBank} from './kanji-garden-bank';
import {makeEffortPlan} from './garden-effort-domain';
import type {Course} from './domain';
const green=(k:number)=>'hsl(139, '+Math.min(65,39+k*5)+'%, '+Math.min(76,36+37*(1-Math.exp(-k/3)))+'%)';
function CourseRow({code,title,store,domain,today,open}:{code:string;title:string;store?:GardenStore;domain?:MapQuizDomain;today:string;open:(code:string)=>void}){
 const d=useMemo(()=>{if(!store?.ready||!domain)return null;const plan=store.effortPlan??makeEffortPlan(today,5,domain.mapQuestionCount,0,'quick');return domain.mapDayPlan(store.events,today,plan,plan.reviewMode??'quick')},[store?.ready,store?.events,store?.effortPlan,domain,today]);
 const available=!!store,topics=domain?.mapTopics??[],progress=d?.p.topics??[],count=topics.length,complete=d?.p.complete??0;
 const percent=d?.percent??0,cycle=d?.cycle??1,fill=d?.fill??0,style={'--picker-effort-base':cycle===1?'#34483b':green(cycle-1),'--picker-effort-color':green(cycle),'--picker-effort-fill':fill+'%'} as CSSProperties;
 return <button className="garden-course-row" data-course={code} data-progress-ready={!!d} disabled={!available} onClick={()=>open(code)}>
 <span className="garden-course-line"><strong>{title}</strong><span>{d?complete+'/'+count+' cây sáng':available?domain?'Đang tải tiến độ…':'16 bài · đang tải học liệu':'Chưa có cây'}</span></span>
 {available?<><span className="garden-picker-trees" role="progressbar" aria-label={'Tiến độ cây Tab 2 '+title} aria-valuemin={0} aria-valuemax={count||16} aria-valuenow={complete} aria-valuetext={d?complete+'/'+count+' cây sáng, '+d.p.correct+'/'+domain!.mapQuestionCount+' câu đúng':'Chưa tải tiến độ'}>{Array.from({length:count||16},(_,i)=>{const t=topics[i],p=progress.find(x=>x.n===(t?.n??i+1)),ratio=p?.total?p.correct/p.total:0;return <span key={i} className="garden-picker-tree" data-tree={t?.n??i+1} data-complete={!!p&&p.total>0&&p.correct===p.total} data-state={p?.state??'new'} title={(t?.title??'Bài '+(60+i))+' · '+(p?p.correct+'/'+p.total+' câu đúng':'Chưa tải')}><i style={{width:ratio*100+'%'}}/></span>})}</span>
 <span className="garden-picker-coverage">{d?d.p.correct+'/'+domain!.mapQuestionCount+' câu đúng · '+Math.round(d.p.correct/Math.max(1,domain!.mapQuestionCount)*100)+'%':'Tiến độ Tab 2 chưa tải'}<span aria-hidden="true">→</span></span>
 <span className="garden-picker-daily-label"><span>Chăm sóc hôm nay{d?' · '+d.units+'/'+d.goal+' câu':''}</span><b data-picker-effort={d?percent:undefined}>{d?'x'+cycle+' · '+percent+'%':'—'}</b></span>
 <span className="garden-picker-daily-track" style={style} role="progressbar" aria-label={'Chăm sóc hôm nay '+title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={fill} aria-valuetext={d?percent+'%, vòng '+cycle+', '+d.units+'/'+d.goal+' câu':'Chưa tải tiến độ'}><i/></span></>:<span className="garden-course-track unavailable" aria-hidden="true"/>}
 </button>
}
export default function GardenCoursePicker({catalog,account,open,exit}:{catalog:Course[],account:string,open:(code:string)=>void,exit:()=>void}){
 const thought=useGarden(account,'SP1037','maps'),law=useGarden(account,'SP1007','maps'),marketing=useGarden(account,'IM1019','maps'),project=useGarden(account,'IM1025','maps'),kanji=useGarden(account,'N2KANJI','maps');
 const {bank}=useKanjiGardenBank(account),[today,setToday]=useState(dayKey);
 useEffect(()=>{const refresh=()=>setToday(dayKey());const id=window.setInterval(refresh,1000);window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);return()=>{clearInterval(id);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh)}},[]);
 const courses=[{code:'SP1037',title:gardenCurricula.SP1037.title,store:thought,domain:thoughtMapQuizDomain},{code:'SP1007',title:gardenCurricula.SP1007.title,store:law,domain:lawMapQuizDomain},{code:'IM1019',title:'Marketing',store:marketing,domain:marketingMapQuizDomain},{code:'IM1025',title:'Quản lý dự án',store:project,domain:projectMapQuizDomain},{code:'N2KANJI',title:'Hán tự N2',store:kanji,domain:bank?.domain}];
 const other=catalog.filter(c=>!courses.some(x=>x.code===c.code));
 return <section className="garden-shell garden-course-picker" aria-label="Chọn môn Vườn tri thức">
 <header className="garden-picker-heading"><div><small>KNOWLEDGE GARDEN · TAB 2</small><h1>Chọn môn học</h1><p className="garden-picker-legend">Mỗi đoạn là một cây, từ trái sang phải theo thứ tự bài học.</p></div><button onClick={exit}>← Học tập</button></header>
 <div className="garden-course-list">{courses.map(c=><CourseRow key={c.code} {...c} today={today} open={open}/>)}{other.map(c=><CourseRow key={c.code} code={c.code} title={c.title} today={today} open={open}/>)}</div></section>
}
