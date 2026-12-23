/* Elétrica Fácil · o miolo do quadro do Início em WebGL (5.11.0, escolha do Bruno em 02/12/2026: opção B).

   quadro.js continua montando o quadro inteiro em HTML e CSS: é a fonte do desenho, o que os testes leem e o que aparece
   enquanto isto carrega, ou se o aparelho não tiver WebGL. Aqui o miolo da caixa (fundo, trilhos, barramentos, aparelhos,
   pente e cabos) é desenhado numa tela atrás da cena de CSS, com a mesma câmera, e as faces de CSS do miolo somem. A
   parede, a moldura, a porta e o menu continuam em CSS, na frente.

   O que muda para quem olha: os cabos são tubos, de qualquer ângulo; e o navegador deixa de compor centenas de camadas.
   As faces vêm fotografadas do próprio app (quadro3d/atlas.webp) e os eixos dos cabos, de quadro3d/modelo.json; quem gera
   os dois é ferramentas/quadro3d.mjs. */
import * as T from './vendor/three.min.js';

const AQUI = new URL('.', import.meta.url);
let tela = null, R = null, cena = null, camera = null, raizM = null, atual = null, chave = '', rodando = false, perdeu = false;

/* o preparo é feito aos pedaços (5.18.0): entre um e outro, o aparelho desenha a tela e atende o toque. Num celular lento,
   montar os cabos, compilar e desenhar pela primeira vez, tudo de uma vez, prendia a tela por quase um segundo */
const respira = () => new Promise(ok => setTimeout(ok, 0));

