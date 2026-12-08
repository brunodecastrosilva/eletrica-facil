// Elétrica Fácil · uso sem internet (modelo do Projeto Fácil).
// Arquivos do app: busca a versão nova primeiro e usa a guardada se estiver sem internet.
// Bibliotecas (QR code, PDF, fontes) têm versão fixa: usa a guardada.
// O cache leva a versão do app (package.json); cada app só apaga as próprias cópias antigas,
// porque os apps do projeto dividem o mesmo endereço (github.io).
const CACHE = 'eletrica-facil-5.17.1';
const ESPERA = 3000;   // quanto a rede tem para responder antes da cópia guardada
let lento = 0;         // quando a rede passou do prazo pela última vez
const APP = ['./', './index.html', './estilo.css', './quadro.css', './icones.js', './motor.js', './documento.js', './quadro.js', './quadro3d.js', './vendor/three.min.js', './quadro3d/modelo.json', './quadro3d/atlas.webp', './telas.js', './circuitos.js', './raio.js', './guia.js', './casca.js', './comum/kit-facil.js', './comum/kit-facil.css', './comum/kit-jogo.js', './manifest.webmanifest', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/perigo.png'];
const LIBS = ['cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

// as bibliotecas que o app só baixa quando usa (o PDF e o QR code do Pix) vêm junto na instalação (5.16.0, G-8): sem
// isso, quem instalava o app e nunca tinha feito um PDF com internet ficava sem PDF e sem QR code na obra, sem sinal.
// Vão com CORS, para a impressão digital (SRI) conferir; se o CDN não responder, a instalação segue sem elas.
const LIBS_JA = ['https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js'];
self.addEventListener('install', e => {
  const libs = c => Promise.all(LIBS_JA.map(u => fetch(u, { mode: 'cors' }).then(r => r.ok ? c.put(u, r) : null).catch(() => null)));
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(APP).then(() => libs(c))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('eletrica-facil-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // só responde pelo que é deste app (os outros apps do mesmo endereço têm o próprio service worker)
    if (!url.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
    // confere com o servidor (nunca junta arquivo novo com antigo). Com sinal fraco (5.17.0), a rede tem 3 s e depois vale
    // a cópia guardada; a resposta da rede, se vier, ainda atualiza a cópia. Depois de um atraso, o resto da mesma
    // abertura (15 s) vai direto à cópia, para não juntar arquivo guardado com arquivo novo da rede.
    const guardada = () => caches.match(req, { ignoreSearch: true, cacheName: CACHE });
    let guardar = null, chegou = false;
    const rede = fetch(req, { cache: 'no-cache' }).then(res => { chegou = true;
      if (res.ok) { const copy = res.clone(); guardar = caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    });
    e.waitUntil(rede.then(() => guardar).catch(() => null));
    const prazo = new Promise(ok => setTimeout(ok, Date.now() - lento < 15000 ? 0 : ESPERA))
      .then(() => chegou ? rede : guardada().then(r => { if (r) lento = Date.now(); return r || rede; }));
    e.respondWith(Promise.race([rede, prazo]).catch(() => guardada()).then(r => r || caches.match('./index.html', { cacheName: CACHE })));
  } else if (LIBS.includes(url.hostname)) {
    // cópia "opaca" (guardada sem CORS) não passa na conferência da impressão digital (SRI): busca de novo
    e.respondWith(caches.match(req, { cacheName: CACHE }).then(hit => (hit && hit.type !== 'opaque') ? hit : fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res;
    })));
  }
  // o resto (API do GitHub da sincronização, envio de avaliações) passa direto pela rede
});
