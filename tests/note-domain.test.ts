import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
import {test} from 'node:test';import assert from 'node:assert/strict';
import {blankNotes,validNotes,noteKey,noteAck,sameNotes} from '../apps/web/src/note-domain.ts';
test('private notes allow empty workspace, nested folders, and actual note content',()=>{const p=blankNotes();assert.ok(validNotes(p));p.folders.push({id:'f1',name:'Marketing'},{id:'f2',name:'Chương 1',parent:'f1'});p.notes.push({id:'n1',name:'Note',folder:'f2',paper:'blank',nodes:[{id:'a',x:24,y:24,w:225,kind:'text',text:'Xin chào',color:'#38bdf8',font:'notebook',size:20,bold:false}],links:[]});assert.ok(validNotes(p));p.folders[0].parent='f2';assert.equal(validNotes(p),false);});
test('acknowledgment cannot drop newer local edits and account keys are distinct',()=>{const current={payload:blankNotes(),base:'previous',dirty:true,write:'second'};assert.deepEqual(noteAck(current,'first'),{...current,base:'first',dirty:true});assert.equal(noteAck(current,'second').dirty,false);assert.notEqual(noteKey('a'),noteKey('b'));assert.ok(sameNotes({...blankNotes(),active:'n1'},blankNotes()));});

test('notes accept legacy first page and independent additional pages, reject cross-page links',()=>{const p=blankNotes(),node={id:'a',x:24,y:24,w:120,kind:'text',text:'Trang 1',color:'#38bdf8',font:'notebook',size:20,bold:false};p.notes.push({id:'n1',name:'Vở',paper:'blank',nodes:[node],links:[],extraPages:[{paper:'blank',nodes:[{...node,id:'b',text:'Trang 2'}],links:[]}]});assert.ok(validNotes(p));const pages=p.notes[0].extraPages!;pages[0].links.push({id:'link',from:'a',to:'b'});assert.equal(validNotes(p),false);pages[0].links=[];pages[0].paper='invalid';assert.equal(validNotes(p),false);pages[0].paper='grid';assert.ok(validNotes(p));assert.equal(sameNotes(p,{...p,notes:[{...p.notes[0],extraPages:[]}]}),false);});

test('note dialog uses sandbox-safe click and cancel, above the library',()=>{
 const html=readFileSync(new URL('../apps/web/src/note-canvas.html',import.meta.url),'utf8');
 assert.match(html,/<button class="primary" type="button" id="dialogConfirm">/);
 assert.match(html,/\.dialog-back\{[^}]*z-index:100/);
 const start=html.indexOf('function closeNoteDialog('),end=html.indexOf('function withContext(',start);
 assert.ok(start>=0&&end>start);
 const classes=new Set<string>();let focused='',called=0;let field:{tagName:string,value:string,focus:()=>void}|null=null;
 const els:Record<string,any>={dialogBack:{classList:{add:(v:string)=>classes.add(v),remove:(v:string)=>classes.delete(v),contains:(v:string)=>classes.has(v)}},dialogConfirm:{},dialog:{},dialogTitle:{},dialogField:{querySelector:()=>field},dialogCancel:{focus:()=>{focused='cancel'}}};
 const {dialog,closeNoteDialog}=runInNewContext(html.slice(start,end)+';({dialog,closeNoteDialog})',{$:(id:string)=>els[id],requestAnimationFrame:(f:()=>void)=>f()});
 dialog('Delete','<small>Confirm</small>',()=>called++);assert.equal(focused,'cancel');assert.equal(called,0);
 const click=els.dialogConfirm.onclick;click();click();assert.equal(called,1);assert.equal(classes.has('show'),false);
 dialog('Delete','',()=>called++);closeNoteDialog();assert.equal(els.dialogConfirm.onclick,null);assert.equal(called,1);
 field={tagName:'INPUT',value:' ',focus:()=>{focused='input'}};dialog('Rename','',()=>called++);els.dialogConfirm.onclick();assert.equal(called,1);assert.equal(classes.has('show'),true);
 field.value='Valid';els.dialogConfirm.onclick();assert.equal(called,2);
});

