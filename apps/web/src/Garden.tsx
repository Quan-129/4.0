import {useEffect,useLayoutEffect,useMemo,useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent} from 'react';
import {fitCamera,gestureCamera,measurePointers,zoomCamera,type Camera,type Point,type Size,type LayoutNode} from './knowledge-camera';
import type {MindNode} from './mindmap-domain';
import type {GardenCurriculum,GardenCourseCode,GardenPart as Part} from './garden-domain';
import {useGarden,type GardenStore,type Mode,type Session} from './garden-store';
import GardenMapQuiz from './GardenMapQuiz';
import {usePublishTutorContext} from './tutor-context';
import {GardenTabSwitch,GardenEffortSettings,GardenModeCard,GardenHomeProgress} from './GardenStudyUI';
import {lawMapQuizDomain} from './garden-map-quiz-domain';
import {thoughtMapQuizDomain} from './sp1037-map-domain';
import thoughtMapHtml from './sp1037-maps.html?raw';
import {gardenCurricula,health,dayKey,planReviewRound,gameFor,shuffle,reconcileQueue,adaptRecall,upgradeQueue,type Leaf,type Health,type Task,type Kind,type Game} from './garden-domain';
import {formationStages,matches,norm,segmentStarValue} from './sp1037-shadowing-domain';
import {visualThresholds} from './garden-visual-domain';
import {makeEffortPlan,effortStatus,planEffortSession,adaptNewRecall,type ReviewMode} from './garden-effort-domain';
import GardenForecast from './GardenForecast';
import {relatedLawMaps} from './garden-law-map-links';
import lawMapHtml from './sp1007-maps.html?raw';
import './garden.css';

