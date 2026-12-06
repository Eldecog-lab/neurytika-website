(function(){
 'use strict';
 var mode='public', key='neurytika-audience-mode-v1';
 try {mode=localStorage.getItem(key)||'public';}catch(_){}
 var requested=new URLSearchParams(location.search).get('audience');
 if(['internal','test','public'].includes(requested)){mode=requested;try{if(mode==='public')localStorage.removeItem(key);else localStorage.setItem(key,mode);}catch(_){}}
 window['ga-disable-G-B31298QHG3']=true;window['ga-disable-G-SQFJCLWF18']=true;
 document.cookie.split(';').forEach(function(item){var name=item.split('=')[0].trim();if(/^_ga(?:_|$)/.test(name))['','; Domain='+location.hostname,'; Domain=.'+location.hostname].forEach(function(domain){document.cookie=name+'=; Max-Age=0; Path=/'+domain+'; SameSite=Lax';});});
 window.NeurytikaAudience={track:function(){},isTestSubmission:function(name){return mode!=='public'||/^TEST\s+(?:QUIZ|DEMO|TECHNIQUE|TECHNICAL|ANALYTICS|NEURYTIKA)\b/i.test(String(name));}};
 // A previously excluded browser must explicitly establish the server exclusion before future navigation.
 if(mode!=='public' && requested!==mode){var u=new URL(location.href);u.searchParams.set('audience',mode);location.replace(u.href);return;}
 var lang=document.documentElement.lang;
 var text=lang==='fr'?'Mesure d’audience : compteurs quotidiens par page, sans identifiant visiteur.':lang==='es'?'Medición de audiencia: contadores diarios por página, sin identificador de visitante.':'Audience measurement: daily page counters without visitor identifiers.';
 var note=document.createElement('p');note.className='audience-settings';note.textContent=text;
 var a=document.createElement('a');a.href=(lang==='fr'?'/fr/':lang==='es'?'/es/':'/')+'audience/';a.textContent=lang==='fr'?' En savoir plus':lang==='es'?' Más información':' Learn more';note.appendChild(a);(document.querySelector('footer')||document.body).appendChild(note);
 if(mode!=='public'){var banner=document.createElement('p');banner.textContent=lang==='fr'?'Mode interne/test : consultations exclues.':lang==='es'?'Modo interno/prueba: consultas excluidas.':'Internal/test mode: page requests excluded.';document.body.appendChild(banner);}
 document.addEventListener('click',function(e){var a=e.target.closest('a[href]');if(!a||mode==='public')return;try{var u=new URL(a.href,location.href);if(u.hostname==='formsubmit.co'){var subject=u.searchParams.get('subject')||'';if(!/^\[TEST\]/.test(subject))u.searchParams.set('subject','[TEST] '+subject);a.href=u.href;}}catch(_){}});
}());
