// Conservative math recognition for existing NFC Vietnamese CO3117 material.
// Offsets are Unicode code points, identical to the typing engine.
export type MathNode={tag:string;value?:string;children?:MathNode[]};
export type MathSpan={start:number;end:number;raw:string;node:MathNode};
const n=(tag:string,...children:MathNode[]):MathNode=>({tag,children});
const atom=(tag:string,value:string):MathNode=>({tag,value});
const row=(...items:MathNode[])=>n('mrow',...items);
const op=(v:string)=>atom('mo',({'*':'·','-':'−','>=':'≥','<=':'≤','!=':'≠'} as Record<string,string>)[v]??v);
const greek:Record<string,string>={lambda:'λ',Lambda:'Λ',mu:'μ',gamma:'γ',xi:'ξ',phi:'φ',sigma:'σ',Sigma:'Σ',theta:'θ',alpha:'α',beta:'β',delta:'δ',epsilon:'ε',rho:'ρ',pi:'π',psi:'ψ'};
const functions=new Set(['norm','abs','sqrt','min','max','sum','product','det','trace','rank','Var','Cov','diag','atan2','ln','exp','argmax','sign','floor','score']);
const words=new Set(['mean','variance','SSE','PC','Dual','Primal']);
const names=/^(?:[A-Za-z](?:_[A-Za-z0-9]+|[0-9]+)?|(?:lambda|Lambda|mu|gamma|xi|phi|sigma|Sigma|theta|alpha|beta|delta|epsilon|rho|pi|psi|sum|product|PC|norm|Var|Cov)(?:_[A-Za-z0-9]+|[0-9]+)?|U_svd,M|L\*|x̂|[λΛμγξφσΣθαβδερπψ])$/u;
const lex=(text:string)=>Array.from(text.matchAll(/U_svd,M|L\*(?=[=\s;,.)?!]|$)|\d+(?:\.\d+)?|[\p{L}][\p{L}0-9_̂]*|>=|<=|!=|[+\-*/^=<>≤≥≈≠×·()[\],%|²]|[^\s]|\s+/gu),m=>({v:m[0],at:m.index!,end:m.index!+m[0].length}));
const isNumber=(v:string)=>/^\d+(?:\.\d+)?$/.test(v);
const namedSymbols=/^(?:E_AV|E_COM|E_emp|E_model|y_COM|P_0|w_moi|w_n_moi|w_n_chuan|a_ij_moi|b_i_moi|pi_i_moi|Pa|high|low|NUMBER|TEXT)$/;
const isName=(v:string)=>names.test(v)||functions.has(v)||words.has(v)||namedSymbols.test(v);
const isMathToken=(v:string)=>isNumber(v)||isName(v)||/^(?:>=|<=|!=|[+\-*/^=<>≤≥≈≠×·()[\],%|²])$/.test(v);
const canStart=(v:string)=>isNumber(v)||isName(v)||['(','[','|','+','-'].includes(v);
function symbol(v:string):MathNode{
 if(v==='L*')return n('msup',atom('mi','L'),op('∗'));
 if(v==='x̂')return n('mover',atom('mi','x'),op('^'));
 if(v==='U_svd,M')return n('msub',atom('mi','U'),atom('mtext','svd,M'));
 const match=v.match(/^(.+?)(?:_([A-Za-z0-9]+)|([0-9]+))$/);
 if(match){const base=match[1],sub=match[2]??match[3];if(sub==='hat')return n('mover',symbol(base),op('^'));return n('msub',symbol(base),/^\d+$/.test(sub)?atom('mn',sub):atom('mi',sub));}
 if(v==='sum')return op('∑');if(v==='product')return op('∏');
 if(functions.has(v)||words.has(v))return atom('mtext',v);
 return atom('mi',greek[v]??v);
}
function call(name:string,arg:MathNode){
 if(name==='sqrt')return n('msqrt',arg);
 if(name==='norm')return row(op('‖'),arg,op('‖'));
 if(name==='abs')return row(op('|'),arg,op('|'));
 return row(symbol(name),op('('),arg,op(')'));
}
export function parseStudyFormula(raw:string):MathNode|null{
 const tokens=lex(raw).map(t=>t.v).filter(v=>!/^\s+$/.test(v));
 if(!tokens.length||tokens.length>160||tokens.some(v=>!isMathToken(v)))return null;
 let i=0;const peek=()=>tokens[i]??'',take=()=>tokens[i++]??'';
 function need(v:string){if(take()!==v)throw Error('delimiter');}
 const isStop=(v:string,stop:string)=>!v||v===stop||v===','||v===')'||v===']';
 function list(stop:string):MathNode[]{const out=[expr(0,stop)];while(peek()===','){take();out.push(expr(0,stop));}return out;}
 function joined(items:MathNode[]){return row(...items.flatMap((x,j)=>j?[op(','),x]:[x]));}
 function primary(stop:string):MathNode{
  const v=take();let node:MathNode;
  if(v==='+'||v==='-'){if(isStop(peek(),stop))return op(v);return row(op(v),expr(4,stop));}
  if(v==='('){const values=list(')');need(')');return row(op('('),joined(values),op(')'));}
  if(v==='['){
   if(peek()==='['){const matrix:MathNode[][]=[];do{need('[');const cells=list(']');need(']');matrix.push(cells);if(peek()!==',')break;take();}while(peek()==='[');
    need(']');if(!matrix.length||matrix.some(r=>r.length!==matrix[0].length))throw Error('matrix');
    return row(op('['),n('mtable',...matrix.map(r=>n('mtr',...r.map(c=>n('mtd',c))))),op(']'));
   }
   const values=list(']');need(']');return row(op('['),joined(values),op(']'));
  }
  if(v==='|'){const x=expr(0,'|');need('|');return row(op('|'),x,op('|'));}
  if(isNumber(v))node=atom('mn',v);
  else if(isName(v)){node=symbol(v);if(peek()==='('){take();const values=list(')');need(')');node=call(v,joined(values));}}
  else throw Error('atom');
  return node;
 }
 function expr(min:number,stop:string):MathNode{
  let left=primary(stop);
  while(!isStop(peek(),stop)){
   const v=peek();
   if(v==='²'||v==='%'){if(min>5)break;take();left=v==='²'?n('msup',left,atom('mn','2')):row(left,op('%'));continue;}
   const implicit=canStart(v)&&v!=='+'&&v!=='-'&&v!=='|';
   const prec=['=','>','<','>=','<=','≤','≥','≈','≠','!=','|'].includes(v)?1:v==='+'||v==='-'?2:['*','/','×','·'].includes(v)||implicit?3:v==='^'?5:0;
   if(!prec||prec<min)break;
   if(!implicit)take();
   const right=expr(prec+(v==='^'?0:1),stop);
   if(v==='/')left=n('mfrac',left,right);
   else if(v==='^')left=n('msup',left,right);
   else left=implicit?row(left,right):row(left,op(v),right);
  }
  return left;
 }
 try{const values=list('');return i===tokens.length?joined(values):null;}catch{return null;}
}
const signal=(raw:string)=>/[=<>≤≥≈≠^*/×·²|]/u.test(raw)||/^[+-]\d/.test(raw)||/\b(?:norm|abs|sqrt|min|max|sum|product|det|trace|rank|Var|Cov|diag|phi|K|y)\s*\(/.test(raw)||/^\(.+,.+\)$/.test(raw)||/^(?:lambda|Lambda|mu|gamma|xi|phi|sigma|Sigma|theta|alpha|beta|delta|epsilon|rho|pi|psi)(?:_[A-Za-z0-9]+|[0-9]+)?$/.test(raw)||/^[A-Za-z](?:_[A-Za-z0-9]+|[0-9]+)$/.test(raw)||/^PC[0-9]+$/.test(raw);
export function studyMathSpans(text:string):MathSpan[]{
 const source=text.normalize('NFC'),tokens=lex(source),out:MathSpan[]=[];
 const add=(a:number,b:number,node:MathNode)=>out.push({start:Array.from(source.slice(0,a)).length,end:Array.from(source.slice(0,b)).length,raw:source.slice(a,b),node});
 for(let i=0;i<tokens.length;){
  if(!canStart(tokens[i].v)){i++;continue;}
  // Preserve the literal Vietnamese qualifier used in the provided retained-variance equation.
  const retained='R=sum(lambda giữ)/sum(lambda)';
  if(source.startsWith(retained,tokens[i].at)){
   const a=tokens[i].at,b=a+retained.length;add(a,b,row(atom('mi','R'),op('='),n('mfrac',row(op('∑'),op('('),atom('mi','λ'),atom('mtext',' giữ'),op(')')),row(op('∑'),op('('),atom('mi','λ'),op(')')))));
   while(i<tokens.length&&tokens[i].at<b)i++;continue;
  }
  let end=i+1;while(end<tokens.length&&end-i<160&&(isMathToken(tokens[end].v)||/^\s+$/.test(tokens[end].v)))end++;
  let found=false;
  for(let j=end;j>i;j--){
   const tail=tokens[j-1];if(/^\s+$/.test(tail.v)||tail.v===',')continue;
   const a=tokens[i].at,b=tail.end,raw=source.slice(a,b);
   if(!signal(raw))continue;
   const node=parseStudyFormula(raw);
   if(node){add(a,b,node);i=j;found=true;break;}
  }
  if(!found)i++;
 }
 return out;
}
export function completeStudyFormula(raw:string,target:string,spans:MathSpan[]){
 const a=Array.from(raw.normalize('NFC')),b=Array.from(target.normalize('NFC'));
 if(a.length>=b.length||a.some((v,i)=>v!==b[i]))return null;
 const span=spans.find(s=>s.start<=a.length&&a.length<s.end);if(!span)return null;
 let end=span.end;while(end<b.length&&/\s/u.test(b[end]))end++;
 return {text:b.slice(0,end).join(''),added:end-a.length};
}
