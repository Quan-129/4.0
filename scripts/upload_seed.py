"""Upload initial reviewed assets to an existing private Supabase bucket. Server only.
Defaults to dry run. Requires explicit --upload and HTTPS project URL; no publish.
"""
import argparse, hashlib, json, os, pathlib, urllib.request, urllib.parse, urllib.error, sys
ROOT=pathlib.Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--upload',action='store_true');args=p.parse_args()
plan=json.loads((ROOT/'private-seed/upload-plan.json').read_text())
url=os.environ.get('SUPABASE_URL','').rstrip('/');key=os.environ.get('SUPABASE_SERVICE_ROLE_KEY','')
if args.upload and (not key or urllib.parse.urlparse(url).scheme!='https' or not urllib.parse.urlparse(url).hostname or urllib.parse.urlparse(url).username):sys.exit('Set SUPABASE_URL HTTPS and server-only SUPABASE_SERVICE_ROLE_KEY first.')
for row in plan:
 f=(ROOT/row['source']).resolve();assert f.is_relative_to(ROOT/'apps/web/public/local-content');b=f.read_bytes();assert len(b)==row['bytes'] and hashlib.sha256(b).hexdigest()==row['sha256'];obj=row['objectKey'];assert obj.startswith('versions/') and '..' not in pathlib.PurePosixPath(obj).parts
 if not args.upload:continue
 path=urllib.parse.quote(obj,safe='/');headers={'Authorization':'Bearer '+key,'apikey':key};endpoint=url+'/storage/v1/object/course-content/'+path
 try:
  with urllib.request.urlopen(urllib.request.Request(endpoint,data=b,method='POST',headers={**headers,'Content-Type':row['contentType'],'x-upsert':'false'}),timeout=60) as r: r.read()
 except urllib.error.HTTPError as e:
  if e.code not in (400,409):sys.exit(f'Upload error {e.code}: {obj}')
 # A duplicate is accepted only if actual stored bytes match; never overwrite.
 try:
  with urllib.request.urlopen(urllib.request.Request(url+'/storage/v1/object/authenticated/course-content/'+path,headers=headers),timeout=60) as r: remote=r.read(row['bytes']+1)
 except urllib.error.HTTPError as e:sys.exit(f'Verify error {e.code}: {obj}')
 if len(remote)!=row['bytes'] or hashlib.sha256(remote).hexdigest()!=row['sha256']:sys.exit('Remote hash mismatch: '+obj)
 print('Verified',obj)
print(f'{len(plan)} assets verified '+('on remote storage' if args.upload else 'locally; no upload performed'))
