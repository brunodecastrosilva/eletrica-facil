// Elétrica Fácil · uso sem internet e abertura rápida.
// O cache leva a versão do app (package.json) e é guardado inteiro na instalação: a cópia do aparelho é sempre de uma
// versão só. Cada app só apaga as próprias cópias antigas, porque os apps do projeto dividem o mesmo endereço (github.io).
//
// Como o app abre (5.18.0): o service worker faz uma pergunta só à rede, "o que está no ar?" (o package.json, menos de
// 1 kB, com a data da publicação). Se é o mesmo que ele tem, ou se a rede não responde em ESPERA, o app abre inteiro da
// cópia. Se saiu versão nova, esta abertura vem toda da rede, já na versão nova, e o service worker novo guarda a cópia.
// Antes, cada arquivo perguntava à rede antes de abrir: mais de 20 idas e vindas a cada abertura.
const CACHE = 'eletrica-facil-5.18.1';
const LIBS_CACHE = 'eletrica-facil-bibliotecas'; // não leva a versão: atualizar o app não apaga o que faz o PDF e o QR code
const ESPERA = 1000;   // quanto a pergunta à rede pode segurar a abertura
const APP = ['./', './index.html', './package.json', './tema.js', './estilo.css', './quadro.css', './icones.js', './motor.js', './documento.js', './quadro.js', './quadro3d.js', './vendor/three.min.js', './quadro3d/modelo.json', './quadro3d/atlas.webp', './telas.js', './circuitos.js', './raio.js', './guia.js', './casca.js', './comum/kit-facil.js', './comum/kit-facil.css', './comum/kit-jogo.js', './fonts/atkinson-hyperlegible-next.woff2', './fonts/atkinson-hyperlegible-mono.woff2', './fonts/red-hat-display.woff2', './manifest.webmanifest', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/perigo.png'];
const LIBS = ['cdnjs.cloudflare.com'];
// as bibliotecas que o app só baixa quando usa (o PDF e o QR code do Pix) vêm junto na instalação (5.16.0, G-8): sem
// isso, quem instalava o app e nunca tinha feito um PDF com internet ficava sem PDF e sem QR code na obra, sem sinal.
// Vão com CORS, para a impressão digital (SRI) conferir; se o CDN não responder, a instalação segue sem elas.
const LIBS_JA = ['https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js'];

const conferindo = u => new Request(u, { cache: 'no-cache' }); // confere com o servidor, sem aceitar a cópia do navegador
const guardada = req => caches.match(req, { ignoreSearch: true, cacheName: CACHE });
// a versão e a data da publicação (o GitHub Pages dá a mesma data a todos os arquivos de um envio)
const marca = async r => ({ versao: (await r.clone().json()).version, data: r.headers.get('last-modified') || '' });
// o GitHub Pages deixa o navegador reaproveitar cada arquivo por 10 minutos sem perguntar a ninguém: logo depois de uma
// publicação, a página nova vinha com arquivos antigos dessa memória. Sem esse prazo, ele sempre passa por aqui
const semPrazo = r => { if (!r.ok) return r; const h = new Headers(r.headers); h.set('cache-control', 'no-cache'); return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h }); };
// baixa todos e só então guarda: a cópia não fica com uma parte de cada versão
const guardarApp = c => Promise.all(APP.map(async u => { const r = await fetch(conferindo(u)); if (!r.ok) throw new Error(`${u}: ${r.status}`); return [u, semPrazo(r)]; }))
  .then(L => Promise.all(L.map(([u, r]) => c.put(u, r))));

self.addEventListener('install', e => {
  const app = caches.open(CACHE).then(async c => {
    await guardarApp(c);
    // o endereço ainda servia outra versão no meio da publicação: não instala pela metade, e tenta na próxima abertura
    const { versao } = await marca(await c.match('./package.json'));
    if (CACHE !== `eletrica-facil-${versao}`) throw new Error(`no ar está a ${versao}`);
  });
  const libs = () => caches.open(LIBS_CACHE).then(c => Promise.all(LIBS_JA.map(async u => { if (await c.match(u)) return; const r = await fetch(u, { mode: 'cors' }); if (r.ok) await c.put(u, r); }))).catch(() => null);
  e.waitUntil(app.then(libs).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('eletrica-facil-') && k !== CACHE && k !== LIBS_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

let daRede = false;    // decidido a cada abertura: os arquivos da página vêm do mesmo lugar que ela
/* o que está no ar é o que está guardado? Sem resposta a tempo, vale a cópia */
async function perguntar(e) {
  // no fim do prazo o pedido é cortado: pendurado, ele seguraria também a pergunta da próxima abertura
  const corta = new AbortController(), prazo = setTimeout(() => corta.abort(), ESPERA);
  const ar = await fetch(conferindo('./package.json'), { signal: corta.signal }).then(r => r.ok ? marca(r) : null).catch(() => null);
  clearTimeout(prazo);
  if (!ar) return false;
  const aqui = await caches.match('./package.json', { cacheName: CACHE }).then(r => r ? marca(r) : null).catch(() => null);
  if (!aqui) return true;
  if (ar.versao !== aqui.versao) return true;
  if (ar.data === aqui.data) return false;
  // saiu publicação nova com a mesma versão: esta abertura vem da rede e a cópia é refeita inteira
  e.waitUntil(caches.open(CACHE).then(guardarApp).catch(() => null));
  return true;
}
async function doApp(e) {
  const req = e.request, abrindo = req.mode === 'navigate';
  if (abrindo) daRede = await perguntar(e);
  const copia = () => guardada(req), rede = () => fetch(req, { cache: 'no-cache' }).then(semPrazo);
  if (!daRede) { const r = await copia(); if (r) return r; }
  try { return await rede(); }
  catch (erro) {
    const r = await copia() || (abrindo && await caches.match('./index.html', { cacheName: CACHE }));
    if (r) return r;
    throw erro;
  }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // só responde pelo que é deste app (os outros apps do mesmo endereço têm o próprio service worker)
    if (url.pathname.startsWith(new URL('./', self.registration.scope).pathname)) e.respondWith(doApp(e));
  } else if (LIBS.includes(url.hostname)) {
    // cópia "opaca" (guardada sem CORS) não passa na conferência da impressão digital (SRI): busca de novo
    e.respondWith(caches.match(req, { cacheName: LIBS_CACHE }).then(hit => (hit && hit.type !== 'opaque') ? hit : fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(LIBS_CACHE).then(c => c.put(req, copy))); } // erro passageiro do CDN não fica guardado
      return res;
    })));
  }
  // o resto (API do GitHub da sincronização, envio de avaliações) passa direto pela rede
});
