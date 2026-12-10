import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
import {test} from 'node:test';import assert from 'node:assert/strict';
import {blankNotes,validNotes,noteKey,noteAck,sameNotes} from '../apps/web/src/note-domain.ts';
test('private notes allow empty workspace, nested folders, and actual note content',()=>{const p=blankNotes();assert.ok(validNotes(p));p.folders.push({id:'f1',name:'Marketing'},{id:'f2',name:'Chương 1',parent:'f1'});p.notes.push({id:'n1',name:'Note',folder:'f2',paper:'blank',nodes:[{id:'a',x:24,y:24,w:225,kind:'text',text:'Xin chào',color:'#38bdf8',font:'notebook',size:20,bold:false}],links:[]});assert.ok(validNotes(p));p.folders[0].parent='f2';assert.equal(validNotes(p),false);});
test('acknowledgment cannot drop newer local edits and account keys are distinct',()=>{const current={payload:blankNotes(),base:'previous',dirty:true,write:'second'};assert.deepEqual(noteAck(current,'first'),{...current,base:'first',dirty:true});assert.equal(noteAck(current,'second').dirty,false);assert.notEqual(noteKey('a'),noteKey('b'));assert.ok(sameNotes({...blankNotes(),active:'n1'},blankNotes()));});

test('notes accept legacy first page and independent additional pages, reject cross-page links',()=>{const p=blankNotes(),node={id:'a',x:24,y:24,w:120,kind:'text',text:'Trang 1',color:'#38bdf8',font:'notebook',size:20,bold:false};p.notes.push({id:'n1',name:'Vở',paper:'blank',nodes:[node],links:[],extraPages:[{paper:'blank',nodes:[{...node,id:'b',text:'Trang 2'}],links:[]}]});assert.ok(validNotes(p));const pages=p.notes[0].extraPages!;pages[0].links.push({id:'link',from:'a',to:'b'});assert.equal(validNotes(p),false);pages[0].links=[];pages[0].paper='invalid';assert.equal(validNotes(p),false);pages[0].paper='grid';assert.ok(validNotes(p));assert.equal(sameNotes(p,{...p,notes:[{...p.notes[0],extraPages:[]}]}),false);});

test('explorer order is optional for legacy workspaces, persists, and rejects invalid ranks',()=>{
 const p=blankNotes();p.folders.push({id:'f',name:'Folder',explorerOrder:1});p.notes.push({id:'n',name:'Note',paper:'blank',nodes:[],links:[],explorerOrder:0});
 assert.ok(validNotes(p));const copy=JSON.parse(JSON.stringify(p));assert.ok(sameNotes(p,copy));copy.notes[0].explorerOrder=2;assert.equal(sameNotes(p,copy),false);
 for(const bad of [-1,0.5,'1',null,Number.MAX_SAFE_INTEGER+1]){copy.notes[0].explorerOrder=bad;assert.equal(validNotes(copy),false);}
 delete copy.notes[0].explorerOrder;delete copy.folders[0].explorerOrder;assert.ok(validNotes(copy));
});

test('actual explorer helpers preserve mixed order across reload and isolate nested folders',()=>{
 const html=readFileSync(new URL('../apps/web/src/note-canvas.html',import.meta.url),'utf8');
 const start=html.indexOf('function explorerOrderEntries('),end=html.indexOf('function itemIndex(',start);assert.ok(start>=0&&end>start);
 const {explorerOrderEntries:entries,explorerMove:move}=runInNewContext(html.slice(start,end)+';({explorerOrderEntries,explorerMove})');
 const p={folders:[{id:'b',name:'B'},{id:'a',name:'A'},{id:'child',name:'Child',parent:'b'}],notes:[{id:'n2',name:'Ngày 2'},{id:'n1',name:'Ngày 1'}]};
 const list=entries(p,null);assert.equal(list.map((x:{obj:{id:string}})=>x.obj.id).join(','),'a,b,n1,n2');
 assert.equal(move(list,2,0),true);assert.equal(entries(JSON.parse(JSON.stringify(p)),null).map((x:{obj:{id:string}})=>x.obj.id).join(','),'n1,a,b,n2');
 assert.equal(entries(p,'b').length,1);assert.equal('explorerOrder' in p.folders[2],false);assert.equal(move(list,0,-1),false);assert.equal(move(list,0,0),false);
});
