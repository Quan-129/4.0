import {validatePack,normalize,type Pack,type Item} from './n2-domain.ts';
import {createMapQuizDomain} from './garden-map-quiz-domain.ts';
import type {MapQuestion} from './sp1007-map-questions.ts';
import type {MapKnowledgeNode} from './sp1007-map-knowledge.ts';
export const fields=[['hanviet','Hán Việt'],['furigana','Kana'],['romaji','Romaji'],['meaning','Nghĩa tiếng Việt']] as const;
export const lessonCounts=[14,14,15,15,15,16,14,12,14,14,12,19,16,15,19,15];
export type Word={item:Item,day:number,lesson:number,group:string};
export type Lesson={n:number,chapter:number,title:string,source:string,goal:string,trap:string,mode:'M',root:{t:string,s:string,c:{t:string,s:string,c:{t:string,s:string,d:string,c:[]}[]}[]},words:Word[]};
export function wordId(w:Word,f:number){return 'N2KANJI:'+w.day+'-'+w.item.id+':'+f}
export function buildKanjiGarden(raw:unknown[]){
 const packs=raw.map(p=>validatePack(p,'kanji',Number((p as Pack).day))).sort((a,b)=>a.day-b.day);
 if(packs.length!==7||packs.some((p,i)=>p.day!==i+1))throw Error('Cần đủ 7 gói Hán tự chính thức để lập vườn 16 bài.');
 const words:Word[]=[],ids=new Set<string>();const groups=new Map<number,{title:string,words:Word[]}[]>();
 for(const p of packs)for(const g of p.groups){const match=g.title.match(/^Bài (\d+)\s*·\s*(.+)$/u),lesson=Number(match?.[1]);if(!match||lesson<60||lesson>75)throw Error('Không xác định được bài từ nhóm: '+g.title);
 const bucket=groups.get(lesson)??[],ws:Word[]=[];
 for(const item of g.items){if(!item.id.startsWith('k'+lesson+'-')||fields.some(([f])=>!item[f].trim()))throw Error('Mục thiếu trường hoặc không khớp bài: '+item.id);const w={item,day:p.day,lesson,group:match[2]};const id=wordId(w,0);if(ids.has(id))throw Error('ID Hán tự trùng');ids.add(id);ws.push(w);words.push(w)}
 bucket.push({title:match[2],words:ws});groups.set(lesson,bucket)}
 if(words.length!==239||lessonCounts.some((n,i)=>groups.get(i+60)?.reduce((s,g)=>s+g.words.length,0)!==n))throw Error('Kho hiện tại không khớp phạm vi 239 mục đã xác minh; cần kiểm tra gói.');
 const maps:Lesson[]=[],topics:{n:number,chapter:number,title:string,source:string}[]=[],nodes:MapKnowledgeNode[]=[],qs:MapQuestion[]=[],links:Record<string,string[]>={};
 for(let lesson=60;lesson<=75;lesson++){const n=lesson-59,gs=groups.get(lesson)!,ws=gs.flatMap(g=>g.words),title='Bài '+lesson,chapter=ws[0].day,source=[...new Set(ws.map(w=>w.item.source.replace(/ · chữ .*? · PDF/,' · PDF')))].join('; '),rid='map:'+n;
 const root:Lesson['root']={t:title,s:ws.length+' mục · 4 trường',c:[]};topics.push({n,chapter,title,source});nodes.push({id:rid,parent:null,map:n,title});maps.push({n,chapter,title,source,goal:'Ghi nhớ Hán Việt, Kana, Romaji và nghĩa của '+ws.length+' mục.',trap:'Nhớ riêng từng trường; Kana và Romaji cùng là cách đọc.',mode:'M',root,words:ws});
 gs.forEach((g,gi)=>{const gid=rid+'.'+gi,branch:Lesson['root']['c'][number]={t:g.title,s:g.words.length+' mục',c:[]};root.c.push(branch);nodes.push({id:gid,parent:rid,map:n,title:g.title});
 g.words.forEach((w,wi)=>{const i=w.item,lid=gid+'.'+wi;branch.c.push({t:i.jp,s:i.hanviet+' · '+i.furigana,d:fields.map(([f,l])=>l+': '+i[f]).join('\n')+'\n'+i.source,c:[]});nodes.push({id:lid,parent:gid,map:n,title:i.jp});
 fields.forEach(([f,label],fi)=>{const value=i[f],answerSet=new Set(words.filter(x=>normalize(x.item.jp)===normalize(i.jp)).map(x=>normalize(x.item[f])));const options=[value];const used=new Set([normalize(value)]);
 // Same lesson first, then the rest of the bank. Avoid another valid answer for the same spelling.
 for(const other of [...ws,...words]){const v=other.item[f],k=normalize(v);if(!used.has(k)&&!answerSet.has(k)){used.add(k);options.push(v)}if(options.length===4)break}
 if(options.length!==4)throw Error('Không đủ phương án: '+i.id);
 const id=wordId(w,fi),context=answerSet.size>1?' · '+(f==='meaning'?i.furigana:i.meaning):'';
 qs.push({id,map:n,chapter,prompt:i.jp+context+' — '+label+'?',options,answer:0,explanation:fields.map(([k,l])=>l+': '+i[k]).join(' · ')+'. Nguồn: '+i.source, ...(fi===1||fi===2?{textAnswers:[value]}:{})});links[id]=[lid]});
 })})
 }
 return {maps,words,domain:createMapQuizDomain(qs,topics,nodes,links)};
}
export function kanjiTiles(word:Word,bank:Word[]){const target=Array.from(word.item.jp),extras=Array.from(new Set(bank.flatMap(w=>Array.from(w.item.jp)))).filter(c=>!target.includes(c)).slice(0,4);return [...target,...extras].map((c,i)=>({c,id:i})).sort((a,b)=>a.c.localeCompare(b.c,'ja')||b.id-a.id)}
