/* 離線快取：安裝時存下所有檔案，之後都從快取讀取。改版時一定要把 VERSION 加一，手機才會更新。 */
const VERSION='english-notebook-32';
const FILES=['./','index.html','manifest.webmanifest','css/app.css','js/theme.js','js/config.js','js/core.js','js/sync.js','js/plus.js','js/train.js','js/study.js','js/mend.js','js/talk.js','js/grow.js','js/slip.js','js/app.js','data/words.js','data/words2.js','data/words3.js','data/words4.js','data/grammar.js','data/sounds.js','data/skills.js','data/more.js','data/roots.js','data/collo.js','data/extra.js','data/charts.js','data/more2.js','data/fix.js','data/choice.js','data/speech.js','data/family.js','data/rewrite.js','data/lecture.js','data/ask.js','data/grow.js','data/slip.js','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('english-notebook-')&&x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin||e.request.url.endsWith('.ics'))return;
  e.respondWith(caches.open(VERSION).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))});
