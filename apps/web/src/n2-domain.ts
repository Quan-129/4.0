export const N2_COURSES=['vocab','kanji','grammar'] as const;
export type N2Course=typeof N2_COURSES[number];
export const N2_NAMES={vocab:'Từ vựng',kanji:'Hán tự',grammar:'Ngữ pháp'};
export const N2_STYLES=['Trực tiếp','Kể chuyện','Giải mã / phân biệt','Hội thoại'];
export type Part={text:string;jp?:string;furigana?:string};
export type Item={id:string;jp:string;furigana:string;romaji:string;meaning:string;hanviet:string;steps:string[];styles:Part[][];aliases?:string[];source:string};
export type Group={title:string;items:Item[]};
export type Pack={schema:'n2-day-1',course:N2Course,day:number,source:string,groups:Group[]};
export type Dir='forward'|'reverse';
export type Target={item:Item,dir:Dir};
export const scope=(c:N2Course,d:number)=>c==='vocab'?'Từ '+(321+(d-1)*20)+'–'+(340+(d-1)*20):c==='kanji'?'Bài '+['60–62','63–64','65–66','67–69','70–71','72–73','74–75'][d-1]:d<=5?'Tuần 3 · Ngày '+(d+2):'Tuần 4 · Ngày '+(d-5);
const string=(v:unknown,max:number)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
export function validatePack(raw:unknown,c:N2Course,d:number):Pack{
 if(!raw||typeof raw!=='object')throw Error('Gói không hợp lệ');
 const p=raw as Pack;
 if(p.schema!=='n2-day-1'||p.course!==c||p.day!==d||!N2_COURSES.includes(c)||!Number.isInteger(d)||d<1||d>7||!string(p.source,500)||!Array.isArray(p.groups)||!p.groups.length||p.groups.length>40)throw Error('Sai môn/ngày/schema hoặc thiếu nguồn');
 const ids=new Set<string>();let total=0;
 for(const g of p.groups){
  if(!g||!string(g.title,160)||!Array.isArray(g.items)||!g.items.length||g.items.length>30)throw Error('Cụm không hợp lệ');
  for(const i of g.items){
   if(!i||typeof i.id!=='string'||!(/^[a-zA-Z0-9_-]{1,60}$/).test(i.id)||ids.has(i.id)||!string(i.jp,120)||!string(i.furigana,160)||!string(i.romaji,200)||!(/^[a-zA-Z0-9 .,'-]+$/).test(i.romaji)||!string(i.meaning,200)||typeof i.hanviet!=='string'||i.hanviet.length>160||!string(i.source,300)||!Array.isArray(i.steps)||i.steps.length<1||i.steps.length>12||!i.steps.every(s=>string(s,1000))||!Array.isArray(i.styles)||i.styles.length!==4)throw Error('Mục kiến thức không hợp lệ');
   for(const parts of i.styles){
    if(!Array.isArray(parts)||!parts.length||parts.length>40||!parts.every(x=>x&&string(x.text,1200)&&(x.jp===undefined||string(x.jp,120))&&(x.furigana===undefined||string(x.furigana,160)))||parts.map(x=>x.text).join(' ').length>3000)throw Error('Đoạn gõ không hợp lệ');
   }
   if(i.aliases!==undefined&&(!Array.isArray(i.aliases)||i.aliases.length>12||!i.aliases.every(a=>string(a,200))))throw Error('Đáp án phụ không hợp lệ');
   ids.add(i.id);total++;
  }
 }
 if(total>160||c==='vocab'&&total!==20||new TextEncoder().encode(JSON.stringify(p)).length>200000)throw Error('Số mục hoặc kích thước gói không hợp lệ (từ vựng đúng 20 từ/ngày)');
 return p;
}
export const normalize=(s:string)=>s.normalize('NFC').toLocaleLowerCase('vi').trim().replace(/\s+/g,' ');
export const cue=(t:Target)=>t.dir==='forward'?t.item.jp:t.item.meaning;
export function answers(t:Target,c:N2Course){return c==='grammar'&&t.dir==='forward'?[t.item.meaning,...(t.item.aliases??[])]:[t.item.romaji];}
export const matches=(v:string,a:string[])=>a.some(x=>normalize(x)===normalize(v));
export const hitKey=(ns:string,t:Target,n:number)=>ns+':hit:'+t.item.id+':'+t.dir+':'+n;
export function hits(ns:string,t:Target,records:Record<string,unknown>){return [1,2,3].filter(n=>!!records[hitKey(ns,t,n)]).length;}
export function pending(items:Item[],ns:string,records:Record<string,unknown>,quota:number,endless=false):Target[]{return items.flatMap(item=>(['forward','reverse'] as const).map(dir=>({item,dir}))).filter(t=>endless||hits(ns,t,records)<quota);}
export function revealOrder(text:string,random=Math.random){const a=Array.from(text.normalize('NFC'));const order=a.flatMap((c,i)=>/\s/u.test(c)?[]:[i]);for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}return order;}
export function masked(text:string,order:number[],initial:number,elapsed:number,interval:number){const shown=new Set(order.slice(0,Math.min(order.length,Math.ceil(order.length*initial/100)+Math.floor(elapsed/interval))));return Array.from(text.normalize('NFC')).map((c,i)=>/\s/u.test(c)||shown.has(i)?c:'＿').join('');}
export function prefix(a:string,b:string){const x=Array.from(a.normalize('NFC')),y=Array.from(b.normalize('NFC'));let i=0;while(i<x.length&&i<y.length&&x[i]===y[i])i++;return i;}
export const typingText=(parts:Part[])=>parts.map(p=>p.text).join(' ').normalize('NFC');

export const N2_DAY_TOTALS:Record<N2Course,readonly number[]>={vocab:[20,20,20,20,20,20,20],kanji:[43,30,30,40,31,31,34],grammar:[4,4,4,4,27,4,5]};
export type N2DayProgress={items:number;sim:number;typed:number;shot:number;imported:boolean;done:boolean};
export function n2DayProgress(course:N2Course,day:number,digest:string|undefined,keys:Iterable<string>,actualCount?:number):N2DayProgress{
 const items=actualCount??N2_DAY_TOTALS[course][day-1],ns='official-'+(digest??'v1')+':';let sim=0,typed=0,shot=0;
 if(digest!==undefined)for(const key of new Set(keys)){
  if(!key.startsWith(ns))continue;
  const tail=key.slice(ns.length);
  if(/^sim:[A-Za-z0-9_-]{1,60}$/.test(tail))sim++;
  else if(/^type:[A-Za-z0-9_-]{1,60}:[0-3]$/.test(tail))typed++;
  else if(/^hit:[A-Za-z0-9_-]{1,60}:(forward|reverse):[1-3]$/.test(tail))shot++;
 }
 sim=Math.min(items,sim);typed=Math.min(items*4,typed);shot=Math.min(items*6,shot);
 return {items,sim,typed,shot,imported:digest!==undefined,done:digest!==undefined&&sim===items&&typed===items*4&&shot===items*6};
}

export type N2Settings={styles:boolean[];quota:2|3;gameMode:'finite'|'endless';speed:number;initial:number;interval:number;sound:boolean};
export function n2Settings(raw:unknown):N2Settings{
 const v=raw&&typeof raw==='object'?raw as Partial<N2Settings>:{};
 const bounded=(x:unknown,min:number,max:number,fallback:number)=>typeof x==='number'&&Number.isFinite(x)?Math.max(min,Math.min(max,Math.round(x))):fallback;
 return {styles:Array.isArray(v.styles)&&v.styles.length===4&&v.styles.every(x=>typeof x==='boolean')?[...v.styles]:[true,true,true,true],quota:v.quota===2?2:3,gameMode:v.gameMode==='endless'?'endless':'finite',speed:bounded(v.speed,5,60,10),initial:bounded(v.initial,10,100,30),interval:typeof v.interval==='number'&&[150,300,500,1000].includes(v.interval)?v.interval:300,sound:v.sound!==false};
}

/** Select a complete, concise example from the current group; never synthesize or change study text. */
export function n2PreviewParts(group:Group,style:number):Part[]{
 if(!Number.isInteger(style)||style<0||style>=4)return [];
 let best:Part[]=[];let length=Infinity;
 for(const item of group.items){const parts=item.styles[style];if(!parts?.length)continue;const n=Array.from(typingText(parts)).length;if(n>0&&n<length){best=parts;length=n;}}
 return best;
}
export function n2PreviewPosition(anchor:{left:number;top:number;bottom:number},popup:{width:number;height:number},viewport:{width:number;height:number}){
 const margin=8,gap=8,maxX=Math.max(margin,viewport.width-popup.width-margin),maxY=Math.max(margin,viewport.height-popup.height-margin);
 const left=Math.min(maxX,Math.max(margin,anchor.left));
 const below=anchor.bottom+gap,above=anchor.top-gap-popup.height;
 const top=below<=maxY?below:above>=margin?above:Math.min(maxY,Math.max(margin,below));
 return {left,top};
}
