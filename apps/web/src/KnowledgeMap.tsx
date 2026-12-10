import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {nodePath,taskAt,visibleNodes} from './mindmap-domain';
import {practiceNodeDone} from './practice-map';
import {fitCamera,fitRecapNodeCamera,gestureCamera,layoutKnowledge,measurePointers,zoomCamera,type Camera,type Point,type Size} from './knowledge-camera';
import TourModePicker from './TourModePicker';
import {buildTour,tourBounds,tourIndex,tourDelay,semanticKinds,type TourMode} from './knowledge-tour-domain';
import {recapLabels} from './knowledge-recap-domain';
import {MathText} from './StudyMath';
import type {Material,Result} from './typing-domain';

export default function KnowledgeMap({m,results,ordinal,start,focusOnReturn=false,recap=false}:{m:Material,results:Result[],ordinal:number,start:()=>void,focusOnReturn?:boolean,recap?:boolean}){
 const plan=m.mindmap!,task=taskAt(plan,ordinal),practice=!!plan.practice&&!recap,nodes=practice||recap?plan.nodes:visibleNodes(plan,ordinal),depth=task?.depth??0;
 const layout=useMemo(()=>layoutKnowledge(nodes),[m.id,m.source_sha256,depth,practice,recap,plan.nodes]);
 const done=new Set(results.filter(r=>r.material_id===m.id&&m.passages[r.ordinal]===r.submitted_text).map(r=>r.ordinal));
 const viewport=useRef<HTMLDivElement>(null),world=useRef<SVGGElement>(null),begin=useRef<HTMLButtonElement>(null);
 const camera=useRef<Camera>({x:0,y:0,scale:1}),size=useRef<Size>({width:1,height:1}),manual=useRef(false),motion=useRef(0),starting=useRef(false),startTimer=useRef<number|undefined>();
 const pointers=useRef(new Map<number,Point>()),previous=useRef<ReturnType<typeof measurePointers>>(null);
 const [tourMode,setTourMode]=useState<TourMode>('semantic'),[tourStep,setTourStep]=useState(0),[enabled,setEnabled]=useState<string[]>(semanticKinds),[tourSpeed,setTourSpeed]=useState(1),[tourOn,setTourOn]=useState(recap),[playing,setPlaying]=useState(false),[collapsed,setCollapsed]=useState(()=>matchMedia('(max-width: 760px)').matches),[detailOpen,setDetailOpen]=useState(true);
 const tour=useMemo(()=>recap?buildTour(nodes,tourMode,enabled):[],[recap,plan.nodes,tourMode,enabled]);
 const step=tour[tourIndex(tourStep,tour.length)];
 const resizeAction=useRef<(force?:boolean)=>void>(()=>{});
 const [picked,setPicked]=useState(''),tap=useRef<{id:string;x:number;y:number}|null>(null);
 const [percent,setPercent]=useState(100),[full,setFull]=useState(false),[details,setDetails]=useState(false);
 const current=nodes.find(n=>n.id===task?.nodeId),path=nodePath(plan,current?.id),active=layout.nodes.find(n=>n.id===(recap?picked:task?.nodeId)),pickedNode=recap?nodes.find(n=>n.id===picked):undefined;
 const byId=new Map(layout.nodes.map(n=>[n.id,n]));
 const highlighted=new Set(tourOn?step?.ids??[]:[]);
 const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function paint(c:Camera){camera.current=c;world.current?.setAttribute('transform','translate('+c.x+' '+c.y+') scale('+c.scale+')');setPercent(Math.round(c.scale*100));}
 function cancel(){cancelAnimationFrame(motion.current);motion.current=0;}
 function move(c:Camera){cancel();paint(c);}
 function animate(to:Camera,duration=240,after?:()=>void){cancel();if(reduce()){paint(to);after?.();return;}const from=camera.current,t=performance.now();function tick(now:number){const p=Math.min(1,(now-t)/duration),e=1-Math.pow(1-p,3);paint({x:from.x+(to.x-from.x)*e,y:from.y+(to.y-from.y)*e,scale:from.scale+(to.scale-from.scale)*e});if(p<1)motion.current=requestAnimationFrame(tick);else{motion.current=0;after?.();}}motion.current=requestAnimationFrame(tick);}
 function leaveTour(){if(recap){setPlaying(false);setTourOn(false);}}
 function fit(animated=true){leaveTour();manual.current=false;const to=fitCamera(layout.bounds,size.current);if(animated)animate(to);else move(to);}
 function focusCamera(){if(!active)return fitCamera(layout.bounds,size.current);if(recap)return fitRecapNodeCamera(tourBounds([active])!,size.current);return fitCamera({x:active.x-90,y:active.y-65,width:active.width+180,height:active.height+130},size.current,24,2);}
 function focus(){leaveTour();manual.current=true;animate(focusCamera());}
 function minZoom(){return Math.min(.04,fitCamera(layout.bounds,size.current).scale);}
 function zoom(factor:number,p:Point={x:size.current.width/2,y:size.current.height/2}){leaveTour();manual.current=true;move(zoomCamera(camera.current,p,factor,minZoom()));}
 function goTour(i:number){if(!tour.length)return;setPlaying(false);setTourOn(true);setTourStep(tourIndex(i,tour.length));}
 function togglePlay(){if(!tour.length)return;if(playing){setPlaying(false);return;}if(tourStep>=tour.length-1)setTourStep(0);setTourOn(true);setPlaying(true);}
 function tourCamera(){const bounds=tourBounds(layout.nodes.filter(n=>step?.ids.includes(n.id)));return bounds?fitRecapNodeCamera(bounds,size.current):fitCamera(layout.bounds,size.current,24,1.25);}
 function measure(){const el=viewport.current;if(!el||el.clientWidth<2||el.clientHeight<2)return null;return {width:el.clientWidth,height:el.clientHeight};}
 // Always use the current step and dimensions, not the values captured when ResizeObserver was created.
 resizeAction.current=(force=false)=>{const s=measure();if(!s)return;const old=size.current;if(!force&&s.width===old.width&&s.height===old.height)return;size.current=s;if(recap&&tourOn&&step){manual.current=true;move(tourCamera());}else if(!manual.current){move(focusOnReturn&&active?focusCamera():fitCamera(layout.bounds,s));}else{const c=camera.current;move({...c,x:c.x+(s.width-old.width)/2,y:c.y+(s.height-old.height)/2});}};
 useLayoutEffect(()=>{const el=viewport.current;if(!el)return;manual.current=false;resizeAction.current(true);const ro=new ResizeObserver(()=>resizeAction.current());ro.observe(el);return()=>{ro.disconnect();cancel();};},[layout]);
 useLayoutEffect(()=>{if(!recap||!tourOn||!step)return;const s=measure();if(!s)return;size.current=s;manual.current=true;setPicked(step.ids[0]??'');animate(tourCamera(),Math.round(520/tourSpeed));},[recap,tourOn,tourStep,tourMode,enabled,layout,tourSpeed]);
 useEffect(()=>{if(!playing||!tourOn||!step)return;if(tourStep>=tour.length-1){setPlaying(false);return;}const node=nodes.find(n=>n.id===step.ids[0]);const timer=window.setTimeout(()=>setTourStep(i=>tourIndex(i+1,tour.length)),tourDelay(node?.prepare||step.title,tourSpeed));return()=>clearTimeout(timer);},[playing,tourOn,tourStep,tourMode,tour.length,tourSpeed,enabled,step]);
 useEffect(()=>{if(!recap)return;const hidden=()=>{if(document.hidden)setPlaying(false);};document.addEventListener('visibilitychange',hidden);return()=>document.removeEventListener('visibilitychange',hidden);},[recap]);
 function beginTask(){if(!task||starting.current)return;starting.current=true;cancel();if(active&&!reduce()&&!matchMedia('(pointer:coarse)').matches){animate(focusCamera(),180);startTimer.current=window.setTimeout(()=>{setFull(false);start();},190);}else{setFull(false);start();}}
 function local(clientX:number,clientY:number){const r=viewport.current!.getBoundingClientRect();return {x:clientX-r.left,y:clientY-r.top};}
 function updatePointer(id:number,x:number,y:number){pointers.current.set(id,local(x,y));return measurePointers([...pointers.current.values()]);}

 useEffect(()=>{const el=viewport.current;if(!el)return;let gestureScale=1;const wheel=(e:WheelEvent)=>{e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?size.current.height:1);zoom(Math.exp(-Math.max(-300,Math.min(300,delta))*.002),local(e.clientX,e.clientY));};
 const gestureStart=(e:Event)=>{e.preventDefault();gestureScale=1;};const gestureChange=(e:Event)=>{e.preventDefault();const g=e as Event&{scale?:number,clientX?:number,clientY?:number};if(g.scale&&g.scale>0){zoom(g.scale/gestureScale,typeof g.clientX==='number'&&typeof g.clientY==='number'?local(g.clientX,g.clientY):undefined);gestureScale=g.scale;}};const gestureEnd=(e:Event)=>{e.preventDefault();gestureScale=1;};
 el.addEventListener('wheel',wheel,{passive:false});el.addEventListener('gesturestart',gestureStart,{passive:false});el.addEventListener('gesturechange',gestureChange,{passive:false});el.addEventListener('gestureend',gestureEnd,{passive:false});return()=>{el.removeEventListener('wheel',wheel);el.removeEventListener('gesturestart',gestureStart);el.removeEventListener('gesturechange',gestureChange);el.removeEventListener('gestureend',gestureEnd);};},[layout]);
 useEffect(()=>()=>window.clearTimeout(startTimer.current),[]);
 useEffect(()=>{window.clearTimeout(startTimer.current);starting.current=false;setDetails(false);if(!matchMedia('(pointer:coarse)').matches)begin.current?.focus({preventScroll:true});},[task?.id]);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.repeat)return;const interactive=e.target instanceof HTMLElement&&e.target.closest('input,textarea,select,[contenteditable=true]');if(interactive)return;if(recap&&e.code==='Space'&&!(e.target instanceof HTMLElement&&e.target.closest('button,a'))){e.preventDefault();togglePlay();}else if(recap&&!(e.target instanceof HTMLElement&&e.target.closest('button,a'))&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();goTour(e.key==='Home'?0:e.key==='End'?tour.length-1:tourStep+(e.key==='ArrowLeft'?-1:1));}else if(e.key==='Escape'&&full){e.preventDefault();setFull(false);}else if(e.key.toLowerCase()==='f'){e.preventDefault();setFull(v=>!v);}else if(e.key==='0'){e.preventDefault();fit();}else if(e.key==='1'&&active){e.preventDefault();focus();}else if(e.key==='+'||e.key==='='){e.preventDefault();zoom(1.2);}else if(e.key==='-'){e.preventDefault();zoom(1/1.2);}else if(e.code==='Space'&&task&&!(e.target instanceof HTMLElement&&e.target.closest('button,a'))){e.preventDefault();beginTask();}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[layout,task?.id,full,recap,tourStep,tour.length,playing,tourOn,picked]);
 function endPointer(id:number){pointers.current.delete(id);previous.current=measurePointers([...pointers.current.values()]);if(!pointers.current.size)viewport.current?.classList.remove('dragging');}
 return <div className={'knowledge-map knowledge-canvas-map'+(full?' knowledge-full':'')+(recap?' knowledge-tour-layout'+(collapsed?' tour-collapsed':''):'')}>
  <div className="knowledge-map-heading"><strong>{plan.title}</strong><small>{recap?nodes.length+' nút · Đã hoàn thành':practice?plan.practice!.filter(q=>Array.from({length:q.end-q.start},(_,i)=>done.has(q.start+i)).every(Boolean)).length+'/'+plan.practice!.length+' câu':(task?'Tầng '+task.depth:'Toàn bộ cây')+' · '+nodes.length+'/'+plan.nodes.length+' nút đã mở'}</small><button className="quiet" aria-label={full?'Thoát toàn màn hình':'Xem sơ đồ toàn màn hình'} onClick={()=>setFull(v=>!v)}>{full?'↙ Thu nhỏ':'⛶ Toàn màn hình'}</button></div>
  <div className="knowledge-canvas" ref={viewport} tabIndex={0} aria-label="Sơ đồ kiến thức. Lăn chuột hoặc chụm hai ngón để zoom; kéo để di chuyển. Phím 0 toàn cây, 1 nút hiện tại." onContextMenu={e=>e.preventDefault()}
   onPointerDown={e=>{if(recap){setPlaying(false);const id=e.target instanceof Element?e.target.closest('[data-recap-id]')?.getAttribute('data-recap-id'):null;tap.current=id?{id,x:e.clientX,y:e.clientY}:null;}if(e.pointerType==='mouse'&&e.button!==0&&e.button!==1)return;e.preventDefault();e.currentTarget.focus({preventScroll:true});e.currentTarget.setPointerCapture(e.pointerId);manual.current=true;cancel();previous.current=updatePointer(e.pointerId,e.clientX,e.clientY);e.currentTarget.classList.add('dragging');}}
   onPointerMove={e=>{if(tap.current&&Math.hypot(e.clientX-tap.current.x,e.clientY-tap.current.y)>7)tap.current=null;if(recap&&pointers.current.has(e.pointerId)&&(Math.abs(e.movementX)+Math.abs(e.movementY)>2||pointers.current.size>1))leaveTour();if(!pointers.current.has(e.pointerId))return;const a=previous.current,b=updatePointer(e.pointerId,e.clientX,e.clientY);if(a&&b)move(gestureCamera(camera.current,a,b,a.distance>1&&b.distance>1?b.distance/a.distance:1,minZoom()));previous.current=b;}}
   onPointerUp={e=>{if(recap&&tap.current){leaveTour();setPicked(tap.current.id);}tap.current=null;endPointer(e.pointerId);}} onPointerCancel={e=>{tap.current=null;endPointer(e.pointerId);}} onLostPointerCapture={e=>endPointer(e.pointerId)}>
    <svg className={'knowledge-svg'+(recap?' knowledge-recap-svg':'')} width="100%" height="100%" role="img" aria-label={plan.title+' – '+nodes.length+' nút đã mở'}><g ref={world}>
    {layout.nodes.map(n=>{const p=n.parent_id?byId.get(n.parent_id):undefined;if(!p)return null;const x=p.x+p.width,y=p.y+p.height/2,ny=n.y+n.height/2;return <path key={'edge-'+n.id} className={'knowledge-edge'+(n.id===active?.id?' active':'')} d={'M'+x+' '+y+' C'+(x+36)+' '+y+' '+(n.x-36)+' '+ny+' '+n.x+' '+ny}/>;})}
    {layout.nodes.map(n=>{const t=plan.tasks.find(t=>t.nodeId===n.id),isDone=recap?true:practice?practiceNodeDone(plan,n.id,done):!!t&&Array.from({length:t.end-t.start},(_,i)=>done.has(t.start+i)).every(Boolean),isActive=n.id===active?.id;return <g key={n.id} data-recap-id={recap?n.id:undefined} className={'knowledge-svg-node'+(isActive?' active':isDone?' done':'')+(recap?' recap-node '+n.kind:'')+(recap&&tourOn&&highlighted.size&&!highlighted.has(n.id)?' tour-dim':'')+(highlighted.has(n.id)?' tour-highlight':'')}><title>{n.title+(isDone?' · Đã hoàn thành':isActive?' · Đang học':'')}</title><rect x={n.x} y={n.y} width={n.width} height={n.height} rx={12}/><text x={n.x+n.width/2} y={n.y+(n.height-n.lines.length*20)/2+15} textAnchor="middle">{n.lines.map((line,i)=><tspan key={i} x={n.x+n.width/2} dy={i?20:0}>{line}</tspan>)}</text>{isDone&&!recap&&<text className="knowledge-check" x={n.x+n.width-12} y={n.y+14} textAnchor="end">✓</text>}</g>;})}
    </g></svg>
  </div>
  <div className="knowledge-tools" aria-label="Điều khiển sơ đồ"><button aria-label="Thu nhỏ" onClick={()=>zoom(1/1.25)}>−</button><span>{percent}%</span><button aria-label="Phóng to" onClick={()=>zoom(1.25)}>+</button><button onClick={()=>fit()} title="Phím 0">⛶ Toàn cây</button><button disabled={!active} onClick={focus} title="Phím 1">{recap?'◎ Nút đã chọn':'◎ Nút đang học'}</button><small>Lăn chuột / chụm hai ngón · Kéo di chuyển</small></div>
  {recap&&<aside className="tour-sidebar" aria-label="Điều khiển ôn tập">
   <div className="tour-sidebar-heading"><strong>Điều khiển ôn tập</strong><button className="quiet tour-collapse" aria-label={collapsed?'Mở bảng điều khiển':'Thu gọn bảng điều khiển'} aria-expanded={!collapsed} title={collapsed?'Mở bảng điều khiển':'Thu gọn bảng điều khiển'} onClick={()=>setCollapsed(v=>!v)}>{collapsed?'«':'»'}</button></div>
   <div className="tour-transport">
    <div className="tour-step-counter" title={step?.title}>{tourStep+1}/{tour.length}</div>
    <div className="tour-nav-buttons">
     <button aria-label="Bước đầu" title="Home · Bước đầu" disabled={!tour.length} onClick={()=>goTour(0)}>⏮</button>
     <button aria-label="Bước trước" title="← · Bước trước" disabled={!tour.length||tourStep===0&&tourOn} onClick={()=>goTour(tourStep-1)}>‹</button>
     <button className="primary tour-play" aria-label={playing?'Tạm dừng':'Phát tự động'} title={playing?'Space · Tạm dừng':'Space · Phát tự động'} disabled={!tour.length} onClick={togglePlay}>{playing?'Ⅱ':'▶'}</button>
     <button aria-label="Bước sau" title="→ · Bước sau" disabled={!tour.length||tourStep>=tour.length-1&&tourOn} onClick={()=>goTour(tourStep+1)}>›</button>
     <button aria-label="Bước cuối" title="End · Bước cuối" disabled={!tour.length} onClick={()=>goTour(tour.length-1)}>⏭</button>
    </div>
    <progress aria-label="Tiến độ duyệt cây" value={tourStep+1} max={Math.max(1,tour.length)}/>
    <strong className="tour-current" title={step?.title}>{tourOn?step?.title??'':'Xem tự do'}</strong>
    <small className="tour-play-status">{playing?'Đang tự chạy':tourOn?'Đang tạm dừng':'Xem tự do'}</small>
   </div>
   {!collapsed&&<div className="tour-settings">
    <label className="tour-speed"><span>Tốc độ <b>{tourSpeed.toFixed(1)}x</b></span><input type="range" aria-label="Tốc độ chuyển cảnh và tự chạy" min=".5" max="2.5" step=".1" value={tourSpeed} onChange={e=>setTourSpeed(Number(e.target.value))}/><span className="tour-speed-scale"><small>0,5x</small><small>1x</small><small>2,5x</small></span></label>
    <div className="tour-setting-group"><small>Kiểu duyệt</small><TourModePicker mode={tourMode} onChange={m=>{setPlaying(false);setTourMode(m);setTourStep(0);setTourOn(true);}}/></div>
    <div className="tour-setting-group"><small>Nội dung duyệt</small><div className="tour-colors">{semanticKinds.map(k=><label key={k} className={k}><input type="checkbox" checked={enabled.includes(k)} onChange={e=>{setPlaying(false);setEnabled(v=>e.target.checked?[...v,k]:v.filter(x=>x!==k));setTourStep(0);setTourOn(true);}}/>{recapLabels[k]}</label>)}</div></div>
    <small className="tour-shortcuts">Space: phát/dừng · ← / → · Home / End</small>
   </div>}
   {!collapsed&&<div className="recap-detail panel"><button type="button" className="quiet recap-detail-toggle" aria-expanded={detailOpen} onClick={()=>setDetailOpen(v=>!v)}><strong>Chi tiết nút</strong><span>{detailOpen?'⌃':'⌄'}</span></button>{detailOpen&&<><select aria-label="Chọn nút tổng kết" value={picked} onChange={e=>{leaveTour();setPicked(e.target.value);}}><option value="">Chọn một nhánh để xem</option>{nodes.map(n=><option key={n.id} value={n.id}>{recapLabels[n.kind]?recapLabels[n.kind]+' · ':''}{n.title}</option>)}</select>{pickedNode?<div className="recap-node-reading" key={pickedNode.id}><strong>{recapLabels[pickedNode.kind]??pickedNode.title}</strong><p><MathText text={pickedNode.prepare||pickedNode.title} enabled={m.course_code.startsWith('CO3117')}/></p></div>:<small>{tourOn&&step?.kind==='overview'?'✓ Đã duyệt hết lượt ôn. Bấm Đầu để xem lại.':'Bấm nút trên cây hoặc chọn trong danh sách để đọc nội dung đầy đủ.'}</small>}</>}</div>}
  </aside>}

  {task&&<div className="knowledge-prepare compact"><div className="knowledge-prep-main"><div><small>{task.kind==='node'?'CHUẨN BỊ':task.kind==='level'?'KẾT LUẬN CẤP':'TỔNG KẾT NGÀY'}</small><h2>{task.title}</h2>{path.length>1&&<small className="knowledge-path">{path.map(n=>n.title).join(' → ')}</small>}</div><button className="quiet" aria-expanded={details} onClick={()=>setDetails(v=>!v)}>{details?'Ẩn giải thích':'Giải thích'}</button><button ref={begin} className="primary" onClick={beginTask}>Bắt đầu · Space</button></div><p className={details?'':'knowledge-prep-preview'}>{current?.prepare||(task.kind==='level'?'Gõ kết luận chung của toàn bộ tầng trước khi mở tầng tiếp theo.':task.kind==='day'?'Gõ tổng kết toàn bộ ngày học.':'Gõ kiến thức của nút này, rồi quay lại sơ đồ.')}</p></div>}
 </div>;
}
