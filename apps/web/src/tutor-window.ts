import {useEffect,useRef,useState,type PointerEvent as ReactPointerEvent,type KeyboardEvent as ReactKeyboardEvent} from 'react';

export type TutorRect={x:number,y:number,width:number,height:number};
export type TutorViewport={x:number,y:number,width:number,height:number};
type Mode='move'|'resize';
const STORAGE='mt40-tutor-window-v1';
const MARGIN=8;
const limit=(n:number,lo:number,hi:number)=>Math.min(Math.max(n,lo),hi);
export function fitTutorRect(rect:TutorRect,v:TutorViewport):TutorRect{
 const maxW=Math.max(1,v.width-2*MARGIN),maxH=Math.max(1,v.height-2*MARGIN);
 const width=limit(rect.width,Math.min(300,maxW),maxW),height=limit(rect.height,Math.min(320,maxH),maxH);
 return {x:limit(rect.x,v.x+MARGIN,v.x+v.width-MARGIN-width),y:limit(rect.y,v.y+MARGIN,v.y+v.height-MARGIN-height),width,height};
}
export function defaultTutorRect(v:TutorViewport):TutorRect{
 const width=Math.min(400,v.width-2*MARGIN),height=Math.min(620,v.height-78);
 return fitTutorRect({x:v.x+v.width-width-12,y:v.width<=620?v.y+v.height-height-MARGIN:v.y+64,width,height},v);
}
export function adjustTutorRect(start:TutorRect,mode:Mode,dx:number,dy:number,v:TutorViewport):TutorRect{
 const r=fitTutorRect(start,v);
 if(mode==='move')return fitTutorRect({...r,x:r.x+dx,y:r.y+dy},v);
 const maxW=v.x+v.width-MARGIN-r.x,maxH=v.y+v.height-MARGIN-r.y;
 return {...r,width:limit(r.width+dx,Math.min(300,maxW),maxW),height:limit(r.height+dy,Math.min(320,maxH),maxH)};
}
function viewport():TutorViewport{
 const v=window.visualViewport;return {x:v?.offsetLeft??0,y:v?.offsetTop??0,width:v?.width??window.innerWidth,height:v?.height??window.innerHeight};
}
function read():TutorRect|null{try{const r=JSON.parse(localStorage.getItem(STORAGE)??'null');return r&&['x','y','width','height'].every(k=>typeof r[k]==='number'&&Number.isFinite(r[k]))&&r.width>0&&r.height>0?r:null}catch{return null}}
function save(r:TutorRect|null){try{if(r)localStorage.setItem(STORAGE,JSON.stringify(r));else localStorage.removeItem(STORAGE)}catch{}}
export function useTutorWindow(open:boolean){
 const [view,setView]=useState(viewport),[desired,setDesired]=useState<TutorRect|null>(read);
 const [gesture,setGesture]=useState<Mode|null>(null);
 const drag=useRef<{id:number,mode:Mode,x:number,y:number,start:TutorRect,last:TutorRect}|null>(null);
 const rect=desired?fitTutorRect(desired,view):defaultTutorRect(view);
 useEffect(()=>{if(!open){drag.current=null;setGesture(null);return}const refresh=()=>setView(viewport());refresh();window.addEventListener('resize',refresh);const v=window.visualViewport;v?.addEventListener('resize',refresh);v?.addEventListener('scroll',refresh);return()=>{window.removeEventListener('resize',refresh);v?.removeEventListener('resize',refresh);v?.removeEventListener('scroll',refresh)}},[open]);
 function start(e:ReactPointerEvent<HTMLElement>,mode:Mode){
  if(e.button!==0||!e.isPrimary||drag.current)return;
  e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:e.pointerId,mode,x:e.clientX,y:e.clientY,start:rect,last:rect};setGesture(mode);
 }
 function move(e:ReactPointerEvent<HTMLElement>){const d=drag.current;if(!d||d.id!==e.pointerId)return;e.preventDefault();const next=adjustTutorRect(d.start,d.mode,e.clientX-d.x,e.clientY-d.y,viewport());d.last=next;setDesired(next)}
 function finish(e:ReactPointerEvent<HTMLElement>){const d=drag.current;if(!d||d.id!==e.pointerId)return;drag.current=null;setGesture(null);save(d.last);if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)}
 function keyboard(e:ReactKeyboardEvent<HTMLElement>,mode:Mode){const delta:Record<string,[number,number]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};const d=delta[e.key];if(!d)return;e.preventDefault();const step=e.shiftKey?48:12;const next=adjustTutorRect(rect,mode,d[0]*step,d[1]*step,viewport());setDesired(next);save(next)}
 const reset=()=>{drag.current=null;setGesture(null);setDesired(null);save(null)};
 return {rect,gesture,start,move,finish,keyboard,reset};
}
