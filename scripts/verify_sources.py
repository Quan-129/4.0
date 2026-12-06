"""Verify source JSON field parity and raster equivalence of all chunk pages."""
import json,pathlib,zipfile,hashlib,fitz
R=pathlib.Path(__file__).resolve().parents[1]; P=R/'apps/web/public'; C=json.loads((P/'local-content/catalog.json').read_text()); n=0;qcount=0
for c in C:
 for m in c['days']:
  source=next(f for f in (R/'private-source').glob('*.zip') if hashlib.sha256(f.read_bytes()).hexdigest()==m['sourceSha256'])
  with zipfile.ZipFile(source) as z:
   d=json.loads(z.read(next(n for n in z.namelist() if n.endswith('.json')))); pdf=z.read(next(n for n in z.namelist() if n.endswith('.pdf') and (c['kind']=='essay' or n.endswith('_VO_GHI.pdf')))); orig=fitz.open(stream=pdf,filetype='pdf')
   for a in m['assets']:
    b=(P/a['path']).read_bytes();assert len(b)==a['bytes'] and hashlib.sha256(b).hexdigest()==a['sha256']
    if a['kind']=='quiz_bundle':
     for x,y in zip(d['questions'],json.loads(b)['questions'],strict=True):
      assert y['stem']==x['question'] and y['options']==x['options'] and y['correctOptionId']==x['correct_option_id'] and y['explanation']==x['explanation'] and y['example']==x.get('practical_example',x.get('real_world_example')) and y['rawSource']==x;qcount+=1
    else:
     chunk=fitz.open(stream=b,filetype='pdf')
     for j,page in enumerate(chunk):
      p=orig[a['pageFrom']-1+j]; a1=p.get_pixmap(matrix=fitz.Matrix(1.5,1.5),alpha=False);a2=page.get_pixmap(matrix=fitz.Matrix(1.5,1.5),alpha=False);assert (a1.width,a1.height,a1.samples)==(a2.width,a2.height,a2.samples),f'{source.name} page {a["pageFrom"]+j} differs';n+=1
assert n==73 and qcount==300;print(f'PASS: {n} PDF pages pixel-identical at 108 DPI; {qcount} questions field-identical; all asset SHA-256 matched.')
