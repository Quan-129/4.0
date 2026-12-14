import {useEffect,useMemo,useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent} from 'react';
import {useGarden} from './garden-store';
import {dayKey} from './garden-domain';
import {projectMapQuizDomain as domain} from './im1025-map-domain';
import GardenMapQuiz from './GardenMapQuiz';
import ProjectTreeLesson,{lessonTutorContext,type LessonTab} from './ProjectTreeLesson';
import html from './im1025-maps.html?raw';
import './garden.css';
const {mapTopics,mapQuestionCount,mapById,mapQuestionNodes,mapProgress,mapNodeProgress}=domain;
export default function ProjectGarden({account}:{account:string}){
 const store=useGarden(account,'IM1025','maps'),[today,setToday]=useState(dayKey);
 const [selected,setSelected]=useState(0),[zoom,setZoom]=useState(100),[open,setOpen]=useState(false),[split,setSplit]=useState(50),[dragging,setDragging]=useState(false);
 const [lesson,setLesson]=useState(0),[lessonTab,setLessonTab]=useState<LessonTab>('theory');
 const openLesson=(n:number)=>{setSelected(n);setLesson(n);setLessonTab('theory')};
 const closeLesson=()=>setLesson(0);
 const frame=useRef<HTMLIFrameElement>(null),host=useRef<HTMLDivElement>(null);
 const progress=useMemo(()=>mapProgress(store.events,today),[store.events,today]),nodeStats=useMemo(()=>mapNodeProgress(progress.h,today),[progress,today]);
 const task=open?store.session?.tasks[store.session.cursor]:undefined,q=task?mapById.get(task.leafId):undefined;
 const send=(data:Record<string,unknown>)=>frame.current?.contentWindow?.postMessage(data,'*');
 const push=()=>send({type:'sp1007-map-progress',topics:progress.topics,nodes:nodeStats});
 const study=()=>send({type:'sp1007-map-study',n:q?.map??0,nodes:q?mapQuestionNodes[q.id]??[]:[]});
 const focus=(n:number)=>{setSelected(n);setLesson(v=>v===n?v:0);send({type:'sp1007-map-focus',n})};
 const command=(command:string)=>{if(command==='all')closeLesson();send({type:'sp1007-map-command',command})};
 useEffect(()=>{const receive=(e:MessageEvent)=>{if(e.source!==frame.current?.contentWindow)return;if(e.data?.type==='sp1007-map-selected'&&Number.isInteger(e.data.n)&&e.data.n>=0&&e.data.n<=mapTopics.length){setSelected(e.data.n);setLesson(v=>v===e.data.n?v:0)}if(e.data?.type==='sp1007-map-lesson'&&Number.isInteger(e.data.n)&&e.data.n>=1&&e.data.n<=mapTopics.length)openLesson(e.data.n);if(e.data?.type==='sp1007-map-camera'&&Number.isFinite(e.data.zoom))setZoom(Math.max(0,Math.round(e.data.zoom)))};const refresh=()=>setToday(dayKey());window.addEventListener('message',receive);window.addEventListener('focus',refresh);const timer=setInterval(refresh,15000);return()=>{window.removeEventListener('message',receive);window.removeEventListener('focus',refresh);clearInterval(timer)}},[]);
 useEffect(push,[nodeStats]);useEffect(study,[q?.id]);
 const clamp=(v:number)=>Math.max(25,Math.min(75,Math.round(v)));
 const move=(e:ReactPointerEvent<HTMLDivElement>)=>{if(!e.currentTarget.hasPointerCapture(e.pointerId))return;const r=host.current?.getBoundingClientRect();if(r&&r.width>16)setSplit(clamp((e.clientX-r.left-8)/(r.width-16)*100))};
 const stop=(e:ReactPointerEvent<HTMLDivElement>)=>{if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);setDragging(false)};
 return <section className="garden-shell"><header className="garden-heading"><div><small>KNOWLEDGE GARDEN · IM1025 · CÂY 01–{mapTopics.length} / 32</small><h1>Quản lý dự án</h1></div><div className="garden-stats"><span>🌱 <b>{progress.seen}/{mapQuestionCount}</b> câu</span><span>💧 <b>{progress.due}</b> cần ôn</span><small role="status">Lưu trên thiết bị</small></div><details className="garden-help"><summary>Chú thích</summary><div className="garden-legend"><span>Lá → cành → gốc: xanh sáng và ✓ khi hoàn thành; viền vàng đến hạn, cam còn sai; trắng là kiến thức đang hỏi.</span><span>32/32 cây: đủ phạm vi chương 4–8. Bài tính nhập kết quả; trắc nghiệm có giải thích.</span></div></details></header>
 <div ref={host} className={'garden-grid garden-clean-split'+(open?' garden-studying':'')+(dragging?' is-resizing':'')} style={{'--garden-left':split+'fr','--garden-right':(100-split)+'fr'} as CSSProperties}>
 <div className="garden-tree law-map-shell"><div className="garden-tree-controls"><button aria-pressed={!lesson} onClick={closeLesson}>Sơ đồ tư duy</button><button className="tree-lesson-toggle" aria-pressed={!!lesson} disabled={!selected} onClick={()=>lesson?closeLesson():openLesson(selected)}>{selected?"Chi tiết cây "+String(selected).padStart(2,"0"):"Chi tiết cây"}</button><button onClick={()=>command('all')}>Toàn cây</button>{q&&<button className="garden-locate" aria-label="Focus cây đang học" onClick={()=>focus(q.map)}>◎ Đang học</button>}<span className="garden-breadcrumb">{selected?mapTopics[selected-1]?.title:'Toàn cảnh · '+mapTopics.length+' cây'}</span>{!lesson&&<><button onClick={()=>command('plus')} aria-label="Phóng to">+</button><button onClick={()=>command('minus')} aria-label="Thu nhỏ">−</button><button onClick={()=>command('all')} aria-label="Vừa khung cây">{zoom}%</button></>}</div>
 <div className={"project-tree-stage"+(lesson?" is-lesson-open":"")}><iframe aria-hidden={!!lesson} tabIndex={lesson?-1:0} ref={frame} onLoad={()=>{push();study();if(q)focus(q.map)}} className="law-map-frame garden-viewport" title={"Cây "+mapTopics.length+" sơ đồ tư duy Quản lý dự án"} srcDoc={html.replace('<body>','<body data-embed="1">')} allowFullScreen/>{!!lesson&&<ProjectTreeLesson n={lesson} tab={lessonTab} onTab={setLessonTab} onClose={closeLesson}/>}</div>
 <div className="garden-chapters garden-map-picker"><select aria-label={"Chọn sơ đồ tư duy từ 1 đến "+mapTopics.length} value={selected||''} onChange={e=>{const n=Number(e.target.value);if(n)focus(n);else command('all')}}><option value="">Toàn bộ {mapTopics.length} sơ đồ</option>{mapTopics.map(m=><option key={m.n} value={m.n}>{String(m.n).padStart(2,'0')} · {m.title}{progress.topics[m.n-1]?.correct===progress.topics[m.n-1]?.total?' ✓':''}</option>)}</select><span>{lesson?'Vở ghi · lăn chuột zoom, giữ kéo để đọc':'Cuộn chuột để zoom cây · Kéo để di chuyển'}</span></div></div>
 <div className="garden-splitter" role="separator" tabIndex={0} aria-label="Điều chỉnh chiều rộng cây và nội dung học" aria-orientation="vertical" aria-valuenow={split} aria-valuemin={25} aria-valuemax={75} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setSplit(v=>clamp(v+(e.key==='ArrowLeft'?-5:5)))}}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);setDragging(true)}} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}/>
 <div className="garden-panel" aria-label="Khung nội dung học"><GardenMapQuiz store={store} selected={selected} onFocus={focus} today={today} open={open} setOpen={setOpen} domain={domain} tutorOverride={lesson?lessonTutorContext(lesson,lessonTab):undefined} scopeNote="32/32 cây · chương 4–8, bao gồm điều hòa nguồn lực, EVM và kết thúc dự án. Bài tính nhập kết quả; tiến độ lưu riêng trên thiết bị."/></div>
 </div></section>
}
