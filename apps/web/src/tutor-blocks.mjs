// Shared, bounded visual response schema. All strings remain text, never HTML or executable code.
const str=(v,n=240)=>typeof v==='string'?v.trim().slice(0,n):typeof v==='number'&&Number.isFinite(v)?String(v).slice(0,n):'';
const list=(v,n)=>Array.isArray(v)?v.slice(0,n):[];
const texts=(v,n=8,len=240)=>list(v,n).map(x=>str(x,len)).filter(Boolean);
export const tutorFormats=['auto','tree','table','steps','chart','formula','simple'];
export function normalizeTutorFormat(v){return tutorFormats.includes(v)?v:'auto'}
function block(v){
 if(!v||typeof v!=='object')return null;
 const title=str(v.title,100);
 switch(v.type){
 case 'tree':{const root=str(v.root,120),branches=list(v.branches,6).map(b=>({label:str(b?.label,120),leaves:texts(b?.leaves,5,180)})).filter(b=>b.label);return root&&branches.length?{type:'tree',title,root,branches}:null}
 case 'table':{const headers=texts(v.headers,5,80),rows=list(v.rows,10).filter(r=>Array.isArray(r)&&r.length===headers.length).map(r=>r.map(c=>str(c,180)));return headers.length>=2&&rows.length?{type:'table',title,headers,rows}:null}
 case 'steps':{const items=list(v.items,7).map(x=>typeof x==='string'?{label:str(x,240),detail:''}:{label:str(x?.label,120),detail:str(x?.detail,360)}).filter(x=>x.label);return items.length?{type:'steps',title,items}:null}
 case 'chart':{const points=list(v.points,10).filter(x=>x&&typeof x.value==='number'&&Number.isFinite(x.value)&&Math.abs(x.value)<=1e12&&str(x.label,100)).map(x=>({label:str(x.label,100),value:x.value}));return points.length>=2?{type:'chart',title,kind:v.kind==='line'?'line':'bar',unit:str(v.unit,32),points,note:str(v.note,260)}:null}
 case 'formula':{const expression=str(v.expression,320),symbols=list(v.symbols,8).map(x=>({label:str(x?.label,50),detail:str(x?.detail,160)})).filter(x=>x.label&&x.detail);return expression?{type:'formula',title,expression,symbols,note:str(v.note,240)}:null}
 case 'mistakes':case 'remember':{const items=texts(v.items,7,260);return items.length?{type:v.type,title,items}:null}
 default:return null;
 }
}
export function normalizeTutorVisual(v){if(!v||typeof v!=='object'||Array.isArray(v))return null;const summary=str(v.summary,1800),blocks=list(v.blocks,5).map(block).filter(Boolean);return summary||blocks.length?{summary,blocks}:null}
export function tutorVisualText(v){
 if(!v)return '';return [v.summary,...v.blocks.map(b=>[b.title,b.type==='tree'?[b.root,...b.branches.map(x=>x.label+': '+x.leaves.join('; '))].join('\n'):b.type==='table'?[b.headers.join(' | '),...b.rows.map(r=>r.join(' | '))].join('\n'):b.type==='steps'?b.items.map((x,i)=>(i+1)+'. '+x.label+' '+x.detail).join('\n'):b.type==='chart'?b.points.map(p=>p.label+': '+p.value+' '+b.unit).join('\n')+'\n'+b.note:b.type==='formula'?[b.expression,...b.symbols.map(x=>x.label+': '+x.detail),b.note].join('\n'):b.items.join('\n')].filter(Boolean).join('\n'))].filter(Boolean).join('\n\n').slice(0,6000)
}
function recoverBlocks(text){
 const start=text.match(/"blocks"\s*:\s*\[/);if(!start)return [];
 let pos=start.index+start[0].length,depth=0,begin=-1,quote=false,escape=false,blocks=[];
 for(;pos<text.length&&blocks.length<5;pos++){const ch=text[pos];if(quote){if(escape)escape=false;else if(ch==='\\')escape=true;else if(ch==='"')quote=false;continue}if(ch==='"'){quote=true;continue}if(ch==='{' ){if(depth===0)begin=pos;depth++}else if(ch==='}'&&depth>0){depth--;if(depth===0&&begin>=0){try{const v=block(JSON.parse(text.slice(begin,pos+1)));if(v)blocks.push(v)}catch{}begin=-1}}else if(ch===']'&&depth===0)break}
 return blocks;
}
export function parseTutorAnswer(raw){
 if(raw&&typeof raw==='object'){const visual=normalizeTutorVisual(raw);return visual?{answer:tutorVisualText(visual),visual}:null}
 if(typeof raw!=='string'||!raw.trim())return null;
 const text=raw.trim().slice(0,16000),unfenced=text.replace(/^\s*```(?:json)?\s*/i,'').replace(/\s*```\s*$/,'').trim();
 try{const visual=normalizeTutorVisual(JSON.parse(unfenced));if(visual)return {answer:tutorVisualText(visual),visual}}catch{}
 // If generation stops mid-JSON, recover only the complete summary string, not raw syntax.
 if(unfenced.startsWith('{')||unfenced.startsWith('[')){const blocks=recoverBlocks(unfenced);const m=unfenced.match(/"summary"\s*:\s*("(?:[^"\\]|\\.)*")/);if(m){try{const summary=str(JSON.parse(m[1]),1800);if(summary){const visual={summary,blocks};return {answer:tutorVisualText(visual),visual}}}catch{}}if(blocks.length){const visual={summary:'',blocks};return {answer:tutorVisualText(visual),visual}}return {answer:'AI chưa tạo được nội dung trực quan hoàn chỉnh. Hãy thử hỏi ngắn gọn hơn.'}}
 // Plain-text fallback, preserving any ordinary text from the model.
 return {answer:text.slice(0,6000)};
}