test('Notepad mode is optional and validates plain text without changing canvas data',()=>{
 const legacy={id:'n1',name:'Ngày 1',paper:'blank',nodes:[],links:[]};
 const payload={folders:[],notes:[{...legacy,editorMode:'text',plainText:'Tiếng Việt\n漢字 <script>literal</script>'}],active:'n1'};
 assert.ok(validNotes({folders:[],notes:[legacy],active:'n1'}));assert.ok(validNotes(payload));
 for(const editorMode of ['rich','',false,1])assert.equal(validNotes({...payload,notes:[{...legacy,editorMode}]}),false);
 for(const plainText of [5,{},[],null,'x'.repeat(100001)])assert.equal(validNotes({...payload,notes:[{...legacy,plainText}]}),false);
 assert.ok(validNotes({...payload,notes:[{...legacy,editorMode:'canvas',plainText:'x'.repeat(100000)}]}));
 assert.equal(sameNotes(payload,{...payload,notes:[{...payload.notes[0],plainText:'Nội dung mới'}]}),false);
 assert.equal(sameNotes(payload,{...payload,notes:[{...payload.notes[0],editorMode:'canvas'}]}),false);
});

test('undo of a canvas snapshot cannot erase newer plain text or the selected editor mode',()=>{
 const html=readFileSync(new URL('../apps/web/src/note-canvas.html',import.meta.url),'utf8'),start=html.indexOf('function page(){'),end=html.indexOf('function preparePageChange(');
 const code=html.slice(start,end);
 const result=runInNewContext(`let note={id:'n',paper:'blank',nodes:[{id:'a',text:'Original'}],links:[],plainText:'Old',editorMode:'canvas'},pageIndex=0;const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));${code};const before=snap();note.nodes=[];note.plainText='New text written later';note.editorMode='text';restorePageSnapshot(before);({text:note.plainText,mode:note.editorMode,node:note.nodes[0].text});`);
 assert.deepEqual(JSON.parse(JSON.stringify(result)),{text:'New text written later',mode:'text',node:'Original'});
});

test('out-of-order save status cannot claim the latest keystroke is durable',()=>{
 const html=readFileSync(new URL('../apps/web/src/note-canvas.html',import.meta.url),'utf8'),source=html.split('\n').find(l=>l.startsWith('function applyNoteStatus(m)'))!;
 assert.ok(source);const elements:Record<string,any>={saveStatus:{textContent:'Đang lưu…'},libraryStatus:{textContent:'Đang lưu…'}};
 const apply=runInNewContext('let saveSequence=3;'+source+';applyNoteStatus',{$:(id:string)=>elements[id]});
 apply({saveId:2,status:'Đã lưu cục bộ'});assert.equal(elements.saveStatus.textContent,'Đang lưu…');
 apply({saveId:3,status:'Đã lưu cục bộ'});assert.equal(elements.saveStatus.textContent,'Đã lưu cục bộ');
 apply({saveId:1,status:'Đã đồng bộ'});assert.equal(elements.saveStatus.textContent,'Đã lưu cục bộ');
 apply({saveId:1,status:'Không lưu được',failed:true});assert.equal(elements.saveStatus.textContent,'Không lưu được');
});

test('Notepad font colors are optional, safe hex values and count as a saved note change',()=>{
 const note={id:'n1',name:'Note',paper:'blank',nodes:[],links:[],editorMode:'text',plainText:'Ghi chú'};
 const payload={folders:[],notes:[note],active:'n1'};
 assert.ok(validNotes(payload));for(const plainColor of ['#f5f5f7','#38bdf8','#A78BFA','#000000'])assert.ok(validNotes({...payload,notes:[{...note,plainColor}]}));
 for(const plainColor of ['red','#fff','#ffffff00','var(--x)','url(https://example.com)',null,4,{}])assert.equal(validNotes({...payload,notes:[{...note,plainColor}]}),false);
 const colored={...payload,notes:[{...note,plainColor:'#a78bfa'}]};assert.equal(sameNotes(payload,colored),false);assert.equal(sameNotes(colored,{...colored,notes:[{...colored.notes[0],plainColor:'#38bdf8'}]}),false);
 assert.ok(validNotes({...colored,notes:[{...colored.notes[0],editorMode:'canvas'}]}));
});

