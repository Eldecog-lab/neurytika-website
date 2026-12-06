const PAGES = __PAGE_MAP__;
const HOST = 'ai.celeste.aero';
const COOKIE = 'celeste_audience_excluded';
export function describe(path) {
 const canonical = path.endsWith('/index.html') ? path.slice(0,-10) : path;
 return PAGES[canonical] || PAGES[canonical + '/'] || null;
}
export function excluded(request) {
 const url = new URL(request.url);
 return url.hostname !== HOST || ['internal','test'].includes(url.searchParams.get('audience')) ||
 (url.searchParams.get('audience') !== 'public' && /(?:^|;\s*)celeste_audience_excluded=1(?:;|$)/.test(request.headers.get('Cookie') || ''));
}
export default {
 async fetch(request, env, ctx) {
  const url = new URL(request.url);
  const page = describe(url.pathname);
  const requested = url.searchParams.get('audience');
  const response = await env.ASSETS.fetch(request);
  if (page && request.method === 'GET' && response.status === 200 &&
      (response.headers.get('Content-Type') || '').includes('text/html') &&
      !excluded(request) && !/prefetch|prerender/i.test((request.headers.get('Purpose')||'')+' '+(request.headers.get('Sec-Purpose')||'')) && env.AUDIENCE) {
   const audience = /bot|crawler|spider|slurp|facebookexternalhit|preview|headless|curl|wget|python|monitor/i.test(request.headers.get('User-Agent') || '') ? 'known_bot' : 'unclassified';
   const day = new Intl.DateTimeFormat('en-CA', {timeZone:'Europe/Paris', year:'numeric', month:'2-digit', day:'2-digit'}).format(new Date());
   // Only allowlisted page metadata and aggregate counts reach storage. Never store request headers/query/IP.
   ctx.waitUntil(env.AUDIENCE.prepare(`INSERT INTO daily_counts(day,branch,language,page,audience,views) VALUES(?,?,?,?,?,1)
    ON CONFLICT(day,branch,language,page,audience) DO UPDATE SET views=views+1`)
    .bind(day,page.branch,page.language,page.path,audience).run().catch(()=>{}));
  }
  if (page) {
   const result = new Response(response.body, response);
   // No personal variants or exclusion cookie may be cached; every document request reaches the counter.
   result.headers.set('Cache-Control','private, no-store');
   if (['internal','test','public'].includes(requested)) {
    result.headers.append('Set-Cookie', COOKIE + (requested === 'public' ? '=; Max-Age=0' : '=1; Max-Age=15552000') + '; Path=/; Secure; HttpOnly; SameSite=Lax');
   }
   return result;
  }
  return response;
 }
};
