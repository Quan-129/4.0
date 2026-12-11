/** A bounded math parser: user input is never executed as JavaScript. */
type Node = {kind:'number'; value:number} | {kind:'x'} | {kind:'unary'; sign:number; child:Node} | {kind:'binary'; op:string; left:Node; right:Node};
type Token = {text:string; number?:number};
type Polynomial = number[];
type Fraction = {num:Polynomial; den:Polynomial};
export type Calculation = {kind:'value'; value:number; text:string} | {kind:'roots'; roots:number[]; text:string} | {kind:'identity'|'none'; text:string};
const fail=(message:string):never=>{throw new Error(message);};
function finite(n:number){if(!Number.isFinite(n))fail('Số quá lớn hoặc phép tính không xác định.');return n;}
export function formatCalculation(n:number){return String(Number((Object.is(n,-0)?0:n).toPrecision(12)));}
function parse(source:string):Node{
 const tokens:Token[]=[];let i=0,depth=0;
 while(i<source.length){const c=source[i];if(/\s/.test(c)){i++;continue;}const number=source.slice(i).match(/^(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?/i);if(number){tokens.push({text:number[0],number:finite(Number(number[0].replace(',','.')))});i+=number[0].length;}
 else if('+-*/^()x'.includes(c)){tokens.push({text:c});i++;}else fail('Chỉ nhập số, x, dấu + − * / ^ và ngoặc ( ).');}
 if(!tokens.length)fail('Nhập một biểu thức trước nhé.');if(tokens.length>256)fail('Biểu thức quá dài. Hãy tách thành phép tính nhỏ hơn.');
 let at=0;const peek=()=>tokens[at]?.text;
 function primary():Node{const t=tokens[at++];if(!t)fail('Biểu thức còn thiếu số hoặc x.');if(t.number!==undefined)return {kind:'number',value:t.number};if(t.text==='x')return {kind:'x'};if(t.text==='('){if(++depth>24)fail('Có quá nhiều lớp ngoặc.');const n=sum();if(peek()!==')')fail('Thiếu dấu đóng ngoặc ).');at++;depth--;return n;}return fail('Kiểm tra lại số, dấu phép tính và ngoặc.');}
 function power():Node{const left=primary();if(peek()==='^'){at++;return {kind:'binary',op:'^',left,right:unary()};}return left;}
 function unary():Node{if(peek()==='+'||peek()==='-'){const sign=peek()==='-'?-1:1;at++;return {kind:'unary',sign,child:unary()};}return power();}
 function product():Node{let left=unary();while(true){let op=peek();if(op==='*'||op==='/'){at++;}else if(op==='x'||op==='('||(tokens[at]?.number!==undefined&&tokens[at-1]?.text===')')){op='*';}else break;left={kind:'binary',op,left,right:unary()};}return left;}
 function sum():Node{let left=product();while(peek()==='+'||peek()==='-'){const op=tokens[at++].text;left={kind:'binary',op,left,right:product()};}return left;}
 const tree=sum();if(at!==tokens.length)fail(peek()===')'?'Thừa dấu đóng ngoặc ).':'Thiếu dấu phép tính giữa các số.');return tree;
}
function evaluate(n:Node,x?:number):number{
 if(n.kind==='number')return n.value;if(n.kind==='x')return x??fail('Thêm dấu = để tìm x, ví dụ 2*x + 3 = 7.');if(n.kind==='unary')return finite(n.sign*evaluate(n.child,x));
 const a=evaluate(n.left,x),b=evaluate(n.right,x);if(n.op==='+')return finite(a+b);if(n.op==='-')return finite(a-b);if(n.op==='*')return finite(a*b);if(n.op==='/'){if(b===0)fail('Không thể chia cho 0.');return finite(a/b);}if(Math.abs(b)>1000)fail('Số mũ quá lớn.');return finite(a**b);
}
function trim(p:Polynomial){p.forEach(finite);while(p.length>1&&p.at(-1)===0)p.pop();return p;}
function add(a:Polynomial,b:Polynomial,sign=1){return trim(Array.from({length:Math.max(a.length,b.length)},(_,i)=>(a[i]??0)+sign*(b[i]??0)));}
function multiply(a:Polynomial,b:Polynomial){if(a.length+b.length>18)fail('Phương trình quá phức tạp. Hỗ trợ phương trình bậc nhất và bậc hai.');const p=Array(a.length+b.length-1).fill(0);a.forEach((x,i)=>b.forEach((y,j)=>p[i+j]+=x*y));return trim(p);}
const zero=(p:Polynomial)=>p.every(x=>x===0);
function symbolic(n:Node):Fraction{
 if(n.kind==='number')return {num:[n.value],den:[1]};if(n.kind==='x')return {num:[0,1],den:[1]};if(n.kind==='unary'){const a=symbolic(n.child);return {...a,num:a.num.map(x=>x*n.sign)};}
 const a=symbolic(n.left),b=symbolic(n.right);
 if(n.op==='+'||n.op==='-')return {num:add(multiply(a.num,b.den),multiply(b.num,a.den),n.op==='+'?1:-1),den:multiply(a.den,b.den)};
 if(n.op==='*')return {num:multiply(a.num,b.num),den:multiply(a.den,b.den)};
 if(n.op==='/'){if(zero(b.num))fail('Không thể chia cho 0.');return {num:multiply(a.num,b.den),den:multiply(a.den,b.num)};}
 if(b.num.length!==1||b.den.length!==1)fail('Số mũ có x chưa được hỗ trợ.');const exp=b.num[0]/b.den[0];if(!Number.isInteger(exp)||Math.abs(exp)>8)fail('Khi tìm x, dùng số mũ nguyên từ −8 đến 8.');if(exp<0&&zero(a.num))fail('Không thể chia cho 0.');let r:Fraction={num:[1],den:[1]};for(let i=0;i<Math.abs(exp);i++)r={num:multiply(r.num,exp<0?a.den:a.num),den:multiply(r.den,exp<0?a.num:a.den)};return r;
}
export function calculate(input:string):Calculation{
 if(input.length>512)fail('Biểu thức quá dài. Hãy tách thành phép tính nhỏ hơn.');const source=input.trim().toLowerCase().replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/[−–]/g,'-');
 const sides=source.split('=');if(sides.length>2)fail('Phương trình chỉ cần một dấu =.');
 if(sides.length===1){const value=evaluate(parse(source));return {kind:'value',value,text:formatCalculation(value)};}
 if(!sides[0].trim()||!sides[1].trim())fail('Nhập đủ hai vế của phương trình.');if(!source.includes('x'))fail('Thêm x vào phương trình, hoặc bỏ dấu = để tính giá trị.');
 const left=parse(sides[0]),right=parse(sides[1]),a=symbolic(left),b=symbolic(right),p=add(multiply(a.num,b.den),multiply(b.num,a.den),-1);
 if(zero(p))return {kind:'identity',text:'Vô số nghiệm (với biểu thức xác định)'};
 if(p.length===1)return {kind:'none',text:'Vô nghiệm'};
 if(p.length>3)fail('Hỗ trợ phương trình bậc nhất và bậc hai. Hãy rút gọn rồi thử lại.');
 let candidates:number[];
 if(p.length===2)candidates=[finite(-p[0]/p[1])];else{
  const [c,b,a]=p,scale=Math.max(Math.abs(a),Math.abs(b),Math.abs(c)),aa=a/scale,bb=b/scale,cc=c/scale;let d=finite(bb*bb-4*aa*cc);const roundoff=16*Number.EPSILON*(bb*bb+Math.abs(4*aa*cc));if(d<0&&d>=-roundoff)d=0;if(d<0)return {kind:'none',text:'Không có nghiệm thực'};const q=-.5*(bb+(bb<0?-1:1)*Math.sqrt(d));candidates=d===0?[finite(-bb/(2*aa))]:q===0?[0]:[finite(q/aa),finite(cc/q)];
 }
 const roots=candidates.filter(x=>{try{const l=evaluate(left,x),r=evaluate(right,x);return Math.abs(l-r)<=1e-9*Math.max(1,Math.abs(l),Math.abs(r));}catch{return false;}}).sort((x,y)=>x-y).filter((x,i,a)=>!i||x!==a[i-1]);
 if(!roots.length)return {kind:'none',text:'Không có nghiệm thỏa điều kiện xác định'};
 return {kind:'roots',roots,text:'x = '+roots.map(formatCalculation).join(' hoặc ')};
}
