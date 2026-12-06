"""Create staging SQL and a hash-checked private storage upload plan. No cloud writes."""
import json, pathlib, hashlib, uuid, sys, zipfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
PUBLIC=ROOT/'apps/web/public'
DEST=ROOT/'private-seed'
def quote(x):
 if x is None:return 'null'
 if isinstance(x,int):return str(x)
 return "'"+str(x).replace("'","''")+"'"
def js(x):return quote(json.dumps(x,ensure_ascii=False,separators=(',',':')))+'::jsonb'
def vals(*x):return ','.join(map(quote,x))
def uid(s):return str(uuid.uuid5(uuid.NAMESPACE_URL,'muctieu40:seed:'+s))
def run():
 catalog=json.loads((PUBLIC/'local-content/catalog.json').read_text()); lines=['begin;','set local standard_conforming_strings=on;','set constraints all deferred;']; publish=['begin;']; plan=[]; counts={'days':0,'questions':0,'essay_items':0,'assets':0,'bytes':0}
 for course in catalog:
  for orig in course['days']:
   m=json.loads(json.dumps(orig));vid=m['versionId'];code=course['code'];day=m['dayNo'];did=uid(code+':'+str(day));counts['days']+=1
   lines.append(f"insert into public.study_days(id,course_id,day_no) select {quote(did)},id,{day} from public.courses where code={quote(code)} on conflict(course_id,day_no) do nothing;")
   # Resolve actual day ID if already present. Never overwrite existing version or published pointer.
   for a in m['assets']:
    path=PUBLIC/a['path']; data=path.read_bytes(); assert len(data)==a['bytes'] and hashlib.sha256(data).hexdigest()==a['sha256']; object_key=f"versions/{vid}/{path.name}";plan.append({'source':str(path.relative_to(ROOT)),'objectKey':object_key,'sha256':a['sha256'],'bytes':a['bytes'],'contentType':'application/pdf' if a['kind']=='pdf_chunk' else 'application/json'});a['path']=object_key;counts['assets']+=1;counts['bytes']+=len(data)
   lines.append(f"insert into public.content_versions(id,day_id,revision,source_sha256,source_version,manifest,page_count,question_count) select {quote(vid)},d.id,1,{quote(m['sourceSha256'])},{quote(m.get('sourceVersion'))},{js(m)},{m['pageCount']},{m['questionCount']} from public.study_days d join public.courses c on c.id=d.course_id where c.code={quote(code)} and d.day_no={day};")
   for a in m['assets']:
    lines.append('insert into public.assets(id,version_id,kind,object_key,sha256,bytes,page_from,page_to,media_type) values('+vals(a['id'],vid,a['kind'],a['path'],a['sha256'],a['bytes'],a.get('pageFrom'),a.get('pageTo'),'application/pdf' if a['kind']=='pdf_chunk' else 'application/json')+');')
   if m['kind']=='standard':
    source=next(a['path'] for a in orig['assets'] if a['kind']=='quiz_bundle'); bundle=json.loads((PUBLIC/source).read_text()); assert bundle['versionId']==vid and len(bundle['questions'])==m['questionCount'];
    for q in bundle['questions']:
     counts['questions']+=1; lines.append('insert into public.questions(id,version_id,source_id,ordinal,stem,correct_option_id,explanation,example,keyword,raw_extra) values('+vals(q['id'],vid,q['sourceId'],q['ordinal'],q['stem'],q['correctOptionId'],q['explanation'],q['example'],q.get('keyword'))+','+js(q.get('rawSource',{}))+');')
     for i,o in enumerate(q['options'],1):lines.append('insert into public.question_options(question_id,option_id,body,ordinal) values('+vals(q['id'],o['id'],o['text'],i)+');')
   else:
    candidates=[p for p in (ROOT/'private-source').glob('NMAI*.zip') if hashlib.sha256(p.read_bytes()).hexdigest()==m['sourceSha256']]
    assert len(candidates)==1, 'Missing or ambiguous NMAI source archive'
    with zipfile.ZipFile(candidates[0]) as z:
     names=[n for n in z.namelist() if n.lower().endswith('.json')];assert len(names)==1
     source=json.loads(z.read(names[0]));assert int(source['day'])==day and len(source['questions'])==m['questionCount']
    answers={str(a['question_id']):a['answer_markdown'] for a in source.get('answers',[])}
    ids=set()
    for i,q in enumerate(source['questions'],1):
     qid=str(q['id']);assert qid not in ids;ids.add(qid)
     answer=q.get('answer') or answers.get(qid);stem=q.get('stem_markdown') or q.get('intro');assert isinstance(answer,str) and answer.strip() and isinstance(stem,str) and stem.strip()
     # Keep exact source text and raw question metadata. The UI still displays the original PDF.
     lines.append('insert into public.exam_items(id,version_id,source_id,ordinal,title,points,stem_markdown,items,answer_markdown,raw_extra) values('+vals(uid(vid+':essay:'+qid),vid,qid,i,q['title'],q['points'],stem)+','+js(q['items'])+','+quote(answer)+','+js(q)+');')
     counts['essay_items']+=1
    assert not answers or ids==set(answers)
   publish.append(f"do $$ begin if not exists(select 1 from public.content_versions v join public.study_days d on d.id=v.day_id where v.id={quote(vid)} and v.status='staging' and d.current_version_id is null) then raise exception 'Initial publish requires reviewed staging and empty pointer'; end if; if exists(select 1 from public.assets a where a.version_id={quote(vid)} and not exists(select 1 from storage.objects o where o.bucket_id='course-content' and o.name=a.object_key)) then raise exception 'Missing storage asset'; end if; update public.content_versions set status='published',published_at=now() where id={quote(vid)}; update public.study_days set current_version_id={quote(vid)} where id=(select day_id from public.content_versions where id={quote(vid)}) and current_version_id is null; end $$;")
 lines.append('commit;');publish.append('commit;');DEST.mkdir(exist_ok=True);(DEST/'01-stage.sql').write_text('\n'.join(lines),encoding='utf-8');(DEST/'02-publish-after-review.sql').write_text('\n'.join(publish),encoding='utf-8');(DEST/'upload-plan.json').write_text(json.dumps(plan,indent=2));print(counts)
if __name__=='__main__':run()
