/* Elétrica Fácil 6.0.0 · o app saiu: este arquivo toma o lugar do service worker antigo, apaga a cópia do app guardada no
   aparelho, se desregistra e recarrega as abas abertas, que passam a ver a página nova. Só mexe nos caches deste app: os
   outros apps do projeto dividem o mesmo endereço. Os dados (localStorage) não são tocados. */
const CACHE = 'eletrica-facil-6.0.0';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('eletrica-facil-')) await caches.delete(k);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: 'window' })) await c.navigate(c.url).catch(() => null);
})()));
