export type NoteNode={id:string,x:number,y:number,w:number,kind:string,text:string,color:string,font:string,size:number,bold:boolean,locked?:boolean};
export type NoteLink={id:string,from:string,to:string,color?:string,a?:string,b?:string};
export type NoteFolder={id:string,name:string,parent?:string|null};
export type NotePage={paper:string,nodes:NoteNode[],links:NoteLink[]};
// Legacy note fields are page 1, so existing saved notes remain valid.
export type NoteDoc=NotePage&{id:string,name:string,folder?:string|null,extraPages?:NotePage[],editorMode?:'canvas'|'text',plainText?:string,plainColor?:string,plainRuns?:{start:number,end:number,color:string}[]};
export type NotePayload={folders:NoteFolder[],notes:NoteDoc[],active:string|null};
export type NoteCache={payload:NotePayload,base:string|null,dirty:boolean,write:string|null};
export const blankNotes=():NotePayload=>({folders:[],notes:[],active:null});
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const str=(v:unknown,n=100)=>typeof v==='string'&&v.length<=n;
const id=(v:unknown)=>str(v,100)&&!!v&&/^[A-Za-z0-9_-]+$/.test(v as string);
const ref=(v:unknown)=>v==null||id(v);
const num=(v:unknown,min:number,max:number)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const color=(v:unknown)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
export function validNotes(v:unknown):v is NotePayload{
 if(!obj(v)||!Array.isArray(v.folders)||!Array.isArray(v.notes)||!ref(v.active))return false;
 if(new TextEncoder().encode(JSON.stringify(v)).length>3_000_000)return false;
 const folderIds=new Set<string>(),noteIds=new Set<string>();
 for(const f of v.folders){if(!obj(f)||!id(f.id)||!str(f.name,80)||!ref(f.parent)||folderIds.has(f.id as string))return false;folderIds.add(f.id as string);}
 for(const f of v.folders){const seen=new Set([f.id]);let p=f.parent;while(p!=null){if(!folderIds.has(p)||seen.has(p))return false;seen.add(p);p=v.folders.find(x=>x.id===p)?.parent;}}
 for(const n of v.notes){if(!obj(n)||!id(n.id)||!str(n.name,80)||!ref(n.folder)||(n.folder!=null&&!folderIds.has(n.folder as string))||noteIds.has(n.id as string)||!['blank','grid','lined','dots'].includes(n.paper as string)||!Array.isArray(n.nodes)||!Array.isArray(n.links))return false;noteIds.add(n.id as string);
  if((n.editorMode!==undefined&&!['canvas','text'].includes(n.editorMode as string))||(n.plainText!==undefined&&!str(n.plainText,100000))||(n.plainColor!==undefined&&!color(n.plainColor)))return false;
  if(n.plainRuns!==undefined){if(!Array.isArray(n.plainRuns)||n.plainRuns.length>10000)return false;let end=0;for(const r of n.plainRuns){if(!obj(r)||!Number.isSafeInteger(r.start)||!Number.isSafeInteger(r.end)||(r.start as number)<end||(r.end as number)<=(r.start as number)||(r.end as number)>((n.plainText as string|undefined)?.length??0)||!color(r.color))return false;end=r.end as number;}}
  if(n.extraPages!==undefined&&(!Array.isArray(n.extraPages)||n.extraPages.length>199))return false;
  for(const p of [n,...(n.extraPages??[])]){if(!obj(p)||!['blank','grid','lined','dots'].includes(p.paper as string)||!Array.isArray(p.nodes)||!Array.isArray(p.links))return false;
  const nodes=new Set<string>(),links=new Set<string>();for(const b of p.nodes){if(!obj(b)||!id(b.id)||nodes.has(b.id as string)||!num(b.x,-100000,100000)||!num(b.y,-100000,100000)||!num(b.w,1,10000)||!num(b.size,1,300)||!str(b.text,100000)||!color(b.color)||!['concept','example','warning','formula','question','text'].includes(b.kind as string)||!['notebook','system','mono'].includes(b.font as string)||typeof b.bold!=='boolean'||(b.locked!==undefined&&typeof b.locked!=='boolean'))return false;nodes.add(b.id as string);}
  for(const l of p.links){if(!obj(l)||!id(l.id)||links.has(l.id as string)||!nodes.has(l.from as string)||!nodes.has(l.to as string)||(l.color!==undefined&&!color(l.color)))return false;links.add(l.id as string);}
  }
 }
 return true;
}
export function noteAck(current:NoteCache,write:string):NoteCache{return {...current,base:write,dirty:current.write!==write};}
export const noteKey=(account:string)=>'notes-v1:'+account;
export const sameNotes=(a:NotePayload,b:NotePayload)=>JSON.stringify([a.folders,a.notes])===JSON.stringify([b.folders,b.notes]);
