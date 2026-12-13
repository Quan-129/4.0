import {clusters,type Cluster,type Part} from './sp1037-shadowing-domain.ts';
export type LeafKind='key'|'trap'|'note'|'application';
export type Leaf={id:string,cluster:Cluster,index:number,chapter:number,part:Part,kind:LeafKind,typing:string};
const trapTitles=/phân biệt|hai lực lượng|quan hệ bình đẳng|vai trò quyết định|hai nguyên tắc|ba quan điểm/i;
export const chapterOf=(day:number)=>day===111?1:day<=113?2:3;
export const leaves:Leaf[]=clusters.filter(c=>c.day>=111&&c.day<=120&&c.reviewOf===undefined).flatMap(cluster=>cluster.parts.map((part,index)=>({id:'SP1037:'+cluster.id+':'+index,cluster,index,chapter:chapterOf(cluster.day),part,kind:trapTitles.test(part.title)?'trap':/ý nghĩa|giá trị|minh chứng|vận dụng/.test(part.title.toLowerCase())?'application':part.visualType==='timeline'?'note':'key',typing:part.visual.map(([a,b])=>a+': '+b).join('; ')})));
export const intervals=[1,3,7,14,30] as const;
export type Kind='grow'|'water'|'correct'|'wrong'|'summary';
export type Event={user_id:string,event_id:string,leaf_id:string,kind:Kind,day:string,created_at?:string};
export type Health={grown:boolean,level:number,due:string|null,lastWater:string|null,weak:boolean,fill:string,label:string};
export const dayKey=(d=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
export const plusDays=(day:string,n:number)=>{const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
export function health(events:Event[],id:string,today:string,legacy=false):Health{
 const rows=events.filter(e=>e.leaf_id===id).sort((a,b)=>a.day.localeCompare(b.day)||(a.created_at??'').localeCompare(b.created_at??'')||a.event_id.localeCompare(b.event_id));
 const grown=legacy||rows.some(e=>e.kind==='grow');let level=0,weak=false,due:string|null=null,lastWater:string|null=null,lastCorrect='';
 for(const e of rows){if(e.kind==='grow'&&!due)due=plusDays(e.day,1);if(e.kind==='water'){lastWater=e.day;if(!due)due=plusDays(e.day,1);}if(e.kind==='wrong'){weak=true;level=Math.max(0,level-1);due=plusDays(e.day,1);}if(e.kind==='correct'){const wasWeak=weak;weak=false;if(lastCorrect!==e.day){lastCorrect=e.day;due=plusDays(e.day,intervals[Math.min(level,4)]);level=Math.min(5,level+1);}else if(wasWeak){due=plusDays(e.day,1);}}}
 if(!grown)return {grown,level,due,lastWater,weak,fill:'#536158',label:'Chưa học'};
 const overdue=due!==null&&due<=today;const dry=due!==null&&plusDays(due,3)<=today;
 const watered=lastWater===today;const fill=dry&&!watered?'#b58a61':overdue&&!watered?'#e9ba53':weak?'#b8bd56':level>=2?'#249b58':'#94dca2';
 return {grown,level,due,lastWater,weak,fill,label:dry&&!watered?'Cần củng cố':overdue&&!watered?'Cần tưới':weak?'Cần phân biệt':level>=2?'Đã củng cố':'Đã tiếp cận'};
}
export type Task={kind:'grow'|'water'|'game'|'summary',id:string,leafId:string,variant?:number};
export const gameKinds=['match','sort','order','spot','choice'] as const;
export type GameKind=typeof gameKinds[number];
export type Game={kind:GameKind,prompt:string,items:string[],answers:number[],options:string[],explanation:string};
const authored:Record<string,[string,string[]]>={"SP1037:1:0":["Phạm vi của tư tưởng Hồ Chí Minh được xác định như thế nào?",["Những vấn đề cơ bản của cách mạng Việt Nam","Chỉ các vấn đề tổ chức và phương pháp hoạt động","Chỉ những vấn đề giải phóng dân tộc","Toàn bộ các học thuyết chính trị trên thế giới"]],"SP1037:1:1":["Cách tiếp thu chủ nghĩa Mác - Lênin trong khái niệm tư tưởng Hồ Chí Minh là gì?",["Vận dụng và phát triển sáng tạo vào điều kiện cụ thể Việt Nam","Kế thừa nguyên vẹn và áp dụng không thay đổi","Chỉ tham khảo như tinh hoa văn hóa nhân loại","Thay thế bằng truyền thống dân tộc"]],"SP1037:2:0":["Mốc nào là năm UNESCO ra nghị quyết, phân biệt với năm kỷ niệm?",["1987","1990","1991","1920"]],"SP1037:2:1":["Đại hội VII xác định nền tảng tư tưởng và kim chỉ nam là gì?",["Chủ nghĩa Mác - Lênin và tư tưởng Hồ Chí Minh","Chỉ tư tưởng Hồ Chí Minh","Chỉ chủ nghĩa Mác - Lênin","Truyền thống dân tộc và tinh hoa nhân loại"]],"SP1037:3:0":["Hai đối tượng nghiên cứu của môn học là gì?",["Hệ thống quan điểm và quá trình vận động trong thực tiễn","Hệ thống quan điểm và phương pháp lôgíc","Di sản văn bản và phương pháp nghiên cứu liên ngành","Tiểu sử và các mốc lịch sử"]],"SP1037:3:1":["Cơ sở phương pháp luận của môn học là gì?",["Duy vật biện chứng và duy vật lịch sử","Lôgíc và lịch sử","Phân tích văn bản và hoạt động thực tiễn","Tính đảng và tính khoa học"]],"SP1037:3:2":["Vừa giữ lập trường giai cấp công nhân vừa bảo đảm khách quan thuộc nguyên tắc nào?",["Thống nhất tính đảng và tính khoa học","Thống nhất lý luận và thực tiễn","Lịch sử - cụ thể","Kế thừa và phát triển"]],"SP1037:3:3":["Đặt quan điểm trong hoàn cảnh ra đời cụ thể thuộc quan điểm nào?",["Lịch sử - cụ thể","Toàn diện và hệ thống","Kế thừa và phát triển","Thống nhất lý luận và thực tiễn"]],"SP1037:4:0":["Nội dung nào là phương pháp nghiên cứu, không phải ý nghĩa học tập?",["Phân tích văn bản kết hợp nghiên cứu hoạt động thực tiễn","Nâng cao năng lực tư duy lý luận","Rèn luyện phong cách công tác","Giáo dục và thực hành đạo đức cách mạng"]],"SP1037:9:2":["Phân biệt động lực ban đầu và cơ sở lý luận quyết định.",["Yêu nước là động lực ban đầu; Mác - Lênin là cơ sở lý luận quyết định","Mác - Lênin là động lực ban đầu; yêu nước là cơ sở lý luận quyết định","Cả hai chỉ là nhân tố chủ quan","Tinh hoa nhân loại là động lực ban đầu và cơ sở quyết định"]],"SP1037:22:0":["Đâu là lực lượng, đâu là nền tảng của cách mạng giải phóng dân tộc?",["Toàn dân tộc; liên minh công - nông","Liên minh công - nông; toàn dân tộc","Đảng Cộng sản; toàn dân tộc","Giai cấp công nhân; Đảng Cộng sản"]],"SP1037:22:1":["Quan hệ giữa cách mạng thuộc địa và chính quốc được hiểu thế nào?",["Bình đẳng, hỗ trợ nhau; thuộc địa có thể thắng lợi trước","Thuộc địa phải chờ chính quốc thắng lợi","Hai cuộc cách mạng hoàn toàn không liên quan","Chính quốc phải chờ thuộc địa thắng lợi trước"]]};
export function gameFor(leaf:Leaf,variant:number):Game{
 const pairs=leaf.part.visual.filter(p=>p[0]&&p[1]).filter((p,i,a)=>a.findIndex(q=>q[0]===p[0]||q[1]===p[1])===i);const [a,b]=pairs[0];const kind=gameKinds[variant%5];const n=pairs.length;
 const explanation=leaf.part.text;
 if(kind==='order'&&leaf.part.visualType==='timeline'&&n>=2&&pairs.every(p=>/^\d|^Sau bình định/.test(p[0])))return {kind,prompt:'Sắp xếp các mốc theo thứ tự trong bài học',items:pairs.map(p=>p[1]),answers:pairs.map((_,i)=>i),options:[],explanation};
 if(kind==='spot'&&n>=2)return {kind,prompt:'Chọn cặp bị ghép sai',items:pairs.map(([x,y],i)=>x+' — '+(i===0?pairs[1][1]:y)),answers:[0],options:[],explanation};
 if(kind==='choice'||n<2){const q=authored[leaf.id];if(q)return {kind:'choice',prompt:q[0],items:[],answers:[0],options:q[1],explanation};const other=leaves.filter(l=>l.id!==leaf.id&&l.cluster.id!==leaf.cluster.id).flatMap(l=>l.part.visual.map(p=>p[1])).filter(x=>x&&x!==b);const options=[b,...new Set(other)].slice(0,4);return {kind:'choice',prompt:'Trong mục '+leaf.part.title+', '+a+' gắn với nội dung nào?',items:[],answers:[0],options,explanation};}
 return {kind:kind==='sort'?'sort':'match',prompt:kind==='sort'?'Đưa các đặc điểm về đúng nhóm':'Ghép các luận điểm với ý nghĩa tương ứng',items:pairs.map(p=>kind==='sort'?p[1]:p[0]),options:pairs.map(p=>kind==='sort'?p[0]:p[1]),answers:pairs.map((_,i)=>i),explanation};
}
export function shuffle<T>(xs:T[],random:()=>number){const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function weighted<T>(xs:T[],weight:(v:T)=>number,count:number,random:()=>number){const a=[...xs],out:T[]=[];while(a.length&&out.length<count){let x=random()*a.reduce((s,v)=>s+weight(v),0);let i=a.findIndex(v=>(x-=weight(v))<0);if(i<0)i=a.length-1;out.push(a.splice(i,1)[0]);}return out;}
export function planSession(all:Leaf[],get:(l:Leaf)=>Health,star:(l:Leaf)=>boolean,today:string,random=Math.random,recent:(l:Leaf)=>boolean=()=>false):Task[]{
 const learned=all.filter(l=>get(l).grown),available=learned.filter(l=>!recent(l)||get(l).weak),fresh=all.filter(l=>!get(l).grown).slice(0,6),old=available.length||fresh.length?available:learned;
 const weight=(l:Leaf)=>1+(get(l).due===null||get(l).due!<=today?7:0)+(get(l).weak?6:0)+(star(l)?9:0);
 const review=weighted(old,weight,Math.min(4,old.length),random);
 const out:Task[]=[];const add=(kind:Task['kind'],l:Leaf,variant?:number)=>out.push({kind,id:kind+':'+l.id,leafId:l.id,variant});
 for(let i=0;i<Math.max(fresh.length,review.length);i++){if(review[i]){add('water',review[i]);add('game',review[i],Math.floor(random()*5));}if(fresh[i]){add('grow',fresh[i]);add('game',fresh[i],i%5);if(!all.some(l=>l.cluster.id===fresh[i].cluster.id&&!get(l).grown&&!fresh.slice(0,i+1).includes(l)))add('summary',fresh[i]);}}
 if(!fresh.length&&old.length){for(const l of weighted(old.filter(l=>!review.includes(l)),weight,4,random))add('game',l,Math.floor(random()*5));}
 return out;
}

/** Continuous review works in complete rounds: weakest learned leaves first,
 * no repeated leaf until all eligible leaves have had a turn. New leaves stay out. */
export function planReviewRound(all:Leaf[],get:(l:Leaf)=>Health,star:(l:Leaf)=>boolean,today:string,round=0):Task[]{
 const rank=(l:Leaf)=>{const h=get(l);const overdue=h.due===null||h.due<=today;const days=h.due&&overdue?Math.min(30,Math.max(0,Math.floor((Date.parse(today)-Date.parse(h.due))/86400000))):0;return (h.weak?1000:0)+(overdue?100:0)+(5-h.level)*12+days+(star(l)?24:0)-(h.lastWater===today?2:0)};
 return all.filter(l=>get(l).grown).sort((a,b)=>rank(b)-rank(a)||a.cluster.day-b.cluster.day||a.cluster.id-b.cluster.id||a.index-b.index).flatMap(l=>{
  const variants=Array.from({length:5},(_,i)=>(i+round+l.index)%5);
  // Prefer exam-style recognition and a different mechanism; timeline when available.
  const first=l.part.visualType==='timeline'&&gameFor(l,2).kind==='order'?2:4;
  const second=variants.find(v=>gameFor(l,v).kind!==gameFor(l,first).kind);
  return [{kind:'water',id:'r'+round+':water:'+l.id,leafId:l.id},{kind:'game',id:'r'+round+':game:'+l.id+':0',leafId:l.id,variant:first},...(second===undefined?[]:[{kind:'game' as const,id:'r'+round+':game:'+l.id+':1',leafId:l.id,variant:second}])] as Task[];
 });
}

/** One daily target is 20 verified activities (typing or correct game); 
 * repeated identical work within five minutes is not counted twice.
 * Day is Vietnam local time; counts include both modes, never skips or wrong answers. */
export const DAILY_TARGET=20;
export function dailyEffort(events:Event[],today:string){
 const last=new Map<string,number>();let units=0;
 for(const e of [...events].filter(e=>e.day===today&&['grow','water','correct'].includes(e.kind)).sort((a,b)=>(a.created_at??'').localeCompare(b.created_at??''))){
  const key=e.leaf_id+':'+(e.kind==='correct'?'game':'type'),time=Date.parse(e.created_at??e.day+'T12:00:00Z');
  const before=last.get(key);if(before===undefined||time-before>=300000){units++;last.set(key,time)}
 }
 const percent=Math.floor(units*100/DAILY_TARGET),cycle=Math.max(1,Math.ceil(percent/100)),fill=percent===0?0:percent%100||100;
 return {units,percent,cycle,fill};
}
export function recentlyConsolidated(events:Event[],id:string,now:number){
 const last=events.filter(e=>e.leaf_id===id&&(e.kind==='correct'||e.kind==='wrong')).sort((a,b)=>(b.created_at??'').localeCompare(a.created_at??''))[0];
 return !!last&&last.kind==='correct'&&now-Date.parse(last.created_at??'')<30*60000;
}
/** Remove only remaining work made redundant while the other mode was active. */
export function reconcileQueue(tasks:Task[],cursor:number,events:Event[],since:number,known:(id:string)=>boolean,feedback?:boolean){
 const newer=events.filter(e=>Date.parse(e.created_at??'')>since);
 return [...tasks.slice(0,cursor),...tasks.slice(cursor).filter((t,i)=>{
  if(i===0&&feedback!==undefined)return true;
  if(t.kind==='grow')return !known(t.leafId);
  if(t.kind==='summary')return true;
  const rows=newer.filter(e=>e.leaf_id===t.leafId);
  const last=rows.filter(e=>e.kind==='correct'||e.kind==='wrong').sort((a,b)=>(b.created_at??'').localeCompare(a.created_at??''))[0];
  if(last?.kind==='wrong')return true;
  return !rows.some(e=>t.kind==='water'?(e.kind==='water'||e.kind==='grow'):e.kind==='correct');
 })];
}
