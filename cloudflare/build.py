from pathlib import Path
import json, shutil, subprocess
root=Path(__file__).resolve().parents[1]
out=root/'cloudflare/dist'
if out.exists(): shutil.rmtree(out)
out.mkdir()
files=subprocess.check_output(['git','ls-files'],cwd=root,text=True).splitlines()
for name in files:
 if name.startswith(('.github/','scripts/','cloudflare/')) or name in ('CNAME','.gitignore'): continue
 p=root/name
 if p.is_file():
  dest=out/name;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,dest)
shutil.copy2(root/'cloudflare/analytics.js',out/'analytics.js')
routes=json.loads((root/'i18n/routes.json').read_text())
pages={}
for branch,langs in routes.items():
 for lang,path in langs.items():
  assert (out/path/'index.html').exists(),path
  pages['/'+path]={'branch':branch,'language':lang,'path':'/'+path}
for p in out.glob('L3/**/index.html'):
 path='/'+str(p.relative_to(out).parent)+'/'
 pages[path]={'branch':'L3','language':'fr','path':path}
# Explicit paths prevent arbitrary URLs/personal parameters entering the database.
for lang,prefix,title,text in [
 ('en','','Audience measurement','We count page requests in daily totals by section and language. This counter stores no IP address, visitor identifier or browsing history. Known robots are reported separately; other requests are not verified unique people. Internal and test visits are excluded when exclusion mode is enabled. Hosting providers process technical connection data to deliver and secure the site. This measurement is independent of information you choose to send through our forms.'),
 ('fr','fr/','Mesure d’audience','Nous comptons les demandes de pages dans des totaux quotidiens par rubrique et langue. Ce compteur ne conserve ni adresse IP, ni identifiant visiteur, ni historique individuel. Les robots identifiables sont séparés ; les autres demandes ne représentent pas des personnes uniques vérifiées. Les visites internes et les tests sont exclus lorsque le mode d’exclusion est activé. Les hébergeurs traitent des données techniques de connexion pour fournir et sécuriser le site. Cette mesure est distincte des informations que vous choisissez d’envoyer par nos formulaires.'),
 ('es','es/','Medición de audiencia','Contamos las solicitudes de páginas en totales diarios por sección e idioma. Este contador no almacena direcciones IP, identificadores de visitantes ni historiales individuales. Los robots identificables se contabilizan por separado; las demás solicitudes no representan personas únicas verificadas. Las visitas internas y las pruebas se excluyen al activar el modo de exclusión. Los proveedores de alojamiento procesan datos técnicos de conexión para prestar y proteger el servicio. Esta medición es independiente de los datos que decida enviar mediante nuestros formularios.')]:
 path=prefix+'audience/';d=out/path;d.mkdir(parents=True,exist_ok=True)
 (d/'index.html').write_text(f'<!doctype html><html lang="{lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>{title} — Celeste AI</title><link rel="canonical" href="https://ai.celeste.aero/{path}"><link rel="stylesheet" href="/styles.css"><main class="wrap"><h1>{title}</h1><p>{text}</p><p><a href="/{prefix}">Celeste AI</a></p></main></html>')
 pages['/'+path]={'branch':'audience-information','language':lang,'path':'/'+path}
# Every HTML entry must have a fixed classification; never silently miss another branch.
for p in out.rglob('*.html'):
 if p.name!='index.html': continue
 path='/'+str(p.relative_to(out).parent).replace('.','')+'/'
 path=path.replace('//','/')
 if path not in pages: raise RuntimeError('Unclassified HTML: '+path)
worker=(root/'cloudflare/worker.template.mjs').read_text().replace('__PAGE_MAP__',json.dumps(pages))
(out/'_worker.js').write_text(worker)
(root/'cloudflare/worker.generated.mjs').write_text(worker)
(root/'cloudflare/pages.json').write_text(json.dumps(pages,indent=2))
(out/'_routes.json').write_text(json.dumps({'version':1,'include':['/*'],'exclude':['/assets/*','/L3/INFO0503/encrypted/*','/*.js','/*.css','/*.svg','/*.png','/*.jpg','/*.pdf','/*.xml','/*.txt']}))
# Export a deliberately minimal default 404; avoid Pages' automatic SPA fallback.
if not (out/'404.html').exists(): (out/'404.html').write_text('<!doctype html><title>404 — Celeste AI</title><h1>404</h1><a href="/">Celeste AI</a>')
print(json.dumps({'pages':len(pages),'branches':sorted(set(v['branch'] for v in pages.values())),'files':sum(p.is_file() for p in out.rglob('*'))}))
