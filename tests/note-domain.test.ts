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
