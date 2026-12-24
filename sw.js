// App de orçamento · uso sem internet (modelo do Projeto Integrador).
// Arquivos do app: busca a versão nova primeiro e usa a guardada se estiver sem internet.
// Bibliotecas (fontes) têm versão fixa: usa a guardada.
// O cache leva a versão do app (package.json); cada app só apaga as próprias cópias antigas.
const CACHE = 'eletrica-facil-7.0.1';
const APP = ['./', './index.html', './estilo.css', './comum/kit-facil.js', './comum/kit-facil.css', './comum/kit-jogo.js', './dados.js', './conta.js', './documento.js', './telas.js', './perguntas.js', './casca.js', './antigos.html', './pagina.css', './copia.js', './fonts/atkinson-next.woff2', './fonts/outfit.woff2', './manifest.webmanifest', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/favicon-32.png'];
const LIBS = ['cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(APP)).then(() => self.skipWaiting()));
});
// os apps dividem o mesmo endereço (github.io): cada um só apaga as próprias cópias antigas
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('eletrica-facil-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (!url.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => { // confere com o servidor: nunca junta arquivo novo com antigo
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true, cacheName: CACHE }).then(r => r || caches.match('./index.html', { cacheName: CACHE }))));
  } else if (LIBS.includes(url.hostname) || url.href.startsWith('https://www.gstatic.com/firebasejs/')) { // inclui o login e o PDF, para usar sem internet
    // cópia "opaca" (guardada sem CORS) não passa na conferência da impressão digital (SRI): busca de novo
    e.respondWith(caches.match(req, { cacheName: CACHE }).then(hit => (hit && hit.type !== 'opaque') ? hit : fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res;
    })));
  }
  // o resto (API do GitHub da sincronização, envio de avaliações) passa direto pela rede
});
