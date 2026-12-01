/* O Início do Elétrica Fácil: um quadro de distribuição.

   A instalação (revista em 01/12/2026, a pedido do Bruno): em cima, o disjuntor geral (1 polo), o interruptor
   diferencial (IDR, dois módulos) e o DPS, nessa ordem; embaixo, os quatro disjuntores dos circuitos, com o pente nos
   bornes de cima. A alimentação entra por baixo e os circuitos saem por cima. A fase do ramal sobe pela esquerda até o
   borne de cima do geral e sai dele, por uma volta pela lateral, para o borne de cima do IDR; desse borne sai a
   derivação, curta, para o DPS, que fica antes do IDR e descarrega no BEP. O neutro da alimentação vai primeiro ao
   barramento verde, que é o BEP (barramento de equipotencialização principal), e só dali sobe para o IDR: é no BEP que
   o neutro é equipotencializado, e dali em diante neutro e proteção seguem separados (TN-S a partir do BEP; por isso
   basta um DPS, entre a fase e o BEP). A fase sai do IDR para o pente; o neutro sai para o barramento de neutro,
   isolado. Os dois barramentos ficam embaixo, presos no fundo: o BEP à esquerda, o de neutro à direita. O BEP recebe
   ainda o condutor de aterramento e o condutor de proteção de cada circuito. Nenhum cabo passa por trás dos aparelhos:
   as fases sobem pela esquerda; os neutros e as proteções, pela direita. De cada circuito saem três condutores para o
   mesmo eletroduto, em cima: a fase do disjuntor, um neutro e um condutor de proteção. A cada 10 s um disjuntor
   acende, com a linha dele no menu; os cabos não se acendem (pedido do Bruno, 01/12/2026).

   Os barramentos seguem os de um quadro de verdade (Steck, 8 terminais, 89 × 21 × 13 mm): uma barra de latão com um
   parafuso por terminal, presa em dois suportes de plástico, azuis no neutro e verdes no de proteção.

   Os aparelhos seguem as medidas dos desenhos dos fabricantes (conferidas em 01/12/2026), na escala de 24 px por módulo
   de 17,5 mm: minidisjuntor de 1 polo (os dos circuitos e o geral), 17,5 × 85 × 69 mm, com o nariz de 45 mm (DIN 43880; ABB SH200/SJ200); IDR de 2
   polos, 35 × 85 × 69 mm (ABB FH202); DPS monopolar, 17,5 × 90 × 74 mm, com o nariz de 45 mm, vermelho (Clamper Front).
   Sem marca nem texto nos aparelhos.

   Como é feito: caixas e fios são retângulos planos postos no espaço com CSS (perspective e preserve-3d), sem imagem de
   fundo nem biblioteca. Medidas em px do modelo: x para a direita, y para baixo, z para a frente; a dobradiça fica em
   x = 0, a caixa vai para a direita e a porta, aberta, para a esquerda. A cena inteira é enfeite (aria-hidden). Quem
   recebe o toque é uma camada parada, por cima, com um botão no lugar final de cada linha do menu: responde desde o
   primeiro instante, com a porta ainda fechada, e nunca se mexe. As regras, os tempos e o tema escuro ficam em quadro.css.

   Tudo fica em Quadro: html({ nome, escuro, animar, guia }), ligar(tela, { novo }), segurar(sim) e fecharNovo(). */
