import {useEffect,useLayoutEffect,useRef,useState,type PointerEvent as ReactPointerEvent,type ReactNode} from 'react';
const MIN=.65,MAX=3;
const clamp=(v:number)=>Math.min(MAX,Math.max(MIN,v));
type Point={x:number,y:number};
type Drag={id:number,x:number,y:number,left:number,top:number,moved:boolean};
const interactive=(target:EventTarget|null)=>target instanceof Element&&!!target.closest('button,a,input,textarea,select,summary,[role="button"],[contenteditable="true"]');
export default function NotebookCanvas({children,resetKey,keepZoomOnReset=false}:{children:ReactNode;resetKey:string;keepZoomOnReset?:boolean}){
 const viewport=useRef<HTMLDivElement>(null),page=useRef<HTMLDivElement>(null);
 const [scale,setScale]=useState(1),[width,setWidth]=useState(760),[moving,setMoving]=useState(false);
 const zoomRef=useRef(1),drag=useRef<Drag|null>(null),points=useRef(new Map<number,Point>()),pinch=useRef<{distance:number,center:Point}|null>(null),suppress=useRef(false);
 const zoomTo=(value:number,anchor?:Point)=>{
  const v=viewport.current,p=page.current;if(!v||!p)return;
  const next=clamp(value),old=zoomRef.current;if(Math.abs(next-old)<.001)return;
  const rect=v.getBoundingClientRect(),pr=p.getBoundingClientRect(),x=anchor?.x??rect.left+rect.width/2,y=anchor?.y??rect.top+rect.height/2;
  const localX=(x-pr.left)/old,localY=(y-pr.top)/old;
  // CSS zoom participates in layout, so the native scroll area follows the enlarged page.
  p.style.zoom=String(next);zoomRef.current=next;setScale(next);
  const after=p.getBoundingClientRect();v.scrollLeft+=after.left+localX*next-x;v.scrollTop+=after.top+localY*next-y;
 };
 const reset=()=>{const v=viewport.current,p=page.current;zoomRef.current=1;setScale(1);if(p)p.style.zoom='1';if(v){v.scrollLeft=0;v.scrollTop=0}};
 useLayoutEffect(()=>{if(keepZoomOnReset){const v=viewport.current;if(v){v.scrollLeft=0;v.scrollTop=0}}else reset()},[resetKey]);
 useEffect(()=>{const v=viewport.current;if(!v)return;
  const resize=()=>setWidth(Math.max(300,Math.min(880,v.clientWidth-24)));
  resize();const ro=new ResizeObserver(resize);ro.observe(v);
  const wheel=(e:WheelEvent)=>{if(e.shiftKey)return; e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?v.clientHeight:1);zoomTo(zoomRef.current*Math.exp(-Math.max(-180,Math.min(180,delta))*.0025),{x:e.clientX,y:e.clientY})};
  v.addEventListener('wheel',wheel,{passive:false});return()=>{ro.disconnect();v.removeEventListener('wheel',wheel)};
 },[]);
 function down(e:ReactPointerEvent<HTMLDivElement>){
  if(e.button!==0)return;suppress.current=false;if(interactive(e.target)||e.shiftKey)return;
  const v=e.currentTarget;points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});suppress.current=false;
  if(points.current.size===2){const [a,b]=Array.from(points.current.values());pinch.current={distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),center:{x:(a.x+b.x)/2,y:(a.y+b.y)/2}};drag.current=null;setMoving(true);suppress.current=true;v.setPointerCapture(e.pointerId);return}
  if(points.current.size>2)return;
  drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,left:v.scrollLeft,top:v.scrollTop,moved:false};
  if(e.pointerType!=='mouse')v.setPointerCapture(e.pointerId);
 }
 function move(e:ReactPointerEvent<HTMLDivElement>){
  if(!points.current.has(e.pointerId))return;const v=e.currentTarget;points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch.current&&points.current.size>=2){e.preventDefault();const [a,b]=Array.from(points.current.values()),distance=Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),center={x:(a.x+b.x)/2,y:(a.y+b.y)/2},prev=pinch.current;zoomTo(zoomRef.current*distance/prev.distance,prev.center);v.scrollLeft-=center.x-prev.center.x;v.scrollTop-=center.y-prev.center.y;pinch.current={distance,center};return}
  const d=drag.current;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.moved&&Math.hypot(dx,dy)<5)return;
  if(!d.moved){d.moved=true;suppress.current=true;v.setPointerCapture(e.pointerId);setMoving(true)}
  e.preventDefault();v.scrollLeft=d.left-dx;v.scrollTop=d.top-dy;
 }
 function end(e:ReactPointerEvent<HTMLDivElement>){const v=e.currentTarget;points.current.delete(e.pointerId);if(drag.current?.id===e.pointerId)drag.current=null;
  if(pinch.current&&points.current.size<2){pinch.current=null;const remaining=Array.from(points.current.entries())[0];if(remaining){const [id,p]=remaining;drag.current={id,x:p.x,y:p.y,left:v.scrollLeft,top:v.scrollTop,moved:true}}}
  if(!points.current.size){setMoving(false);pinch.current=null;drag.current=null}if(v.hasPointerCapture(e.pointerId))v.releasePointerCapture(e.pointerId);
 }
 return <><div className="notebook-zoom-tools" aria-label="Điều khiển vở ghi"><span>Cuộn để zoom · Giữ kéo để di chuyển</span><div><button type="button" aria-label="Thu nhỏ vở ghi" onClick={()=>zoomTo(zoomRef.current/1.2)}>−</button><button type="button" aria-label="Về kích thước vở ghi mặc định" onClick={reset} data-notebook-zoom={Math.round(scale*100)}>{Math.round(scale*100)}%</button><button type="button" aria-label="Phóng to vở ghi" onClick={()=>zoomTo(zoomRef.current*1.2)}>+</button></div></div><div ref={viewport} className={'notebook-viewport'+(moving?' is-panning':'')} aria-label="Trang vở ghi, giữ kéo để di chuyển" tabIndex={0} onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} onPointerLeave={e=>{if(e.pointerType==='mouse'&&!e.currentTarget.hasPointerCapture(e.pointerId))end(e)}} onClickCapture={e=>{if(suppress.current){suppress.current=false;e.preventDefault();e.stopPropagation()}}} onKeyDown={e=>{if(e.target!==e.currentTarget)return;if(e.key==='+'||e.key==='='||e.key==='-'){e.preventDefault();zoomTo(zoomRef.current*(e.key==='-'?1/1.2:1.2))}else if(e.key==='0'){e.preventDefault();reset()}}}><div className="notebook-board"><div ref={page} className="notebook-page" style={{width,zoom:scale}}>{children}</div></div></div></>
}
