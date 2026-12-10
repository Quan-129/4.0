import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {buildTour,tourModes,tourNames,tourDescriptions,tourBounds,type TourMode} from './knowledge-tour-domain';
import {fitCamera} from './knowledge-camera';
import type {MindNode} from './mindmap-domain';
const sample:MindNode[]=[
 {id:'r',parent_id:null,order:0,title:'Gốc',kind:'root',depth:1,prepare:''},
 {id:'rk',parent_id:'r',order:0,title:'Từ khóa',kind:'recap-key',depth:2,prepare:''},
 {id:'rt',parent_id:'r',order:1,title:'Bẫy',kind:'recap-trap',depth:2,prepare:''},
 {id:'rn',parent_id:'r',order:2,title:'Lưu ý',kind:'recap-note',depth:2,prepare:''},
 {id:'a',parent_id:'r',order:3,title:'Nhánh A',kind:'group',depth:2,prepare:''},
 {id:'b',parent_id:'r',order:4,title:'Nhánh B',kind:'group',depth:2,prepare:''},
 {id:'ak',parent_id:'a',order:0,title:'Từ khóa A',kind:'recap-key',depth:3,prepare:''},
 {id:'at',parent_id:'a',order:1,title:'Bẫy A',kind:'recap-trap',depth:3,prepare:''},
 {id:'bn',parent_id:'b',order:0,title:'Lưu ý B',kind:'recap-note',depth:3,prepare:''}
];
const coords:Record<string,[number,number]>={r:[5,88],rk:[105,4],rt:[105,38],rn:[105,72],a:[105,110],b:[105,164],ak:[215,93],at:[215,127],bn:[215,164]};
const colors:Record<string,string>={'recap-key':'#c4b5fd','recap-trap':'#fbbf24','recap-note':'#5eead4'};
function MiniTour({mode}:{mode:TourMode}){
 const steps=buildTour(sample,mode),[i,setI]=useState(0),[reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{const m=matchMedia('(prefers-reduced-motion: reduce)'),f=()=>setReduced(m.matches);m.addEventListener('change',f);return()=>m.removeEventListener('change',f);},[]);
 useEffect(()=>{if(reduced)return;const t=window.setInterval(()=>{if(!document.hidden)setI(i=>(i+1)%steps.length);},900);return()=>clearInterval(t);},[reduced,steps.length]);
 const step=steps[i]??steps[0],bounds=tourBounds(step.ids.map(id=>({x:coords[id][0],y:coords[id][1],width:85,height:25})))??{x:0,y:0,width:305,height:195},c=fitCamera(bounds,{width:310,height:195},8,1.7);
 return <><svg viewBox="0 0 310 195" className="tour-preview-svg" aria-label="Mô phỏng thứ tự duyệt"><g style={{transform:'translate('+c.x+'px,'+c.y+'px) scale('+c.scale+')',transition:reduced?'none':'transform .48s ease'}}>
 {sample.map(n=>{if(!n.parent_id)return null;const [x,y]=coords[n.id],[px,py]=coords[n.parent_id];return <path key={'e'+n.id} d={'M'+(px+85)+' '+(py+12.5)+' C'+(px+100)+' '+(py+12.5)+' '+(x-15)+' '+(y+12.5)+' '+x+' '+(y+12.5)} fill="none" stroke="#777380" strokeWidth="1"/>;})}
 {sample.map(n=>{const [x,y]=coords[n.id],color=colors[n.kind]??'#86efac',active=step.ids.includes(n.id);return <g key={n.id} opacity={!step.ids.length||active?1:.45}><rect x={x} y={y} width={85} height={25} rx={5} fill="#24242d" stroke={color} strokeWidth={active?2.5:1}/><text x={x+42.5} y={y+16} textAnchor="middle" fill={color} fontSize="9">{n.title}</text></g>;})}</g></svg><div className="line"><small>{i+1}/{steps.length} · {step.title}</small><button type="button" className="quiet" onClick={()=>setI(i=>(i+1)%steps.length)}>Bước sau ›</button></div></>;
}
type Open={mode:TourMode;anchor:HTMLElement;pinned:boolean};
export default function TourModePicker({mode,onChange}:{mode:TourMode;onChange:(m:TourMode)=>void}){
 const [open,setOpen]=useState<Open|null>(null),show=useRef<number|undefined>(),hide=useRef<number|undefined>(),panel=useRef<HTMLDivElement>(null);
 function clear(){clearTimeout(show.current);clearTimeout(hide.current);}
 function close(){clear();setOpen(null);}
 function enter(m:TourMode,anchor:HTMLElement){clear();if(open?.pinned||open?.mode===m)return;show.current=window.setTimeout(()=>setOpen({mode:m,anchor,pinned:false}),300);}
 function leave(){clear();if(!open?.pinned)hide.current=window.setTimeout(()=>setOpen(v=>v?.pinned?v:null),150);}
 useEffect(()=>()=>clear(),[]);
 useEffect(()=>{if(!open)return;const outside=(e:PointerEvent)=>{if(e.target instanceof Node&&!open.anchor.contains(e.target)&&!panel.current?.contains(e.target))close();};const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();close();}};document.addEventListener('pointerdown',outside);document.addEventListener('keydown',key,true);return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key,true);};},[open]);
 useLayoutEffect(()=>{if(!open)return;const place=()=>{const el=panel.current;if(!el)return;const r=open.anchor.getBoundingClientRect(),b=el.getBoundingClientRect();el.style.left=Math.max(8,Math.min(r.left,innerWidth-b.width-8))+'px';el.style.top=Math.max(8,Math.min(r.bottom+8+b.height<=innerHeight?r.bottom+8:r.top-b.height-8,innerHeight-b.height-8))+'px';};place();window.addEventListener('resize',place);window.addEventListener('scroll',place,true);return()=>{window.removeEventListener('resize',place);window.removeEventListener('scroll',place,true);};},[open]);
 return <div className="tour-mode-picker" role="group" aria-label="Kiểu duyệt cây">{tourModes.map(m=><div key={m} className="tour-mode-option" onPointerEnter={e=>{if(e.pointerType==='mouse')enter(m,e.currentTarget);}} onPointerLeave={e=>{if(e.pointerType==='mouse')leave();}}><button type="button" aria-pressed={mode===m} className={mode===m?'primary':''} onClick={()=>{close();onChange(m);}}>{tourNames[m]}</button><button type="button" className="quiet tour-info" aria-label={'Giải thích '+tourNames[m]} aria-expanded={open?.mode===m} onClick={e=>{clear();const anchor=e.currentTarget.parentElement!;setOpen(v=>v?.mode===m&&v.pinned?null:{mode:m,anchor,pinned:true});}}>ⓘ</button></div>)}
 {open&&createPortal(<div className="tour-preview-popup" ref={panel} role="region" aria-label={'Giải thích '+tourNames[open.mode]} onPointerEnter={clear} onPointerLeave={e=>{if(e.pointerType==='mouse')leave();}}><div className="line"><strong>{tourNames[open.mode]}</strong><button type="button" className="quiet" aria-label="Đóng popup" onClick={close}>×</button></div><small>{tourDescriptions[open.mode]}</small><MiniTour key={open.mode} mode={open.mode}/><small>Minh họa · Không thay đổi cây đang học</small></div>,document.body)}</div>;
}