const Atributo = Object.getPrototypeOf(T.Float32BufferAttribute);   // o BufferAttribute do three.js
const junta = geos => {   // várias malhas numa só
  let nv = 0, ni = 0, v = 0, i = 0; for (const g of geos) { nv += g.getAttribute('position').count; ni += g.getIndex().count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = new Uint32Array(ni);
  for (const g of geos) { const p = g.getAttribute('position'), x = g.getIndex().array;
    pos.set(p.array, v * 3); nor.set(g.getAttribute('normal').array, v * 3); for (let k = 0; k < x.length; k++) idx[i + k] = x[k] + v;
    v += p.count; i += x.length; g.dispose(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new Atributo(pos, 3)); g.setAttribute('normal', new Atributo(nor, 3)); g.setIndex(new Atributo(idx, 1)); return g;
};

async function carregar() {
  const [modelo, img] = await Promise.all([
    fetch(new URL('quadro3d/modelo.json', AQUI)).then(r => { if (!r.ok) throw new Error('modelo'); return r.json(); }),
    new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => erro(new Error('atlas')); i.src = new URL('quadro3d/atlas.webp', AQUI).href; }).then(i => i.decode().then(() => i, () => i))]);
  await respira();
  tela = document.createElement('canvas'); tela.className = 'qd-tela3d'; tela.setAttribute('aria-hidden', 'true');
  R = new T.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, powerPreference: 'low-power' }); R.setClearColor(0, 0);
  tela.addEventListener('webglcontextlost', e => { e.preventDefault(); perdeu = true; atual?.raiz.classList.remove('qd-3d'); });   // sem a placa de vídeo, volta o desenho em CSS
  tela.addEventListener('webglcontextrestored', () => { perdeu = false; chave = ''; atual?.raiz.classList.add('qd-3d'); });
  cena = new T.Scene(); camera = new T.Camera(); raizM = new T.Group(); raizM.matrixAutoUpdate = false; cena.add(raizM);
  cena.add(new T.HemisphereLight(0xffffff, 0x777770, 1.9)); const sol = new T.DirectionalLight(0xffffff, 1.6); sol.position.set(-.5, .9, 1); cena.add(sol);
  // as faces: cada foto colada num retângulo, no lugar da face; as opacas numa malha, as que têm transparência em outra
  const tex = new T.Texture(img); tex.colorSpace = T.SRGBColorSpace; tex.premultiplyAlpha = true; tex.anisotropy = R.capabilities.getMaxAnisotropy(); tex.needsUpdate = true;
  const { largura: L, altura: A } = modelo, grupos = [{ pos: [], uv: [], idx: [] }, { pos: [], uv: [], idx: [] }];
  for (const f of modelo.faces) { const G = grupos[f.t], m = f.m, [x, y, w, h] = f.q, [ax, ay, aw, ah] = f.uv, b = G.pos.length / 3;
    for (const [px, py] of [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]) G.pos.push(m[0] * px + m[4] * py + m[12], m[1] * px + m[5] * py + m[13], m[2] * px + m[6] * py + m[14]);
    const u0 = (ax + .5) / L, u1 = (ax + aw - .5) / L, v0 = 1 - (ay + .5) / A, v1 = 1 - (ay + ah - .5) / A; G.uv.push(u0, v0, u1, v0, u1, v1, u0, v1); G.idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  grupos.forEach((G, t) => { if (!G.idx.length) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(G.pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(G.uv, 2)); g.setIndex(G.idx);
    const m = new T.Mesh(g, new T.MeshBasicMaterial(t ? { map: tex, side: T.DoubleSide, transparent: true, premultipliedAlpha: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 } : { map: tex, side: T.DoubleSide }));
    m.frustumCulled = false; m.renderOrder = t; raizM.add(m); });
  await respira();
  // os cabos: tubos, com a curva lisa; as luvas e os anilhos, tubinhos
  const porCor = new Map(); let t0 = performance.now();
  for (const t of modelo.tubos) { if (performance.now() - t0 > 6) { await respira(); t0 = performance.now(); }
    const P = t.pts.map(q => new T.Vector3(q[0], q[1], q[2])); let g;
    if (P.length === 2) { const c = P[1].distanceTo(P[0]); g = new T.CylinderGeometry(t.r, t.r, c, 14); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), P[1].clone().sub(P[0]).normalize())); g.translate((P[0].x + P[1].x) / 2, (P[0].y + P[1].y) / 2, (P[0].z + P[1].z) / 2); }
    else g = new T.TubeGeometry(new T.CatmullRomCurve3(P, false, 'centripetal'), Math.min(400, P.length * 3), t.r, 10, false);
    (porCor.get(t.cor) || porCor.set(t.cor, []).get(t.cor)).push(g); }
  for (const [cor, geos] of porCor) { const m = new T.Mesh(junta(geos), new T.MeshStandardMaterial({ color: cor, roughness: .42, metalness: 0, side: T.DoubleSide })); m.frustumCulled = false; raizM.add(m); }
  // a compilação e o envio das fotos à placa de vídeo vêm antes do primeiro desenho, que assim sai rápido
  await respira(); await R.compileAsync(cena, camera).catch(() => null);
  R.initTexture(tex); await respira();
}

let pronto = null, carregado = false;
const PRE = new T.Matrix4(), M = new T.Matrix4();

/* a área da tela: o quadro passa das bordas do palco (na tela larga, a câmera o aumenta), então a tela cobre o pedaço do
   Início que está à vista, em medidas do palco */
function area(palco) {
  const r = palco.getBoundingClientRect(), W = palco.offsetWidth, H = palco.offsetHeight, s = r.width / W || 1, q = atual.raiz.getBoundingClientRect();
  const x0 = Math.floor((Math.max(q.left, 0) - r.left) / s), x1 = Math.ceil((Math.min(q.right, innerWidth) - r.left) / s), y0 = Math.floor((Math.max(q.top, 0) - r.top) / s), y1 = Math.ceil((Math.min(q.bottom, innerHeight) - r.top) / s);
  return { W, H, s, x0, y0, x1, y1 };
}

