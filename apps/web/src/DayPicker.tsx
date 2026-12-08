import {useEffect,useId,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
type Day={dayNo:number,label?:string,done:boolean,answered:number,correct:number,total:number};
const dayLabel=(n:number)=>'Ngày '+String(n).padStart(2,'0');
const statusLabel=(d:Day)=>d.total>0?d.answered+'/'+d.total+' đã luyện · '+d.correct+'/'+d.total+' đã từng đúng':'';
export default function DayPicker({days,value,onChange}:{days:Day[],value:number,onChange:(day:number)=>void}){
 const [open,setOpen]=useState(false),[position,setPosition]=useState({left:0,top:0,width:180,maxHeight:300});
 const trigger=useRef<HTMLButtonElement>(null),menu=useRef<HTMLDivElement>(null),id=useId();
 const selected=days.find(d=>d.dayNo===value),label=selected?.label??dayLabel(value);
 function close(restore=false){setOpen(false);if(restore)trigger.current?.focus();}
 function show(){const r=trigger.current?.getBoundingClientRect();if(!r)return;const width=Math.min(window.innerWidth-16,Math.max(205,r.width)),below=window.innerHeight-r.bottom-12,above=r.top-12,up=below<210&&above>below,maxHeight=Math.max(60,Math.min(360,up?above:below));setPosition({left:Math.max(8,Math.min(r.left,window.innerWidth-width-8)),top:up?Math.max(8,r.top-Math.min(maxHeight,days.length*40+12)-4):r.bottom+4,width,maxHeight});setOpen(true);}
 useEffect(()=>{if(!open)return;const buttons=menu.current?.querySelectorAll<HTMLButtonElement>('button');(menu.current?.querySelector<HTMLButtonElement>('[aria-checked=true]')??buttons?.[0])?.focus({preventScroll:true});menu.current?.querySelector('[aria-checked=true]')?.scrollIntoView({block:'nearest'});
  const outside=(e:PointerEvent)=>{if(e.target instanceof Node&&!menu.current?.contains(e.target)&&!trigger.current?.contains(e.target))close();};
  const resize=()=>close();const scroll=(e:Event)=>{if(e.target instanceof Node&&menu.current?.contains(e.target))return;close();};
  document.addEventListener('pointerdown',outside);window.addEventListener('resize',resize);window.addEventListener('scroll',scroll,true);
  return()=>{document.removeEventListener('pointerdown',outside);window.removeEventListener('resize',resize);window.removeEventListener('scroll',scroll,true);};
 },[open]);
 return <div className="study-day-picker"><span>Ngày học</span><button ref={trigger} type="button" className={'study-day-trigger'+(selected?.done?' study-day-done':'')} aria-label={'Chọn ngày học, '+label+(selected?.done?', đã luyện đủ câu':'')} title={selected?statusLabel(selected):undefined} aria-haspopup="menu" aria-expanded={open} aria-controls={open?id:undefined} onClick={()=>open?close():show()} onKeyDown={e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();show();}}}><span>{label} {selected?.done?'✓':''}</span><span aria-hidden="true" className="study-day-chevron">{open?'⌃':'⌄'}</span></button>
 {open&&createPortal(<div ref={menu} id={id} role="menu" aria-label="Chọn ngày học" className="study-day-menu" style={position} onKeyDown={e=>{const buttons=Array.from(menu.current?.querySelectorAll<HTMLButtonElement>('button')??[]),i=buttons.indexOf(document.activeElement as HTMLButtonElement);if(e.key==='Escape'){e.preventDefault();close(true);}else if(e.key==='Tab'){close(true);}else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)&&buttons.length){e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;buttons[next].focus();}}}>{days.map(d=><button key={d.dayNo} type="button" role="menuitemradio" aria-checked={d.dayNo===value} aria-label={(d.label??dayLabel(d.dayNo))+(d.total>0?', '+statusLabel(d):'')} className={'study-day-option'+(d.done?' study-day-done':'')+(d.dayNo===value?' study-day-selected':'')} onClick={()=>{close(true);onChange(d.dayNo);}}><span className="study-day-option-label"><span>{d.label??dayLabel(d.dayNo)}</span>{d.total>0&&d.answered>0&&<small>{statusLabel(d)}</small>}</span>{d.done?<span aria-hidden="true" className="study-day-check">✓</span>:d.dayNo===value?<span aria-hidden="true">●</span>:null}</button>)}</div>,document.body)}
 </div>;
}
