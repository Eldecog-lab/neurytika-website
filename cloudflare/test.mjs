import assert from 'node:assert/strict';
import worker,{describe} from './worker.generated.mjs';
import fs from 'node:fs';
const pages=JSON.parse(fs.readFileSync(new URL('./pages.json',import.meta.url)));
let writes=[],pending=[];
const env={ASSETS:{fetch:async()=>new Response('<html>ok</html>',{headers:{'Content-Type':'text/html'}})},AUDIENCE:{prepare:sql=>({bind:(...args)=>({run:async()=>{writes.push({sql,args})}})})}};
async function hit(path='',options={},e=env){writes=[];pending=[];const response=await worker.fetch(new Request('https://ai.celeste.aero/'+path,options),e,{waitUntil:p=>pending.push(p)});await Promise.all(pending);return response;}
for(const [path,p] of Object.entries(pages)) {assert.deepEqual(describe(path),p);await hit(path.slice(1));assert.equal(writes.length,1);assert.deepEqual(writes[0].args.slice(1,4),[p.branch,p.language,p.path]);}
for(const path of ['?audience=internal','fr/?audience=test','missing/','assets/test.png','L3/INFO0503/encrypted/x.js']){await hit(path);assert.equal(writes.length,0,path);}
await hit('',{headers:{Cookie:'celeste_audience_excluded=1'}});assert.equal(writes.length,0);
await hit('',{method:'HEAD'});assert.equal(writes.length,0);
await hit('',{headers:{Purpose:'prefetch'}});assert.equal(writes.length,0);
await hit('fr/?email=private@example.com&utm_campaign=private',{headers:{'User-Agent':'Example browser','CF-Connecting-IP':'192.0.2.1'}});assert.equal(writes.length,1);assert(!JSON.stringify(writes).includes('private'));assert(!JSON.stringify(writes).includes('192.0.2.1'));
await hit('',{headers:{'User-Agent':'Googlebot'}});assert.equal(writes[0].args[4],'known_bot');
for(const status of [301,404,500]){await hit('',{}, {...env,ASSETS:{fetch:async()=>new Response(null,{status})}});assert.equal(writes.length,0);}
const r=await hit('?audience=internal');assert.match(r.headers.get('Set-Cookie'),/HttpOnly/);assert.match(r.headers.get('Cache-Control'),/no-store/);
const reset=await hit('?audience=public',{headers:{Cookie:'celeste_audience_excluded=1'}});assert.match(reset.headers.get('Set-Cookie'),/Max-Age=0/);
await worker.fetch(new Request('https://preview.pages.dev/'),env,{waitUntil:()=>assert.fail('Preview counted')});
await hit('',{}, {...env,AUDIENCE:{prepare:()=>({bind:()=>({run:async()=>{throw Error('quota')}})})}});
assert(!fs.readFileSync(new URL('./dist/analytics.js',import.meta.url),'utf8').includes('googletagmanager'));
console.log('PASS: all '+Object.keys(pages).length+' page mappings, exclusions, bots, minimization, cache, error handling, preview isolation');
