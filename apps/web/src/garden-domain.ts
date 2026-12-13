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
 for(const e of rows){if(e.kind==='grow'&&!due)due=plusDays(e.day,1);if(e.kind==='water'){lastWater=e.day;if(!due)due=plusDays(e.day,1);}if(e.kind==='wrong'){weak=true;level=Math.max(0,level-1);due=plusDays(e.day,1);}if(e.kind==='correct'&&lastCorrect!==e.day){lastCorrect=e.day;weak=false;due=plusDays(e.day,intervals[Math.min(level,4)]);level=Math.min(5,level+1);}}
 if(!grown)return {grown,level,due,lastWater,weak,fill:'#536158',label:'Chưa học'};
 const overdue=due!==null&&due<=today;const dry=due!==null&&plusDays(due,3)<=today;
 const watered=lastWater===today;const fill=dry&&!watered?'#b58a61':overdue&&!watered?'#e9ba53':weak?'#b8bd56':level>=2?'#249b58':'#94dca2';
 return {grown,level,due,lastWater,weak,fill,label:dry&&!watered?'Cần củng cố':overdue&&!watered?'Cần tưới':weak?'Cần phân biệt':level>=2?'Đã củng cố':'Đã tiếp cận'};
}
export type Task={kind:'grow'|'water'|'game'|'summary',id:string,leafId:string,variant?:number};
export const gameKinds=['match','sort','order','spot','choice'] as const;
export type GameKind=typeof gameKinds[number];
export type Game={kind:GameKind,prompt:string,items:string[],answers:number[],options:string[],explanation:string};
export function gameFor(leaf:Leaf,variant:number):Game{
 const pairs=leaf.part.visual.filter(p=>p[0]&&p[1]).filter((p,i,a)=>a.findIndex(q=>q[0]===p[0]||q[1]===p[1])===i);const [a,b]=pairs[0];const kind=gameKinds[variant%5];const n=pairs.length;
 const explanation=leaf.part.text;
 if(kind==='order'&&leaf.part.visualType==='timeline'&&n>=2&&pairs.every(p=>/^\d|^Sau bình định/.test(p[0])))return {kind,prompt:'Sắp xếp các mốc theo thứ tự trong bài học',items:pairs.map(p=>p[0]+' — '+p[1]),answers:pairs.map((_,i)=>i),options:[],explanation};
 if(kind==='spot'&&n>=2)return {kind,prompt:'Chọn cặp bị ghép sai',items:pairs.map(([x,y],i)=>x+' — '+(i===0?pairs[1][1]:y)),answers:[0],options:[],explanation};
 if(kind==='choice'||n<2){const other=leaves.filter(l=>l.id!==leaf.id&&l.cluster.id!==leaf.cluster.id).flatMap(l=>l.part.visual.map(p=>p[1])).filter(x=>x&&x!==b);const options=[b,...new Set(other)].slice(0,4);return {kind:'choice',prompt:'Trong mục '+leaf.part.title+', '+a+' gắn với nội dung nào?',items:[],answers:[0],options,explanation};}
 return {kind:kind==='sort'?'sort':'match',prompt:kind==='sort'?'Đưa các đặc điểm về đúng nhóm':'Ghép các luận điểm với ý nghĩa tương ứng',items:pairs.map(p=>kind==='sort'?p[1]:p[0]),options:pairs.map(p=>kind==='sort'?p[0]:p[1]),answers:pairs.map((_,i)=>i),explanation};
}
export function shuffle<T>(xs:T[],random:()=>number){const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function weighted<T>(xs:T[],weight:(v:T)=>number,count:number,random:()=>number){const a=[...xs],out:T[]=[];while(a.length&&out.length<count){let x=random()*a.reduce((s,v)=>s+weight(v),0);let i=a.findIndex(v=>(x-=weight(v))<0);if(i<0)i=a.length-1;out.push(a.splice(i,1)[0]);}return out;}
export function planSession(all:Leaf[],get:(l:Leaf)=>Health,star:(l:Leaf)=>boolean,today:string,random=Math.random):Task[]{
 const old=all.filter(l=>get(l).grown),fresh=all.filter(l=>!get(l).grown).slice(0,6);
 const weight=(l:Leaf)=>1+(get(l).due===null||get(l).due!<=today?7:0)+(get(l).weak?6:0)+(star(l)?4:0);
 const review=weighted(old,weight,Math.min(4,old.length),random);
 const out:Task[]=[];const add=(kind:Task['kind'],l:Leaf,variant?:number)=>out.push({kind,id:kind+':'+l.id,leafId:l.id,variant});
 for(let i=0;i<Math.max(fresh.length,review.length);i++){if(review[i]){add('water',review[i]);add('game',review[i],Math.floor(random()*5));}if(fresh[i]){add('grow',fresh[i]);add('game',fresh[i],i%5);if(!all.some(l=>l.cluster.id===fresh[i].cluster.id&&!get(l).grown&&!fresh.slice(0,i+1).includes(l)))add('summary',fresh[i]);}}
 if(!fresh.length&&old.length){for(const l of weighted(old.filter(l=>!review.includes(l)),weight,4,random))add('game',l,Math.floor(random()*5));}
 return out;
}
