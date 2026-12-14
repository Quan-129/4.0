import {useEffect,useMemo,useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent} from 'react';
import {useGarden} from './garden-store';
import {dayKey} from './garden-domain';
import {useKanjiGardenBank} from './kanji-garden-bank';
import type {buildKanjiGarden,Word} from './kanji-garden-domain';
import GardenMapQuiz from './GardenMapQuiz';
import KanjiTreeLesson,{kanjiLessonContext} from './KanjiTreeLesson';
import html from './im1025-maps.html?raw';
import './garden.css';
import './kanji-garden.css';
export default function KanjiGarden({account,navigate}:{account:string;navigate:(s:string)=>void}){
 const {bank,status,retry}=useKanjiGardenBank(account);
 if(!bank)return <section className="garden-shell kanji-garden"><h1>Hán tự N2 · Vườn tri thức</h1><p role="status">{status}</p><p>Cần đủ 7 gói bài 60–75 của tài khoản. Không thay bằng dữ liệu thử.</p><button onClick={retry}>Tải lại học liệu</button><button onClick={()=>navigate('/n2/kanji/1/legacy')}>Mở học liệu gốc</button></section>;
 return <KanjiGardenReady account={account} bank={bank} status={status}/>;
}
function KanjiGardenReady({account,bank,status}:{account:string;bank:ReturnType<typeof buildKanjiGarden>;status:string}){
 const {domain,maps}=bank,{mapTopics,mapQuestionCount,mapById,mapQuestionNodes,mapProgress,mapNodeProgress}=domain;
 const frameHtml=useMemo(()=>html.replace(/<script id="data" type="application\/json">[\s\S]*?<\/script>/,()=>'<script id="data" type="application/json">'+JSON.stringify(maps.map(({words,...m})=>m)).replace(/</g,'\\u003c')+'</script>').replaceAll('IM1025','N2KANJI').replaceAll('32 sơ đồ','16 sơ đồ').replaceAll('32 cây','16 cây').replaceAll('Quản lý dự án','Hán tự N2').replace("const chapterNames=['','','','Hoạch định dự án','Quản lý rủi ro','Điều chỉnh tiến độ','Kiểm soát dự án','Kết thúc dự án'];","const chapterNames=['Ngày nguồn 1','Ngày nguồn 2','Ngày nguồn 3','Ngày nguồn 4','Ngày nguồn 5','Ngày nguồn 6','Ngày nguồn 7'];"),[maps]);
 const store=useGarden(account,'N2KANJI','maps'),[today,setToday]=useState(dayKey);
 const [selected,setSelected]=useState(0),[zoom,setZoom]=useState(100),[open,setOpen]=useState(false),[split,setSplit]=useState(50),[dragging,setDragging]=useState(false);
 const [lesson,setLesson]=useState(0),[step,setStep]=useState(1),[word,setWord]=useState<Word|undefined>(),[quizRequest,setQuizRequest]=useState(0);
 const openLesson=(n:number)=>{setSelected(n);setLesson(n);setStep(1);setWord(undefined)};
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
 return <section className="garden-shell"><header className="garden-heading"><div><small>KNOWLEDGE GARDEN · N2 · BÀI 60–75</small><h1>Hán tự N2</h1></div><div className="garden-stats"><span>🌱 <b>{progress.seen}/{mapQuestionCount}</b> câu</span><span>💧 <b>{progress.due}</b> cần ôn</span><small role="status">{store.status} · {status}</small></div><details className="garden-help"><summary>Chú thích</summary><div className="garden-legend"><span>Lá → cành → gốc: xanh sáng và ✓ khi hoàn thành; viền vàng đến hạn, cam còn sai; trắng là kiến thức đang hỏi.</span><span>16 cây · 239 mục · 4 trường mỗi lá. Quiz đúng mới làm sáng lá; ôn theo lịch 1–3–7 ngày.</span></div></details></header>
 <div ref={host} className={'garden-grid garden-clean-split'+(open?' garden-studying':'')+(dragging?' is-resizing':'')} style={{'--garden-left':split+'fr','--garden-right':(100-split)+'fr'} as CSSProperties}>
 <div className="garden-tree law-map-shell"><div className="garden-tree-controls"><button aria-pressed={!lesson} onClick={closeLesson}>Sơ đồ tư duy</button><button className="tree-lesson-toggle" aria-pressed={!!lesson} disabled={!selected} onClick={()=>lesson?closeLesson():openLesson(selected)}>{selected?"Học bài "+(selected+59):"Học cả cây"}</button><button onClick={()=>command('all')}>Toàn cây</button>{q&&<button className="garden-locate" aria-label="Focus cây đang học" onClick={()=>focus(q.map)}>◎ Đang học</button>}<span className="garden-breadcrumb">{selected?mapTopics[selected-1]?.title:'Toàn cảnh · '+mapTopics.length+' cây'}</span>{!lesson&&<><button onClick={()=>command('plus')} aria-label="Phóng to">+</button><button onClick={()=>command('minus')} aria-label="Thu nhỏ">−</button><button onClick={()=>command('all')} aria-label="Vừa khung cây">{zoom}%</button></>}</div>
 <div className={"project-tree-stage"+(lesson?" is-lesson-open":"")}><iframe aria-hidden={!!lesson} tabIndex={lesson?-1:0} ref={frame} onLoad={()=>{push();study();if(q)focus(q.map)}} className="law-map-frame garden-viewport" title={"Vườn Hán tự N2 · 16 cây"} srcDoc={frameHtml.replace('<body>','<body data-embed="1">')} allowFullScreen/>{!!lesson&&<KanjiTreeLesson key={lesson} m={maps[lesson-1]} step={step} setStep={setStep} onWord={setWord} onClose={closeLesson} onQuiz={()=>{closeLesson();setQuizRequest(v=>v+1)}}/>}</div>
 <div className="garden-chapters garden-map-picker"><select aria-label={"Chọn sơ đồ tư duy từ 1 đến "+mapTopics.length} value={selected||''} onChange={e=>{const n=Number(e.target.value);if(n)focus(n);else command('all')}}><option value="">Toàn bộ {mapTopics.length} sơ đồ</option>{mapTopics.map(m=><option key={m.n} value={m.n}>{m.title}{progress.topics[m.n-1]?.correct===progress.topics[m.n-1]?.total?' ✓':''}</option>)}</select><span>{lesson?'Vở ghi · lăn chuột zoom, giữ kéo để đọc':'Cuộn chuột để zoom cây · Kéo để di chuyển'}</span></div></div>
 <div className="garden-splitter" role="separator" tabIndex={0} aria-label="Điều chỉnh chiều rộng cây và nội dung học" aria-orientation="vertical" aria-valuenow={split} aria-valuemin={25} aria-valuemax={75} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setSplit(v=>clamp(v+(e.key==='ArrowLeft'?-5:5)))}}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);setDragging(true)}} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}/>
 <div className="garden-panel" aria-label="Khung nội dung học"><GardenMapQuiz store={store} selected={selected} onFocus={focus} today={today} open={open} setOpen={setOpen} domain={domain} requestMap={quizRequest} tutorOverride={lesson?kanjiLessonContext(maps[lesson-1],step,word):undefined} scopeNote="16 bài · 239 mục · 956 nhiệm vụ. Bốn nhiệm vụ đúng mới sáng một lá; tiến độ riêng của Hán tự N2."/></div>
 </div></section>
}
