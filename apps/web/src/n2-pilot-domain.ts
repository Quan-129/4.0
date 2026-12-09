import type {Group,Item,Part} from './n2-domain.ts';
export type Kind='jp'|'vi';
export type Segment=Part&{kind:Kind;index:number};
export type Row={role:string;segments:Segment[]};
export function pilotLayout(parts:Part[],style:number,word=''){
 const rows:Row[]=[],segments:Segment[]=[];let row:Row|undefined;
 function fresh(role:string){row={role,segments:[]};rows.push(row);}
 function push(p:Part){if(!row)fresh('Nội dung');const s:Segment={...p,index:segments.length,kind:p.jp?'jp':'vi'};row!.segments.push(s);segments.push(s);}
 for(const p of parts){if(p.jp){if(!row||row.segments.length&&(style!==3||row.segments.some(s=>s.kind==='jp')))fresh(style===2?'Liên tưởng':style===3?'Từ khóa':p.jp===word?'Từ khóa':'Ví dụ');push(p);continue;}
 for(const piece of p.text.split(/(\b[AB]:)/g)){if(/^[AB]:$/.test(piece)){fresh('Người '+piece[0]);continue;}const text=piece.trim();if(!text)continue;if(!row||row.segments.some(s=>s.kind==='vi')&&style!==3)fresh(style===1?'Câu chuyện':style===2?'Phân tích':style===0?'Ghi nhớ':'Nội dung');push({...p,text});}}
 return {rows:rows.filter(r=>r.segments.length),segments:segments.filter(s=>!!letters(s.text))};
}
const chars=(s:string)=>Array.from(s.normalize('NFC'));
const tone:Record<string,string>={'\u0301':'s','\u0300':'f','\u0309':'r','\u0303':'x','\u0323':'j'};
const shapes:Record<string,string>={'\u0302':'','\u0306':'w','\u031b':'w'};
const plain=(s:string)=>s.normalize('NFD').toLowerCase().replace(/\p{M}/gu,'').replace(/đ/g,'d');
const letters=(s:string)=>s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const words=(s:string)=>s.normalize('NFC').toLowerCase().match(/[\p{L}\p{N}]+/gu)??[];
/** Target-guided Telex: only modifiers belonging to the expected word are accepted. */
export function viForms(word:string):string[]{
 const w=word.normalize('NFC').toLowerCase(),base=plain(w);let variants=[''];let mark='';let trailing='';
 for(const c of chars(w)){
  const d=Array.from(c.normalize('NFD')),b=plain(c);
  const t=d.find(x=>tone[x]);if(t)mark=tone[t];
  const sh=d.find(x=>Object.prototype.hasOwnProperty.call(shapes,x));
  const modifier=sh?(sh==='\u0302'?b:shapes[sh]):c==='đ'?'d':'';
  if(modifier)trailing+=modifier;
  // Allow accents, accentless input, or Telex shape keys, independently per letter.
  const noTone=d.filter(x=>!tone[x]).join('').normalize('NFC');
  const forms=[...new Set([c,noTone,b,modifier?b+modifier:b])];
  variants=[...new Set(variants.flatMap(a=>forms.map(f=>a+f)))].slice(0,256);
 }
 const out=new Set([w,base,...variants]);
 if(trailing){out.add(base+trailing);if(trailing==='ww')out.add(base+'w');}
 if(mark){for(const v of [...out]){if(v.normalize('NFD').split('').some(x=>tone[x]))continue;
  // Telex tone may follow the vowel or the rest of the syllable.
  const a=chars(v),first=a.findIndex(c=>/[aeiouy]/.test(plain(c)));if(first>=0)for(let j=first+1;j<=a.length;j++)out.add(a.slice(0,j).join('')+mark+a.slice(j).join(''));
 }}
 return [...out];
}
export type Match={valid:boolean;done:boolean;good:number;total:number;common:number};
export function pilotMatch(value:string,target:string,kind:Kind):Match{
 if(kind==='jp'){
  const v=letters(value),t=letters(target);let n=0;while(n<v.length&&n<t.length&&v[n]===t[n])n++;
  let good=0,used=0;for(const c of chars(target)){const k=letters(c).length;if(used+k>n)break;used+=k;good++;}
  return {valid:t.startsWith(v),done:!!t&&v===t,good,total:t.length,common:n};
 }
 const vs=words(value),ts=words(target),total=ts.reduce((n,w)=>n+chars(w).length,0);
 let common=0,valid=vs.length<=ts.length,done=vs.length===ts.length&&ts.length>0;
 const closed=/[^\p{L}\p{N}]$/u.test(value);
 for(let i=0;i<Math.min(vs.length,ts.length);i++){
  const forms=viForms(ts[i]),v=vs[i],exact=forms.includes(v),last=i===vs.length-1&&!closed;
  if(exact){common+=chars(ts[i]).length;continue;}
  done=false;const prefix=last&&forms.some(f=>f.startsWith(v));if(!prefix)valid=false;
  const base=plain(ts[i]);let n=0;for(const f of forms){let j=0;while(j<v.length&&j<f.length&&v[j]===f[j])j++;n=Math.max(n,Math.min(j,base.length));}
  common+=Math.min(Math.max(0,chars(ts[i]).length-1),n);break;
 }
 if(vs.length>ts.length)done=false;
 let good=0,n=0;for(const c of chars(target)){const k=/[\p{L}\p{N}]/u.test(c)?1:0;if(n+k>common)break;n+=k;good++;}
 return {valid,done:valid&&done,good,total,common};
}
export const pilotExample=(item:Item)=>{
 const a=item.styles[0];let i=a.findIndex((p,j)=>j>0&&p.jp&&p.jp!==item.jp);if(i<0)i=a.findIndex(p=>p.jp);
 const p=a[i]??{jp:item.jp,furigana:item.furigana,text:item.romaji};return {jp:p.jp??item.jp,f:p.furigana,r:p.text,v:a[i+1]?.text??item.meaning};
};
export function pilotCueUnits(item:Item):{jp:string;r:string}[]{
 // Day 1 source patterns only; explicit alignment avoids guessing kanji readings.
 const map:Record<string,{jp:string;r:string}[]>={
 'とたん（に）':[{jp:'と',r:'to'},{jp:'た',r:'ta'},{jp:'ん',r:'n'},{jp:'（に）',r:' ni'}],
 'あげく（に）':[{jp:'あ',r:'a'},{jp:'げ',r:'ge'},{jp:'く',r:'ku'},{jp:'（に）',r:' ni'}],
 '末（に）':[{jp:'末',r:'sue'},{jp:'（に）',r:' ni'}],
 'かと思ったら':[{jp:'か',r:'ka'},{jp:'と',r:' to'},{jp:'思っ',r:' omo'},{jp:'たら',r:'ttara'}],
 };
 const units=map[item.jp];return units&&letters(units.map(x=>x.r).join(''))===letters(item.romaji)?units:[{jp:item.jp,r:item.romaji}];
}
export function pilotRevealUnits(item:Item,order:number[],initial:number,elapsed:number,interval:number){
 const units=pilotCueUnits(item),n=Math.min(units.length,Math.ceil(units.length*initial/100)+Math.floor(elapsed/interval)),visible=new Set(order.slice(0,n));
 return units.map((u,i)=>({...u,visible:visible.has(i)}));
}
export function pilotGroupRemaining(group:Group,ns:string,records:Record<string,unknown>,styles:number[]){
 return group.items.flatMap(item=>styles.map(style=>({item,style}))).filter(t=>!records[ns+':type:'+t.item.id+':'+t.style]);
}
