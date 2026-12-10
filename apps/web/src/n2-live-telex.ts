/** Local Telex composer. Only explicit keystrokes add marks; Romaji bypasses it. */
const tones:Record<string,string>={s:'\u0301',f:'\u0300',r:'\u0309',x:'\u0303',j:'\u0323'};
const toneMarks=new Set(Object.values(tones));
const shapeMarks=new Set(['\u0302','\u0306','\u031b']);
const chars=(v:string)=>Array.from(v.normalize('NFC'));
const bare=(v:string)=>v.normalize('NFD').toLowerCase().replace(/\p{M}/gu,'').replace(/đ/g,'d');
const noTone=(c:string)=>Array.from(c.normalize('NFD')).filter(m=>!toneMarks.has(m)).join('').normalize('NFC');
const toneOf=(c:string)=>Array.from(c.normalize('NFD')).find(m=>toneMarks.has(m))??'';
const shapeOf=(c:string)=>Array.from(c.normalize('NFD')).find(m=>shapeMarks.has(m))??'';
const vowel=(c:string)=>/^[aeiouy]$/.test(bare(c));
const wordList=(s:string)=>s.normalize('NFC').match(/[\p{L}\p{N}]+/gu)??[];
function withShape(c:string,mark:string){
 const parts=Array.from(c.normalize('NFD')),t=parts.find(m=>toneMarks.has(m))??'';
 return (parts.filter(m=>!toneMarks.has(m)&&!shapeMarks.has(m)).join('')+mark+t).normalize('NFC');
}
function toneIndex(a:string[],targets:string[]){
 const v=a.map((c,i)=>vowel(c)?i:-1).filter(i=>i>=0);
 if(!v.length)return -1;
 // Prefer the spelling in the actual lesson when the input is its prefix.
 const base=bare(a.join(''));
 for(const t of targets){if(!bare(t).startsWith(base))continue;const n=chars(t).findIndex(c=>!!toneOf(c));if(v.includes(n))return n;}
 const shaped=v.filter(i=>shapeOf(a[i]));
 if(shaped.length)return shaped[shaped.length-1];
 const core=v.filter(i=>!(i===1&&v.length>1&&((bare(a[0])==='q'&&bare(a[i])==='u')||(bare(a[0])==='g'&&bare(a[i])==='i'))));
 if(!core.length)return v[v.length-1];
 if(core.length>=3)return core[core.length-2];
 if(core.length===2&&core[1]<a.length-1)return core[1];
 return core[0];
}
function putTone(a:string[],t:string,targets:string[]){
 const idx=toneIndex(a,targets);if(idx<0)return false;
 for(let i=0;i<a.length;i++)a[i]=noTone(a[i]);
 a[idx]=(a[idx].normalize('NFD')+t).normalize('NFC');return true;
}
function relocateTone(a:string[],targets:string[]){
 const t=a.map(toneOf).find(Boolean);if(t)putTone(a,t,targets);
}
function composeWord(word:string,targets:string[]){
 // Preserve already-entered Unicode and literal target prefixes (e.g. software, USB).
 // Each modifier changes only the current word, never a previous word.
 const a:string[]=[];
 for(const key of chars(word)){
  const k=key.toLowerCase(),last=a.length-1;
  const base=bare(a.join('')+key);
  if(!/^[a-z]$/.test(k)||targets.some(t=>bare(t).startsWith(base))){a.push(key);continue;}
  if(k==='d'&&last>=0&&bare(a[last])==='d'&&a[last].toLowerCase()!=='đ'){
   a[last]=a[last]===a[last].toUpperCase()?'Đ':'đ';continue;
  }
  if(['a','e','o'].includes(k)&&last>=0&&bare(a[last])===k&&!shapeOf(a[last])){
   a[last]=withShape(a[last],'\u0302');relocateTone(a,targets);continue;
  }
  if(k==='w'){
   const i=a.map((c,j)=>/[aou]/.test(bare(c))&&!shapeOf(c)?j:-1).filter(j=>j>=0).pop();
   if(i!==undefined){
    // A single w after uo can create ươ; explicit uw/ow also work.
    if(bare(a[i])==='o'&&i>0&&bare(a[i-1])==='u'&&!shapeOf(a[i-1]))a[i-1]=withShape(a[i-1],'\u031b');
    a[i]=withShape(a[i],bare(a[i])==='a'?'\u0306':'\u031b');relocateTone(a,targets);continue;
   }
  }
  if(tones[k]&&a.some(vowel)){
   const existing=a.map(toneOf).find(Boolean);
   if(existing===tones[k]){for(let i=0;i<a.length;i++)a[i]=noTone(a[i]);a.push(key);continue;}
   if(putTone(a,tones[k],targets))continue;
  }
  if(k==='z'&&a.some(c=>toneOf(c)||shapeOf(c)||c.toLowerCase()==='đ')){
   for(let i=0;i<a.length;i++){const c=a[i];a[i]=c==='Đ'?'D':c==='đ'?'d':Array.from(c.normalize('NFD')).filter(m=>!toneMarks.has(m)&&!shapeMarks.has(m)).join('').normalize('NFC');}continue;
  }
  a.push(key);
  // For tones typed before the final consonant, use the final vowel nucleus.
  if(a.some(c=>toneOf(c))&&targets.some(t=>bare(t).startsWith(bare(a.join('')))))relocateTone(a,targets);
 }
 return a.join('').normalize('NFC');
}
export function n2LiveTelex(value:string,kind:'jp'|'vi',targets:string[]=[]):string{
 if(kind==='jp')return value.normalize('NFC');
 const lists=targets.map(wordList);let n=0;
 return value.normalize('NFC').replace(/[\p{L}\p{N}]+/gu,w=>{const expected=lists.flatMap(a=>a[n]?[a[n]]:[]);n++;return composeWord(w,expected);}).normalize('NFC');
}
