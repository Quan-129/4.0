import type {A4Topic} from './co3117-a4-examples';
type Supplement={title:string,lines:string[]};
export type A4Page={image:string,jpeg:Uint8Array,topic:number,title:string};
const W=595.28,H=841.89,SCALE=2,M=40,BOTTOM=795;
const ink='#244a76',red='#9c3e3e',gray='#516477';
type Style={size:number,weight?:string,color?:string,indent?:number,after?:number};
const styles={heading:{size:21,weight:'bold',color:red,after:11},section:{size:13.5,weight:'bold',color:red,after:4},body:{size:12.5,after:5},step:{size:12.5,weight:'bold',after:3},line:{size:12.5,indent:12,after:3},note:{size:11.5,color:gray,after:4}} satisfies Record<string,Style>;
const font=(s:Style)=>((s.weight??'normal')+' '+s.size+'px Arial, "Noto Sans", sans-serif');
function wrap(ctx:CanvasRenderingContext2D,text:string,width:number){const lines:string[]=[];let line='';for(const word of text.normalize('NFC').split(/\s+/)){const next=line?line+' '+word:word;if(ctx.measureText(next).width<=width){line=next;continue;}if(line){lines.push(line);line='';}if(ctx.measureText(word).width<=width){line=word;continue;}for(const ch of Array.from(word)){if(line&&ctx.measureText(line+ch).width>width){lines.push(line);line='';}line+=ch;}}if(line)lines.push(line);return lines;}
export function makeA4Pages(topics:A4Topic[],supplements:Supplement[]=[]):A4Page[]{
 const pages:A4Page[]=[];let canvas:HTMLCanvasElement,ctx:CanvasRenderingContext2D,y=0,topic:A4Topic;
 function start(continued=false){canvas=document.createElement('canvas');canvas.width=Math.round(W*SCALE);canvas.height=Math.round(H*SCALE);const context=canvas.getContext('2d');if(!context)throw Error('Không thể tạo trang PDF');ctx=context;ctx.scale(SCALE,SCALE);ctx.fillStyle='#fffdf7';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#e7edf2';ctx.lineWidth=.35;ctx.beginPath();for(let x=0;x<W;x+=14.17){ctx.moveTo(x,0);ctx.lineTo(x,H);}for(let yy=0;yy<H;yy+=14.17){ctx.moveTo(0,yy);ctx.lineTo(W,yy);}ctx.stroke();ctx.strokeStyle='#d7a2a2';ctx.beginPath();ctx.moveTo(29,0);ctx.lineTo(29,H);ctx.stroke();ctx.textBaseline='alphabetic';ctx.font='10px Arial, sans-serif';ctx.fillStyle=gray;ctx.fillText('CO3117  •  Vở A4 mang thi  /  Chương '+topic.chapter,M,25);y=49;if(continued)write(String(topic.id).padStart(2,'0')+' · '+topic.title+' (tiếp)',styles.heading);}
 function finish(){ctx.fillStyle=gray;ctx.font='10px Arial, sans-serif';ctx.fillText('Mục tiêu 4.0  •  Bài mẫu luyện tập',M,819);ctx.textAlign='right';ctx.fillText(String(pages.length+1),W-M,819);ctx.textAlign='left';const image=canvas.toDataURL('image/jpeg',.94);const binary=atob(image.slice(image.indexOf(',')+1));const jpeg=Uint8Array.from(binary,c=>c.charCodeAt(0));pages.push({image,jpeg,topic:topic.id,title:topic.title});canvas.width=1;canvas.height=1;}
 function write(text:string,s:Style,keep=0){ctx.font=font(s);const x=M+(s.indent??0),height=s.size*1.36,lines=wrap(ctx,text,W-M-x);if(y+height*Math.min(lines.length,2)+(s.after??0)+keep>BOTTOM){finish();start(true);ctx.font=font(s);}for(const line of lines){if(y+height>BOTTOM){finish();start(true);ctx.font=font(s);}ctx.fillStyle=s.color??ink;ctx.fillText(line,x,y+s.size);y+=height;}y+=s.after??0;}
 for(const t of topics){topic=t;start();write(String(t.id).padStart(2,'0')+' · '+t.title,styles.heading);write('Nhận diện: '+t.recognize,styles.body);write('Công thức và sườn giải',styles.section,24);for(const l of t.formulas)write(l,styles.body);
 for(const e of t.examples){y+=5;write(e.title,styles.section,28);write('Đề: '+e.question,styles.body);for(const s of e.steps){write(s.title,styles.step,18);for(const l of s.lines)write(l,styles.line);}write('Kết luận: '+e.result,{...styles.body,weight:'bold',color:'#285e43'});}
 write('Lưu ý khi thi',styles.section,20);for(const l of t.checks)write('• '+l,styles.body);
 if(t.id===1&&supplements.length){write('Công thức bổ sung',styles.section,22);for(const s of supplements){write(s.title,styles.step,18);for(const l of s.lines)write(l,styles.note);}}
 if(t.id===10)write('Nguồn: Vở tự luyện V3, TH-01–TH-10; ví dụ BN từ Vở học hiểu V3 bài 01.5. Chỉ chép ví dụ nếu quy định thi cho phép. Tài liệu chưa giới hạn đúng 4 mặt A4.',styles.note);
 finish();}
 return pages;
}
// PDF 1.4: one high-resolution JPEG XObject per A4 page, binary-safe offsets.
// No network, external PDF service or print dialog. The PDF matches the page preview.
export function makeA4Pdf(pages:A4Page[]):Blob{
 if(!pages.length)throw Error('Tài liệu chưa có trang');
 const enc=new TextEncoder(),chunks:Uint8Array<ArrayBuffer>[]=[],offsets=[0];let offset=0;
 function add(bytes:string|Uint8Array){const a=typeof bytes==='string'?enc.encode(bytes):new Uint8Array(bytes);chunks.push(a);offset+=a.byteLength;}
 function obj(id:number,body:string){offsets[id]=offset;add(id+' 0 obj\n'+body+'\nendobj\n');}
 add('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 pages.forEach((p,i)=>{const page=3+3*i,image=page+1,content=page+2;obj(page,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Im0 '+image+' 0 R >> >> /Contents '+content+' 0 R >>');
 offsets[image]=offset;add(image+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+Math.round(W*SCALE)+' /Height '+Math.round(H*SCALE)+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+p.jpeg.byteLength+' >>\nstream\n');add(p.jpeg);add('\nendstream\nendobj\n');
 const ops='q\n'+W+' 0 0 '+H+' 0 0 cm\n/Im0 Do\nQ\n';offsets[content]=offset;add(content+' 0 obj\n<< /Length '+enc.encode(ops).byteLength+' >>\nstream\n'+ops+'endstream\nendobj\n');});
 const xref=offset;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');for(let i=1;i<offsets.length;i++)add(String(offsets[i]).padStart(10,'0')+' 00000 n \n');add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');return new Blob(chunks,{type:'application/pdf'});
}
