import json,subprocess,urllib.request,urllib.error,concurrent.futures,time,pathlib
root=pathlib.Path(__file__).resolve().parent
base='https://celeste-ai-counter-test.pages.dev'
pages=json.loads((root/'pages.json').read_text())
def snapshot():
 p=subprocess.run(['npx','--yes','wrangler@latest','d1','execute','celeste-audience-test','--remote','--command','SELECT page,audience,views FROM daily_counts','--json'],cwd=root/'test-deploy',capture_output=True,text=True,check=True)
 return {(r['page'],r['audience']):r['views'] for r in json.loads(p.stdout)[0]['results']}
def get(path,headers={},method='GET'):
 req=urllib.request.Request(base+path,headers={'User-Agent':'CelesteValidation/1.0','X-Celeste-Counter-Test':'validation-20261206',**headers},method=method)
 try:
  with urllib.request.urlopen(req,timeout=40) as r:return r.status
 except urllib.error.HTTPError as e:return e.code
before=snapshot()
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
 statuses=list(pool.map(get,pages))
 excluded=list(pool.map(lambda p:get(p+'?audience=internal'),pages))
for p in pages:
 assert statuses[list(pages).index(p)]==200
for p,h,m in [('/fr/preuves/?audience=test',{},'GET'),('/fr/preuves/',{'Cookie':'celeste_audience_excluded=1'},'GET'),('/fr/preuves/',{'Purpose':'prefetch'},'GET'),('/fr/preuves/',{},'HEAD'),('/analytics.js',{},'GET')]:assert get(p,h,m)==200
assert get('/missing-test-page/')==404
assert get('/fr/preuves/',{'User-Agent':'Googlebot'})==200
time.sleep(3)
after=snapshot()
delta={f'{p}|{a}':v-before.get((p,a),0) for (p,a),v in after.items() if v!=before.get((p,a),0)}
expected={f'{p}|unclassified':1 for p in pages};expected['/fr/preuves/|known_bot']=1
result={'pass':delta==expected,'pages_checked':len(pages),'internal_requests':len(excluded),'increments':delta,'expected_increments':62}
(root/'live-test-verified.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result,indent=2));assert result['pass']
