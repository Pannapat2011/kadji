// เก็บไฟล์ไว้ใช้ตอนไม่มีเน็ต: หน้าเว็บดึงของใหม่ก่อนเสมอ ส่วนเสียงและภาพใช้ของที่เก็บไว้
const C='kadji-7b1f79582c';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','app.css','app.js','writer.js','voice.js','mora.json','words.json','lessons.json','grammar.json','kanji.json','talk.json','read.json','hw.js','hw.json','kparts.json','ext.json','extra.json','exs.json'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kadji-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.pathname.startsWith('/api/'))return;
  const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.host);if(u.origin!==location.origin&&!font)return;
  const put=x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x};
  if(font||/\/(audio|img|strokes)\//.test(u.pathname))e.respondWith(caches.match(r).then(x=>x||fetch(r).then(put)));
  else e.respondWith(fetch(r).then(put).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||caches.match('./'))))});