test('selected text color ranges validate ordered offsets, safe colors and legacy notes',()=>{
 const note={id:'n1',name:'Note',paper:'blank',nodes:[],links:[],plainText:'A😀B\nTiếng Việt',plainColor:'#a78bfa'};
 const valid=(plainRuns:unknown)=>validNotes({folders:[],notes:[{...note,plainRuns}],active:'n1'});
 assert.ok(valid(undefined));assert.ok(valid([]));assert.ok(valid([{start:1,end:3,color:'#38bdf8'},{start:4,end:8,color:'#fbbf24'}]));
 for(const ranges of [null,{},[{start:-1,end:2,color:'#38bdf8'}],[{start:0,end:0,color:'#38bdf8'}],[{start:0.5,end:2,color:'#38bdf8'}],[{start:0,end:100,color:'#38bdf8'}],[{start:0,end:2,color:'red'}],[{start:3,end:5,color:'#38bdf8'},{start:1,end:2,color:'#fbbf24'}],[{start:0,end:3,color:'#38bdf8'},{start:2,end:5,color:'#fbbf24'}]])assert.equal(valid(ranges),false);
 assert.equal(validNotes({folders:[],notes:[{...note,plainText:undefined,plainRuns:[{start:0,end:1,color:'#38bdf8'}]}],active:'n1'}),false);
 const html=readFileSync(new URL('../apps/web/src/note-canvas.html',import.meta.url),'utf8'),ink=html.split('\n').find(line=>line.startsWith('function plainInk()'))!;
 assert.equal(runInNewContext(ink+';plainInk()', {note:{plainColor:'#a78bfa'}}),'#f5f5f7');
});

const plainHelpers=()=>{const html=readFileSync(new URL('../apps/web/src/note-canvas.html',import.meta.url),'utf8');return runInNewContext(html.slice(html.indexOf('function mergePlainRuns('),html.indexOf('let plainDocument='))+';({paintPlainRuns,splicePlainRuns,plainEditRange})')};
const plainJSON=(value:unknown)=>JSON.parse(JSON.stringify(value));
test('coloring a selection splits/overwrites only that range and merges adjacent colors',()=>{
 const {paintPlainRuns}=plainHelpers();let runs=paintPlainRuns([],2,8,'#a78bfa');runs=paintPlainRuns(runs,4,6,'#38bdf8');
 assert.deepEqual(plainJSON(runs),[{start:2,end:4,color:'#a78bfa'},{start:4,end:6,color:'#38bdf8'},{start:6,end:8,color:'#a78bfa'}]);
 assert.deepEqual(plainJSON(paintPlainRuns(runs,4,6,'#a78bfa')),[{start:2,end:8,color:'#a78bfa'}]);
});

test('text edits keep colors on surviving characters, including replacement and emoji offsets',()=>{
 const {splicePlainRuns,plainEditRange}=plainHelpers(),base='#f5f5f7',runs=[{start:1,end:3,color:'#38bdf8'},{start:4,end:6,color:'#a78bfa'}];
 assert.deepEqual(plainJSON(splicePlainRuns(runs,0,0,2,base)),[{start:3,end:5,color:'#38bdf8'},{start:6,end:8,color:'#a78bfa'}]);
 assert.deepEqual(plainJSON(splicePlainRuns(runs,2,5,1,base)),[{start:1,end:3,color:'#38bdf8'},{start:3,end:4,color:'#a78bfa'}]);
 assert.deepEqual(plainJSON(plainEditRange('aaaa','aaa',{start:1,end:2})),{start:1,end:2,length:0});
 assert.deepEqual(plainJSON(plainEditRange('A😀B','AX😀B',null)),{start:1,end:1,length:1});
});

test('selected colors survive repeated insertions and deletions without overlapping ranges',()=>{
 const {splicePlainRuns,paintPlainRuns}=plainHelpers(),base='#f5f5f7',palette=['#38bdf8','#a78bfa','#fbbf24'];let chars=Array(40).fill(base),runs:any[]=[],seed=291;
 const random=(n:number)=>{seed=(seed*1664525+1013904223)>>>0;return seed%n};
 for(let i=0;i<400;i++){
  const start=random(chars.length+1),end=start+random(chars.length-start+1);
  if(i%3===0&&start<end){const color=palette[random(palette.length)];runs=paintPlainRuns(runs,start,end,color);chars.fill(color,start,end)}
  else{const length=random(5),at=start===end?Math.max(0,start-1):start,ink=chars[at]||base;runs=splicePlainRuns(runs,start,end,length,base);chars.splice(start,end-start,...Array(length).fill(ink))}
  const actual=Array(chars.length).fill(base);let previous=0;for(const r of runs){assert.ok(r.start>=previous&&r.end>r.start&&r.end<=chars.length);actual.fill(r.color,r.start,r.end);previous=r.end}assert.deepEqual(actual,chars);
 }
});