function desenha(palco, a) {
  const { W, H, s, x0, y0, x1, y1 } = a, Wc = x1 - x0, Hc = y1 - y0; if (Wc < 2 || Hc < 2) return;
  const d = parseFloat(getComputedStyle(palco).perspective) || 1100, dpr = Math.min(window.devicePixelRatio || 1, 2), lw = Math.min(4096, Math.round(Wc * s * dpr)), lh = Math.min(4096, Math.round(Hc * s * dpr));
  if (tela.width !== lw || tela.height !== lh) R.setSize(lw, lh, false);
  tela.style.cssText = `left:${x0}px;top:${y0}px;width:${Wc}px;height:${Hc}px`;
  // a mesma câmera do CSS: a cadeia de transformações de .qd-cam, .qd-dedo e .qd-gira, e a perspectiva de .qd-palco
  let m = new DOMMatrix(); for (const e of atual.cad) m = m.translate(e.offsetLeft, e.offsetTop).multiply(new DOMMatrix(getComputedStyle(e).transform));
  PRE.set(1, 0, 0, -W / 2, 0, -1, 0, H / 2, 0, 0, 1, -d, 0, 0, 0, 1); raizM.matrix.multiplyMatrices(PRE, M.fromArray(m.toFloat64Array())); raizM.matrixWorldNeedsUpdate = true;
  const n = 150, f = 6000; camera.projectionMatrix.set(2 * d / Wc, 0, -(W - x0 - x1) / Wc, 0, 0, 2 * d / Hc, -(y0 + y1 - H) / Hc, 0, 0, 0, -(f + n) / (f - n), -2 * f * n / (f - n), 0, 0, -1, 0); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  R.render(cena, camera);
}

/* o laço só roda enquanto algo mexe (5.16.0, G-7 de 08/12/2026): parado, ele lia três estilos e a posição do quadro a
   cada quadro de vídeo, para sempre, e acordava o processador 60 vezes por segundo no Início. Agora, depois de 30
   quadros sem mudança, ele para; acorda quando a cena pode mudar: estilo mudado pelo quadro.js (o dedo e a mola),
   animação ou transição de CSS que começa, tela que muda de tamanho ou rola, e aba que volta a aparecer. */
let parados = 0;
function quadro() {
  if (!atual || !atual.raiz.isConnected) { rodando = false; atual = null; return; }
  if (perdeu || document.hidden || !atual.palco.offsetParent) { rodando = false; return; }
  const a = area(atual.palco), c = atual.cad.map(e => getComputedStyle(e).transform).join('|') + '|' + [a.W, a.H, a.s.toFixed(4), a.x0, a.y0, a.x1, a.y1].join('|');
  if (c === chave) { if (++parados > 30 && !atual.raiz.getAnimations({ subtree: true }).some(x => x.playState === 'running')) { rodando = false; return; } }
  else { parados = 0; chave = c; desenha(atual.palco, a); }
  requestAnimationFrame(quadro);
}
function acordar() { parados = 0; if (!rodando && atual) { rodando = true; requestAnimationFrame(quadro); } }
['resize', 'scroll'].forEach(t => addEventListener(t, acordar, { passive: true }));
if (window.visualViewport) visualViewport.addEventListener('resize', acordar);
document.addEventListener('visibilitychange', acordar);

export const pronta = () => carregado;
/* busca os arquivos e prepara a cena, uma vez só; diz se deu certo */
export const preparar = () => (pronto ||= carregar().then(() => (carregado = true), () => false));

/* chamado por quadro.js a cada vez que o Início é montado, com a cena já preparada */
export function ligar(raiz) {
  if (!carregado) return;
  const palco = raiz.querySelector('.qd-palco'); if (!palco) return;
  if (!raiz.isConnected) return;
  palco.prepend(tela); atual = { raiz, palco, cad: ['.qd-cam', '.qd-dedo', '.qd-gira'].map(s => palco.querySelector(s)) }; chave = '';
  if (!perdeu) raiz.classList.add('qd-3d'); desenha(palco, area(palco)); acordar();
  if (raiz._qd3dVigia) return; raiz._qd3dVigia = true;
  new MutationObserver(acordar).observe(raiz, { attributes: true, attributeFilter: ['style', 'class'], subtree: true });
  ['animationstart', 'transitionrun', 'pointerdown', 'pointermove'].forEach(t => raiz.addEventListener(t, acordar, { passive: true }));
}
