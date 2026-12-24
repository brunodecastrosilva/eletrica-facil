#!/usr/bin/env node
/* Elétrica Fácil · gera o modelo em 3D do quadro do Início (5.11.0).

   O quadro é desenhado por quadro.js em HTML e CSS. No app, o miolo da caixa (fundo, trilhos, barramentos, aparelhos,
   pente e cabos) é mostrado em WebGL por quadro3d.js, com os cabos em tubos. Este roteiro tira do próprio app o que o
   WebGL precisa, para os dois nunca divergirem:

     quadro3d/atlas.webp   a foto de cada face do miolo, todas numa imagem só (WebP sem perda: 1/6 do PNG, os mesmos pixels;
                           o navegador não grava WebP sem perda, então a conversão pede o Python com o Pillow)
     quadro3d/modelo.json  onde cada face fica no espaço e na imagem, o eixo de cada cabo e a marca dos arquivos de origem

   Uso: node ferramentas/quadro3d.mjs      (sempre que quadro.js ou quadro.css mudarem; um teste acusa o esquecimento)

   gerar(page) recebe uma página do Playwright com o Início aberto, a entrada terminada e escala de tela 4. */
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const FORA = 'Moldura da caixa';   // fica no CSS: é a borda da abertura, na frente do miolo

/* a marca dos arquivos de origem: muda quando o desenho muda */
export async function marca(raiz = RAIZ) {
  const h = createHash('sha256');
  for (const f of ['quadro.js', 'quadro.css']) h.update(await readFile(resolve(raiz, f)));
  return h.digest('hex').slice(0, 16);
}

