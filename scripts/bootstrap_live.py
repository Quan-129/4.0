"""Run on the project owner's trusted local machine, with internet.
No secrets stored in source, Git or output. Bootstrap existing dedicated project only.
Requires psycopg[binary]. Initial publication requires a separate explicit confirmation.
"""
import getpass, json, os, pathlib, subprocess, sys, urllib.parse
import psycopg
ROOT=pathlib.Path(__file__).resolve().parents[1]
REF='nyhrlgqqwclxcyuqayvu'
URL=f'https://{REF}.supabase.co'
if not (ROOT/'private-seed/01-stage.sql').is_file():
    sys.exit('Use the full PRIVATE source archive, not the code-only archive.')
plan=json.loads((ROOT/'private-seed/upload-plan.json').read_text())
expected={r['objectKey']:(r['bytes'],r['sha256']) for r in plan}
print('Target:',URL)
print('First, get the Session pooler URI from this project\'s Connect dialog (no password in URI).')
uri=input('Session pooler or direct Postgres URI (replace password with [YOUR-PASSWORD]): ').strip()
parts=urllib.parse.urlsplit(uri.replace('[YOUR-PASSWORD]','placeholder'))
username=urllib.parse.unquote(parts.username or '')
if parts.scheme not in ('postgres','postgresql') or not parts.hostname or (username!=f'postgres.{REF}' and not (username=='postgres' and parts.hostname==f'db.{REF}.supabase.co')):
    sys.exit('Connection URI does not match the dedicated project.')
if parts.hostname!=f'db.{REF}.supabase.co' and not parts.hostname.endswith('.pooler.supabase.com'):
    sys.exit('Only the verified direct host or a Supabase pooler host is accepted.')
if parts.port not in (None,5432): sys.exit('Use direct or Session pooler port 5432, not transaction pooler.')
password=getpass.getpass('Database password (not shown): ')
key=getpass.getpass('Legacy service_role key from this project only (not shown): ')
if not key.startswith('eyJ'): sys.exit('Use the legacy service_role JWT, not a publishable key.')
import base64
try:
    payload=json.loads(base64.urlsafe_b64decode(key.split('.')[1]+'==='))
except Exception: sys.exit('Invalid key format.')
if payload.get('ref')!=REF or payload.get('role')!='service_role': sys.exit('Key is not a service_role key for the selected project.')
# Validate all local bytes before database mutation.
subprocess.run([sys.executable,str(ROOT/'scripts/upload_seed.py')],check=True,cwd=ROOT)
try:
    with psycopg.connect(host=parts.hostname,port=parts.port or 5432,user=username,password=password,dbname='postgres',sslmode='require',connect_timeout=15,autocommit=True) as con:
        del password
        counts=con.execute('select (select count(*) from public.content_versions), (select count(*) from public.questions), (select count(*) from public.assets)').fetchone()
        if counts==(0,0,0):
            if input('Import the 12 private packages into staging? Type STAGE: ')!='STAGE':sys.exit('Canceled without staging.')
            con.execute((ROOT/'private-seed/01-stage.sql').read_text(encoding='utf-8'),prepare=False)
        versions=con.execute('select status,count(*) from public.content_versions group by status').fetchall()
        assets={r[0]:(r[1],r[2]) for r in con.execute('select object_key,bytes,sha256 from public.assets')}
        counts=con.execute('select (select count(*) from public.study_days),(select count(*) from public.questions),(select count(*) from public.exam_items),(select count(*) from public.question_options)').fetchone()
        print('Versions:',versions,'Counts (days, MCQ, essay, options):',counts)
        if counts!=(12,300,10,1200) or assets!=expected or versions not in ([('staging',12)],[('published',12)]):sys.exit('Unexpected data; refusing to overwrite or publish. Inspect database manually.')
        # Remote storage upload verifies each byte and refuses overwrite of differing content.
        env={**os.environ,'SUPABASE_URL':URL,'SUPABASE_SERVICE_ROLE_KEY':key}
        subprocess.run([sys.executable,str(ROOT/'scripts/upload_seed.py'),'--upload'],check=True,cwd=ROOT,env=env)
        del env,key
        if versions==[('published',12)]: print('Already published and assets verified.');sys.exit(0)
        print('All assets verified. Review the source PDFs and answer sets before publishing.')
        if input('If you have rights to distribute and have reviewed the content, type PUBLISH: ')!='PUBLISH':sys.exit('Kept private in staging.')
        con.execute((ROOT/'private-seed/02-publish-after-review.sql').read_text(encoding='utf-8'),prepare=False)
        result=con.execute('select count(*) from public.study_days where current_version_id is not null').fetchone()[0]
        if result!=12:sys.exit('Unexpected publish count; inspect project.')
        print('Published 12 days. Frontend still needs deployment and browser testing.')
except (psycopg.Error,subprocess.CalledProcessError) as exc:
    # Avoid printing exception details that might contain credentials or source content.
    print('Bootstrap failed:',type(exc).__name__,getattr(exc,'sqlstate','') or '',file=sys.stderr)
    sys.exit(1)
