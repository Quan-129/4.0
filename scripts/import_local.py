"""Local-only importer. No publishing or network. Preserve source questions/PDF pages."""
import hashlib, io, json, pathlib, re, shutil, sys, tempfile, uuid, zipfile
from pypdf import PdfReader, PdfWriter
ROOT=pathlib.Path(__file__).resolve().parents[1]
COURSES={'SP1037':'Tư tưởng Hồ Chí Minh','SP1007':'Pháp luật đại cương','IM1019':'Tiếp thị căn bản','IM1025':'Quản lý dự án cho kỹ sư','CO3117':'Học máy','NMAI':'Nhập môn Trí tuệ nhân tạo'}
def sha(b): return hashlib.sha256(b).hexdigest()
def uid(s): return str(uuid.uuid5(uuid.NAMESPACE_URL,'muctieu40:'+s))
def dump(p,d): p.write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
def require(x,msg):
 if not x: raise ValueError(msg)
def run(source,out):
 catalog={c:{'code':c,'title':t,'kind':'essay' if c=='NMAI' else 'standard','days':[]} for c,t in COURSES.items()}; report=[]; seen=set()
 out.mkdir(parents=True,exist_ok=True)
 for f in sorted(source.glob('*.zip')):
  raw=f.read_bytes(); digest=sha(raw); require(len(raw)<=25*1024**2,f'{f.name}: ZIP too large')
  with zipfile.ZipFile(io.BytesIO(raw)) as z:
   entries=z.infolist(); require(len(entries)<=500 and sum(i.file_size for i in entries)<=100*1024**2,'archive size limit'); names=set()
   for i in entries:
    p=pathlib.PurePosixPath(i.filename); require(not p.is_absolute() and '..' not in p.parts and '\\' not in i.filename and ':' not in i.filename and (i.external_attr>>16)&0o170000!=0o120000,'unsafe path'); require(str(p) not in names,'duplicate path'); names.add(str(p)); require(not i.flag_bits&1 and i.file_size<=25*1024**2 and i.file_size<=max(i.compress_size,1)*100,'unsafe entry'); require(p.suffix.lower() not in ['.zip','.rar','.7z'],'nested archive')
   require(z.testzip() is None,'CRC fail'); js=[i.filename for i in entries if i.filename.endswith('.json')]; require(len(js)==1,'expected one JSON'); d=json.loads(z.read(js[0])); code=d.get('course_code',d.get('course_id',d.get('ma_mon',d.get('subject')))); day=d.get('day',d.get('ngay')); require(code in COURSES and type(day)==int and day>0,'invalid metadata'); require(re.match(rf'^{code}_(?:NGAY|DE)_{day:02d}(?:_| |\.)',f.name), 'filename/metadata mismatch'); require((code,day) not in seen,'duplicate course/day'); seen.add((code,day))
   version=uid(digest); folder=out/version; folder.mkdir(); essay=code=='NMAI'; questions=d['questions']; require(isinstance(questions,list) and questions,'empty questions'); assets=[]
   def add(name,kind,b,**kw):
    (folder/name).write_bytes(b); a={'id':uid(version+name),'path':f'local-content/{version}/{name}','kind':kind,'bytes':len(b),'sha256':sha(b),**kw}; assets.append(a); return a
   if essay:
    require(sum(q['points'] for q in questions)==d['total_points'],'point total'); ids=[q['id'] for q in questions]; require(len(set(ids))==len(ids),'duplicate essay IDs'); require(all(q.get('answer') for q in questions) if day==1 else set(a['question_id'] for a in d['answers'])==set(ids),'missing answer'); require(day in (1,2),'essay mapping must be reviewed'); pdfs=[n for n in z.namelist() if n.endswith('.pdf')]; require(len(pdfs)==1,'expected essay PDF')
   else:
    require(len(questions)==d.get('question_count',d.get('so_cau')),'count mismatch'); ids=set(); norm=[]
    for ordinal,q in enumerate(questions,1):
     require(q['id'] not in ids,'duplicate id'); ids.add(q['id']); require(len(q['options'])==4 and {o['id'] for o in q['options']}==set('ABCD') and q['correct_option_id'] in 'ABCD' and len(q['correct_option_id'])==1,'invalid options'); example=q.get('practical_example',q.get('real_world_example')); require(all(isinstance(v,str) and v.strip() for v in [q['question'],q['explanation'],example,*[o['text'] for o in q['options']]]),'missing content'); norm.append({'id':uid(version+q['id']),'sourceId':q['id'],'ordinal':ordinal,'stem':q['question'],'options':q['options'],'correctOptionId':q['correct_option_id'],'explanation':q['explanation'],'example':example,'keyword':q.get('keyword'),'rawSource':q})
    add('quiz.json','quiz_bundle',json.dumps({'schemaVersion':1,'versionId':version,'questions':norm},ensure_ascii=False).encode()); pdfs=[n for n in z.namelist() if n.endswith('_VO_GHI.pdf')]; require(len(pdfs)==1,'missing notes PDF')
   pdf=z.read(pdfs[0]); reader=PdfReader(io.BytesIO(pdf)); require(not reader.is_encrypted and 0<len(reader.pages)<=200,'invalid PDF'); n=len(reader.pages); sections={'exam':{'pageFrom':1,'pageTo':11 if day==1 else 10},'answer':{'pageFrom':12 if day==1 else 11,'pageTo':n}} if essay else {'notes':{'pageFrom':1,'pageTo':n}}; require(not essay or n==14,'essay page count changed; review ranges')
   for section,r in sections.items():
    for start in range(r['pageFrom'],r['pageTo']+1,2):
     end=min(start+1,r['pageTo']); writer=PdfWriter()
     for i in range(start-1,end): writer.add_page(reader.pages[i])
     buf=io.BytesIO(); writer.write(buf); chunk=buf.getvalue(); reread=PdfReader(io.BytesIO(chunk)); require(len(reread.pages)==end-start+1,'chunk count mismatch')
     for j,p in enumerate(reread.pages): require(p.extract_text()==reader.pages[start-1+j].extract_text(),'chunk text mismatch')
     add(f'{section}-{start}-{end}.pdf','pdf_chunk',chunk,pageFrom=start,pageTo=end,section=section)
   manifest={'schemaVersion':1,'versionId':version,'courseCode':code,'dayNo':day,'revision':1,'kind':'essay' if essay else 'standard','sourceSha256':digest,'sourceVersion':d.get('version',d.get('phien_ban')),'pageCount':n,'questionCount':len(questions),'sections':sections,'assets':assets}; dump(folder/'manifest.json',manifest); catalog[code]['days'].append(manifest); report.append({'file':f.name,'course':code,'day':day,'pages':n,'questions':len(questions),'kind':manifest['kind'],'sourceSha256':digest,'assets':len(assets)})
 for c in catalog.values(): c['days'].sort(key=lambda d:d['dayNo'])
 dump(out/'catalog.json',list(catalog.values())); return report
if __name__=='__main__':
 source=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'private-source'; dest=ROOT/'apps/web/public/local-content'; dest.parent.mkdir(parents=True,exist_ok=True)
 with tempfile.TemporaryDirectory(dir=dest.parent) as temp:
  tmp=pathlib.Path(temp)/'content'; report=run(source,tmp); require(report,'no ZIP sources');
  if dest.exists(): shutil.rmtree(dest)
  shutil.move(str(tmp),dest)
 dump(ROOT/'docs/import-report.json',report); print('Imported',len(report),'packages;',sum(r['questions'] for r in report if r['kind']=='standard'),'MCQ;',sum(r['pages'] for r in report if r['kind']=='standard'),'notes pages;',sum(r['pages'] for r in report if r['kind']=='essay'),'exam pages')