export async function gerar(page) {
  // 1. no app: os eixos dos cabos, a lista das faces e o estúdio onde cada face posa sozinha, de frente
  const { tubos, faces } = await page.evaluate(FORA => {
    const gira = document.querySelector('.qd-gira'), raiz = document.querySelector('.qd');
    const r3 = a => a.map(k => +k.toFixed(3)), d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const simplifica = (p, tol) => { if (p.length < 3) return p; const [a, b] = [p[0], p[p.length - 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let m = 0, k = 0; for (let i = 1; i < p.length - 1; i++) { const d = Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / L; if (d > m) { m = d; k = i; } } return m <= tol ? [a, b] : [...simplifica(p.slice(0, k + 1), tol).slice(0, -1), ...simplifica(p.slice(k), tol)]; };
    // a posição de um elemento no espaço do quadro: a cadeia de transformações até .qd-gira
    const lugar = el => { let M = new DOMMatrix(); const cad = []; for (let e = el; e !== gira; e = e.parentElement) cad.unshift(e);
      for (const e of cad) { const cs = getComputedStyle(e), o = cs.transformOrigin.split(' ').map(parseFloat), t = cs.transform === 'none' ? new DOMMatrix() : new DOMMatrix(cs.transform); M = M.translate(e.offsetLeft || 0, e.offsetTop || 0).translate(o[0], o[1], o[2] || 0).multiply(t).translate(-o[0], -o[1], -(o[2] || 0)); }
      return M; };
    // os cabos: cada peça desenhada vira pontos no espaço; as peças de um cabo viram um caminho só, com a dobra arredondada
    const porCabo = new Map(), tubos = [];
    for (const svg of gira.querySelectorAll('svg.qd-cabo[data-c]')) { if (/^duto/.test(svg.dataset.c)) continue;   // os eletrodutos ficam dentro da parede
      const M = lugar(svg), vb = svg.viewBox.baseVal, c = svg.children[1], T = c.getTotalLength(), n = Math.max(1, Math.ceil(T / .5)), pp = [];
      for (let i = 0; i <= n; i++) { const q = c.getPointAtLength(T * i / n); pp.push([q.x, q.y]); }
      const peca = { pts: simplifica(pp, .02).map(q => { const p = M.transformPoint(new DOMPoint(q[0] - vb.x, q[1] - vb.y, 0)); return r3([p.x, p.y, p.z]); }), cor: c.getAttribute('stroke'), r: +c.getAttribute('stroke-width') / 2 };
      (porCabo.get(svg.dataset.c) || porCabo.set(svg.dataset.c, []).get(svg.dataset.c)).push(peca); }
    for (const pecas of porCabo.values()) { const liga = (i, j) => pecas[i] && pecas[j] && d3(pecas[i].pts[pecas[i].pts.length - 1], pecas[j].pts[0]) < .06, sai = [];
      pecas.forEach((t, n) => { const u = sai[sai.length - 1];
        if (u && liga(n - 1, n)) { const ant = pecas[n - 1], A = u.pts[u.pts.length - 2], J = t.pts[0], B = t.pts[1], la = d3(A, J), lb = d3(B, J);
          // a dobra não pode ser mais fechada que o próprio cabo; um trecho reto entre duas dobras dá metade para cada uma
          const da = ant.pts.length === 2 && liga(n - 2, n - 1) ? la / 2 : la - .1, db = t.pts.length === 2 && liga(n, n + 1) ? lb / 2 : lb - .1, q = Math.max(.5, Math.min(Math.max(3, t.r * 1.5), da, db));
          const P0 = J.map((k, i) => k + (A[i] - k) / la * q), P2 = J.map((k, i) => k + (B[i] - k) / lb * q), arco = [];
          for (let s = 0; s <= 8; s++) { const v = s / 8; arco.push(r3(J.map((k, i) => (1 - v) * (1 - v) * P0[i] + 2 * v * (1 - v) * k + v * v * P2[i]))); }
          u.pts = [...u.pts.slice(0, -1), ...arco, ...t.pts.slice(1)]; }
        else sai.push({ ...t, pts: [...t.pts] }); });
      tubos.push(...sai); }
    // as pontas: a luva de cada terminal e o anilho dos cabos dos circuitos, em tubinhos
    for (const svg of gira.querySelectorAll(':scope > svg.qd-svg:not(.qd-cabo)')) { const M = lugar(svg), vb = svg.viewBox.baseVal, em3 = (x, y) => { const p = M.transformPoint(new DOMPoint(x - vb.x, y - vb.y, 0)); return r3([p.x, p.y, p.z]); };
      svg.querySelectorAll('g[transform]').forEach(t => { const [, x, y, ang] = t.getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)/).map(Number), s = ang ? -1 : 1, c = t.children[1]; tubos.push({ pts: [em3(x, y), em3(x, y + 4.2 * s)], cor: c.getAttribute('stroke'), r: +c.getAttribute('stroke-width') / 2, curto: 1 }); });
      svg.querySelectorAll('rect[fill="#F4C92E"]').forEach(r => { const x = +r.getAttribute('x'), y = +r.getAttribute('y'), w = +r.getAttribute('width'); tubos.push({ pts: [em3(x + w / 2, y), em3(x + w / 2, y + 2.3)], cor: '#F4C92E', r: w / 2, curto: 1 }); }); }
    // as faces do miolo
    const tres = e => getComputedStyle(e).transform.startsWith('matrix3d'), alvos = [], faces = [];
    for (const g of gira.querySelectorAll('[data-g]')) { if (g.dataset.g === FORA) continue;
      for (const el of g.querySelectorAll('.qd-f')) { const pai = el.parentElement.closest('.qd-f'); if (pai && !tres(el)) continue;   // pintada junto com a face que a contém
        faces.push({ m: [...lugar(el).toFloat32Array()].map(k => +k.toFixed(4)), w: el.offsetWidth || +el.getAttribute('width'), h: el.offsetHeight || +el.getAttribute('height') }); alvos.push(el); } }
    const st = document.createElement('style'); st.textContent = 'html,body{background:transparent!important}body *{visibility:hidden!important}#qd-foto,#qd-foto *{visibility:visible!important}#qd-foto{position:absolute;left:0;top:0;width:900px;height:700px;z-index:99999}'; document.head.appendChild(st);
    const foto = document.createElement('div'); foto.id = 'qd-foto'; raiz.appendChild(foto); raiz.style.background = 'transparent';
    window.__posa = i => { const el = alvos[i], c = el.cloneNode(true), de = [...el.querySelectorAll('.qd-f')], para = [...c.querySelectorAll('.qd-f')]; de.forEach((e, k) => { if (alvos.includes(e)) para[k].remove(); });
      c.style.transform = 'none'; c.style.left = '24px'; c.style.top = '24px'; foto.innerHTML = ''; foto.appendChild(c); const r = foto.getBoundingClientRect(); return { x: r.left, y: r.top }; };
    window.__fotos = [];
    return { tubos, faces };
  }, FORA);

  // 2. a foto de cada face, com fundo transparente; na página, o recorte do que tem tinta
  for (let i = 0; i < faces.length; i++) {
    const o = await page.evaluate(i => window.__posa(i), i), f = faces[i];
    const png = await page.screenshot({ omitBackground: true, clip: { x: o.x, y: o.y, width: Math.min(900, Math.ceil(f.w) + 48), height: Math.min(700, Math.ceil(f.h) + 48) } });
    await page.evaluate(async ([i, b64]) => { const bin = atob(b64), oct = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) oct[k] = bin.charCodeAt(k);
      const bm = await createImageBitmap(new Blob([oct], { type: 'image/png' })), c = new OffscreenCanvas(bm.width, bm.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bm, 0, 0);
      const d = x.getImageData(0, 0, bm.width, bm.height).data; let x0 = bm.width, y0 = bm.height, x1 = -1, y1 = -1, tinta = 0, meio = 0, furo = 0;
      for (let y = 0, k = 3; y < bm.height; y++) for (let xx = 0; xx < bm.width; xx++, k += 4) { const a = d[k]; if (a) { tinta++; if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; if (a >= 8 && a < 240) meio++; } }
      if (x1 < 0) { window.__fotos[i] = null; return; }
      const w = x1 - x0 + 1, h = y1 - y0 + 1; for (let y = y0; y <= y1; y++) for (let xx = x0; xx <= x1; xx++) if (d[(y * bm.width + xx) * 4 + 3] < 250) furo++;
      window.__fotos[i] = { bm, x0, y0, w, h, t: meio > .6 * tinta || furo > .004 * w * h ? 1 : 0 }; }, [i, png.toString('base64')]);
  }

  // 3. o atlas: todas as fotos numa imagem; as faces grandes, que são só degradê, entram em metade do tamanho
  const sai = await page.evaluate(faces => { const E = 4, L = 2048, B = 6, itens = [];
    faces.forEach((f, i) => { const p = window.__fotos[i]; if (!p) return; const s = p.w * p.h > 520 * 520 ? .5 : 1; itens.push({ f, p, s, w: Math.ceil(p.w * s), h: Math.ceil(p.h * s) }); });
    const ordem = [...itens].sort((a, b) => b.h - a.h); let x = B, y = B, alto = 0;
    for (const it of ordem) { if (x + it.w + B > L) { x = B; y += alto + B; alto = 0; } it.ax = x; it.ay = y; x += it.w + B; alto = Math.max(alto, it.h); }
    const A = y + alto + B, c = new OffscreenCanvas(L, A), g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    for (const it of itens) { const { p } = it;
      if (!it.p.t) g.drawImage(p.bm, p.x0, p.y0, p.w, p.h, it.ax - 3, it.ay - 3, it.w + 6, it.h + 6);   // face opaca: a borda se espalha pela folga, para a emenda entre faces não abrir de longe
      g.clearRect(it.ax, it.ay, it.w, it.h); g.drawImage(p.bm, p.x0, p.y0, p.w, p.h, it.ax, it.ay, it.w, it.h); }
    return c.convertToBlob({ type: 'image/png' }).then(b => new Promise(r => { const fr = new FileReader(); fr.onload = () => r({ png: fr.result.split(',')[1], largura: L, altura: A,
      faces: itens.map(it => ({ m: it.f.m, q: [+(it.p.x0 / E - 24).toFixed(2), +(it.p.y0 / E - 24).toFixed(2), +(it.p.w / E).toFixed(2), +(it.p.h / E).toFixed(2)], uv: [it.ax, it.ay, it.w, it.h], t: it.p.t })) }); fr.readAsDataURL(b); })); }, faces);
  return { modelo: { origem: await marca(), largura: sai.largura, altura: sai.altura, faces: sai.faces, tubos }, atlas: Buffer.from(sai.png, 'base64') };
}