const colors={key:'#b69af9',trap:'#f6c453',note:'#74bdf8',application:'#5ee0cd'};
const kindName={key:'Từ khóa',trap:'Dễ nhầm',note:'Lưu ý / mốc',application:'Vận dụng'};
export type GardenShadow={ready:boolean,state:(id:number)=>{selfReported:boolean,done:Set<number>},partStars:(cluster:Leaf['cluster'])=>Set<number>,add:(id:number,kind:'segment_star',value:number)=>Promise<void>};
type GardenProps={store:GardenStore,shadow:GardenShadow,exit:()=>void};
function createGardenView(curriculum:GardenCurriculum){
 const {leaves,titles,title,code,range}=curriculum;
 const dailyVersion=code==='SP1007'?6:5;
const byId=new Map(leaves.map(l=>[l.id,l]));
const clusters=[...new Map(leaves.map(l=>[l.cluster.id,l.cluster])).values()];
const node=(id:string,parent_id:string|null,depth:number,order:number,title:string):MindNode=>({id,parent_id,depth,order,title,kind:'garden',prepare:''});
const nodes=[node('root',null,1,0,title),...titles.map((title,i)=>node('ch:'+ (i+1),'root',2,i,title)),...clusters.map((c,i)=>node('cl:'+c.id,'ch:'+leaves.find(l=>l.cluster.id===c.id)!.chapter,3,i,c.title)),...leaves.map((l,i)=>node(l.id,'cl:'+l.cluster.id,4,i,l.part.title))];
const nodeById=new Map(nodes.map(n=>[n.id,n]));
const scopeOf=(id:string)=>byId.has(id)?'cl:'+byId.get(id)!.cluster.id:nodeById.has(id)?id:'root';
const scopedLeaves=(id:string)=>leaves.filter(l=>id==='root'||id==='ch:'+l.chapter||id==='cl:'+l.cluster.id||id===l.id);
const gardenFont='Arial, sans-serif';
function wrap(title:string,max:number,size:number){const ctx=typeof document!=='undefined'?document.createElement('canvas').getContext('2d'):null;if(ctx)ctx.font=`800 ${size}px ${gardenFont}`;const width=(t:string)=>ctx?.measureText(t).width??Array.from(t).length*size*.72;const lines:string[]=[];let line='';for(const word of title.split(/\s+/u)){const next=line?line+' '+word:word;if(width(next)<=max){line=next;continue}if(line){lines.push(line);line=''}for(const ch of Array.from(word)){if(line&&width(line+ch)>max){lines.push(line);line=''}line+=ch}}if(line)lines.push(line);return lines;}
/** Full-tree layout: fixed, naturally proportioned leaves. Add columns of
 * clusters rather than stretching node widths as the curriculum grows. */
function gardenLayout(){
 const placed:LayoutNode[]=[],edges:{id:string,d:string,depth:number}[]=[];
 const kids=(id:string)=>nodes.filter(n=>n.parent_id===id);
 const chapterWidth=1224,clusterWidth=368,leafWidth=164,leafGap=40,colGap=36,rowGap=26,columns=3;
 const font=(depth:number)=>depth===1?64:depth===2?29:depth===3?22:16;
 function box(n:MindNode,width:number,x=0,y=0):LayoutNode{const f=font(n.depth),lines=wrap(n.title,width-(n.depth===4?42:28),f);return {...n,x,y,width,height:Math.max(n.depth===4?68:80,lines.length*(f+4)+(n.depth===4?22:36)),lines};}
 function cluster(n:MindNode){const root=box(n,clusterWidth);const children=kids(n.id).map(l=>box(l,leafWidth));const local=[root];let y=root.height+22;
  for(let i=0;i<children.length;i+=2){const row=children.slice(i,i+2),h=Math.max(...row.map(l=>l.height));row.forEach((l,j)=>local.push({...l,x:j*(leafWidth+leafGap),y,height:h}));y+=h+12;}
  return {root,local,height:y-12};
 }
 function canopy(n:MindNode){const root=box(n,460,(chapterWidth-460)/2),groups=kids(n.id).map(cluster),local=[root],links:typeof edges=[];let y=root.height+52;
  const cx=chapterWidth/2,top=root.height+20;
  for(let col=0;col<columns;col++){const x=24+col*(clusterWidth+colGap),lane=x-12;links.push({id:n.id+':stem',depth:3,d:`M${cx} ${root.height} V${top} H${lane}`});}
  for(let i=0;i<groups.length;i+=columns){const row=groups.slice(i,i+columns),h=Math.max(...row.map(g=>g.height));row.forEach((g,j)=>{const x=24+j*(clusterWidth+colGap),center=x+clusterWidth/2,lane=x-12,cy=y+g.root.height/2;
   for(const l of g.local)local.push({...l,x:l.x+x,y:l.y+y});
   links.push({id:g.root.id,depth:3,d:`M${lane} ${top} V${cy-10} Q${lane} ${cy} ${x} ${cy}`});
   const ls=g.local.slice(1),last=ls.at(-1);
   if(last)links.push({id:g.root.id+':stem',depth:4,d:`M${center} ${y+g.root.height} V${y+last.y+last.height/2}`});
   for(const l of ls){const mid=y+l.y+l.height/2,side=l.x===0?x+l.width:x+l.x;links.push({id:l.id,depth:4,d:`M${center} ${mid-10} Q${center} ${mid} ${side} ${mid}`});}
  });y+=h+rowGap;}
  return {n,root,local,links,height:y-rowGap};
 }
 const columnCount=3;
 const root=box(nodes[0],760),canopies=kids('root').map(canopy),sides:typeof canopies[]=Array.from({length:columnCount},()=>[]),heights=Array(columnCount).fill(0) as number[];
 for(const c of [...canopies].sort((a,b)=>b.height-a.height||a.n.order-b.n.order)){const side=heights.indexOf(Math.min(...heights));sides[side].push(c);heights[side]+=c.height+40;}
 sides.forEach(s=>s.sort((a,b)=>a.n.order-b.n.order));
 const gap=80,W=chapterWidth*columnCount+gap*(columnCount-1),center=W/2,top=root.height+70;placed.push({...root,x:center-root.width/2,y:0});
 sides.forEach((side,i)=>{let y=top;const x=i*(chapterWidth+gap),lane=x-18;
  for(const c of side){const cy=y+c.root.height/2,edge=x+c.root.x;
   edges.push({id:c.n.id,depth:2,d:`M${center} ${root.height} V${root.height+24} H${lane} V${cy-18} Q${lane} ${cy} ${edge} ${cy}`});
   for(const n of c.local)placed.push({...n,x:n.x+x,y:n.y+y});
   for(const e of c.links)edges.push({...e,offset:{x,y}} as typeof e&{offset:Point});
   y+=c.height+40;
  }
 });
 const bounds={x:-28,y:-10,width:W+48,height:Math.max(...placed.map(n=>n.y+n.height))+20};
 return {nodes:placed,edges:edges as (typeof edges[number]&{offset?:Point})[],bounds,font};
}
const fullLayout=gardenLayout();
const normal=(v:string)=>v.normalize('NFC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('vi');
function Tree({get,focus,onPick,active,studyLeaf,onMaps}:{get:(l:Leaf)=>Health,focus:string,active:string,studyLeaf:string|null,onPick:(id:string)=>void,onMaps?:()=>void}){
 const host=useRef<HTMLDivElement>(null),world=useRef<SVGGElement>(null),cam=useRef<Camera>({x:0,y:0,scale:1}),raf=useRef(0),pointers=useRef(new Map<number,Point>()),prev=useRef<ReturnType<typeof measurePointers>>(null),moved=useRef(false),start=useRef<Point|null>(null);
 const wheelFrame=useRef(0),wheelDelta=useRef(0),wheelPoint=useRef<Point>({x:0,y:0});
 const returnTimer=useRef(0),returnToStudy=useRef<()=>void>(()=>{}),manualAt=useRef(0);
 const [zoom,setZoom]=useState(100),[view,setView]=useState<Size>({width:760,height:600});
 const scope=scopeOf(focus),layout=fullLayout;
 const parent=nodeById.get(focus),up=parent?.parent_id??'root';
 function paint(c:Camera){cam.current=c;world.current?.setAttribute('transform','translate('+c.x+' '+c.y+') scale('+c.scale+')');setZoom(Math.round(c.scale*100))}
 function cancel(){cancelAnimationFrame(raf.current);raf.current=0;cancelAnimationFrame(wheelFrame.current);wheelFrame.current=0;wheelDelta.current=0}
 function animate(to:Camera){cancel();if(matchMedia('(prefers-reduced-motion: reduce)').matches){paint(to);return}const from=cam.current,t=performance.now();function frame(now:number){const p=Math.min(1,(now-t)/300),k=1-(1-p)**3;paint({x:from.x+(to.x-from.x)*k,y:from.y+(to.y-from.y)*k,scale:from.scale+(to.scale-from.scale)*k});if(p<1)raf.current=requestAnimationFrame(frame)}raf.current=requestAnimationFrame(frame)}
 function target(id=focus){if(id==='root')return fitCamera(layout.bounds,view,12,1.25);const group=layout.nodes.filter(n=>n.id===id||(id.startsWith('ch:')&&scopedLeaves(id).some(l=>l.id===n.id||'cl:'+l.cluster.id===n.id))||(id.startsWith('cl:')&&n.parent_id===id));if(!group.length)return fitCamera(layout.bounds,view,12,1.25);const x=Math.min(...group.map(n=>n.x)),y=Math.min(...group.map(n=>n.y)),width=Math.max(...group.map(n=>n.x+n.width))-x,height=Math.max(...group.map(n=>n.y+n.height))-y;return fitCamera({x:x-24,y:y-28,width:width+48,height:height+56},view,18,byId.has(id)?1.55:1.25)}
 function visibleLeaf(id:string){const n=layout.nodes.find(n=>n.id===id);if(!n)return true;const c=cam.current,pad=12;return c.x+n.x*c.scale>=pad&&c.y+n.y*c.scale>=pad&&c.x+(n.x+n.width)*c.scale<=view.width-pad&&c.y+(n.y+n.height)*c.scale<=view.height-pad}
 function scheduleReturn(delay=3000){window.clearTimeout(returnTimer.current);returnTimer.current=window.setTimeout(()=>returnToStudy.current(),delay)}
 function manual(){manualAt.current=Date.now();scheduleReturn()}
 returnToStudy.current=()=>{if(!studyLeaf)return;if(pointers.current.size){scheduleReturn(500);return}if(Date.now()-manualAt.current<2900){scheduleReturn(Math.max(100,3000-(Date.now()-manualAt.current)));return}if(!visibleLeaf(studyLeaf)){const chapter='ch:'+byId.get(studyLeaf)!.chapter;onPick(chapter);animate(target(chapter))}};
 function locate(){if(!studyLeaf)return;window.clearTimeout(returnTimer.current);manualAt.current=0;onPick(studyLeaf);animate(target(studyLeaf))}
 useEffect(()=>{if(studyLeaf)scheduleReturn(350);else window.clearTimeout(returnTimer.current);return()=>window.clearTimeout(returnTimer.current)},[studyLeaf,view.width,view.height]);
 useLayoutEffect(()=>{const el=host.current;if(!el)return;const measure=()=>{const width=el.clientWidth,height=el.clientHeight;if(width>0&&height>0)setView(v=>v.width===width&&v.height===height?v:{width,height})};measure();const ro=new ResizeObserver(measure);ro.observe(el);return()=>ro.disconnect()},[]);
 // A native non-passive listener owns wheel gestures inside the canvas only.
 useLayoutEffect(()=>{const el=host.current;if(!el)return;
  const wheel=(e:WheelEvent)=>{if(e.cancelable)e.preventDefault();e.stopPropagation();manual();
   if(!wheelFrame.current)cancel();
   const r=el.getBoundingClientRect();wheelPoint.current={x:e.clientX-r.left,y:e.clientY-r.top};
   const unit=e.deltaMode===1?16:e.deltaMode===2?el.clientHeight:1;
   wheelDelta.current+=e.deltaY*unit;
   if(!wheelFrame.current)wheelFrame.current=requestAnimationFrame(()=>{const delta=Math.max(-240,Math.min(240,wheelDelta.current));wheelFrame.current=0;wheelDelta.current=0;paint(zoomCamera(cam.current,wheelPoint.current,Math.exp(-delta*.0015),.05,4))});
  };
  el.addEventListener('wheel',wheel,{passive:false});return()=>{el.removeEventListener('wheel',wheel);cancel()};
 },[]);
 useLayoutEffect(()=>{paint(target());return cancel},[view.width,view.height]);
 useEffect(()=>{animate(target());return cancel},[focus]);
 const change=(f:number)=>{manual();cancel();paint(zoomCamera(cam.current,{x:view.width/2,y:view.height/2},f,.05,4))};
 const point=(e:{clientX:number,clientY:number})=>{const r=host.current!.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
 const selectedLeaves=new Set(scopedLeaves(focus).map(l=>l.id));
 const pick=(id:string)=>{manual();onPick(id)};
 return <div className="garden-tree"><div className="garden-tree-controls">{onMaps&&<GardenTabSwitch active={1} onChange={n=>{if(n===2)onMaps()}}/>}<button onClick={()=>{pick('root');animate(target('root'))}}>Toàn cây</button>{studyLeaf&&<button className="garden-locate" aria-label="Focus lá đang học" title="Định vị lá đang học" onClick={locate}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/></svg> Đang học</button>}{focus!=='root'&&<button onClick={()=>pick(up)}>↑ Cấp trên</button>}<span className="garden-breadcrumb">{focus==='root'?'Toàn cảnh · toàn bộ cây':parent?.title}</span><button onClick={()=>change(1.25)} aria-label="Phóng to">+</button><button onClick={()=>change(.8)} aria-label="Thu nhỏ">−</button><button onClick={()=>{pick('root');animate(target('root'))}} aria-label="Vừa khung cây">{zoom}%</button></div><div className="garden-viewport" ref={host} onPointerDown={e=>{manual();cancel();const p=point(e);if(!pointers.current.size){moved.current=false;start.current=p}pointers.current.set(e.pointerId,p);prev.current=measurePointers([...pointers.current.values()]);}} onPointerMove={e=>{if(!pointers.current.has(e.pointerId))return;const p=point(e);pointers.current.set(e.pointerId,p);const cur=measurePointers([...pointers.current.values()]),last=prev.current;if(cur&&last&&(pointers.current.size>1||start.current&&Math.hypot(p.x-start.current.x,p.y-start.current.y)>4)){manual();moved.current=true;e.currentTarget.setPointerCapture(e.pointerId);paint(gestureCamera(cam.current,last,cur,last.distance&&cur.distance?cur.distance/last.distance:1,.05));}prev.current=cur;}} onPointerUp={e=>{manual();pointers.current.delete(e.pointerId);prev.current=measurePointers([...pointers.current.values()]);}} onPointerCancel={e=>{manual();pointers.current.delete(e.pointerId);prev.current=measurePointers([...pointers.current.values()]);}}>
 <svg className="garden-svg" aria-label="Cây tri thức tương tác" data-scope={scope}><g ref={world}>{layout.edges.map((edge,i)=>{const id=edge.id.replace(/:stem$/,''),l=byId.get(id),grown=l?get(l).grown:scopedLeaves(id).some(x=>get(x).grown);return <path key={i} d={edge.d} transform={edge.offset?`translate(${edge.offset.x} ${edge.offset.y})`:undefined} stroke={id===studyLeaf?'#b6edc3':grown?'#a98658':'#637467'} strokeWidth={id===studyLeaf?5:edge.depth===2?11:edge.depth===3?6:3} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={grown||id===studyLeaf?undefined:'5 7'} fill="none"/>})}
 {layout.nodes.map(n=>{const l=byId.get(n.id),h=l?get(l):null,kids=scopedLeaves(n.id),grown=kids.filter(x=>get(x).grown).length,need=kids.filter(x=>{const s=get(x);return s.grown&&(!s.due||s.due<=dayKey())}).length;return <g key={n.id} data-node={n.id} data-depth={n.depth} data-parent={n.parent_id??''} transform={`translate(${n.x} ${n.y})`} onClick={()=>{if(!moved.current)pick(n.id)}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(n.id)}}} role="button" tabIndex={0} aria-label={n.title+(h?' · '+h.label:'')} className={'garden-node'+(active===n.id?' active':'')+(studyLeaf===n.id?' studying-leaf':'')} opacity={studyLeaf===n.id||focus==='root'||n.id===focus||n.depth<=2||kids.some(x=>selectedLeaves.has(x.id))?1:.65}>{l&&h?<>{studyLeaf===n.id&&<rect className="garden-study-halo" x={-5} y={-5} width={n.width+10} height={n.height+10} rx={n.height*.45} fill="none" stroke="#c6f9d3" strokeWidth={3} pointerEvents="none"/>}<path d={`M3 ${n.height/2} Q${n.width*.12} 3 ${n.width*.5} 3 Q${n.width*.88} 3 ${n.width-3} ${n.height/2} Q${n.width*.88} ${n.height-3} ${n.width*.5} ${n.height-3} Q${n.width*.12} ${n.height-3} 3 ${n.height/2}Z`} fill={h.fill} stroke={colors[l.kind]} strokeWidth={studyLeaf===n.id?5:active===n.id?4:3} opacity={h.grown||studyLeaf===n.id?1:.72}/><title>{h.label}</title></>:<rect width={n.width} height={n.height} rx="15" fill={n.id===scope?'#31573c':'#213e2e'} stroke={n.id===scope?'#a4e2b3':'#779b80'} strokeWidth={2}/>}
 <text x={n.width/2} y={(n.height-(n.lines.length-1)*(layout.font(n.depth)+3))/2+(l?5:-5)} fill={h&&h.grown?'#11291b':'#f1f8f2'} textAnchor="middle" fontSize={layout.font(n.depth)} fontFamily={gardenFont} fontWeight="650">{n.lines.map((s,i)=><tspan key={i} x={n.width/2} dy={i?layout.font(n.depth)+3:0}>{s}</tspan>)}</text>{!l&&<text x={n.width/2} y={n.height-10} textAnchor="middle" fontSize={Math.max(12,layout.font(n.depth)-7)} fontFamily={gardenFont} fill="#c0dcc5">{grown}/{kids.length} lá · {need} cần ôn</text>}</g>})}</g></svg></div><div className="garden-chapters">{titles.map((t,i)=><button key={t} aria-pressed={scope==='ch:'+(i+1)||scopedLeaves(scope).some(l=>l.chapter===i+1)&&scope!=='root'} title={t} onClick={()=>pick('ch:'+(i+1))}>Chương {i+1}</button>)}<span>Cuộn chuột để zoom cây · Kéo để di chuyển</span></div></div>
}
/** Preserve the original 11.x text and visual structure, including stage timeline. */
function LessonVisual({part,leafId,progress}:{part:Part,leafId?:string,progress?:number}){
 const thresholds=useMemo(()=>leafId?visualThresholds(leafId,part):[],[leafId,part]);
 const live=progress!==undefined,lit=(i:number)=>!live||progress!>=(thresholds[i]??Array.from(part.text).length),allLit=part.visual.every((_,i)=>lit(i));
 const label=part.visualType==='timeline'?'Dòng thời gian':part.visualType==='flow'?'Mạch kiến thức':part.visualType==='tree'?'Các ý chính':'Các ý trọng tâm';
 return <aside className={'garden-lesson-visual garden-visual-v2 '+part.visualType} aria-label="Minh họa kiến thức">
 <div className="garden-visual-top"><strong>{label}</strong><small>{part.sourceLabel??'Slide '+part.sourceSlides.join(', ')}</small></div>
 {part.axis&&<section className="shadow-axis" aria-label={part.axis.caption}><div className="shadow-axis-line"><span className="shadow-axis-arrow" aria-hidden="true">›</span>{part.axis.marks.map((m,i)=><span className="shadow-axis-mark" key={i} style={{left:m.at+'%'}}><i/><b>{m.label}</b></span>)}</div><div className="shadow-axis-bands">{part.axis.bands.map((b,i)=><div className="shadow-axis-band-row" key={i}><span style={{left:b.from+'%',width:(b.to-b.from)+'%'}}><i/>{b.label}</span></div>)}</div><small>{part.axis.caption}</small></section>}
 {part.tree&&<section className="shadow-family"><svg role="img" aria-label={part.tree.caption} viewBox={'0 0 380 '+(Math.max(...part.tree.nodes.map(n=>n.y))+35)}>{part.tree.edges.map(([from,to])=>{const a=part.tree!.nodes.find(n=>n.id===from),b=part.tree!.nodes.find(n=>n.id===to);if(!a||!b)return null;const mid=(a.y+b.y)/2;return <path key={from+':'+to} d={'M'+a.x+' '+(a.y+21)+' V'+mid+' H'+b.x+' V'+(b.y-21)} fill="none" stroke="currentColor" strokeOpacity=".48" strokeWidth="1.6"/>;})}{part.tree.nodes.map(n=><g key={n.id} transform={'translate('+n.x+' '+n.y+')'}><rect x="-45" y="-21" width="90" height="42" rx="7" className={n.branch?'shadow-family-branch':'shadow-family-share'}/><text textAnchor="middle" y="-4" fontSize="10.5">{n.label}</text><text textAnchor="middle" y="12" fontSize="11.5" fontWeight="700">{n.amount}</text></g>)}</svg><small>{part.tree.caption}</small></section>}{part.tables?.map((table,i)=><section key={i} className="shadow-estate-table"><strong>{table.title}</strong><small>Đơn vị: triệu đồng</small><div className="shadow-estate-scroll" tabIndex={0} aria-label={'Bảng chia '+table.title}><table><thead><tr>{['Người','DC','PL','P','M','+/−','KQ'].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{table.rows.map((r,j)=><tr key={j}>{r.map((v,k)=>k===0?<th key={k} scope="row">{v}</th>:<td key={k} className={k===5?(v.startsWith('+')?'estate-plus':v.startsWith('−')?'estate-minus':''):k===6?'estate-result':''}>{v}</td>)}</tr>)}</tbody><tfoot><tr><th scope="row" colSpan={6}>Tổng kết quả</th><td>{table.total}</td></tr></tfoot></table></div><small>{table.caption}</small></section>)}
 {part.stage!==undefined&&<section className="garden-stage-list" aria-label="Năm giai đoạn theo slide 79"><strong>Tiến trình hình thành tư tưởng</strong>{formationStages.map(s=><div key={s.id} className={s.id===part.stage?'current':''} aria-current={s.id===part.stage?'step':undefined}><b>{s.date}</b><span>{s.label}</span></div>)}</section>}
 <div className={'garden-visual-nodes '+(part.flow?'linked':'')}>{part.visual.map(([a,b],i)=><div className={'garden-visual-node '+(lit(i)?'revealed':'pending')} data-revealed={lit(i)?'true':'false'} key={i}><span className="garden-node-index">{lit(i)?'✓':String(i+1).padStart(2,'0')}</span><strong>{a}</strong>{b&&<span>{b}</span>}</div>)}</div>
 {part.visualType==='tree'&&<div className={'garden-visual-result '+(allLit?'revealed':'pending')}>{title}</div>}
 </aside>
}
function readDraft<T>(slot:string,id:string,fallback:T):T{try{const old=JSON.parse(localStorage.getItem(slot)??'null');return old?.id===id?old.value as T:fallback}catch{return fallback}}
function writeDraft<T>(slot:string,id:string,value:T){try{localStorage.setItem(slot,JSON.stringify({id,value}))}catch{/* studying stays available if storage is full */}}
function TypingLesson({part,leafId,disabled,onComplete,onUnderstood,buttonLabel,draftSlot,draftId}:{part:Part,leafId:string,disabled:boolean,onComplete:()=>void,onUnderstood:()=>void,buttonLabel:string,draftSlot:string,draftId:string}){
 const [raw,setRaw]=useState(()=>readDraft(draftSlot,draftId,'')),[composing,setComposing]=useState(false),[focused,setFocused]=useState(false);const input=useRef<HTMLTextAreaElement>(null),submitRef=useRef(onComplete),sent=useRef(false);submitRef.current=onComplete;
 const chars=Array.from(part.text.normalize('NFC')),expected=Array.from(norm(part.text)),entered=Array.from(norm(raw));let prefix=0;while(prefix<expected.length&&entered[prefix]===expected[prefix])prefix++;
 const complete=!composing&&matches(raw,part.text),submit=()=>{if(complete&&!disabled&&!sent.current){sent.current=true;submitRef.current()}};
 useEffect(()=>{if(!complete||disabled)return;const timer=window.setTimeout(submit,400);return()=>clearTimeout(timer)},[complete,disabled]);
 useEffect(()=>{sent.current=false;writeDraft(draftSlot,draftId,raw)},[raw,draftSlot,draftId]);
 useEffect(()=>{if(!disabled&&window.matchMedia('(pointer:fine)').matches)input.current?.focus({preventScroll:true})},[disabled]);
 const progress=Math.round(prefix/Math.max(1,expected.length)*100);
 return <div className="garden-lesson garden-direct-lesson">
 <div className="garden-typing">
 <div className="garden-type-meta"><span>{focused?'Đang gõ':complete?'Hoàn thành':'Chạm vào đoạn văn để gõ'}</span><strong>{progress}%</strong></div>
 <div className="garden-type-progress" role="progressbar" aria-label="Tiến độ gõ" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><i style={{width:progress+'%'}}/></div>
 <div className={'garden-direct-surface'+(focused?' focused':'')} onClick={()=>{if(!disabled){input.current?.focus({preventScroll:true});input.current?.setSelectionRange(raw.length,raw.length)}}}>
 <p className="garden-target garden-type-text" aria-hidden="true">{chars.map((ch,i)=><span key={i} className={(entered[i]===undefined?'':entered[i]===expected[i]?'correct':'wrong')+(i===entered.length&&!complete?' cursor':'')}>{ch}</span>)}{entered.length>chars.length&&<span className="wrong">{entered.slice(chars.length).join('')}</span>}</p>
 <textarea ref={input} className="garden-direct-input" aria-label="Gõ lại đoạn kiến thức" aria-describedby="garden-typing-hint" value={raw} rows={1} disabled={disabled} autoCapitalize="off" autoCorrect="off" spellCheck={false} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} onCompositionStart={()=>setComposing(true)} onCompositionEnd={e=>{setRaw(e.currentTarget.value);setComposing(false)}} onChange={e=>{setRaw(e.target.value);if((e.nativeEvent as InputEvent).isComposing)setComposing(true)}} onPaste={e=>e.preventDefault()} onDrop={e=>e.preventDefault()}/>
 </div>
 <div className="garden-typing-footer"><small id="garden-typing-hint">Đúng xanh · sai đỏ · tự chuyển khi hoàn thành</small><button type="button" disabled={disabled||!raw} className="garden-reset-typing" onClick={()=>{setRaw('');input.current?.focus({preventScroll:true})}}>Gõ lại</button></div>
 <div className="garden-typing-actions"><button className="garden-primary garden-finish-typing" disabled={!complete||disabled} onClick={submit}>{buttonLabel}</button><button type="button" className="garden-understood" disabled={disabled} onClick={()=>{if(!disabled&&!sent.current){sent.current=true;onUnderstood()}}}>✓ Đã hiểu – bỏ qua gõ</button></div>
 </div><LessonVisual part={part} leafId={leafId} progress={prefix}/>
 </div>
}

const gameMeta={match:['Nối cành','Ghép hai đầu của mỗi mối liên hệ','✦'],sort:['Phân loại hạt giống','Đưa từng đặc điểm về đúng nhóm','◈'],order:['Dòng thời gian','Dựng lại trình tự sự kiện','◷'],spot:['Cắt lá sai','Tìm đúng mối liên hệ bị sai','✂'],choice:['Thu hoạch','Chọn đáp án đúng nhất','✿']} as const;
function GameView({game,seed,onResult,disabled,draftSlot,draftId}:{game:Game,seed:number,onResult:(ok:boolean)=>void,disabled:boolean,draftSlot:string,draftId:string}){
 const random=useMemo(()=>{let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}},[seed]);
 const options=useMemo(()=>shuffle(game.options.map((_,i)=>i),random),[game,random]),items=useMemo(()=>shuffle(game.items.map((_,i)=>i),random),[game,random]);
 const [saved]=useState(()=>readDraft(draftSlot,draftId,{picked:[] as number[],assign:{} as Record<number,number>,source:null as number|null}));
 const [picked,setPicked]=useState(saved.picked),[assign,setAssign]=useState(saved.assign),[source,setSource]=useState(saved.source);
 useEffect(()=>{writeDraft(draftSlot,draftId,{picked,assign,source})},[draftSlot,draftId,picked,assign,source]);
 const match=game.kind==='match'||game.kind==='sort',order=game.kind==='order',meta=gameMeta[game.kind],total=match||order?game.items.length:1,done=match?Object.keys(assign).length:picked.length;
 const ready=done===total;
 const correct=()=>match?game.answers.every((a,i)=>assign[i]===a):game.answers.every((a,i)=>picked[i]===a);
 function connect(j:number){if(source===null||disabled)return;setAssign(a=>{const n={...a};for(const k of Object.keys(n))if(n[Number(k)]===j)delete n[Number(k)];n[source]=j;return n});setSource(null)}
 return <div className={'garden-game garden-game-'+game.kind}><div className="garden-game-hero"><span className="garden-game-icon" aria-hidden="true">{meta[2]}</span><div><small>BÓN PHÂN · {meta[0].toUpperCase()}</small><h3>{game.prompt}</h3><p>{meta[1]}</p></div><span className="garden-game-count">{done}/{total}</span></div>{match?<><div className="garden-game-instruction">Chạm một thẻ bên trái, rồi chọn thẻ tương ứng bên phải.</div><div className="garden-match-board"><div>{items.map((i,j)=><button className={'garden-game-card'+(source===i?' selected':'')+(assign[i]!==undefined?' linked':'')} data-source={i} key={i} disabled={disabled} onClick={()=>setSource(i)} aria-pressed={source===i}><b>{String.fromCharCode(65+j)}</b><span>{game.items[i]}</span>{assign[i]!==undefined&&<em>↔ {options.indexOf(assign[i])+1}</em>}</button>)}</div><div>{options.map((j,k)=><button className={'garden-game-card'+(Object.values(assign).includes(j)?' linked':'')} data-destination={j} key={j} disabled={disabled||source===null} onClick={()=>connect(j)}><b>{k+1}</b><span>{game.options[j]}</span>{Object.values(assign).includes(j)&&<em>✓</em>}</button>)}</div></div><button className="garden-game-reset" disabled={disabled} onClick={()=>{setAssign({});setSource(null)}}>Ghép lại</button></>:order?<><div className="garden-timeline-board">{Array.from({length:total},(_,j)=><div className={'garden-timeline-slot'+(picked[j]!==undefined?' filled':'')} key={j}><b>{j+1}</b>{picked[j]===undefined?'Chờ sự kiện':game.items[picked[j]]}</div>)}</div><div className="garden-game-deck">{items.filter(i=>!picked.includes(i)).map(i=><button className="garden-game-card" disabled={disabled} key={i} onClick={()=>setPicked(a=>[...a,i])}>{game.items[i]}</button>)}</div><button className="garden-game-reset" disabled={disabled} onClick={()=>setPicked([])}>Sắp xếp lại</button></>:<div className="garden-game-deck">{(game.kind==='choice'?options:items).map((i,j)=><button className={'garden-game-card garden-option'+(picked[0]===i?' selected':'')} key={i} disabled={disabled} onClick={()=>setPicked([i])} aria-pressed={picked[0]===i}><b>{game.kind==='spot'?'🍃':String.fromCharCode(65+j)}</b><span>{(game.kind==='choice'?game.options:game.items)[i]}</span>{picked[0]===i&&<em>{game.kind==='spot'?'✂':'✓'}</em>}</button>)}</div>}<button className="garden-primary garden-game-submit" disabled={!ready||disabled} onClick={()=>onResult(correct())}>Kiểm tra</button></div>
}
return function GardenView({store,shadow,exit}:GardenProps){
 const [mapMode,setMapMode]=useState<{id:number,nonce:number,related:number[]}|null>({id:0,nonce:0,related:[]});
 const mapFrameRef=useRef<HTMLIFrameElement>(null);
 const [mapSelected,setMapSelected]=useState(0),[mapZoom,setMapZoom]=useState(100),[mapStudyOpen,setMapStudyOpen]=useState(false);
 const domain=code==='SP1037'?thoughtMapQuizDomain:lawMapQuizDomain;
 const {mapTopics,mapQuestions,mapQuestionCount,mapQuestionNodes,mapProgress,mapNodeProgress}=domain;
 const mapStore=useGarden(store.account,code,'maps');
 useEffect(()=>{const receive=(e:MessageEvent)=>{if(e.source!==mapFrameRef.current?.contentWindow)return;if(e.data?.type==='sp1007-garden-tab'&&e.data.tab===1)setMapMode(null);if(e.data?.type==='sp1007-map-selected'&&Number.isInteger(e.data.n)&&e.data.n>=0&&e.data.n<=mapTopics.length)setMapSelected(e.data.n);if(e.data?.type==='sp1007-map-camera'&&Number.isFinite(e.data.zoom))setMapZoom(Math.max(0,Math.round(e.data.zoom)))};window.addEventListener('message',receive);return()=>window.removeEventListener('message',receive)},[domain]);
 const [selected,setSelected]=useState('root'),[focus,setFocus]=useState('root'),[busy,setBusy]=useState(false),[err,setErr]=useState(''),[finished,setFinished]=useState(false),[tab,setTab]=useState<'home'|'stars'>('home'),[starOpen,setStarOpen]=useState<string|null>(null),[today,setToday]=useState(dayKey);
 const [panelOpen,setPanelOpen]=useState(false),[effortDraft,setEffortDraft]=useState<number|null>(null);
 useEffect(()=>{const refresh=()=>setToday(dayKey());const timer=window.setInterval(refresh,15000);window.addEventListener('focus',refresh);return()=>{clearInterval(timer);window.removeEventListener('focus',refresh)}},[]);
 const [split,setSplit]=useState(50),[dragging,setDragging]=useState(false);const splitHost=useRef<HTMLDivElement>(null);
 const clampSplit=(value:number)=>Math.max(25,Math.min(75,Math.round(value)));
 const moveSplit=(e:ReactPointerEvent<HTMLDivElement>)=>{if(!e.currentTarget.hasPointerCapture(e.pointerId))return;const r=splitHost.current?.getBoundingClientRect();if(r&&r.width>16)setSplit(clampSplit((e.clientX-r.left-8)/(r.width-16)*100))};
 const stopSplit=(e:ReactPointerEvent<HTMLDivElement>)=>{if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);setDragging(false)};
 const legacyKnown=new Set(leaves.filter(l=>{const s=shadow.state(l.cluster.id);return s.selfReported||s.done.has(l.index)}).map(l=>l.id));
 const legacy=(l:Leaf)=>legacyKnown.has(l.id);
 const healthMap=new Map(leaves.map(l=>[l.id,health(store.events,l.id,today,legacy(l))]));
 const get=(l:Leaf)=>healthMap.get(l.id)!;
 const session=store.session,paused=!!session?.paused,feedback=session?.feedback??null,task=session?.tasks[session.cursor],leaf=task?byId.get(task.leafId):byId.get(selected);
 const active=panelOpen&&task?task.leafId:selected;
 const related=code==='SP1007'&&leaf?relatedLawMaps(leaf.cluster.id,leaf.part.title):[];
 const mapStudyQuestion=mapStudyOpen?mapQuestions.find(q=>q.id===mapStore.session?.tasks[mapStore.session.cursor]?.leafId):undefined;
 const openMaps=(id=0)=>{if(id)setMapStudyOpen(false);const target=id||mapStudyQuestion?.map||mapSelected;setMapSelected(target);setMapMode(old=>({id:target,nonce:(old?.nonce??0)+1,related}))};
 const mapStats=useMemo(()=>mapProgress(mapStore.events,today),[mapStore.events,today]);
 const mapNodeStats=useMemo(()=>mapNodeProgress(mapStats.h,today),[mapStats,today]);
 const pushMapStats=()=>mapFrameRef.current?.contentWindow?.postMessage({type:'sp1007-map-progress',topics:mapStats.topics,nodes:mapNodeStats},'*');
 useEffect(()=>{if(mapMode)pushMapStats()},[mapMode,mapStats]);
 const focusMap=(n:number)=>{setMapSelected(n);mapFrameRef.current?.contentWindow?.postMessage({type:'sp1007-map-focus',n},'*')};
 const mapCommand=(command:string)=>mapFrameRef.current?.contentWindow?.postMessage({type:'sp1007-map-command',command},'*');
 const pushStudyMap=()=>mapFrameRef.current?.contentWindow?.postMessage({type:'sp1007-map-study',n:mapStudyQuestion?.map??0,nodes:mapStudyQuestion?mapQuestionNodes[mapStudyQuestion.id]??[]:[]},'*');
 useEffect(()=>{if(mapMode)pushStudyMap()},[mapMode,mapStudyQuestion?.id]);
 const studyChapter=panelOpen&&task&&leaf?'ch:'+leaf.chapter:null;
 const game=useMemo(()=>task?.kind==='game'&&leaf?gameFor(leaf,task.variant??0):null,[task?.id,task?.variant,leaf?.id]);
 const tutorLeaf=panelOpen&&task?leaf:byId.get(selected);
 const tutorGame=panelOpen&&task?.kind==='game'?game:null;
 usePublishTutorContext(mapMode?null:{key:code+':leaf:'+(tutorLeaf?.id??selected)+':'+(panelOpen&&task?task.id:'view'),course:code,title:tutorLeaf?'Chương '+tutorLeaf.chapter+' · '+tutorLeaf.part.title:title,source:tutorLeaf?.part.sourceLabel,knowledge:tutorLeaf?tutorLeaf.typing:leaves.slice(0,12).map(l=>l.part.title).join(' · '),question:tutorGame?.prompt,options:tutorGame?.options,explanation:tutorGame?.explanation,answered:!!tutorGame&&feedback!==null});
 useEffect(()=>{if(studyChapter)setFocus(studyChapter)},[studyChapter]);
 const count=leaves.filter(l=>get(l).grown).length,need=leaves.filter(l=>{const h=get(l);return h.grown&&(h.due===null||h.due<=today)}).length;
 const stored=store.effortPlan??makeEffortPlan(today,5,leaves.length-count,0);
 const reviewMode:ReviewMode=stored.reviewMode??'quick';
 const plan={...stored,reviewMode};
 const effort=effortStatus(leaves,store.events,legacy,today,plan);
 const preview=effortDraft===null?effort:effortStatus(leaves,store.events,legacy,today,makeEffortPlan(today,effortDraft,leaves.length-count,0,reviewMode));
 
 const modeDescriptions={quick:'Ưu tiên học mới · chỉ ôn lá yếu hoặc đến hạn cần nhất.',recommended:'Ôn tất cả lá đến hạn và lá yếu.',intensive:'Ôn toàn bộ lá đến hạn và thêm lá đã vững sắp đến hạn.'} as const;
 const star=(l:Leaf)=>shadow.partStars(l.cluster).has(l.index);
 const run=async(fn:()=>Promise<unknown>)=>{if(busy)return;setBusy(true);setErr('');try{await fn()}catch(e){setErr(String((e as {message?:string})?.message??e))}finally{setBusy(false)}};
 const closePanel=()=>run(async()=>{if(session)await store.setSession({...session,paused:true,pausedAt:Date.now()});setTab('home');setPanelOpen(false);setSelected('root');setFocus('root')});
 const nextSession=()=>session?{...session,cursor:session.cursor+1,feedback:undefined}:null;
 const reviewRound=(round:number)=>planReviewRound(leaves,get,l=>shadow.partStars(l.cluster).has(l.index),dayKey(),round);
 const next=(override?:typeof session)=>{const n=override??nextSession();if(n&&n.cursor>=n.tasks.length){if(n.mode==='review'){const round=(n.round??0)+1,tasks=reviewRound(round);if(tasks.length)return {...n,tasks,cursor:0,round,feedback:undefined};}setFinished(true);setPanelOpen(false);setSelected('root');setTab('home');setFocus('root');return null}return n};
 const chooseMode=(mode:Mode)=>run(async()=>{
  setFinished(false);setTab('home');const now=Date.now();const saved=store.sessions[mode];
  if(session&&(session.mode??'daily')!==mode&&!session.paused)await store.setSession({...session,paused:true,pausedAt:now});
  let next:Session|undefined;
  const chosen=store.effortPlan?.reviewMode?plan:{...plan,updatedAt:Math.max(now,plan.updatedAt+1)};
  if(mode==='daily'&&!store.effortPlan?.reviewMode)await store.setEffortPlan(chosen);
  const daily=()=>planEffortSession(leaves,get,star,today,effortStatus(leaves,store.events,legacy,today,chosen),chosen.pace);
  if(saved){let tasks=reconcileQueue((saved.schedulerVersion??0)>=2?saved.tasks:upgradeQueue(saved.tasks,saved.cursor),saved.cursor,store.events,saved.pausedAt??now,id=>{const l=byId.get(id);return !!l&&get(l).grown},saved.feedback);
   if(mode==='daily'&&(saved.schedulerVersion!==dailyVersion||saved.day!==today||saved.effortRevision!==chosen.updatedAt)){
    const current=tasks[saved.cursor];if(current)tasks=[...tasks.slice(0,saved.cursor),...tasks.slice(saved.cursor).filter(t=>t.leafId===current.leafId),...daily().filter(t=>t.leafId!==current.leafId)];
   }
   if(saved.cursor<tasks.length)next={...saved,tasks,day:today,paused:false,pausedAt:undefined,schedulerVersion:mode==='daily'?dailyVersion:2,effortRevision:mode==='daily'?chosen.updatedAt:undefined};
   else if(mode==='review'){const round=(saved.round??0)+1;next={...saved,tasks:reviewRound(round),cursor:0,round,feedback:undefined,paused:false,pausedAt:undefined,schedulerVersion:2};}}
  if(!next){const tasks=mode==='daily'?daily():reviewRound(0);
   next={tasks,cursor:0,day:today,started:now,mode,schedulerVersion:mode==='daily'?dailyVersion:2,effortRevision:mode==='daily'?chosen.updatedAt:undefined,...(mode==='review'?{round:0}:{})};}
  if(!next.tasks.length){setErr('Chưa có kiến thức phù hợp để học.');return}
  await store.setSession(next);setPanelOpen(true)
 });
 const advance=(kind:Kind)=>run(async()=>{if(!leaf||paused||!panelOpen)return;await store.record(leaf.id,kind,next())});
 // Acknowledgement introduces a new leaf but is not successful recall.
 // Bypassing repair typing does not record watering or remove its retry.
 const understood=()=>run(async()=>{if(!leaf||!session||paused||!panelOpen)return;if(task?.kind==='grow')await store.record(leaf.id,'grow',next());else if(task?.kind==='water')await store.setSession(next())});
 const result=(ok:boolean)=>run(async()=>{if(!leaf||!session||paused||!panelOpen)return;const h=get(leaf),quickReview=(session.mode??'daily')==='daily'&&reviewMode==='quick'&&task?.phase==='review',tasks=adaptNewRecall(quickReview?session.tasks:adaptRecall(session.tasks,session.cursor,leaf,ok,h.weak||h.level<1),session.cursor,leaf,ok);await store.record(leaf.id,ok?'correct':'wrong',{...session,tasks,feedback:ok})});
 // Explicit self-assessment counts as a successful recall, without a feedback detour.
 const questionUnderstood=()=>run(async()=>{if(!leaf||!session||task?.kind!=='game'||feedback!==null||paused||!panelOpen)return;await store.record(leaf.id,'correct',next())});
 const skip=()=>run(async()=>{if(paused||!panelOpen)return;if(session&&(task?.kind==='grow'||task?.kind==='water'&&task.phase!=='review')){const tasks=session.tasks.filter((t,i)=>i<=session.cursor||!(t.leafId===task.leafId&&t.kind==='game'||t.kind==='summary'&&byId.get(t.leafId)?.cluster.id===leaf?.cluster.id));const n={...session,tasks,cursor:session.cursor+1,feedback:undefined};await store.setSession(next(n));return;}await store.setSession(next())});
 const pick=(id:string)=>{setSelected(id);setFocus(id)};
 const branch=leaf?leaves.filter(l=>l.cluster.id===leaf.cluster.id):[];
 const starred=leaves.filter(l=>shadow.partStars(l.cluster).has(l.index));
 const draftSlot='garden-draft-v1:'+store.account+(code==='SP1037'?'':':'+code)+':'+(session?.mode??'daily'),draftId=(session?.started??0)+':'+(task?.id??'')+':'+(session?.cursor??0);
 if(!store.ready||!shadow.ready)return <section className="garden-shell" role="status">Đang mở dữ liệu vườn… <button onClick={exit}>Về website chính</button></section>;
 return <section className="garden-shell"><header className="garden-heading"><div><small>KNOWLEDGE GARDEN · {code} · {code==='SP1007'?'6 chương · ':''}{range}</small><h1>{title}</h1></div><div className="garden-stats">{mapMode?<><span>🌱 <b>{mapStats.seen}/{mapQuestionCount}</b> câu</span><span>💧 <b>{mapStats.due}</b> cần ôn</span><small role="status">{mapStore.status}</small></>:<><span>🌱 <b>{count}/{leaves.length}</b> lá</span><span>💧 <b>{need}</b> cần ôn</span><small role="status">{store.status}</small></>}</div><details className="garden-help"><summary>Chú thích</summary><div className="garden-legend">{mapMode?<><span>Lá → cành → gốc: xám chưa học · xanh non đang học · xanh sáng hoàn thành · viền vàng cần ôn · viền cam còn yếu</span><span>Viền trắng: kiến thức đang hỏi. Nút được đánh dấu ✓ khi tất cả câu liên kết đã trả lời đúng gần nhất; nút tham khảo không tính vào tiến độ.</span></>:<>{Object.entries(kindName).map(([k,v])=><span key={k}><i style={{borderColor:colors[k as Leaf['kind']]}}/>{v}</span>)}<span>Ruột: xám chưa học · xanh non mới học · xanh đậm đã củng cố · vàng cần tưới · nâu quá hạn</span></>}</div></details></header><div ref={splitHost} className={"garden-grid garden-clean-split"+((mapMode?mapStudyOpen:panelOpen&&task)?" garden-studying":"")+(dragging?" is-resizing":"")} style={{'--garden-left':split+'fr','--garden-right':(100-split)+'fr'} as CSSProperties}>{mapMode?<div className="garden-tree law-map-shell"><div className="garden-tree-controls"><GardenTabSwitch active={2} onChange={n=>{if(n===1)setMapMode(null)}}/><button onClick={()=>mapCommand('all')}>Toàn cây</button>{mapStudyQuestion&&<button className="garden-locate" aria-label="Focus cây đang học" onClick={()=>focusMap(mapStudyQuestion.map)}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/></svg> Đang học</button>}<span className="garden-breadcrumb">{mapSelected?mapTopics[mapSelected-1]?.title:'Toàn cảnh · toàn bộ cây'}</span><button onClick={()=>mapCommand('plus')} aria-label="Phóng to">+</button><button onClick={()=>mapCommand('minus')} aria-label="Thu nhỏ">−</button><button onClick={()=>mapCommand('all')} aria-label="Vừa khung cây">{mapZoom}%</button></div><iframe ref={mapFrameRef} onLoad={()=>{pushMapStats();pushStudyMap();if(mapStudyQuestion)focusMap(mapStudyQuestion.map)}} key={mapMode.nonce} className="law-map-frame garden-viewport" title={"Cây "+mapTopics.length+" sơ đồ tư duy "+code} srcDoc={(code==='SP1037'?thoughtMapHtml:lawMapHtml).replace('<body>', '<body data-embed="1" data-map-target="'+mapMode.id+'" data-related="'+mapMode.related.join(',')+'">')} allowFullScreen /><div className="garden-chapters garden-map-picker"><select aria-label={"Chọn sơ đồ tư duy từ 1 đến "+mapTopics.length} value={mapSelected||''} onChange={e=>{const n=Number(e.target.value);if(n)focusMap(n);else mapCommand('all')}}><option value="">Toàn bộ {mapTopics.length} sơ đồ</option>{mapTopics.map(m=><option key={m.n} value={m.n}>{String(m.n).padStart(2,'0')} · {m.title}{mapStats.topics[m.n-1]?.correct===mapStats.topics[m.n-1]?.total?' ✓':''}</option>)}</select><span>Cuộn chuột để zoom cây · Kéo để di chuyển</span></div></div>:<Tree get={get} focus={focus} active={active} studyLeaf={panelOpen&&task?task.leafId:null} onPick={pick} onMaps={()=>openMaps()}/>} <div className="garden-splitter" role="separator" tabIndex={0} aria-label="Điều chỉnh chiều rộng cây và nội dung học" aria-orientation="vertical" aria-valuemin={25} aria-valuemax={75} aria-valuenow={split} aria-valuetext={split+'% cây, '+(100-split)+'% học'} title="Kéo để chia vùng · Nhấp đúp để về 50/50" onPointerDown={e=>{if(e.button!==0)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);setDragging(true)}} onPointerMove={moveSplit} onPointerUp={stopSplit} onPointerCancel={stopSplit} onLostPointerCapture={()=>setDragging(false)} onDoubleClick={()=>setSplit(50)} onKeyDown={e=>{const value=e.key==='ArrowLeft'?split-5:e.key==='ArrowRight'?split+5:e.key==='Home'?25:e.key==='End'?75:e.key==='Enter'?50:null;if(value!==null){e.preventDefault();setSplit(clampSplit(value))}}}><span aria-hidden="true"/></div><div className="garden-panel" aria-label="Khung nội dung học">{mapMode&&<GardenMapQuiz store={mapStore} selected={mapSelected} onFocus={focusMap} today={today} open={mapStudyOpen} setOpen={setMapStudyOpen} domain={domain} scopeNote={code==='SP1037'?'36/36 cây · đủ 6 chương. Tiến độ riêng, không ảnh hưởng 175 lá Tab 1.':'Tiến độ độc lập với 164 lá Tab 1.'}/>}<div hidden={!!mapMode}>
 {!panelOpen&&<div className="garden-home" aria-label="Chọn chế độ học">
 <div className="garden-home-head"><strong>Không gian học</strong><button className="garden-stars-toggle" aria-label={tab==='stars'?'Về chế độ học':'Đã đánh sao'} onClick={()=>{setTab(tab==='stars'?'home':'stars');setStarOpen(null)}}>{tab==='stars'?'← Chế độ học':'☆ Đã đánh sao · '+starred.length}</button></div>
 {err&&<p role="alert">{err}</p>}{finished&&<small role="status">Đã hoàn thành phiên · Có thể học tiếp</small>}
 {tab==='home'?<>{code==='SP1007'&&<details className="garden-scope-note"><summary>Phạm vi 6 chương theo CĐR</summary><small>Giữ đủ 6 chương. Theo bản chép lời ôn thi, ưu tiên quy phạm pháp luật, hình sự, thừa kế và lao động. Sở hữu trí tuệ có thể không thuộc học phần 2 tín chỉ; chưa loại khỏi kế hoạch. Ngày 11.x là nguồn đoạn học, không phải số chương.</small></details>}<GardenHomeProgress count={count} total={leaves.length} due={need} unit="lá"/>
 <GardenEffortSettings days={effort.daysLeft} draft={effortDraft} dayLabel={effortDraft!==null?effortDraft+' ngày dự kiến':effort.daysLeft?effort.daysLeft+' ngày còn lại':'Đã học hết cây'} mode={reviewMode} busy={busy||!store.ready} unit="lá" newDone={preview.newDone} newTarget={preview.newTarget} reviewDone={preview.reviewDone} reviewTarget={preview.reviewTarget} deferred={preview.reviewDeferred} deadline={preview.overdue?'Đã quá hạn · cần bù toàn bộ phần còn lại':('Hạn hoàn thành: '+preview.deadline.split('-').reverse().join('/'))+(preview.deadline<preview.originalDeadline?' · Vượt tiến độ!':'')} description={modeDescriptions[reviewMode]} onDraft={setEffortDraft} onMode={mode=>run(async()=>{if(mode!==reviewMode||!store.effortPlan?.reviewMode)await store.setEffortPlan({...plan,reviewMode:mode,updatedAt:Math.max(Date.now(),plan.updatedAt+1)})})} onApply={()=>run(async()=>{if(effortDraft===null)return;await store.setEffortPlan(makeEffortPlan(today,effortDraft,leaves.length-count,Math.max(Date.now(),plan.updatedAt+1),reviewMode));setEffortDraft(null)})}/>
 <div className="garden-mode-options"><GardenModeCard kind="daily" title="Chăm sóc cây" subtitle="Ôn cũ → Học mới" left={'Mục tiêu ngày · ×'+effort.cycle} percent={effort.percent} cycle={effort.cycle} fill={effort.fill} disabled={busy} onClick={()=>chooseMode('daily')}/><GardenModeCard kind="review" title="Ôn không giới hạn" subtitle="Chỉ ôn kiến thức đã học" left="Game → Gõ khi cần" right="Yếu → Vững" disabled={busy||!count} onClick={()=>chooseMode('review')}/></div>
 <GardenForecast all={leaves} events={store.events} legacy={legacy} today={today} status={preview}/>
 </>:<div className="garden-star-list"><h2>Đã đánh sao · {starred.length}</h2>{!starred.length&&<small>Chưa có đoạn đánh sao. Đánh sao khi học để tăng ưu tiên ôn.</small>}{starred.map(l=><div className="garden-star-row" key={l.id}><button onClick={()=>{setStarOpen(starOpen===l.id?null:l.id);setSelected(l.id);setFocus(l.id)}} aria-expanded={starOpen===l.id}><strong>{l.part.title}</strong><small>Ngày 11.{l.cluster.day-110} · {get(l).label}</small></button><button aria-label={'Bỏ sao '+l.part.title} disabled={busy} onClick={()=>run(()=>shadow.add(l.cluster.id,'segment_star',segmentStarValue(l.index,false)))}>★</button>{starOpen===l.id&&<p>{l.part.text}</p>}</div>)}</div>}
 </div>}
 <div className="garden-panel-content" hidden={!panelOpen}>{err&&panelOpen&&<p role="alert">{err}</p>}{task&&leaf?<><div className="garden-step" data-session-completed={session!.cursor} data-session-total={session!.tasks.length}><button className="garden-study-back" aria-label="Thoát về chọn chế độ" disabled={busy} onClick={closePanel}>←</button><span>{task.kind==='grow'?'🌱 Trồng lá':task.kind==='water'?'💧 Gõ củng cố':task.kind==='summary'?'🌿 Tổng kết nhánh':task.phase==='review'?'🎯 Kiểm tra trí nhớ':'🌼 Bón phân'} · {session!.mode==='review'?'Ôn vô hạn · Vòng '+((session!.round??0)+1)+' · ':''}Tiến trình {Math.min(99,Math.floor(session!.cursor*100/Math.max(1,session!.tasks.length)))}%</span></div><div className="garden-lesson-meta"><small>{code==='SP1007'?'Chương '+leaf.chapter+' · ':''}Ngày 11.{leaf.cluster.day-110} · {leaf.cluster.title}</small><button className="garden-lesson-star" aria-label={shadow.partStars(leaf.cluster).has(leaf.index)?'Bỏ sao đoạn hiện tại':'Đánh dấu sao đoạn hiện tại'} aria-pressed={shadow.partStars(leaf.cluster).has(leaf.index)} disabled={busy||paused||!panelOpen} onClick={()=>run(()=>shadow.add(leaf.cluster.id,'segment_star',segmentStarValue(leaf.index,!shadow.partStars(leaf.cluster).has(leaf.index))))}>{shadow.partStars(leaf.cluster).has(leaf.index)?'★':'☆'}</button></div><h2>{task.kind==='summary'?leaf.cluster.title:leaf.part.title}</h2>{code==='SP1007'&&related.length>0&&<button className="law-map-entry" onClick={()=>{openMaps(related[0]);if(matchMedia('(max-width:850px)').matches)requestAnimationFrame(()=>document.querySelector('.law-map-shell')?.scrollIntoView({block:'start'}))}}>↗ Xem kiến thức liên quan</button>}{task.kind==='grow'||task.kind==='water'?<TypingLesson key={draftId} draftSlot={draftSlot} draftId={draftId} part={leaf.part} leafId={leaf.id} disabled={busy||paused||!panelOpen} onComplete={()=>advance(task.kind==='grow'?'grow':'water')} onUnderstood={understood} buttonLabel={task.kind==='grow'?'Mọc lá và tiếp tục':'Tưới nước và tiếp tục'}/>:task.kind==='summary'?<><div className="garden-keywords">{branch.map(l=><div key={l.id}><strong>{l.part.title}</strong><span>{l.typing}</span></div>)}</div><button className="garden-primary" disabled={busy||paused||!panelOpen} onClick={()=>advance('summary')}>Đã xem tổng kết · Tiếp tục</button></>:game?<><GameView key={draftId} draftSlot={draftSlot} draftId={draftId} game={game} seed={session!.started+session!.cursor} onResult={result} disabled={busy||paused||!panelOpen||feedback!==null}/>{feedback!==null&&<div className="garden-feedback" role="status"><strong>{feedback?'Chính xác':'Cần củng cố'}</strong><p>{game.explanation}</p><LessonVisual part={leaf.part}/><button className="garden-primary" disabled={busy||paused||!panelOpen} onClick={skip}>Tiếp tục</button></div>}</>:null}{task.kind!=='grow'&&task.kind!=='water'&&<small>Nguồn: {leaf.part.sourceLabel??'slide '+leaf.part.sourceSlides.join(', ')}</small>}{feedback===null&&<button className="garden-skip" disabled={busy||paused||!panelOpen} onClick={task.kind==='game'?questionUnderstood:skip}>{task.kind==='game'?'✓ Đã hiểu – tiếp tục':'Bỏ qua (không tính đã học)'}</button>}</>:null}</div></div></div></div></section>
}

}
const GardenViews={SP1037:createGardenView(gardenCurricula.SP1037),SP1007:createGardenView(gardenCurricula.SP1007)};
export default function Garden({course='SP1037',...props}:GardenProps&{course?:GardenCourseCode}){const View=GardenViews[course];return <View {...props}/>}
