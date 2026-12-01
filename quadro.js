/* O Início do Elétrica Fácil: um quadro de distribuição.

   A instalação (revista em 01/12/2026, a pedido do Bruno): a alimentação chega por cima com a fase e o neutro. A fase
   entra no disjuntor geral (1 polo) e sai dele, por uma volta pela lateral, para o borne de cima do interruptor
   diferencial (IDR, dois módulos); desse borne sai a derivação, curta, para o DPS, que fica antes do IDR e descarrega
   no BEP. O neutro da alimentação vai primeiro ao barramento verde, que é o BEP (barramento de equipotencialização
   principal), e só dali sobe para o IDR: é no BEP que o neutro é equipotencializado, e dali em diante neutro e proteção
   seguem separados (TN-S a partir do BEP; por isso basta um DPS, entre a fase e o BEP). A fase sai do IDR para o pente,
   que alimenta os quatro disjuntores; o neutro sai para o barramento de neutro, isolado. O BEP recebe ainda o condutor
   de aterramento, que desce para o eletrodo, e o condutor de proteção de cada circuito. De cada circuito saem três
   condutores para o mesmo eletroduto: a fase do disjuntor, um neutro do barramento de neutro e um condutor de proteção
   do BEP. A cada 10 s a corrente sai por um circuito: vai pela fase e volta pelo neutro. O condutor de proteção fica
   apagado, porque por ele só passa corrente de defeito.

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
  const IXT = 13;                    // por onde o condutor de aterramento desce para o eletrodo
  const BX0 = 9, BT = i => BX0 + 8 + i * 15; // onde a barra dos barramentos começa (x do interior) e o x de cada um dos 8 terminais
  /* Bitolas (pedido do Bruno, 01/12/2026), na escala dos aparelhos (24 px por 17,5 mm), pelo diâmetro externo do cabo
     flexível de 750 V (catálogo SIL Flexsil, conferido em 01/12/2026): 10 mm², 5,9 mm; 4 mm², 4,0 mm; 2,5 mm², 3,4 mm. */
  const MM = MOD_PX => MOD_PX * 24 / 17.5;
  const W10 = +MM(5.9).toFixed(1), W4 = +MM(4.0).toFixed(1), W25 = +MM(3.4).toFixed(1); // ramal principal e ligações internas; DPS; circuitos
  const BIT = [W25, W25, W25, W25];  // grossura do fio de cada circuito: todos de 2,5 mm²
  const AMP = [10, 16, 20, 32];      // corrente de cada disjuntor
  const IXA = 100;                   // por onde a alimentação entra, em x do interior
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
  const PRETO = '#2B2D33', VERM = '#D4402B', AZ = '#56B0E6', VD = '#2E9F5C'; // fase da alimentação, fase dos circuitos, neutro e proteção (NBR 5410)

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
    let o = caixa(cx, cy, zc, w, alt, 60, C, polos.map(x => parafuso(x, 5) + parafuso(x, alt - 15)).join('')) + caixa(cx, cy, zn, w - 2, 62, nariz, N, frente);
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
  const fio = (d, cor, larg) => `<path d="${d}" fill="none" stroke="rgba(22,23,26,.22)" stroke-width="${n1(larg + 1.4)}" stroke-linecap="round" stroke-linejoin="round" transform="translate(1.2 2)"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="${larg}" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* Os fios ocupam a profundidade da caixa (pedido do Bruno, 01/12/2026): entram e saem pelas bocas dos eletrodutos, que
     ficam no meio do teto e do piso da caixa (z = ZB). Os eletrodutos seguem por dentro da parede e não aparecem. */
  const ZB = ZT + PROF / 2, ZF = ZT + 17.6;           // o plano das bocas e dos bornes dos aparelhos; o plano da frente dos barramentos
  const plano = (alto, tf, dentro) => `<svg class="qd-f qd-svg" width="${LI}" height="${alto}" viewBox="0 0 ${LI} ${alto}" style="overflow:visible;transform-origin:0 0;transform:${tf}">${dentro}</svg>`;
  // plano inclinado: começa em (y0, z0) e termina em (y1, z1); os fios descem retos por ele
  function rampa(y0, z0, y1, z1, desenho) {
    const L = n1(Math.hypot(y1 - y0, z1 - z0)), ang = n1(Math.atan2(z1 - z0, y1 - y0) * 180 / Math.PI);
    return plano(L, `translate3d(${IX0}px,${IY0 + y0}px,${z0}px) rotateX(${ang}deg)`, desenho(L));
  }
  /* terminal olhal (pedido do Bruno, 01/12/2026): nos barramentos, cada condutor termina num terminal de anel, preso
     pelo parafuso do terminal; o corpo prensado fica por cima da ponta do cabo. "ang" gira o terminal: 0, o cabo sai
     para baixo; 90, para a esquerda; -90, para a direita; 180, para cima. */
  const anel = (x, y, w) => `<g transform="translate(${n1(x)} ${n1(y)})"><circle r="${n1(w / 2 + 1.5)}" fill="#C9CCD2" stroke="#8E9299" stroke-width=".5"/><circle r="${n1(w / 4 + 0.9)}" fill="#8E9299"/><path d="M${n1(-w / 4 - 0.4)} 0H${n1(w / 4 + 0.4)}" stroke="#5D6068" stroke-width=".7"/></g>`;
  const prensa = (x, y, ang, w) => `<rect transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(ang)})" x="${n1(-w / 2 - 0.5)}" y="2.6" width="${n1(w + 1)}" height="${n1(w + 1.6)}" rx="1.2" fill="#C9CCD2" stroke="#8E9299" stroke-width=".5"/>`;
  const olhal = (x, y, ang, w) => prensa(x, y, ang, w) + anel(x, y, w);
  // junto ao fundo: o neutro da alimentação desce ao BEP e, equipotencializado, sobe para o IDR; o DPS descarrega no BEP; o neutro sai do IDR para o barramento de neutro
  function fiosFundo() {
    const [a, b, c, d] = IXS;
    return plano(370, `translate3d(${IX0}px,${IY0}px,${ZF}px)`,
      fio(`M${d} 154C${d} 170 121 164 121 184L121 300C121 322 ${BT(5)} 318 ${BT(5)} 344`, VD, W4)       // DPS: ao BEP (4 mm²)
      + fio(`M${BT(6)} 344C${BT(6)} 322 127 324 127 300L127 46C127 14 ${c + 2} 20 ${c + 2} 40`, AZ, W10) // do BEP, o neutro sobe para o IDR
      + fio(`M135.5 30L135.5 336C135.5 344 133 344 ${BT(7) + 9} 344L${BT(7)} 344`, AZ, W10)              // neutro da alimentação: ao BEP
      + fio(`M${c} 154C${c} 174 6 160 6 182L6 316C6 324 7 324 ${BT(0) - 8} 324L${BT(0)} 324`, AZ, W10)   // neutro: do IDR ao barramento de neutro
      + olhal(BT(5), 344, 180, W4) + olhal(BT(6), 344, 180, W10) + olhal(BT(7), 344, -90, W10) + olhal(BT(0), 324, 90, W10)
      + [0, 1, 2, 3].map(k => anel(BT(k + 1), 324, W25) + anel(BT(k + 1), 344, W25)).join('') + anel(BT(0), 344, W10)); // os anéis dos condutores que saem em rampa ficam aqui, rentes à barra
  }
  // no plano das bocas: a fase sai do eletroduto de cima e entra no disjuntor geral; do geral, dá a volta pela lateral e entra no IDR; do borne do IDR sai a derivação para o DPS; as fases dos circuitos descem dos disjuntores e entram nos eletrodutos de baixo
  function fiosMeio() {
    const [a, b, c, d] = IXS, e = IXA;
    let s = fio(`M${b} 154L${b} 184`, VERM, W10)                                                       // fase: do IDR ao pente
      + fio(`M${a} 154C${a} 176 11 174 11 152L11 48C11 12 ${b - 2} 12 ${b - 2} 40`, PRETO, W10)        // fase: do geral ao IDR, pela lateral
      + fio(`M${d} 40C${d} 18 ${b + 4} 24 ${b + 4} 40`, PRETO, W4)                                     // derivação da fase para o DPS (4 mm²)
      + fio(`M${e - 5} 0C${e - 5} 34 ${a} 8 ${a} 40`, PRETO, W10);                                     // fase da alimentação, no disjuntor geral
    IXS.forEach((x, k) => { s += fio(`M${x} 302L${x} 370`, VERM, BIT[k]); });
    IXS.forEach((x, k) => { s += `<path class="qd-pf qd-pf${k}" pathLength="100" d="M${x} 302L${x} 370" fill="none" stroke-width="${n1(BIT[k] + 0.6)}" stroke-linecap="round"/>`; });
    return plano(370, `translate3d(${IX0}px,${IY0}px,${ZB}px)`, s);
  }
  // em rampa: o neutro da alimentação vai da boca de cima para o fundo; o neutro e a proteção de cada circuito vêm dos terminais dos barramentos, com terminal olhal, até a boca do eletroduto; o condutor de aterramento sai do BEP para o eletrodo
  const giro = (x0, x1, L) => -Math.atan2(x1 - x0, L) * 180 / Math.PI;
  const fiosRampa = () => rampa(0, ZB, 30, ZF, L => fio(`M${IXA + 5} 0C${IXA + 5} ${n1(L * 0.6)} 135.5 ${n1(L * 0.4)} 135.5 ${L}`, AZ, W10))
    + rampa(324, ZF, 370, ZB - 2, L => IXS.map((x, k) => fio(`M${BT(k + 1)} 0L${x - 6} ${L}`, AZ, BIT[k])).join('')
      + IXS.map((x, k) => `<path class="qd-pn qd-pn${k}" pathLength="100" d="M${BT(k + 1)} 0L${x - 6} ${L}" fill="none" stroke-width="${n1(BIT[k] + 0.6)}" stroke-linecap="butt"/>`).join('')
      + IXS.map((x, k) => prensa(BT(k + 1), 0, giro(BT(k + 1), x - 6, L), BIT[k])).join(''))
    + rampa(344, ZF, 370, ZB - 2, L => IXS.map((x, k) => fio(`M${BT(k + 1)} 0L${x + 6} ${L}`, VD, BIT[k])).join('') + fio(`M${BT(0)} 0L${IXT} ${L}`, VD, W10)
      + IXS.map((x, k) => prensa(BT(k + 1), 0, giro(BT(k + 1), x + 6, L), BIT[k])).join('') + prensa(BT(0), 0, giro(BT(0), IXT, L), W10));
  // barramento: a barra de latão, com um parafuso por terminal, presa em dois suportes de plástico da cor da função
  const barra = (y, C) => caixa(IX0 + BX0 + 61, y, ZT + 10, 122, 9, 12, LATAO, Array.from({ length: 8 }, (_, i) => `<i class="qd-borne" style="left:${BT(i) - BX0 - 2.5}px;background:#A3A6AD"></i>`).join(''))
    + caixa(IX0 + BX0 + 3, y, ZT + 8, 7, 15, 16, C) + caixa(IX0 + BX0 + 119, y, ZT + 8, 7, 15, 16, C);
  const bocas = (xs, larg, alto) => xs.map(x => `<i class="qd-boca" style="left:${x - larg / 2}px;top:${(PROF - alto) / 2}px;width:${larg}px;height:${alto}px;background:radial-gradient(#3A3D44,#16171A)"></i>`).join('');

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
        <div class="qd-pg-tx"><b>PERIGO</b><strong>Risco de choque elétrico</strong><span>Apenas pessoas qualificadas podem abrir o quadro energizado.</span></div></div>
      <div class="qd-pg-pe">${nome ? `<span>Eletricista responsável ·</span> <b>${esc(nome)}</b>` : '<img src="icons/icon-192.png" alt="" width="24" height="24" decoding="async"><b>Elétrica Fácil</b>'}</div>`;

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
    face(LI, PROF, `translate3d(${IX0}px,${IY0 + 370 - PROF / 2}px,${ZB}px) rotateX(90deg)`, 'background:linear-gradient(180deg,#D9D6CE,#F1EFEA)', bocas(IXS, 17, 30) + bocas([IXT], 11, 18)),
    face(LI, PROF, `translate3d(${IX0}px,${IY0 - PROF / 2}px,${ZB}px) rotateX(-90deg)`, 'background:#C2BFB7', bocas([IXA], 21, 34)),
    fiosFundo(),
    // trilhos dos aparelhos
    caixa(IX0 + 70, CY1, ZT + 5, 112, 26, 10, TRILHO),
    caixa(IX0 + 70, CY2, ZT + 5, 112, 26, 10, TRILHO),
    // barramentos: o de neutro (suportes azuis, isolado) e o BEP (suportes verdes)
    barra(IY0 + 324, AZUL),
    barra(IY0 + 344, VERDE),
    fiosMeio(), fiosRampa(),
    geral(), idr(), dps(IXS[3]), ...[0, 1, 2, 3].map(disjuntor),
    // o pente de fase, por cima dos quatro disjuntores
    caixa(IX0 + 70, IY0 + 183, ZTR + 38, MOD * 4 - 4, 9, 12, PENTE),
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