'use strict';
const Quadro = (() => {
  /* ---------- medidas (px do modelo) ---------- */
  const IX0 = 11, IY0 = -185;        // canto de cima, à esquerda, do interior da caixa (140 × 370)
  const LI = 140, PL = 158;          // largura do interior (quatro módulos de 30 e duas laterais de 10); largura da caixa por fora, e da porta
  const ZP = 34, ZD = 56;            // plano da parede; plano da porta
  const CY1 = -88, CY2 = 60;         // centro das duas fileiras de aparelhos
  const MOD = 24;                    // um módulo DIN (17,5 mm): a escala dos aparelhos é 24 px por 17,5 mm
  const IXS = [34, 58, 82, 106];     // os quatro módulos de cada fileira, em x do interior
  const ZT = -64, PROF = ZP - ZT;    // o fundo da caixa e a profundidade dela (cabe o aparelho de 69 mm sobre o trilho)
  const ZTR = ZT + 10;               // a frente do trilho, onde o aparelho encosta
  /* Bitolas (pedido do Bruno, 01/12/2026), na escala dos aparelhos (24 px por 17,5 mm), pelo diâmetro externo do cabo
     flexível de 750 V (catálogo SIL Flexsil, conferido em 01/12/2026): 10 mm², 5,9 mm; 4 mm², 4,0 mm; 2,5 mm², 3,4 mm. */
  const MM = MOD_PX => MOD_PX * 24 / 17.5;
  const FINO = 0.8;                  // os cabos são desenhados a 80% da medida real (decisão do Bruno, 01/12/2026): na medida inteira pareciam grossos
  const W10 = +(MM(5.9) * FINO).toFixed(1), W4 = +(MM(4.0) * FINO).toFixed(1), W25 = +(MM(3.4) * FINO).toFixed(1); // ramal principal e ligações internas; DPS; circuitos
  const BIT = [W25, W25, W25, W25];  // grossura do fio de cada circuito: todos de 2,5 mm²
  const AMP = [10, 16, 20, 32];      // corrente de cada disjuntor
  const E = 3;                       // a folha do menu e a etiqueta de perigo são escritas 3 vezes maiores e encolhidas: a letra miúda não esbarra no tamanho mínimo de letra do navegador
  const T_ENTRADA = 2650;            // duração da entrada, em ms (igual à da câmera, em quadro.css)
  const CAIXA_H = 660, K_MIN = 0.72, K_MAX = 1.5; // a altura que a porta precisa (px do desenho de 390 de largura) e os limites da escala
  const FOLGA_LARGA = 73.5;          // em tela larga cabem a porta e o quadro inteiro: o conjunto vai para o meio (px do desenho)

  // cores de cada peça: f(rente), t(opo), d(ireita), e(squerda), b(aixo)
  const CORPO = { f: '#EFEDE8', t: '#FBFAF7', d: '#CBC8C0', e: '#DAD7D0' };
  const NARIZ = { f: '#F7F6F2', t: '#FFFFFF', d: '#D4D1C9', e: '#E2DFD8' };
  const ALAV = { f: '#2B2D33', t: '#4A4D55', d: '#1B1C20', e: '#24262B', b: '#111214' };
  const TRILHO = { f: '#C3C5CA', t: '#E4E5E9', d: '#9A9DA4', e: '#B0B3B9' };
  const AZUL = { f: '#3F9BDF', t: '#74BCEF', d: '#2A7BBB', e: '#3588C9' };
  const VERDE = { f: '#2E9F5C', t: '#5BBF84', d: '#1F7A44', e: '#278B50' };
  const PENTE = { f: '#4A4D55', t: '#70747C', d: '#2B2D33', e: '#3A3D44' };
  const DOBRA = { f: '#E7E4DC', t: '#FBFAF7', d: '#C9C6BE', e: '#D6D3CB' };
  const LATAO = { f: '#D9B65A', t: '#F2D88E', d: '#A8862F', e: '#BF9C42' };
  const DPSC = { f: '#D8322E', t: '#EC5B52', d: '#A52420', e: '#BC2A26' }; // o vermelho do DPS
  // cores dos condutores (NBR 5410), fortes para se lerem sobre o fundo claro da caixa, cada uma com o seu contorno escuro
  const PRETO = '#26282E', VERM = '#D62A1E', AZ = '#1B6FD0', VD = '#17964A';
  const BORDA = { [PRETO]: '#0E0F12', [VERM]: '#8E1A12', [AZ]: '#0F4688', [VD]: '#0C5F2E' };
  const LUVA = { [W25]: '#2A62C9', [W4]: '#8E9299', [W10]: '#C8322B' }; // a luva do ilhós muda de cor com a bitola (2,5 azul; 4 cinza; 10 vermelha)

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n1 = v => +(+v).toFixed(1);

  /* ---------- peças em 3D ---------- */
  const face = (w, h, tf, estilo = '', dentro = '', cls = '') => `<div class="qd-f${cls ? ' ' + cls : ''}" style="width:${w}px;height:${h}px;transform:${tf}${estilo ? ';' + estilo : ''}">${dentro}</div>`;
  // face com letra: escrita E vezes maior e encolhida, para o navegador desenhá-la nítida mesmo com a câmera perto
  const ENC = `scale(${(1 / E).toFixed(5)})`;
  const nitida = (w, h, tf, dentro, cls = '') => `<div class="qd-f qd-nit${cls ? ' ' + cls : ''}" style="width:${w * E}px;height:${h * E}px;transform:${tf} ${ENC}">${dentro}</div>`;
  // caixa centrada em (x, y, z); "quais" diz que lados desenhar
  function caixa(x, y, z, w, h, d, C, frente = '', quais = 'ftde') {
    let o = '';
    if (quais.includes('f')) o += face(w, h, `translate3d(${x - w / 2}px,${y - h / 2}px,${z + d / 2}px)`, `background:${C.f}`, frente);
    if (quais.includes('t')) o += face(w, d, `translate3d(${x - w / 2}px,${y - h / 2 - d / 2}px,${z}px) rotateX(90deg)`, `background:${C.t}`);
    if (quais.includes('b')) o += face(w, d, `translate3d(${x - w / 2}px,${y + h / 2 - d / 2}px,${z}px) rotateX(-90deg)`, `background:${C.b}`);
    if (quais.includes('d')) o += face(d, h, `translate3d(${x + w / 2 - d / 2}px,${y - h / 2}px,${z}px) rotateY(90deg)`, `background:${C.d}`);
    if (quais.includes('e')) o += face(d, h, `translate3d(${x - w / 2 - d / 2}px,${y - h / 2}px,${z}px) rotateY(-90deg)`, `background:${C.e}`);
    return o;
  }
  const parafuso = (x, y) => `<i class="qd-pa" style="left:${x - 5}px;top:${y}px;background:#A3A6AD"></i><i class="qd-pb" style="left:${x - 4}px;top:${y + 4.25}px;background:#6C7078"></i>`;
  const luz = i => `<i class="qd-luz qd-l${i}"></i>`;
  /* aparelho: o corpo (encostado no trilho, 44 mm de fundo), com um parafuso de borne em cada ponta de cada polo; o
     nariz (45 mm de altura, até os 69 mm de fundo), com o desenho da frente; e a alavanca. Sem rótulo (pedido do Bruno). */
  function aparelho(cx, cy, w, polos, frente, alav, { alt = 116, nariz = 34, C = CORPO, N = NARIZ } = {}) {
    const zc = ZTR + 30, zn = ZTR + 60 + nariz / 2;
    let o = caixa(cx, cy, zc, w, alt, 60, C, `<i class="qd-ombro" style="top:27px;background:#C9C6BE"></i><i class="qd-ombro" style="top:${alt - 28}px;background:#C9C6BE"></i>` + polos.map(x => `<i class="qd-bocab" style="left:${x - 7}px;top:3px;background:#D6D3CB;box-shadow:inset 0 1.5px 2px rgba(22,23,26,.35)"></i><i class="qd-bocab" style="left:${x - 7}px;top:${alt - 17}px;background:#D6D3CB;box-shadow:inset 0 1.5px 2px rgba(22,23,26,.35)"></i>` + parafuso(x, 5) + parafuso(x, alt - 15)).join('')) + caixa(cx, cy, zn, w - 2, 62, nariz, N, '<i class="qd-chanfro"></i>' + frente);
    if (alav) o += `<div class="qd-g" style="transform:translate3d(${cx}px,${cy - 3}px,${ZTR + 60 + nariz}px)"><div class="qd-g qd-alav qd-a${alav[0]}">${caixa(0, 0, 7, alav[1], 11, 14, ALAV, '<i class="qd-risco" style="background:#6C7078"></i>', 'ftdeb')}</div></div>`;
    return o;
  }
  const FENDA = '<i class="qd-fenda" style="background:#C9C6BE"></i>';   // o rasgo por onde a alavanca corre
  // disjuntor geral, de 1 polo, na primeira posição; arma junto com o IDR
  const geral = () => aparelho(IX0 + IXS[0], CY1, MOD, [MOD / 2], luz(0) + FENDA, [0, 12]);
  // IDR de 2 polos: dois módulos, alavanca larga e botão de teste
  const idr = () => aparelho(IX0 + (IXS[1] + IXS[2]) / 2, CY1, MOD * 2, [MOD / 2, MOD * 1.5], luz(0) + FENDA + '<i class="qd-tst" style="background:#C3C5CA"></i>', [0, 30]);
  // DPS monopolar: vermelho, com a faixa branca da frente e o visor de estado (verde: em serviço)
  const dps = ix => aparelho(IX0 + ix, CY1, MOD, [MOD / 2], '<i class="qd-faixa" style="background:#F7F6F2"></i><i class="qd-visor" style="background:#2E9F5C;box-shadow:0 0 0 1px #1F7A44"></i>', null, { alt: 123, nariz: 41, C: DPSC, N: DPSC });
  const disjuntor = k => aparelho(IX0 + IXS[k], CY2, MOD, [MOD / 2], luz(k + 1) + FENDA, [k + 1, 12]);

  /* ---------- fios, barramentos e eletrodutos ---------- */
  // cabo com volume: o contorno escuro, a cor e um fio de luz ao longo dele, que o faz parecer redondo; sem sombra
  const fio = (d, cor, larg) => `<path d="${d}" fill="none" stroke="${BORDA[cor] || '#16171A'}" stroke-width="${n1(larg + 1.1)}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="${larg}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#FFFFFF" stroke-opacity=".34" stroke-width="${n1(larg * 0.26)}" stroke-linejoin="round" transform="translate(${n1(-larg * 0.17)} ${n1(-larg * 0.17)})"/>`;
  /* Os fios ocupam a profundidade da caixa (pedido do Bruno, 01/12/2026): entram e saem pelas bocas dos eletrodutos, que
     ficam no meio do teto e do piso da caixa (z = ZB). Os eletrodutos seguem por dentro da parede e não aparecem. */
  const ZB = ZT + PROF / 2, ZF = ZT + 17.6;           // o plano das bocas e dos bornes dos aparelhos; o plano da frente dos barramentos
  const plano = (alto, tf, dentro) => `<svg class="qd-f qd-svg" width="${LI}" height="${alto}" viewBox="0 0 ${LI} ${alto}" style="overflow:visible;transform-origin:0 0;transform:${tf}">${dentro}</svg>`;
  /* terminal ilhós (pedido do Bruno, 01/12/2026, pelas fotos de quadros reais): a ponta do cabo leva uma luva de plástico,
     da cor da bitola, e um tubo de metal, que entra no furo do barramento ou no borne do aparelho; o parafuso aperta
     por cima. (x, y) é onde a capa do cabo acaba; "ang" 0 aponta o tubo para baixo, 180 para cima. */
  const ilhos = (x, y, ang, w) => `<rect transform="translate(${n1(x)} ${n1(y)}) rotate(${ang})" x="${n1(-w / 2 - 0.9)}" y="-0.4" width="${n1(w + 1.8)}" height="4.6" rx="0.9" fill="${LUVA[w]}" stroke="#16171A" stroke-opacity=".4" stroke-width=".4"/>`;
  /* medidas da fiação (x e y do interior). Decisões do Bruno de 01/12/2026: os principais em cima e os circuitos
     embaixo; entrada por baixo e saída por cima; os dois barramentos embaixo; geral e IDR sempre com a entrada no
     borne de cima; as fases sobem pela esquerda e os neutros e as proteções pela direita; o
     neutro e o aterramento principais entram nos barramentos por baixo; a saída do IDR é preta; do ilhós só se vê a
     luva; na caixa de 8 módulos, cabo pode passar por cima de cabo, como nos quadros de verdade. */
  const YB = 354, YBT = YB - 4.5 - 4.2, YBB = YB + 4.5 + 4.2;   // a altura dos dois barramentos e onde a capa do cabo acaba, acima e abaixo deles
  const BEP0 = 6, BEPL = 62, NB0 = 80, NBL = 42;               // o BEP, à esquerda; o de neutro, à direita (pedido do Bruno, 01/12/2026)
  const TB = { pe: [12, 20, 28, 36], dps: 46, n: 57, terra: 24, pen: 34 }; // terminais do BEP: por cima, as proteções, o DPS e o neutro para o IDR; por baixo, o neutro da alimentação e o aterramento
  const TN = { c: [100, 106.5, 113, 119.5], idr: 91 };                 // terminais do barramento de neutro: por cima, os circuitos e o neutro que vem do IDR
  const PASSO = 4.6, ZM = ZF + 7;                              // de um cabo ao outro, no chicote; o plano do meio, entre o do fundo e o dos bornes
  const canto = (pts, r = 4) => pts.map(([x, y], i) => {      // caminho em ângulo reto, com os cantos arredondados, como num chicote arrumado
    if (i === 0) return `M${x} ${y}`;
    if (i === pts.length - 1) return `L${x} ${y}`;
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i + 1], a = Math.hypot(x - x0, y - y0), b = Math.hypot(x1 - x, y1 - y), q = Math.min(r, a / 2, b / 2);
    return `L${n1(x - (x - x0) / a * q)} ${n1(y - (y - y0) / a * q)}Q${x} ${y} ${n1(x + (x1 - x) / b * q)} ${n1(y + (y1 - y) / b * q)}`;
  }).join('');
  const fita = (x, y, w, h) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="0.8" fill="#F1EFEA" stroke="#6C7078" stroke-width=".5"/>`; // abraçadeira
  /* Cada chicote tem quatro cabos, dois na frente e dois atrás, como um feixe amarrado: na lateral só se veem dois.
     À direita sobem, lado a lado, o chicote dos neutros e o das proteções; à esquerda, o das fases, ao lado dos dois
     cabos principais, que ficam no plano da frente (pedidos do Bruno, 01/12/2026). */
  const COL = 3.9;
  /* Cabos da mesma hierarquia correm numa linha só, um sobre o outro, sem fazer escada (pedido do Bruno, 01/12/2026):
     as fases que saem dos disjuntores, as proteções e os neutros dos circuitos. */
  const YF = 313, YPE = 330.5, YNC = 341, TF = 7, TPE = 11.5, TNC = 16, DX = 4.5;   // a altura de cada linha, embaixo e em cima
  const cPe = k => { const x = 130.6 + COL * (k % 2); return canto([[TB.pe[k], YBT], [TB.pe[k], YPE], [x, YPE], [x, TPE], [IXS[k] + DX, TPE], [IXS[k] + DX, 0]], 3); };
  const cNe = k => { const x = 121.6 + COL * (k % 2); return canto([[TN.c[k], YBT], [TN.c[k], YNC], [x, YNC], [x, TNC], [IXS[k] - DX, TNC], [IXS[k] - DX, 0]], 3); };
  const cFase = k => { const x = 2.3 + COL * (k % 2); return canto([[IXS[k], 307], [IXS[k], YF], [x, YF], [x, TF], [IXS[k], TF], [IXS[k], 0]], 3); };
  // a ponta do cabo escurece ao entrar na boca do eletroduto
  const some = (x, y, w) => `<path d="M${x} ${y}L${x} ${y < 100 ? y + 5 : y - 5}" fill="none" stroke="#16171A" stroke-opacity=".5" stroke-width="${n1(w + 1.1)}"/>`;
  /* plano de trás, rente aos barramentos: as proteções dos circuitos sobem do BEP pela direita. O neutro e o
     aterramento principais entram no BEP por baixo. Nenhum cabo passa por trás dos aparelhos (pedido do Bruno, 01/12/2026). */
  function fiosFundo() {
    const [a, b, c, d] = IXS;
    let s = fio(`M${TB.terra} 370L${TB.terra} ${YBB}`, VD, W10)                                         // aterramento: do eletrodo ao BEP, por baixo
      + fio(`M${TB.pen} 370L${TB.pen} ${YBB}`, AZ, W10)                                                // neutro da alimentação: ao BEP, por baixo
      + [0, 1].map(k => fio(cPe(k), VD, W25)).join('') + [0, 1].map(k => fio(cNe(k), AZ, W25)).join('') // os dois de trás de cada chicote
      + fita(120, 250, 17, 3) + fita(120, 100, 17, 3);
    s += [0, 1].map(k => some(IXS[k] + DX, 0, W25) + some(IXS[k] - DX, 0, W25)).join('') + some(TB.terra, 370, W10) + some(TB.pen, 370, W10) + TB.pe.map(x => ilhos(x, YBT, 0, W25)).join('') + ilhos(TB.terra, YBB, 180, W10) + ilhos(TB.pen, YBB, 180, W10)
;
    return plano(370, `translate3d(${IX0}px,${IY0}px,${ZF}px)`, s);
  }
  /* na frente dos chicotes da direita (pedidos do Bruno, 01/12/2026): nenhum cabo passa por trás dos aparelhos, todos
     vão pelas laterais. O neutro, equipotencializado, sai do BEP por cima e sobe pela direita até o borne de cima do
     IDR; o neutro que sai do IDR e a descarga do DPS vão para a direita, no vão entre as fileiras, e descem: o neutro
     até o barramento de neutro, a descarga até o BEP. Ficam no
     plano dos bornes, para os aparelhos não os cobrirem; "rente" acha, neste plano, o ponto que cai em cima de um
     terminal do barramento, que fica mais ao fundo (a cena tem perspectiva de 1100 px, com o centro na origem). */
  const XDP = 125.9, XNE = 131.2, XNI = 136.2;                  // na lateral, de dentro para fora: a descarga do DPS, o neutro que sobe ao IDR e o que desce dele
  const YDP = 318, YNE = 324.5, YNI = 336.3, ZC = ZM + 4;       // a altura em que cada um cruza para o barramento; o plano em que cruza, perto dos barramentos
  /* Os barramentos ficam presos no fundo da caixa, embaixo (pedido do Bruno, 01/12/2026, pela foto de um quadro real):
     os cabos chegam neles por cima; só o neutro e o aterramento do ramal entram por baixo, direto da boca do piso.
     Os bornes dos aparelhos ficam mais à frente que os barramentos: estes três cabos descem a lateral no plano dos
     bornes, recuam (trecho em profundidade, duas fitas cruzadas) e seguem até o barramento no plano dele. Assim o
     terminal encosta no barramento de qualquer ângulo, e não só de frente. */
  const recuo = (x, y, w, cor) => { const D = ZB - ZC, zc = (ZB + ZC) / 2, e = `background:${cor};box-shadow:inset 0 0 0 .6px ${BORDA[cor] || '#16171A'}`;
    return face(n1(w), D, `translate3d(${n1(IX0 + x - w / 2)}px,${n1(IY0 + y - D / 2)}px,${zc}px) rotateX(90deg)`, e) + face(D, n1(w), `translate3d(${n1(IX0 + x - D / 2)}px,${n1(IY0 + y - w / 2)}px,${zc}px) rotateY(90deg)`, e); };
  function fiosChicote() {
    const [, , c, d] = IXS;
    let s = fio(canto([[XNE, YNE + W10 / 2], [XNE, 25], [c, 25], [c, 34.6]], 3), AZ, W10)               // neutro, já equipotencializado: sobe do BEP ao borne de cima do IDR
      + fio(canto([[c, 159.5], [c, 176], [XNI, 176], [XNI, YNI + W10 / 2]], 3), AZ, W10)                   // neutro: desce do IDR
      + fio(canto([[d, 162.7], [d, 170.5], [XDP, 170.5], [XDP, YDP + W4 / 2]], 3), VD, W4)                 // DPS: desce para o BEP
      + fita(122.4, 250, 17.6, 3) + fita(122.4, 205, 17.6, 3);
    s += ilhos(c, 159.5, 180, W10) + ilhos(c, 34.6, 0, W10) + ilhos(d, 162.7, 180, W4);
    return plano(370, `translate3d(${IX0}px,${IY0}px,${ZB}px)`, s);
  }
  function fiosChegada() {
    let s = fio(canto([[XNI + W10 / 2, YNI], [TN.idr, YNI], [TN.idr, YBT]], 3), AZ, W10)                     // neutro do IDR: ao barramento de neutro
      + fio(canto([[XNE + W10 / 2, YNE], [TB.n, YNE], [TB.n, YBT]], 3), AZ, W10)                            // neutro para o IDR: sai do BEP
      + fio(canto([[XDP + W4 / 2, YDP], [TB.dps, YDP], [TB.dps, YBT]], 3), VD, W4);                         // DPS: chega ao BEP
    s += ilhos(TN.idr, YBT, 0, W10) + ilhos(TB.n, YBT, 0, W10) + ilhos(TB.dps, YBT, 0, W4);
    return plano(370, `translate3d(${IX0}px,${IY0}px,${ZC}px)`, s) + recuo(XNI, YNI, W10, AZ) + recuo(XNE, YNE, W10, AZ) + recuo(XDP, YDP, W4, VD);
  }
  /* plano do meio: os dois cabos da frente de cada chicote da direita (os neutros sobem do barramento de neutro, logo
     abaixo; as proteções vêm do BEP, à esquerda, e cruzam por cima dos barramentos). A fase principal entra por baixo, sobe pela esquerda até o borne de cima do disjuntor geral e,
     do borne de baixo dele, dá a volta pela esquerda até o borne de cima do IDR. */
  function fiosEntre() {
    const [a, b, c, d] = IXS;
    let s = [2, 3].map(k => fio(cPe(k), VD, W25)).join('') + [2, 3].map(k => fio(cNe(k), AZ, W25)).join('') // os dois da frente de cada chicote
      + [2, 3].map(k => fio(cFase(k), VERM, W25)).join('')                 // as duas fases de trás
      + fita(120, 250, 17, 3) + fita(120, 100, 17, 3);
    s += TN.c.map(x => ilhos(x, YBT, 0, W25)).join('') + [2, 3].map(k => some(IXS[k], 0, W25) + some(IXS[k] + DX, 0, W25) + some(IXS[k] - DX, 0, W25)).join('');
    return plano(370, `translate3d(${IX0}px,${IY0}px,${ZM}px)`, s);
  }
  /* plano da frente, o dos bornes: do IDR a fase desce, preta, ao pente, em cima dos disjuntores dos circuitos; cada
     disjuntor manda a sua fase por baixo, e o chicote sobe pela esquerda até os eletrodutos de cima. A derivação do
     DPS sai do borne de cima do IDR, depois do geral. */
  function fiosMeio() {
    const [a, b, c, d] = IXS;
    let s = fio(canto([[b + 3.5, 34.6], [b + 3.5, 18], [d, 18], [d, 31.4]], 3), PRETO, W4)                 // derivação para o DPS, depois do geral e antes do IDR
      + fio(`M${b} 159.5L${b} 176`, PRETO, W10)                                                          // fase: do IDR ao pente (preta: pedido do Bruno)
      + [1, 0].map(k => fio(cFase(k), VERM, W25)).join('')                 // as duas fases da frente
      + fio(canto([[a, 159.5], [a, 172.5], [17.4, 172.5], [17.4, 13], [b - 2.5, 13], [b - 2.5, 34.6]], 4), PRETO, W10) // fase: do geral, pela lateral, ao IDR
      + fio(canto([[10.6, 370], [10.6, 22], [a, 22], [a, 34.6]], 4), PRETO, W10)   // fase da alimentação: ao borne de cima do geral
      + fita(0, 230, 21.2, 3) + fita(0, 80, 21.2, 3);
    s += ilhos(a, 159.5, 180, W10) + ilhos(b - 2.5, 34.6, 0, W10) + ilhos(a, 34.6, 0, W10) + some(10.6, 370, W10);
    s += ilhos(b + 3.5, 34.6, 0, W4) + ilhos(d, 31.4, 0, W4) + ilhos(b, 159.5, 180, W10) + ilhos(b, 176, 0, W10) + IXS.map(x => ilhos(x, 307, 180, W25)).join('') + [0, 1].map(k => some(IXS[k], 0, W25)).join('');
    return plano(370, `translate3d(${IX0}px,${IY0}px,${ZB}px)`, s);
  }
  // barramento parafusável: a barra de latão com um furo e um parafuso por terminal, presa em dois suportes de plástico da cor da função
  const barra = (x0, larg, y, C, terms) => caixa(IX0 + x0 + larg / 2, IY0 + y, ZT + 10, larg, 9, 12, LATAO, terms.map(x => `<i class="qd-borne" style="left:${n1(x - x0 - 2.5)}px;background:#A3A6AD"></i>`).join(''))
    + caixa(IX0 + x0 - 3, IY0 + y, ZT + 8, 6, 15, 16, C) + caixa(IX0 + x0 + larg + 3, IY0 + y, ZT + 8, 6, 15, 16, C);
  const bocas = (xs, larg, alto, topo = (PROF - alto) / 2) => xs.map(x => `<i class="qd-boca" style="left:${x - larg / 2}px;top:${topo}px;width:${larg}px;height:${alto}px;background:radial-gradient(#3A3D44,#16171A)"></i>`).join('');

  /* ---------- a folha do menu: a identificação dos circuitos, colada por dentro da porta ----------
     Aqui é só o desenho; quem recebe o toque é a camada de cima (menu()). ligar() tira daqui a posição de cada linha. */
  const SETA = '<svg width="33" height="33" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8 6 4.5 9.5 8"/></svg>';
  const LINHAS = [['docs', 'Documentos', 'Do rascunho ao recibo'], ['precos', 'Preços', 'A sua hora e os seus serviços'], ['mais', 'Mais', 'Ajustes, guia e exemplo']];
  function folha() {
    const al = nome => ` data-alvo="${nome}"`;
    const cel = k => `<b class="qd-c qd-n qd-n${k}">${k + 1}</b>`;
    const opcao = (alvo, nome, apoio) => `<div class="qd-op"${al(alvo)}><b>${nome}</b><small>${apoio}</small></div>`;
    return `<div class="qd-fl-topo"${al('topo')}></div>
      <div class="qd-ln qd-novo"${al('novo')}>
        <div class="qd-fechado"><b class="qd-rot">Novo</b><small>Orçamento ou relatório</small></div>
        <div class="qd-aberto"><div class="qd-nv-t"${al('novo-titulo')}><b>Novo</b>${SETA}</div>${opcao('orc', 'Orçamento', 'Antes do serviço')}${opcao('rel', 'Relatório', 'Depois do serviço')}</div>
        ${cel(0)}
      </div>
      ${LINHAS.map(([alvo, nome, apoio], k) => `<div class="qd-ln"${al(alvo)}><b class="qd-rot">${nome}</b><small>${apoio}</small>${cel(k + 1)}</div>`).join('')}`;
  }

  /* ---------- a etiqueta de perigo, na tampa: faixa zebrada, o triângulo com o raio, o aviso e o eletricista responsável ---------- */
  const PG_L = 136, PG_A = 82, PG_Y = -112; // largura e altura da etiqueta e o alto dela na porta: acima do fecho
  const perigo = nome => `<i class="qd-zebra"></i>
      <div class="qd-pg-meio"><img class="qd-pg-tri" src="icons/perigo.png" alt="" width="360" height="339" decoding="async">
        <div class="qd-pg-tx"><b>PERIGO</b><strong>Risco de choque elétrico</strong></div></div>
      ${nome ? `<div class="qd-pg-pe"><span>Eletricista responsável ·</span> <b>${esc(nome)}</b></div>` : ''}`;

  /* ---------- o modelo inteiro ---------- */
  const FECHO = lado => `<i class="qd-fecho" style="${lado};background:#E1DED6"></i>`;
  const PORTA_DENTRO = 'background:#F7F6F2;border-radius:11px;box-shadow:inset 0 0 0 1.5px #D9D6CE,inset 0 0 0 5px #FBFAF7,inset 0 0 0 6px #E4E1D9';
  const PORTA_FORA = 'background:linear-gradient(160deg,#FFFFFF,#F1EFEA 70%);border-radius:11px;box-shadow:inset 0 0 0 1.5px #D9D6CE,inset 0 0 0 9px #FBFAF7,inset 0 0 0 10px #E4E1D9';
  const modelo = nome => [
    // a parede, com o vão do quadro: quatro panos em volta
    face(550, 300, `translate3d(-275px,-494px,${ZP - 1}px)`, '', '', 'qd-parede'),
    face(550, 340, `translate3d(-275px,194px,${ZP - 1}px)`, '', '', 'qd-parede'),
    face(277, 388, `translate3d(-275px,-194px,${ZP - 1}px)`, '', '', 'qd-parede'),
    face(275 - PL - 2, 388, `translate3d(${PL + 2}px,-194px,${ZP - 1}px)`, '', '', 'qd-parede'),
    // a caixa embutida: fundo e paredes de dentro, com as bocas dos eletrodutos
    face(LI, 370, `translate3d(${IX0}px,${IY0}px,${ZT}px)`, 'background:linear-gradient(180deg,#BFBCB4,#D6D3CB 16%,#D2CFC7)'),
    face(PROF, 370, `translate3d(${IX0 - PROF / 2}px,${IY0}px,${ZB}px) rotateY(90deg)`, 'background:linear-gradient(90deg,#B9B6AE,#D2CFC7)'),
    face(PROF, 370, `translate3d(${IX0 + LI - PROF / 2}px,${IY0}px,${ZB}px) rotateY(-90deg)`, 'background:linear-gradient(90deg,#D9D6CE,#C9C6BE)'),
    face(LI, PROF, `translate3d(${IX0}px,${IY0 + 370 - PROF / 2}px,${ZB}px) rotateX(90deg)`, 'background:linear-gradient(180deg,#D9D6CE,#F1EFEA)', bocas([22], 40, 48, 10)),
    face(LI, PROF, `translate3d(${IX0}px,${IY0 - PROF / 2}px,${ZB}px) rotateX(-90deg)`, 'background:#C2BFB7', bocas(IXS, 20, 44, ZP + 9)),
    fiosFundo(),
    // trilhos dos aparelhos
    caixa(IX0 + 70, CY1, ZT + 5, 112, 26, 10, TRILHO),
    caixa(IX0 + 70, CY2, ZT + 5, 112, 26, 10, TRILHO),
    // barramentos: o de neutro (suportes azuis, isolado) e o BEP (suportes verdes)
    barra(NB0, NBL, YB, AZUL, TN.c),
    barra(BEP0, BEPL, YB, VERDE, [...TB.pe, TB.dps, TB.n]),
    fiosEntre(), fiosChegada(), fiosChicote(), fiosMeio(),
    geral(), idr(), dps(IXS[3]), ...[0, 1, 2, 3].map(disjuntor),
    // o pente de fase, por cima dos quatro disjuntores
    caixa(IX0 + 70, IY0 + 181, ZTR + 38, MOD * 4 - 4, 9, 12, PENTE),
    // a moldura da caixa, rente à parede
    face(PL, 9, `translate3d(2px,-194px,${ZP}px)`, 'background:#FBFAF7;border-radius:9px 9px 0 0;box-shadow:inset 0 -1px 0 #D9D6CE'),
    face(PL, 9, `translate3d(2px,185px,${ZP}px)`, 'background:#F1EFEA;border-radius:0 0 9px 9px;box-shadow:inset 0 1px 0 #FFFFFF'),
    face(9, 370, `translate3d(2px,-185px,${ZP}px)`, 'background:#F7F6F2'),
    face(9, 370, `translate3d(${PL - 7}px,-185px,${ZP}px)`, 'background:#F4F3EF;box-shadow:inset 1px 0 0 #E1DED6'),
    // dobradiças
    caixa(0, -128, (ZP + ZD) / 2, 9, 34, ZD - ZP, DOBRA),
    caixa(0, 128, (ZP + ZD) / 2, 9, 34, ZD - ZP, DOBRA),
    // a sombra da porta aberta, na parede
    face(PL - 16, 372, `translate3d(${-PL + 8}px,-182px,${ZP}px)`, '', '', 'qd-sombra'),
    // a porta: gira na dobradiça. Fechada, mostra a etiqueta de perigo; aberta, encosta na parede com a folha do menu
    `<div class="qd-g" style="transform:translate3d(-1px,0,${ZD + 1.5}px)"><div class="qd-g qd-abre">${face(PL, 388, `translate3d(${-PL - 1}px,-194px,0)`, PORTA_DENTRO, FECHO('left:8px'))}${nitida(PL - 20, 368, `translate3d(${-PL + 9}px,-184px,1.6px)`, folha(), 'qd-folha qd-lista')}${face(PL, 388, `translate3d(${-PL - 1}px,-194px,-1px) rotateY(180deg)`, PORTA_FORA, FECHO('right:10px'))}${nitida(PG_L, PG_A, `translate3d(${-(PL - PG_L) / 2 - 1}px,${PG_Y}px,-2.6px) rotateY(180deg)`, perigo(nome), 'qd-perigo')}</div></div>`,
  ].join('');

  /* ---------- tema escuro: as peças ficam à meia-luz ----------
     As cores das peças estão escritas no modelo; no tema escuro, cada uma é misturada com o fundo escuro do app. O que
     tem luz própria ou é letra do menu (a folha, as etiquetas, a corrente) segue as variáveis de quadro.css. */
  const FUNDO_ESCURO = [0x14, 0x15, 0x18], LUZ = 0.56;
  const noite = h => h.replace(/#([0-9A-Fa-f]{6})\b/g, (_, c) => '#' + [0, 2, 4].map((i, j) => Math.round(parseInt(c.slice(i, i + 2), 16) * LUZ + FUNDO_ESCURO[j] * (1 - LUZ)).toString(16).padStart(2, '0')).join(''));

  /* ---------- a camada dos toques: parada, por cima da cena ---------- */
  const so = t => `<span class="qd-so">${t}</span>`;
  const menu = () => `<nav class="qd-menu" aria-label="Menu principal">
      <button type="button" class="qd-ov" id="qd-novo" aria-expanded="false" aria-controls="qd-opcoes">${so('Novo: orçamento ou relatório')}</button>
      <span id="qd-opcoes"><button type="button" class="qd-ov qd-ov-op" id="qd-orc" data-novo-tipo="orc">${so('Orçamento. Antes do serviço')}</button><button type="button" class="qd-ov qd-ov-op" id="qd-rel" data-novo-tipo="rel">${so('Relatório. Depois do serviço')}</button></span>
      <a class="qd-ov" id="qd-docs" href="#/docs" data-kf-ir="docs">${so('Documentos. Do rascunho ao recibo')}</a>
      <a class="qd-ov" id="qd-precos" href="#/precos" data-kf-ir="precos">${so('Preços. A sua hora e os seus serviços')}</a>
      <a class="qd-ov" id="qd-mais" href="#/mais" data-kf-ir="mais">${so('Mais. Ajustes, guia e exemplo')}</a>
    </nav>
    <button type="button" class="qd-ov" id="qd-porta">${so('Abrir o quadro')}</button>`;
  // o botão de fechar e abrir fica fora da cena: no canto de baixo da tela, do mesmo tamanho em qualquer escala
  const tampa = () => `<button type="button" class="qd-tampa" id="qd-tampa" aria-label="${trancado ? 'Abrir o quadro' : 'Fechar o quadro'}"><span>${trancado ? 'Abrir' : 'Fechar'}</span></button>`;

  /* ---------- estado: a entrada toca uma vez, quando o app abre ----------
     t0 é o instante em que a entrada começou. Cada desenho da tela leva o tempo já passado (--qd-ja), para a cena
     continuar do ponto em que estava se a tela for redesenhada no meio. Depois da entrada, ou do primeiro toque, a tela
     nasce pronta. Enquanto a apresentação do primeiro uso cobre a tela, a entrada espera (segurar). */
  let t0 = 0, pulou = false, segura = false, aberto = false, trancado = false; // trancado: a pessoa fechou o quadro
  function html({ nome = '', escuro = false, animar = true, guia = false } = {}) {
    const agora = Date.now();
    if (!t0 && !segura) t0 = agora;
    if (guia) trancado = false;
    const dt = t0 ? agora - t0 : 0, pronta = pulou || guia || trancado || dt > T_ENTRADA, m = modelo(String(nome || '').trim());
    const cls = ['qd', escuro && 'qd-noite', !animar && 'qd-off', aberto && !trancado && 'qd-nb', trancado && 'qd-tr', pronta && 'qd-ja', segura && 'qd-espera'].filter(Boolean).join(' ');
    return `<div class="${cls}" style="--qd-ja:${(-dt / 1000).toFixed(2)}s"><div class="qd-cena">
      <div class="qd-palco" aria-hidden="true"><div class="qd-g qd-cam"><div class="qd-g qd-dedo"><div class="qd-g qd-gira">${escuro ? noite(m) : m}</div></div></div></div>
      ${menu()}
    </div>${tampa()}</div>`;
  }
  const segurar = sim => { segura = !!sim; };
  const fecharNovo = () => { aberto = false; };

  /* ---------- tamanho: a cena é desenhada para 390 px de largura e muda de escala com a tela ----------
     A porta, com o menu, cabe sempre na altura livre abaixo da barra de cima; se a tela for baixa demais para a letra
     continuar legível, a escala para de cair e a tela rola. */
  function acertar(raiz) {
    const cena = raiz.querySelector('.qd-cena'); if (!cena) return;
    const barra = document.querySelector('.barra-app'), topo = barra ? barra.offsetHeight : 60;
    const pe = parseFloat(getComputedStyle(raiz).paddingBottom) || 0;
    const W = raiz.clientWidth, livre = Math.max(240, window.innerHeight - topo - pe);
    const k = Math.max(K_MIN, Math.min(W / 390, livre / CAIXA_H, K_MAX)), h = Math.max(livre, CAIXA_H * k);
    const folga = Math.max(0, Math.min(FOLGA_LARGA, (W / k - 390) / 2)), meio = 195 + folga;
    raiz.style.setProperty('--qd-f0', `${(folga / 1.6).toFixed(2)}px`); // com o quadro fechado, na entrada, ele fica no meio da tela
    raiz.style.height = `${Math.round(topo + h + pe)}px`;
    raiz.style.marginTop = `${-topo}px`;
    cena.style.transform = `translate(${(W / 2 - meio * k).toFixed(2)}px,${(topo + h / 2 - 392 * k).toFixed(2)}px) scale(${k.toFixed(4)})`;
    raiz.dataset.k = k.toFixed(4);
    // a tela não rola (pedido do Bruno, 01/12/2026); só rola quando é baixa demais para o menu caber legível
    const trava = CAIXA_H * k <= livre + 0.5;
    document.documentElement.classList.toggle('qd-trava', trava);
    if (trava && window.scrollY) window.scrollTo(0, 0);
  }
  // a posição final de cada linha do menu, medida na folha da porta aberta, com a cena parada no lugar final
  function medir(raiz) {
    const cena = raiz.querySelector('.qd-cena'), k = +raiz.dataset.k || 1, tinha = raiz.classList.contains('qd-nb'), tinhaTr = raiz.classList.contains('qd-tr');
    raiz.classList.add('qd-medindo'); raiz.classList.remove('qd-tr');
    const base = cena.getBoundingClientRect();
    const caixaDe = nome => { const r = raiz.querySelector(`.qd-lista [data-alvo="${nome}"]`).getBoundingClientRect(); return { x: (r.left - base.left) / k, y: (r.top - base.top) / k, w: r.width / k, h: r.height / k }; };
    raiz.classList.remove('qd-nb');
    const A = { novo: caixaDe('novo'), docs: caixaDe('docs'), precos: caixaDe('precos'), mais: caixaDe('mais') };
    raiz.classList.add('qd-nb');
    const topo = caixaDe('topo'), tit = caixaDe('novo-titulo');
    // com as opções abertas, "Novo" recolhe pelo alto da folha: do título da tabela até a primeira opção
    A.recolher = { x: A.novo.x, y: topo.y, w: A.novo.w, h: Math.max(62, tit.y + tit.h - topo.y) }; // 62 px do desenho: 44 px na menor escala
    A.orc = caixaDe('orc'); A.rel = caixaDe('rel');
    // a linha do Novo cresce quando abre, e as outras três descem: cada estado tem a sua medida
    A.aberto = { docs: caixaDe('docs'), precos: caixaDe('precos'), mais: caixaDe('mais') };
    raiz.classList.toggle('qd-nb', tinha); raiz.classList.toggle('qd-tr', tinhaTr);
    raiz.classList.remove('qd-medindo');
    return A;
  }
  function porAlvos(raiz, A) {
    const por = (id, c, folga) => { const e = raiz.querySelector('#' + id); if (!e || !c) return; e.style.left = `${(c.x - folga).toFixed(1)}px`; e.style.top = `${(c.y - folga).toFixed(1)}px`; e.style.width = `${(c.w + 2 * folga).toFixed(1)}px`; e.style.height = `${(c.h + 2 * folga).toFixed(1)}px`; };
    por('qd-novo', aberto ? A.recolher : A.novo, 3); por('qd-orc', A.orc, 1); por('qd-rel', A.rel, 1);
    const L = aberto ? A.aberto : A;
    por('qd-docs', L.docs, 3); por('qd-precos', L.precos, 3); por('qd-mais', L.mais, 3);
  }

  /* ---------- ligar a tela ---------- */
  function ligar(tela, { novo } = {}) {
    const raiz = tela.querySelector('.qd'); if (!raiz) return;
    acertar(raiz);
    const A = medir(raiz), bt = raiz.querySelector('#qd-novo'), nav = raiz.querySelector('.qd-menu');
    bt.setAttribute('aria-expanded', String(aberto));
    porAlvos(raiz, A);
    // o primeiro toque, ou o foco do teclado no menu, pula a entrada: o desenho fica onde o toque acontece
    const pular = () => { if (pulou) return; pulou = true; raiz.classList.add('qd-ja'); };
    const abrir = sim => { aberto = !!sim; raiz.classList.toggle('qd-nb', aberto); bt.setAttribute('aria-expanded', String(aberto)); porAlvos(raiz, A); };
    raiz.addEventListener('pointerdown', pular, { passive: true });
    nav.addEventListener('focusin', pular);
    bt.addEventListener('click', () => { pular(); abrir(!aberto); });
    // fechar e abrir o quadro: a porta gira e a câmera volta para ela; fechado, o menu sai do alcance e a porta inteira abre
    const tampa = raiz.querySelector('#qd-tampa');
    const trancar = sim => { pular(); if (sim) abrir(false); trancado = !!sim; raiz.classList.toggle('qd-tr', trancado); tampa.firstElementChild.textContent = trancado ? 'Abrir' : 'Fechar'; tampa.setAttribute('aria-label', trancado ? 'Abrir o quadro' : 'Fechar o quadro'); };
    tampa.addEventListener('click', () => trancar(!trancado));
    raiz.querySelector('#qd-porta').addEventListener('click', () => { trancar(false); tampa.focus({ preventScroll: true }); });
    nav.addEventListener('click', e => { const b = e.target.closest('[data-novo-tipo]'); if (b && novo) novo(b.dataset.novoTipo); });
    raiz.addEventListener('keydown', e => { if (e.key === 'Escape' && aberto) { abrir(false); bt.focus(); } });
    // o dedo arrasta a cena para o lado, para ver o resto do quadro; ao soltar, ela volta
    const dedo = raiz.querySelector('.qd-dedo'), lim = v => Math.max(-1, Math.min(1, v));
    let d0 = null;
    const solta = () => { if (!d0) return; d0 = null; dedo.classList.remove('qd-seg'); dedo.style.transform = ''; };
    raiz.addEventListener('pointerdown', e => { if (e.target.closest('.qd-menu,.qd-ov,.qd-tampa')) return; d0 = { x: e.clientX, y: e.clientY }; dedo.classList.add('qd-seg'); try { raiz.setPointerCapture(e.pointerId); } catch {} });
    raiz.addEventListener('pointermove', e => { if (!d0) return; const k = +raiz.dataset.k || 1, dx = lim((e.clientX - d0.x) / (150 * k)), dy = lim((e.clientY - d0.y) / (160 * k)); dedo.style.transform = `translateX(${(dx * 95).toFixed(1)}px) rotateY(${(dx * 9).toFixed(1)}deg) rotateX(${(-dy * 6).toFixed(1)}deg)`; });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => raiz.addEventListener(t, solta));
  }
  if (typeof window !== 'undefined') window.addEventListener('resize', () => { const r = document.querySelector('.qd'); if (r) acertar(r); });

  return { html, ligar, segurar, fecharNovo, acertar };
})();
