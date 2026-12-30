importScripts('liquid.js','motor.js');
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(!VdMotor.bizim(e.request.url))return;e.respondWith(VdMotor.cevapla(e.request).catch(h=>{console.error(h);return new Response('Önizleme hatası: '+h.message,{status:500,headers:{'content-type':'text/plain; charset=utf-8'}})}))});
/* my9ke4m9 */