// PNG → WebP sem perda, pixel por pixel igual (exact guarda até a cor sob o alfa zero)
function webpSemPerda(png) {
  const py = "import sys,io;from PIL import Image;b=io.BytesIO();Image.open(io.BytesIO(sys.stdin.buffer.read())).save(b,'WEBP',lossless=True,quality=100,method=6,exact=True);sys.stdout.buffer.write(b.getvalue())";
  try { return execFileSync('python3', ['-c', py], { input: png, maxBuffer: 1 << 26 }); }
  catch (e) { throw new Error('a conversão do atlas para WebP precisa do Python 3 com o Pillow (pip install pillow): ' + e.message); }
}

export async function gravar({ modelo, atlas }, raiz = RAIZ) {
  await mkdir(resolve(raiz, 'quadro3d'), { recursive: true });
  const webp = webpSemPerda(atlas);
  await writeFile(resolve(raiz, 'quadro3d/atlas.webp'), webp);
  await writeFile(resolve(raiz, 'quadro3d/modelo.json'), JSON.stringify(modelo));
  return `quadro3d: ${modelo.faces.length} faces, ${modelo.tubos.length} tubos, atlas ${modelo.largura}×${modelo.altura} (${Math.round(webp.length / 1024)} kB), origem ${modelo.origem}`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { servir } = await import('../comum/servidor.mjs'), { chromium } = await import('playwright');
  const s = await servir(RAIZ, { porta: 0 }), b = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
  const ctx = await b.newContext({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 4 }), page = await ctx.newPage();
  await page.addInitScript(() => { try { localStorage.setItem('eletricafacil.formato', '4'); localStorage.setItem('eletricafacil.ajustes', JSON.stringify({ nome: '', fone: '', hora: 12000 })); localStorage.setItem('eletricafacil.sem3d', '1'); } catch {} });
  await page.goto(s.url); await page.waitForSelector('.qd-gira', { state: 'attached' }); await page.waitForTimeout(4000);
  console.log(await gravar(await gerar(page)));
  await b.close(); await s.fechar?.();
}
