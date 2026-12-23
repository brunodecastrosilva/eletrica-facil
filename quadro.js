/* O Início do Elétrica Fácil: um quadro de distribuição.

   A instalação (revista em 01/12/2026, a pedido do Bruno): em cima, o disjuntor geral (1 polo), o interruptor
   diferencial (IDR, dois módulos) e o DPS, nessa ordem; embaixo, os quatro disjuntores dos circuitos, com o pente nos
   bornes de cima. A alimentação entra por baixo e os circuitos saem por cima. A fase do ramal sobe pela esquerda até o
   borne de cima do geral e sai dele, por uma volta pela lateral, para o borne de cima do IDR; desse borne sai a
   derivação, curta, para o DPS, que fica antes do IDR e descarrega no BEP. O neutro da alimentação vai primeiro ao
   barramento verde, que é o BEP (barramento de equipotencialização principal), e só dali sobe para o IDR: é no BEP que
   o neutro é equipotencializado, e dali em diante neutro e proteção seguem separados (TN-S a partir do BEP; por isso
   basta um DPS, entre a fase e o BEP). A fase sai do IDR para o pente; o neutro sai para o barramento de neutro,
   isolado. Os dois barramentos ficam embaixo, na frente da caixa: o BEP à esquerda, o de neutro à direita. O BEP recebe
   ainda o condutor de aterramento e o condutor de proteção de cada circuito. Nenhum cabo passa por trás dos aparelhos:
   as fases sobem pela esquerda; os neutros e as proteções, pela direita. De cada circuito saem três condutores para o
   mesmo eletroduto, em cima: a fase do disjuntor, um neutro e um condutor de proteção. Depois da entrada,
   nada acende: nem os cabos, nem os disjuntores (pedidos do Bruno, 01/12/2026).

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
  const CORPO = { f: 'linear-gradient(160deg,#EEEDE8,#D9D8D1)', t: '#FBFAF7', d: '#CBC8C0', e: '#DAD7D0' };
  const NARIZ = { f: 'linear-gradient(155deg,#F8F7F2,#E6E4DC)', t: '#FFFFFF', d: '#D4D1C9', e: '#E2DFD8' };
  const ALAV = { f: 'linear-gradient(#393B40,#24262A 40%,#1D1E22)', t: '#4A4D55', d: '#1B1C20', e: '#24262B', b: '#111214' };
  const TRILHO = { f: 'linear-gradient(#6D7278,#BAC0C7 18%,#D8DADF 30%,#899097 34%,#A9AFB5 72%,#6A7077 78%,#B6BBC1)', t: '#E4E5E9', d: '#9A9DA4', e: '#B0B3B9' };
  const AZUL = { f: '#3F9BDF', t: '#74BCEF', d: '#2A7BBB', e: '#3588C9' };
  const VERDE = { f: '#2E9F5C', t: '#5BBF84', d: '#1F7A44', e: '#278B50' };
  const COBRE = { f: 'linear-gradient(90deg,#9A6532,#E0A66A 35%,#C98A4B 60%,#8E5A2B)', t: '#E2A869', d: '#8E5A2B', e: '#B0763C' };
  const ALAVC = { f: 'linear-gradient(#E4E5E7,#C9CBCF 45%,#B4B7BC)', t: '#EEEFF1', d: '#9EA2A8', e: '#AEB2B8', b: '#8E9299' };   // a alavanca cinza-clara do minidisjuntor
  const TAMPA = { f: '#A3A7AC', t: '#C4C7CA', d: '#7D8188', e: '#8E9299' };
  const CONEC = { f: 'linear-gradient(#C9CCD1,#9EA3AA)', t: '#DDE0E4', d: '#7D8188', e: '#8E9299' };
  const PENTE = { f: 'linear-gradient(#D9DBDD,#C4C7CA 55%,#AEB2B6)', t: '#E6E8EA', d: '#8E9299', e: '#A3A7AC' };   // o perfil isolante do pente, cinza-claro
  const DOBRA = { f: 'linear-gradient(90deg,#AEADA4,#E0DFD6 27%,#E8E7DE 48%,#BEBDB3 80%,#99988F)', t: '#FBFAF7', d: '#C9C6BE', e: '#D6D3CB' };
  const LATAO = { f: 'linear-gradient(#9C7735,#E9CE85 19%,#C6A254 29%,#B18A43 71%,#8A682F 93%)', t: '#E1C88D', d: '#A8862F', e: '#BF9C42' };
  const DPSC = { f: 'linear-gradient(150deg,#DC4640,#AC2B28)', t: '#EC5B52', d: '#A52420', e: '#BC2A26' }; // o vermelho do DPS
  // cores dos condutores (NBR 5410), fortes para se lerem sobre o fundo claro da caixa, cada uma com o seu contorno escuro
  const PRETO = '#26282E', VERM = '#D62A1E', AZ = '#1B6FD0', VD = '#17964A';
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
    if (quais.includes('b')) o += face(w, d, `translate3d(${x - w / 2}px,${y + h / 2 - d / 2}px,${z}px) rotateX(-90deg)`, `background:${C.b || C.d}`);
    if (quais.includes('d')) o += face(d, h, `translate3d(${x + w / 2 - d / 2}px,${y - h / 2}px,${z}px) rotateY(90deg)`, `background:${C.d}`);
    if (quais.includes('e')) o += face(d, h, `translate3d(${x - w / 2 - d / 2}px,${y - h / 2}px,${z}px) rotateY(-90deg)`, `background:${C.e}`);
    if (quais.includes('c')) o += face(w, h, `translate3d(${x - w / 2}px,${y - h / 2}px,${z - d / 2}px)`, `background:${C.b || C.d}`);   // as costas (5.10.10): o aparelho fecha por trás
    return o;
  }
  const parafuso = (x, y, pequeno = false) => `<i class="qd-pa${pequeno ? ' qd-pa-menor' : ''}" style="left:${n1(x)}px;top:${y}px"></i>`;
  const luz = i => `<i class="qd-luz qd-l${i}"></i>`;
  /* aparelho: o corpo (encostado no trilho, 44 mm de fundo), com um parafuso de borne em cada ponta de cada polo; o
     nariz (45 mm de altura, até os 69 mm de fundo), com o desenho da frente; e a alavanca. Sem rótulo (pedido do Bruno). */
  function aparelho(cx, cy, w, polos, frente, alav, { alt = 116, nariz = 34, C = CORPO, N = NARIZ, imp = '', marcas = [], dupla = -1 } = {}) {
    const zc = ZTR + 30, zn = ZTR + 60 + nariz / 2;
    let o = caixa(cx, cy, zc, w, alt, 60, C, `<i class="qd-ombro" style="top:27px;background:#C9C6BE"></i><i class="qd-ombro" style="top:${alt - 28}px;background:#C9C6BE"></i>` + polos.map(x => `<i class="qd-bocab" style="left:${x - 7}px;top:3px"></i><i class="qd-bocab" style="left:${x - 7}px;top:${alt - 17}px"></i>` + parafuso(x, 5) + parafuso(x, alt - 15)).join(''), 'ftdebc') + caixa(cx, cy, zn, w - 2, 62, nariz, N, '<i class="qd-chanfro"></i>' + frente);
    // a boca de cada borne, em cima e embaixo: a abertura escura por onde o cabo entra (nos catálogos, o borne aceita cabo e pente ao mesmo tempo)
    o += polos.map((x, i) => [cy - alt / 2 - .3, cy + alt / 2 + .3].map((y, j) => { const l = i === dupla && !j ? 15.5 : 10; return face(l, 9, `translate3d(${n1(cx - w / 2 + x - 5 - (l - 10) / 2 + (l > 10 ? .5 : 0))}px,${n1(y - 4.5)}px,${ZB}px) rotateX(90deg)`, 'background:radial-gradient(#0E0F12 40%,#3A3D44);border-radius:2px;box-shadow:0 0 0 .8px #8E9299'); }).join('')).join('');   // dupla: o borne de cima desse polo recebe dois cabos, e a boca é mais larga
    // as marcas gravadas no corpo, junto dos bornes (1 e 2, N, L, PE)
    if (marcas.length) o += nitida(w, alt, `translate3d(${n1(cx - w / 2)}px,${cy - alt / 2}px,${ZTR + 60 + .25}px)`, `<svg class="qd-imp" width="100%" height="100%" viewBox="0 0 ${n1(w)} ${alt}">${marcas.map(([i, cima, t]) => `<text x="${n1(polos[i] + 6.4)}" y="${cima ? 21.5 : alt - 18.5}" text-anchor="middle" font-size="3.6" font-weight="700" fill="${C === DPSC ? '#F6DEDB' : '#5A5D63'}">${t}</text>`).join('')}</svg>`);
    if (imp) o += nitida(w - 2, 62, `translate3d(${n1(cx - (w - 2) / 2)}px,${cy - 31}px,${ZTR + 60 + nariz + .25}px)`, imp);
    if (alav) o += `<div class="qd-g" style="transform:translate3d(${cx + (alav[2] || 0)}px,${cy - 3}px,${ZTR + 60 + nariz}px)"><div class="qd-g qd-alav qd-a${alav[0]}">${caixa(0, 0, 3.5, alav[1], alav[3] ? 5.5 : 6.5, 13, alav[3] ? ALAVC : ALAV, '<i class="qd-risco"></i>', 'ftdeb')}</div></div>`;
    return o;
  }
  /* a frente de cada aparelho (5.10.2), refeita pelas fotos dos fabricantes que o Bruno abriu (ABB SJ201T e FH202,
     Clamper Front): sem logotipo. A faixa de cima é vermelha, como nas fotos (pedido do Bruno). */
  const TXT = (x, y, t, tam, peso = 600, cor = '#55585E', anc = 'start') => `<text x="${x}" y="${y}" text-anchor="${anc}" font-size="${tam}" font-weight="${peso}" fill="${cor}">${t}</text>`;
  const folhaImp = (w, dentro) => `<svg class="qd-imp" width="100%" height="100%" viewBox="0 0 ${n1(w)} 62">${dentro}</svg>`;
  const FAIXA = w => `<rect x="0" y="0" width="${n1(w)}" height="5.2" fill="#E0281E"/><rect x="0" y="5.2" width="${n1(w)}" height=".5" fill="#8E1A12"/>`;
  // minidisjuntor: a faixa, a curva e a corrente em letra pequena logo abaixo dela, e nada mais
  // 5.10.10 (pedido do Bruno): na frente dos aparelhos fica só o texto principal de cada um: a curva e a corrente do
  // disjuntor, "63A" e "30mA" no IDR e "DPS". As marcações menores saíram.
  const frenteDisj = (w, curva) => folhaImp(w, FAIXA(w) + TXT(2.2, 10.6, curva, 4.2, 800, '#2E3136'));
  // diferencial: a faixa; o botão de teste redondo, à esquerda; "63A" e "30mA"; a alavanca fica à direita
  const frenteIdr = w => folhaImp(w, FAIXA(w) + `<circle cx="7.2" cy="11.6" r="3.5" fill="#ECEAE1" stroke="#8D8B82" stroke-width=".5"/><circle cx="6.6" cy="11" r="1.4" fill="#fff" fill-opacity=".7"/>`
    + TXT(2.4, 20.6, '63A', 3.8, 800, '#2E3136') + TXT(2.4, 25.4, '30mA', 3, 800, '#2E3136'));
  // DPS: a etiqueta branca na frente, com "DPS", e a janela de estado embaixo, à direita
  const frenteDps = w => folhaImp(w, `<rect x="2" y="4" width="${n1(w - 4)}" height="52" rx="1" fill="#F4F2EA" stroke="#8E2420" stroke-width=".4"/>` + TXT(w / 2, 11.5, 'DPS', 4, 800, '#23408E', 'middle')
    + `<rect x="${n1(w - 8.6)}" y="44" width="4.8" height="8.4" rx=".6" fill="#2E9F5C" stroke="#1B1C20" stroke-width=".6"/><rect x="${n1(w - 8.2)}" y="44.4" width="1.4" height="7.6" fill="#fff" fill-opacity=".3"/>`);
  const FENDA = '<i class="qd-fenda"></i>';   // o rasgo por onde a alavanca corre
  // disjuntor geral, de 1 polo, na primeira posição; arma junto com o IDR
  const geral = () => aparelho(IX0 + IXS[0], CY1, MOD - 1.8, [(MOD - 1.8) / 2], luz(0) + FENDA, [0, 13, 0, 1], { imp: frenteDisj(MOD - 3.8, 'C50') });
  // interruptor diferencial (IDR, 2 polos, dois módulos): fase à esquerda, neutro à direita. A alavanca é estreita, preta, à direita, num rasgo escuro (ABB FH202)
  const idr = () => aparelho(IX0 + (IXS[1] + IXS[2]) / 2, CY1, MOD * 2 - 1.8, [MOD / 2 - .9, MOD * 1.5 - .9], luz(0) + '<i class="qd-fenda qd-fenda-idr"></i>', [0, 10, 11, 0], { imp: frenteIdr(MOD * 2 - 3.8), dupla: 0 });
  // DPS monopolar, vermelho (Clamper Front: 17,5 × 90 × 74 mm), com a etiqueta branca na frente e a janela de estado
  const dps = ix => aparelho(IX0 + ix, CY1, MOD - 1.8, [(MOD - 1.8) / 2], '', null, { alt: 123, nariz: 41, C: DPSC, N: DPSC, imp: frenteDps(MOD - 3.8), marcas: [] });
  const disjuntor = k => aparelho(IX0 + IXS[k], CY2, MOD - 1.8, [(MOD - 1.8) / 2], luz(k + 1) + FENDA, [k + 1, 13, 0, 1], { imp: frenteDisj(MOD - 3.8, k < 2 ? 'C16' : 'C20') });

  /* ---------- fios, barramentos e eletrodutos ---------- */
  /* Os fios ocupam a profundidade da caixa (pedido do Bruno, 01/12/2026): entram e saem pelas bocas dos eletrodutos, que
     ficam no meio do teto e do piso da caixa (z = ZB). Os eletrodutos seguem por dentro da parede e não aparecem. */
  const ZB = ZT + PROF / 2;           // o plano das bocas e dos bornes dos aparelhos
  const plano = (alto, tf, dentro) => `<svg class="qd-f qd-svg" width="${LI}" height="${alto}" viewBox="0 0 ${LI} ${alto}" style="overflow:visible;transform-origin:0 0;transform:${tf}">${dentro}</svg>`;
  /* terminal ilhós (pedido do Bruno, 01/12/2026, pelas fotos de quadros reais): a ponta do cabo leva uma luva de plástico,
     da cor da bitola, e um tubo de metal, que entra no furo do barramento ou no borne do aparelho; o parafuso aperta
     por cima. (x, y) é onde a capa do cabo acaba; "ang" 0 aponta o tubo para baixo, 180 para cima. */
  // a luva do ilhós, com volume: contorno, cor, um fio de luz de um lado, sombra do outro e o colarinho onde a capa do cabo acaba
  const ilhos = (x, y, ang, w) => { const L = n1(w + 1.8), t = (d, cor, lg, op = 1) => `<path d="${d}" fill="none" stroke="${cor}" stroke-opacity="${op}" stroke-width="${n1(lg)}"/>`;
    return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${ang})">${t('M0 -.6V4.4', '#16171A', L + .9, .6)}${t('M0 -.4V4.2', LUVA[w], L)}${t(`M${n1(-L * .22)} -.4V4.2`, '#fff', L * .2, .4)}${t(`M${n1(L * .3)} -.4V4.2`, '#000', L * .22, .2)}${t(`M${n1(-L / 2)} .1H${n1(L / 2)}`, '#000', .7, .4)}</g>`; };
  // o anilho de identificação: a argola amarela que marca o condutor de cada circuito, perto do terminal
  const anilho = (x, y, w) => `<rect x="${n1(x - w / 2 - .7)}" y="${n1(y)}" width="${n1(w + 1.4)}" height="2.3" rx=".5" fill="#F4C92E" stroke="#6E5600" stroke-width=".4"/><rect x="${n1(x - w / 2 - .2)}" y="${n1(y + .3)}" width="${n1(w * .3)}" height="1.7" fill="#fff" fill-opacity=".45"/>`;
  /* ---------- a fiação, em três dimensões ----------
     Decisões do Bruno de 01/12/2026: os principais em cima e os circuitos embaixo; entrada por baixo e saída por cima;
     geral e IDR com a entrada no borne de cima; nenhum cabo por trás dos aparelhos; as fases sobem pela esquerda, os
     neutros e as proteções pela direita; os dois barramentos embaixo, presos na FRENTE da caixa (BEP à esquerda, neutro
     à direita); a saída do IDR é preta; do ilhós só se vê a luva; cabos da mesma hierarquia correm alinhados, na mesma
     altura; e cada cabo tem caminho próprio em x, y e z, com avanços e recuos, em vez de ficar chapado num plano.
     O revestimento é uma superfície tubular: as curvas têm anéis intermediários, ligados pelas mesmas faces da reta. */
  const YB = 361, YBT = YB - 4.5 - 4.2, YBB = YB + 4.5 + 4.2;   // a altura dos dois barramentos e onde a capa do cabo acaba, acima e abaixo deles
  const BEP0 = 4, BEPL = 68, NB0 = 98, NBL = 36;               // o BEP, à esquerda; o de neutro, à direita
  const TB = { n: 8.5, pe: [26, 32, 38, 44], dps: 50.5, pen: 58, terra: 66.5 };   // da esquerda para a direita, todos por cima // terminais do BEP: por cima, as proteções, o DPS e o neutro para o IDR; por baixo, o aterramento e o neutro do ramal
  const TN = { c: [104, 110.5, 117, 123.5], idr: 130.5 };         // terminais do barramento de neutro, todos por cima
  const ZAV = ZB + 10, ZBR = 0, ZRM = -24;                                  // um passo à frente dos bornes, para um cabo passar por cima de outro sem encostar; os barramentos, na frente
  const ZC = k => -33 - 5 * k;                                 // cada circuito tem a sua camada de profundidade no chicote: os três cabos dele nunca dividem espaço com os de outro
  /* NENHUM CABO OCUPA O LUGAR DE OUTRO (pedido do Bruno, 01/12/2026): cada cabo é um objeto, com caminho próprio em
     x, y e z. Cabos da mesma hierarquia correm na mesma altura, mas em profundidades diferentes: de frente parecem
     alinhados; de lado, ficam um atrás do outro, com folga. Onde dois se cruzam, um passa à frente do outro. */
  const YT = 18;                                               // em cima, os principais: a fase ao geral, a volta ao IDR, a derivação do DPS e o neutro ao IDR
  const YG = 171;                                              // no vão entre as fileiras: as saídas do geral, do IDR e do DPS
  const TF = 7, TNC = 12, TPE = 17, DX = 5;                    // em cima, ao fundo: as fases, as proteções e os neutros dos circuitos, a caminho das bocas
  const YF = 318;                                              // embaixo: as fases que saem dos disjuntores
  const YD = 338;                                            // embaixo, na frente: a descarga do DPS; os dois neutros do IDR
  const YPE = 331, YNC = 338;                                  // embaixo, ao fundo: as proteções e os neutros dos circuitos
  const XEN = 85.7;                                            // o eletroduto de entrada, um só, no piso: a fase, o neutro e o aterramento do ramal chegam juntos (5.10.8)
  const XFA = 17.6, XVO = 9.5, XDP = 122, XNE = 130.5;   // nas laterais: a fase do ramal e a volta ao IDR; a descarga do DPS e a coluna dos neutros (o que sobe ao IDR, o que desce dele, na frente, e os dos circuitos, atrás)
  const BORDA = { [PRETO]: '#0E0F12', [VERM]: '#8E1A12', [AZ]: '#0F4688', [VD]: '#0C5F2E' };
  const canto = (pts, r) => pts.map(([x, y], i) => {           // caminho em ângulo reto, com as curvas no raio que o cabo aceita
    if (i === 0) return `M${x} ${y}`;
    if (i === pts.length - 1) return `L${x} ${y}`;
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i + 1], a = Math.hypot(x - x0, y - y0), b = Math.hypot(x1 - x, y1 - y), q = Math.min(r, a / 2, b / 2);
    return `L${n1(x - (x - x0) / a * q)} ${n1(y - (y - y0) / a * q)}Q${x} ${y} ${n1(x + (x1 - x) / b * q)} ${n1(y + (y1 - y) / b * q)}`;
  }).join('');
  // o cabo, de frente: o contorno escuro, a cor e um fio de luz ao longo dele, que o faz parecer redondo
  /* ---------- os cabos, repensados (5.10.0, pedido do Bruno) ----------
     Cada cabo é uma curva contínua, do borne ao destino: sem escada de cantos retos e sem trechos emendados. Ele é
     descrito por poucas peças; cada peça é um caminho suave num plano. O plano pode ser de frente (profundidade fixa)
     ou inclinado: nele o cabo avança ou recua aos poucos enquanto sobe ou desce, como um cabo de verdade ao sair do
     chicote para o terminal. As peças de um cabo se encontram onde ele corre deitado, com a mesma direção: não há
     emenda à vista. Os cabos de um chicote correm lado a lado e se abrem em leque ao chegar. */
  const traco = (d, cor, w) => `<path d="${d}" fill="none" stroke="${BORDA[cor]}" stroke-width="${n1(w + 1.1)}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="${n1(w * .22)}" stroke-linejoin="round" transform="translate(${n1(-w * .2)} ${n1(-w * .2)})"/>`;
  // uma peça: pts é o caminho (x, y); r, o raio das curvas; plano é um z fixo, ou [y0, z0, y1, z1] (o z muda aos poucos de y0
  // a y1), ou { y } (5.10.9): um plano deitado nessa altura, onde o cabo corre reto para o fundo e os pontos são (x, z)
  const peca = (pts, r, plano, cor, w, nome = '') => {
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), m = w / 2 + 1.2, x0 = n1(Math.min(...xs) - m), y0 = n1(Math.min(...ys) - m), W = n1(Math.max(...xs) + m - x0), H = n1(Math.max(...ys) + m - y0);
    let tf;
    if (typeof plano === 'number') tf = `translate3d(${n1(IX0 + x0)}px,${n1(IY0 + y0)}px,${plano}px)`;
    else if (!Array.isArray(plano)) tf = `translate3d(${n1(IX0 + x0)}px,${n1(IY0 + plano.y)}px,${y0}px) rotateX(90deg)`;   // plano deitado, na altura y: os pontos são (x, z)
    else { const [ya, za, yb, zb] = plano, t = (zb - za) / (yb - ya), fi = Math.atan(t); tf = `translate3d(${n1(IX0 + x0)}px,${n1(IY0 + y0)}px,${n1(za + (y0 - ya) * t)}px) rotateX(${(fi * 180 / Math.PI).toFixed(2)}deg) scaleY(${(1 / Math.cos(fi)).toFixed(4)})`; }
    return `<svg class="qd-f qd-svg qd-cabo" data-c="${nome}" width="${W}" height="${H}" viewBox="${x0} ${y0} ${W} ${H}" style="overflow:visible;transform-origin:0 0;transform:${tf}">${traco(canto(pts, r), cor, w)}</svg>`;
  };
  // a ponta do cabo escurece ao entrar na boca do eletroduto
  const some = (x, y, w) => `<path d="M${x} ${y}L${x} ${y < 100 ? y + 5 : y - 5}" fill="none" stroke="#16171A" stroke-opacity=".5" stroke-width="${n1(w + 1.1)}"/>`;
  let inclina = 0;    // e para cima ou para baixo (-1 a 1)
  const LISTA = [];   // os cabos da última montagem (nome, pontos em x, y e z, bitola), para o teste que confere se algum ocupa o lugar de outro
  function fiacao() {
    const pontas = new Map(), cabos = []; LISTA.length = 0;
    const poe = (m, z, t) => m.set(z, (m.get(z) || '') + t);
    // um cabo: a lista das suas peças, [pts, raio, plano]
    const cabo = (nome, cor, w, pecas) => {
      const eixo = [];
      for (const [pts, r, plano] of pecas) { cabos.push(peca(pts, r, plano, cor, w, nome)); for (const [x, y] of pts) eixo.push(typeof plano === 'number' ? [x, y, plano] : Array.isArray(plano) ? [x, y, n1(plano[1] + (y - plano[0]) * (plano[3] - plano[1]) / (plano[2] - plano[0]))] : [x, plano.y, y]); }
      LISTA.push({ nome, pts: eixo, w });
    };
    const [a, b, c, d] = IXS, C = ZB, AV = ZAV, RM = ZRM;
    /* os circuitos. Cada um tem a sua profundidade (ZC), e os cabos correm lado a lado: de frente, o chicote aparece
       como uma fita de cabos. A proteção e o neutro saem do barramento, recuam aos poucos e sobem pela direita; a
       fase sai do disjuntor, recua e sobe pela esquerda; os três entram juntos na boca do circuito. */
    /* Regra de desenho (5.10.5, da medição pixel a pixel): nas peças inclinadas o cabo corre reto, na vertical; as
       curvas ficam nas peças de frente. Uma curva num plano muito inclinado engrossava o cabo em até 70%. */
    /* economia de curvas (5.10.14, pedido do Bruno): nenhum cabo desce (ou sobe) em duas etapas. Ele sai reto do terminal
       até a altura da sua pista e, se precisa mudar de plano, faz isso ali mesmo, na esquina, correndo reto para o fundo
       (ou para a frente); depois segue pela pista. Sem peça em diagonal (5.10.9) e sem troca de plano à toa (5.10.10).
       As pistas: YD, a descarga do DPS e as proteções; YNL, os neutros dos circuitos e a chegada do neutro do IDR ao
       barramento; YNV, o neutro que sai do BEP; YV, a volta do geral e a derivação do DPS, rente ao teto; YCN, onde o
       cabo do IDR avança para o conector do pente (a única exceção: ali ele desce, avança e desce). */
    const YNL = 343.3, YNV = 349, YV = 10, YCN = 165.5, funda = (x, y, za, zb) => [[[x, za], [x, zb]], 0, { y }];
    for (const k of [3, 2, 1, 0]) {
      /* sem escada (5.10.11, pedido do Bruno): os cabos de mesma função fazem a curva na mesma altura, numa linha só. Cabe
         porque cada circuito corre no seu plano de profundidade: na curva, um cabo fica atrás do outro, sem encostar.
         Antes (5.10.6) cada cabo virava numa altura diferente, e as curvas encaixadas formavam uma escada.
         5.10.12: a coluna na lateral também é uma só para cada função; os quatro cabos sobem um atrás do outro.
         5.10.13: de frente, cada função fica alinhada com o cabo principal da mesma função: as fases dos circuitos sobem
         atrás da volta do geral ao IDR (5.10.17; antes, atrás da fase do ramal); as proteções, atrás do terra do DPS; os neutros, atrás do neutro que vai ao IDR. */
      const X = IXS[k], z = ZC(k), tp = TB.pe[3 - k], tn = TN.c[3 - k];   // o circuito mais fundo pega o terminal mais longe da lateral: ao recuar, não cruza a pista dos outros
      const yp = YD, xp = XDP, tpe = YT + 5;       // a proteção: a altura embaixo, a coluna na lateral, a altura em cima
      const yn = YNL, xn = XNE, tnc = YT;
      const yf = 320.5, xf = XVO, tf = YT;   // 5.10.17 (pedido do Bruno): as fases sobem na coluna da volta do geral ao IDR
      cabo('pe' + k, VD, W25, [[[[tp, YBT], [tp, yp]], 0, ZBR], funda(tp, yp, ZBR, z), [[[tp, yp], [xp, yp], [xp, tpe], [X, tpe], [X, 0]], 9, z]]);
      cabo('n' + k, AZ, W25, [[[[tn, YBT], [tn, yn]], 0, ZBR], funda(tn, yn, ZBR, z), [[[tn, yn], [xn, yn], [xn, tnc], [X + DX, tnc], [X + DX, 0]], 7, z]]);
      cabo('f' + k, VERM, W25, [[[[X, 307], [X, yf]], 0, C], funda(X, yf, C, z), [[[X, yf], [xf, yf], [xf, tf], [X - DX, tf], [X - DX, 0]], 7, z]]);
      poe(pontas, z, some(X, 0, W25) + some(X + DX, 0, W25) + some(X - DX, 0, W25));
    }
    /* o ramal (5.10.7). O barramento fica deitado no piso da caixa, como na 5.10.5 (pedido do Bruno). O aterramento e
       o neutro sobem da boca do piso no vão entre os dois barramentos, à vista do começo ao fim, fazem a volta por cima
       e descem para os terminais da ponta direita do BEP: duas voltas encaixadas, no plano dos barramentos. A fase entra pelo
       mesmo eletroduto (5.10.8), atrás deles, passa por trás do BEP e sobe pela esquerda ao geral. */
    cabo('terra', VD, W10, [[[[82, 370], [82, 336], [TB.terra, 336], [TB.terra, YBT]], 6, ZBR]]);
    cabo('pen', AZ, W10, [[[[89.5, 370], [89.5, 327.5], [TB.pen, 327.5], [TB.pen, YBT]], 8, ZBR]]);
    cabo('fase', PRETO, W10, [[[[XEN, 370], [XEN, 360], [XFA, 360], [XFA, YT], [a, YT], [a, 34.6]], 8, C]]);
    // do geral ao IDR: desce avançando, dá a volta pela esquerda à frente da fase do ramal e recua ao descer para o borne de cima
    cabo('volta', PRETO, W10, [[[[a, 159.5], [a, YG]], 0, C], funda(a, YG, C, AV), [[[a, YG], [XVO, YG], [XVO, YV]], 8, AV], funda(XVO, YV, AV, C), [[[XVO, YV], [b - 3.2, YV], [b - 3.2, 34.6]], 8, C]]);
    // derivação para o DPS, depois do geral e antes do IDR: passa à frente do neutro do IDR
    cabo('deriv', PRETO, W4, [[[[b + 4.2, 34.6], [b + 4.2, YV], [d, YV], [d, 31.4]], 6, C]]);
    // fase: do IDR ao conector do pente (preta); avança ao descer
    cabo('pente', PRETO, W10, [[[[b, 159.5], [b, YCN]], 0, C], funda(b, YCN, C, ZTR + 49), [[[b, YCN], [b, 175.2]], 0, ZTR + 49]]);   // a exceção (5.10.15, pedido do Bruno): o conector fica baixo, na frente do pente, e o cabo desce, avança e desce
    // neutro: sai do IDR avançando, vai pela direita à frente dos outros e avança de novo ao descer para o barramento de neutro
    cabo('nsai', AZ, W10, [[[[c, 159.5], [c, YG]], 0, C], funda(c, YG, C, ZBR), [[[c, YG], [TN.idr, YG], [TN.idr, YBT]], 8, ZBR]]);   // 5.10.15: desce na coluna dos neutros, direto ao terminal
    // neutro, já equipotencializado: sai da ponta esquerda do BEP recuando, cruza por trás dos outros, sobe pela direita e avança ao descer para o borne de cima do IDR
    cabo('nvai', AZ, W10, [[[[TB.n, YBT], [TB.n, YNV]], 0, ZBR], funda(TB.n, YNV, ZBR, RM), [[[TB.n, YNV], [XNE, YNV], [XNE, YT], [c, YT]], 8, RM], funda(c, YT, RM, C), [[[c, YT], [c, 34.6]], 0, C]]);
    // DPS: desce pela direita e avança ao descer para o BEP
    cabo('dps', VD, W4, [[[[d, 162.7], [d, YG], [XDP, YG], [XDP, YD], [TB.dps, YD]], 6, C], funda(TB.dps, YD, C, ZBR), [[[TB.dps, YD], [TB.dps, YBT]], 0, ZBR]]);
    // pontas nas bocas, terminais (a luva do ilhós) e anilhos
    poe(pontas, C, some(XEN, 370, W10)
      + ilhos(a, 34.6, 0, W10) + ilhos(b - 3.2, 34.6, 0, W10) + ilhos(b + 4.2, 34.6, 0, W4) + ilhos(c, 34.6, 0, W10) + ilhos(d, 31.4, 0, W4)
      + ilhos(a, 159.5, 180, W10) + ilhos(b, 159.5, 180, W10) + ilhos(c, 159.5, 180, W10) + ilhos(d, 162.7, 180, W4)
      + IXS.map(x => ilhos(x, 307, 180, W25) + anilho(x, 308.4, W25)).join(''));
    poe(pontas, ZBR, some(82, 370, W10) + some(89.5, 370, W10) + ilhos(TB.terra, YBT, 0, W10) + ilhos(TB.pen, YBT, 0, W10)
      + TB.pe.map(x => ilhos(x, YBT, 0, W25) + anilho(x, YBT - 3.6, W25)).join('') + TN.c.map(x => ilhos(x, YBT, 0, W25) + anilho(x, YBT - 3.6, W25)).join('') + ilhos(TN.idr, YBT, 0, W10) + ilhos(TB.n, YBT, 0, W10) + ilhos(TB.dps, YBT, 0, W4));
    /* os eletrodutos, por fora da caixa (5.10.18): o de entrada, de PEAD, preto, embaixo; os de saída, corrugados comuns,
       amarelos, em cima, um por circuito. No app ficam dentro da parede, atrás da moldura; no modelo em 3D aparecem. */
    IXS.forEach((X, k) => cabos.push(peca([[X, 0], [X, -46]], 0, ZC(k), '#E3BE1E', 18, 'duto-saida')));
    cabos.push(peca([[XEN, 370], [XEN, 416]], 0, ZEN, '#1F2023', 25, 'duto-entrada'));
    return cabos.join('') + [...pontas].map(([z, t]) => plano(370, `translate3d(${IX0}px,${IY0}px,${z + .12}px)`, t)).join('');
  }
  /* barramento parafusado no corpo do quadro, como nos quadros de referência do Bruno: a barra de latão deita no piso
     da caixa, sobre uma base isolante baixa, da cor da função, presa por dois parafusos; na frente, um parafuso por
     terminal. Sem pés. A base tem o comprimento da barra: entre as duas barras fica o vão por onde o ramal sobe. */
  function barra(x0, larg, y, C, terms) {
    const cx = IX0 + x0 + larg / 2;
    return caixa(cx, IY0 + y, ZBR, larg, 9, 12, LATAO, terms.map(x => parafuso(x - x0, 2, true)).join(''))
      + caixa(cx, IY0 + (y + 4.5 + 370) / 2, ZBR + 4, larg, 370 - y - 4.5, 24, C)
      + face(larg, 9, `translate3d(${cx - larg / 2}px,${IY0 + y + 4.5 - 4.5}px,${ZBR + 11.5}px) rotateX(90deg)`, '', parafuso(4, 2, true) + parafuso(larg - 4, 2, true));
  }
  /* os furos da caixa (5.10.18, pedido do Bruno): redondos, um por eletroduto, com a bucha de acabamento em volta. No piso,
     um só, do eletroduto de entrada (PEAD), com a fase, o neutro e o aterramento do ramal; no teto, um por circuito, cada
     um na profundidade do seu chicote, para o eletroduto corrugado de saída. zc é o centro do furo na profundidade. */
  const ZEN = -6.3;
  const furo = (x, zc, d, teto) => `<i class="qd-boca" style="left:${n1(x - d / 2)}px;top:${n1(teto ? ZP - zc - d / 2 : zc - d / 2 - ZT)}px;width:${d}px;height:${d}px;background:radial-gradient(circle,#0A0B0D 60%,#2A2C30 64%,#8E9299 68%,#D2D5D9 78%,#9CA1A8 90%,#5B6068 100%)"></i>`;

  /* ---------- a folha do menu: a identificação dos circuitos, colada por dentro da porta ----------
     Aqui é só o desenho; quem recebe o toque é a camada de cima (menu()). ligar() tira daqui a posição de cada linha. */
  const SETA = '<svg width="33" height="33" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8 6 4.5 9.5 8"/></svg>';
  const LINHAS = [['docs', 'Documentos', 'Do rascunho ao recibo'], ['precos', 'Preços', 'Hora e serviços'], ['mais', 'Mais', 'Ajustes, guia e exemplo']];
  function folha() {
    const al = nome => ` data-alvo="${nome}"`;
    const opcao = (alvo, nome, apoio) => `<div class="qd-op"${al(alvo)}><b>${nome}</b><small>${apoio}</small></div>`;
    return `<div class="qd-fl-topo"${al('topo')}></div>
      <div class="qd-ln qd-novo"${al('novo')}>
        <div class="qd-fechado"><b class="qd-rot">Novo</b><small>Orçamento, relatório ou quadro</small>${SETA}</div>
        <div class="qd-aberto"><div class="qd-nv-t"${al('novo-titulo')}><b>Novo</b>${SETA}</div>${opcao('orc', 'Orçamento', 'Antes do serviço')}${opcao('rel', 'Relatório', 'Depois do serviço')}${opcao('qdr', 'Quadro', 'Etiquetas e circuitos')}</div>
      </div>
      ${LINHAS.map(([alvo, nome, apoio]) => `<div class="qd-ln"${al(alvo)}><b class="qd-rot">${nome}</b><small>${apoio}</small></div>`).join('')}`;
  }

  /* ---------- a etiqueta de perigo, na tampa: faixa zebrada, o triângulo com o raio, o aviso e o eletricista responsável ---------- */
  const PG_L = 123, PG_A = 67, PG_Y = -112; // largura e altura da etiqueta e o alto dela na porta: acima do fecho
  const perigo = nome => `<i class="qd-zebra"></i>
      <div class="qd-pg-meio"><img class="qd-pg-tri" src="icons/perigo.png" alt="" width="360" height="339" decoding="async">
        <div class="qd-pg-tx"><b>PERIGO</b><strong>Risco de choque elétrico</strong></div></div>
      ${nome ? `<div class="qd-pg-pe"><span>Eletricista responsável ·</span> <b>${esc(nome)}</b></div>` : ''}`;

  /* ---------- o modelo inteiro ---------- */
  const FECHO = lado => `<i class="qd-fecho" style="${lado}"></i>`;
  const PORTA_DENTRO = 'background:linear-gradient(140deg,#F7F6F1,#DAD8D0);border-radius:11px;box-shadow:inset 0 0 0 1px #ABAAA3,inset 0 0 0 3px #F8F7F2,inset 0 0 0 4px #C9C6BE';
  const PORTA_FORA = 'background:linear-gradient(155deg,#F9F8F2,#E1DFD6 72%,#D6D3C8);border-radius:11px;box-shadow:inset 0 0 0 1.5px #D9D6CE,inset 0 0 0 8px #EEECE4,inset 0 0 0 9px #C8C6BC';
  let cabosDoModelo;
  /* cada elemento do miolo num grupo com nome (5.11.0). O nome serve ao modelo em 3D: ferramentas/quadro3d.mjs fotografa as
     faces de cada grupo, e quadro3d.js mostra o miolo em WebGL no lugar delas (a "Moldura da caixa" fica no CSS). */
  const GR = (n, h) => `<div class="qd-g" data-g="${n}">${h}</div>`;
  const modelo = nome => [
    // a parede, com o vão do quadro: quatro panos em volta
    face(550, 300, `translate3d(-275px,-494px,${ZP - 1}px)`, '', '', 'qd-parede'),
    face(550, 340, `translate3d(-275px,194px,${ZP - 1}px)`, '', '', 'qd-parede'),
    face(277, 388, `translate3d(-275px,-194px,${ZP - 1}px)`, '', '', 'qd-parede'),
    face(275 - PL - 2, 388, `translate3d(${PL + 2}px,-194px,${ZP - 1}px)`, '', '', 'qd-parede'),
    // a caixa embutida: fundo e paredes de dentro, com as bocas dos eletrodutos
    GR('Caixa: fundo e paredes', [
    face(LI, 370, `translate3d(${IX0}px,${IY0}px,${ZT}px)`, 'background:linear-gradient(90deg,#A3A299,transparent 17% 84%,#AAA89F),linear-gradient(#95948B,#CFCDC2 15%,#DAD8CE 68%,#A9A79E)'),
    face(PROF, 370, `translate3d(${IX0 - PROF / 2}px,${IY0}px,${ZB}px) rotateY(90deg)`, 'background:linear-gradient(90deg,#9E9C92,#CFCEC3)'),
    face(PROF, 370, `translate3d(${IX0 + LI - PROF / 2}px,${IY0}px,${ZB}px) rotateY(-90deg)`, 'background:linear-gradient(90deg,#EEECE2,#B4B2A9)'),
    face(LI, PROF, `translate3d(${IX0}px,${IY0 + 370 - PROF / 2}px,${ZB}px) rotateX(90deg)`, 'background:linear-gradient(180deg,#9D9B92,#E7E5DB 75%,#D0CEC3)', furo(XEN, ZEN, 25, 0)),
    face(LI, PROF, `translate3d(${IX0}px,${IY0 - PROF / 2}px,${ZB}px) rotateX(-90deg)`, 'background:linear-gradient(180deg,#A29F96,#C9C7BC)', IXS.map((x, k) => furo(x, ZC(k), 18, 1)).join(''))
    ].flat().join('')),
    // trilhos dos aparelhos
    GR('Trilho de cima', [
    caixa(IX0 + 70, CY1, ZT + 5, 112, 26, 10, TRILHO)
    ].flat().join('')),
    GR('Trilho de baixo', [
    caixa(IX0 + 70, CY2, ZT + 5, 112, 26, 10, TRILHO)
    ].flat().join('')),
    // barramentos: o de neutro (suportes azuis, isolado) e o BEP (suportes verdes)
    GR('Barramento de neutro', [
    barra(NB0, NBL, YB, AZUL, [TN.idr, ...TN.c])
    ].flat().join('')),
    GR('BEP (barramento de terra)', [
    barra(BEP0, BEPL, YB, VERDE, [TB.n, ...TB.pe, TB.dps, TB.pen, TB.terra])
    ].flat().join('')),
    cabosDoModelo ??= fiacao(),
    GR('Disjuntor geral', geral()), GR('IDR', idr()), GR('DPS', dps(IXS[3])), ...[0, 1, 2, 3].map(k => GR('Disjuntor do circuito ' + (k + 1), disjuntor(k))),
    // o pente de fase, por cima dos quatro disjuntores
    /* o barramento tipo pente (5.10.3), pela foto que o Bruno abriu (pente DIN monofásico, na página da Manplex): um
       perfil isolante cinza-claro, deitado sobre os bornes de cima dos disjuntores, com um ressalto por módulo na borda
       de cima, a impressão ao longo dele e uma tampa em cada ponta. Os pinos de cobre descem para os bornes. */
    GR('Barramento pente', [
    caixa(IX0 + 70, IY0 + 179.75, ZTR + 38, MOD * 4 - 4, 10.5, 12, PENTE),
    ...IXS.map(x => caixa(IX0 + x - 6, IY0 + 173.6, ZTR + 38, 5, 1.8, 12, PENTE)),   // do lado esquerdo de cada pino: do lado direito, o último ressalto encostava na descarga do DPS
    nitida(MOD * 4 - 4, 10.5, `translate3d(${IX0 + 70 - (MOD * 4 - 4) / 2}px,${IY0 + 174.5}px,${ZTR + 44.25}px)`, `<svg class="qd-imp" width="100%" height="100%" viewBox="0 0 ${MOD * 4 - 4} 10.5"><rect x="0" y="0" width="${MOD * 4 - 4}" height=".5" fill="#fff" fill-opacity=".7"/><rect x="0" y="7.4" width="${MOD * 4 - 4}" height=".35" fill="#7D8188"/>${IXS.map(x => `<path d="M${x - 24 - 2.2} 10.5V8.6H${x - 24 + 2.2}V10.5" fill="none" stroke="#7D8188" stroke-width=".4"/>`).join('')}</svg>`),
    ...IXS.map(x => caixa(IX0 + x, IY0 + 185.8, ZTR + 38, 5.5, 2.4, 2.4, COBRE)),
    // as tampas das pontas do pente
    ...[IX0 + 70 - (MOD * 4 - 4) / 2 - 1, IX0 + 70 + (MOD * 4 - 4) / 2 + 1].map(x => caixa(x, IY0 + 179.75, ZTR + 38, 2.4, 11.2, 13, TAMPA))
    ].flat().join('')),
    // o conector de alimentação do pente: um borne genérico, preso na FRENTE do barramento, que recebe o cabo que vem do IDR; o cabo entra direto, sem terminal ilhós (pedidos do Bruno, 01/12/2026)
    GR('Conector do pente', [
    caixa(IX0 + IXS[1], IY0 + 179.75, ZTR + 49, 11, 9.5, 9, CONEC, parafuso(5.5, 2.4, true)),
    face(8, 7, `translate3d(${IX0 + IXS[1] - 4}px,${IY0 + 175 - .3 - 3.5}px,${ZTR + 49}px) rotateX(90deg)`, 'background:radial-gradient(#0E0F12 40%,#3A3D44);border-radius:2px')
    ].flat().join('')),
    // a moldura da caixa, rente à parede
    GR('Moldura da caixa', [
    face(PL, 9, `translate3d(2px,-194px,${ZP}px)`, 'background:linear-gradient(#F8F7F2,#DFDDD5);border-radius:9px 9px 0 0;box-shadow:inset 0 1px 0 #FDFCF8,inset 0 -1px 0 #B7B4AB'),
    face(PL, 9, `translate3d(2px,185px,${ZP}px)`, 'background:linear-gradient(#F4F3EE,#D8D6CE);border-radius:0 0 9px 9px;box-shadow:inset 0 1px 0 #FDFCF8,inset 0 -1px 0 #AEACA4'),
    face(9, 370, `translate3d(2px,-185px,${ZP}px)`, 'background:linear-gradient(90deg,#EAE8DF,#C5C3BA)'),
    face(9, 370, `translate3d(${PL - 7}px,-185px,${ZP}px)`, 'background:linear-gradient(90deg,#C4C2B8,#F0EEE5 60%,#D1CFC5)')
    ].flat().join('')),
    // dobradiças
    caixa(0, -128, (ZP + ZD) / 2, 9, 34, ZD - ZP, DOBRA),
    caixa(0, 128, (ZP + ZD) / 2, 9, 34, ZD - ZP, DOBRA),
    // a sombra da porta aberta, na parede
    face(PL - 16, 372, `translate3d(${-PL + 8}px,-182px,${ZP}px)`, '', '', 'qd-sombra'),
    // a porta: gira na dobradiça. Fechada, mostra a etiqueta de perigo; aberta, encosta na parede com a folha do menu
    `<div class="qd-g" style="transform:translate3d(-1px,0,${ZD + 1.5}px)"><div class="qd-g qd-abre">${face(2, 370, `translate3d(${-PL - 2}px,-185px,-.5px) rotateY(90deg)`, 'background:#B9B7AE')}${face(PL, 388, `translate3d(${-PL - 1}px,-194px,0)`, PORTA_DENTRO, FECHO('left:8px'))}${nitida(PL - 20, 368, `translate3d(${-PL + 9}px,-184px,1.6px)`, folha(), 'qd-folha qd-lista')}${face(PL, 388, `translate3d(${-PL - 1}px,-194px,-1px) rotateY(180deg)`, PORTA_FORA, FECHO('right:10px'))}${nitida(PG_L, PG_A, `translate3d(${-(PL - PG_L) / 2 - 1}px,${PG_Y}px,-2.6px) rotateY(180deg)`, perigo(nome), 'qd-perigo')}</div></div>`,
  ].join('');

  /* ---------- tema escuro: as peças ficam à meia-luz ----------
     As cores das peças estão escritas no modelo; no tema escuro, cada uma é misturada com o fundo escuro do app. O que
     tem luz própria ou é letra do menu (a folha, as etiquetas, a corrente) segue as variáveis de quadro.css. */
  const FUNDO_ESCURO = [0x14, 0x15, 0x18], LUZ = 0.47;
  const noite = h => h.replace(/#([0-9A-Fa-f]{6})\b/g, (_, c) => '#' + [0, 2, 4].map((i, j) => Math.round(parseInt(c.slice(i, i + 2), 16) * LUZ + FUNDO_ESCURO[j] * (1 - LUZ)).toString(16).padStart(2, '0')).join(''));

  /* ---------- a camada dos toques: parada, por cima da cena ---------- */
  const so = t => `<span class="qd-so">${t}</span>`;
  const menu = () => `<nav class="qd-menu" aria-label="Menu principal">
      <button type="button" class="qd-ov" id="qd-novo" aria-expanded="false" aria-controls="qd-opcoes">${so('Novo: orçamento, relatório ou quadro')}</button>
      <span id="qd-opcoes"><button type="button" class="qd-ov qd-ov-op" id="qd-orc" data-novo-tipo="orc">${so('Orçamento. Antes do serviço')}</button><button type="button" class="qd-ov qd-ov-op" id="qd-rel" data-novo-tipo="rel">${so('Relatório. Depois do serviço')}</button><button type="button" class="qd-ov qd-ov-op" id="qd-qdr" data-novo-tipo="qdr">${so('Quadro. Etiquetas e circuitos')}</button></span>
      <a class="qd-ov" id="qd-docs" href="#/docs" data-kf-ir="docs">${so('Documentos. Do rascunho ao recibo')}</a>
      <a class="qd-ov" id="qd-precos" href="#/precos" data-kf-ir="precos">${so('Preços. Hora e serviços')}</a>
      <a class="qd-ov" id="qd-mais" href="#/mais" data-kf-ir="mais">${so('Mais. Ajustes, guia e exemplo')}</a>
    </nav>
    <button type="button" class="qd-ov" id="qd-porta">${so('Abrir o quadro')}</button>`;
  // o botão de fechar e abrir não aparece (5.11.1): fecha-se e abre-se arrastando para os lados. Ele fica para o teclado e o leitor de tela, e só se mostra com o foco do teclado
  const tampa = () => `<button type="button" class="qd-tampa" id="qd-tampa" aria-label="${trancado ? 'Abrir quadro' : 'Fechar quadro'}"><span>${trancado ? 'Abrir' : 'Fechar'}<i> quadro</i></span></button>`;

  /* ---------- estado: a entrada toca uma vez, quando o app abre ----------
     t0 é o instante em que a entrada começou. Cada desenho da tela leva o tempo já passado (--qd-ja), para a cena
     continuar do ponto em que estava se a tela for redesenhada no meio. Depois da entrada, ou do primeiro toque, a tela
     nasce pronta. Enquanto a apresentação do primeiro uso cobre a tela, a entrada espera (segurar). */
  /* as três posições, em fila (5.15.0): 0 é o menu, 1 é o quadro inteiro e 2 é o quadro fechado. "pos" anda entre elas,
     levada pelo dedo ou por uma mola, e cada quadro da animação tira dela a câmera, o ângulo da porta e a sombra.
     VISTAS guarda a câmera de cada posição: a escala e o desvio para o lado, em px da cena (acertar faz a conta). */
  let pos = 0, vel = 0, VISTAS = null, repor = null;
  const MOLA = 95, FREIO = 17.5;     // a mola que assenta a cena: chega em cerca de 0,6 s, quase sem passar do ponto
  const PUXA = 70;                   // quanto a cena cede, em px, quando o dedo puxa para um lado que não tem posição
  let t0 = 0, pulou = false, segura = false, aberto = false, trancado = false, vista = false; // trancado: a pessoa fechou o quadro; vista: a câmera está no quadro, não no menu
  /* a entrada espera o miolo em 3D ficar pronto, com a porta ainda fechada (5.18.0). O preparo é pesado, e antes caía no
     meio da porta abrindo: a cena travava. Atrás da porta fechada nada se vê, então o miolo de CSS nem é desenhado nesse
     tempo. Se o 3D não ficar pronto em ESPERA_3D, ou falhar, a entrada toca com o miolo de CSS. */
  const ESPERA_3D = 1800, FECHADO = 600;   // FECHADO: quanto do tempo de espera desconta do quadro fechado da entrada, em ms
  let carrega = null, nasceu = 0;          // carrega: null, ainda não decidido; true, a entrada está esperando o 3D
  const parado = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const sem3d = () => { try { return !!localStorage.getItem('eletricafacil.sem3d'); } catch { return false; } };
  function html({ nome = '', escuro = false, animar = true, guia = false } = {}) {
    const agora = Date.now();
    if (carrega === null) { nasceu = agora; carrega = animar && !guia && !pulou && !sem3d() && !parado(); }
    if (!t0 && !segura && !carrega) t0 = agora;
    if (guia) trancado = false;
    const dt = t0 ? agora - t0 : 0, pronta = pulou || guia || trancado || dt > T_ENTRADA, m = modelo(String(nome || '').trim());
    const cls = ['qd', escuro && 'qd-noite', !animar && 'qd-off', aberto && !trancado && 'qd-nb', trancado && 'qd-tr', vista && !trancado && 'qd-vq', pronta && 'qd-ja', (segura || carrega) && !pronta && 'qd-espera', carrega && !pronta && 'qd-carrega'].filter(Boolean).join(' ');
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
    const larga = W >= 768;
    const alturaComMargem = livre - (larga ? 64 : 8);
    const larguraDeReferencia = larga ? 568 : 390; // quadro aberto inteiro, com margem nas telas largas
    const k = Math.max(K_MIN, Math.min(W / larguraDeReferencia, alturaComMargem / CAIXA_H, K_MAX)), h = Math.max(livre, CAIXA_H * k);
    const folga = Math.max(0, Math.min(FOLGA_LARGA, (W / k - 390) / 2)), meio = 195 + folga;
    raiz.style.setProperty('--qd-topo', `${topo}px`); // o botão de fechar fica logo abaixo da barra do app
    raiz.style.setProperty('--qd-f0', `${(folga / 1.6).toFixed(2)}px`); // com o quadro fechado, na entrada, ele fica no meio da tela
    /* a câmera de cada posição. O meio da tela fica "folga" px à direita da câmera. No quadro inteiro, a porta aberta (de
       x = -PL - 2, no plano da porta) e a caixa (até x = 160, no plano da parede) cabem na largura, com 14 px de cada
       lado, e ficam no meio: a perspectiva aumenta mais o que está mais perto, e a conta leva isso em conta. */
    { const c = folga, m1 = 1100 / (1100 - ZD - 1.5), m2 = 1100 / (1100 - ZP), xa = -PL - 2, xb = PL + 2;
      let sv = 1.2, tv = 0;
      for (let i = 0; i < 3; i++) { tv = (2 * c / sv - xa * m1 - xb * m2) / (m1 + m2); sv = Math.min(1.5, (W / k - 28) / ((xb + tv) * m2 - (xa + tv) * m1)); }
      tv = (2 * c / sv - xa * m1 - xb * m2) / (m1 + m2);
      VISTAS = [{ s: 1.62, o: 1.62 * 46.6 }, { s: sv, o: sv * tv }, { s: 1.6, o: 1.6 * -81 + c }];
      raiz.style.setProperty('--qd-vs', sv.toFixed(4)); raiz.style.setProperty('--qd-vt', `${tv.toFixed(2)}px`); }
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
    const cena = raiz.querySelector('.qd-cena'), k = +raiz.dataset.k || 1, tinha = raiz.classList.contains('qd-nb'), tinhaTr = raiz.classList.contains('qd-tr'), tinhaVq = raiz.classList.contains('qd-vq');
    raiz.classList.add('qd-medindo'); raiz.classList.remove('qd-tr', 'qd-vq');
    const base = cena.getBoundingClientRect();
    const caixaDe = nome => { const r = raiz.querySelector(`.qd-lista [data-alvo="${nome}"]`).getBoundingClientRect(); return { x: (r.left - base.left) / k, y: (r.top - base.top) / k, w: r.width / k, h: r.height / k }; };
    raiz.classList.remove('qd-nb');
    const A = { novo: caixaDe('novo'), docs: caixaDe('docs'), precos: caixaDe('precos'), mais: caixaDe('mais') };
    raiz.classList.add('qd-nb');
    const topo = caixaDe('topo'), tit = caixaDe('novo-titulo');
    // com as opções abertas, "Novo" recolhe pelo alto da folha: do título da tabela até a primeira opção
    A.recolher = { x: A.novo.x, y: topo.y, w: A.novo.w, h: Math.max(62, tit.y + tit.h - topo.y) }; // 62 px do desenho: 44 px na menor escala
    A.orc = caixaDe('orc'); A.rel = caixaDe('rel'); A.qdr = caixaDe('qdr');
    // a linha do Novo cresce quando abre, e as outras três descem: cada estado tem a sua medida
    A.aberto = { docs: caixaDe('docs'), precos: caixaDe('precos'), mais: caixaDe('mais') };
    raiz.classList.toggle('qd-nb', tinha); raiz.classList.toggle('qd-tr', tinhaTr); raiz.classList.toggle('qd-vq', tinhaVq);
    raiz.classList.remove('qd-medindo');
    return A;
  }
  function porAlvos(raiz, A) {
    const por = (id, c, folga) => { const e = raiz.querySelector('#' + id); if (!e || !c) return; e.style.left = `${(c.x - folga).toFixed(1)}px`; e.style.top = `${(c.y - folga).toFixed(1)}px`; e.style.width = `${(c.w + 2 * folga).toFixed(1)}px`; e.style.height = `${(c.h + 2 * folga).toFixed(1)}px`; };
    por('qd-novo', aberto ? A.recolher : A.novo, 3); por('qd-orc', A.orc, 1); por('qd-rel', A.rel, 1); por('qd-qdr', A.qdr, 1);
    const L = aberto ? A.aberto : A;
    por('qd-docs', L.docs, 3); por('qd-precos', L.precos, 3); por('qd-mais', L.mais, 3);
  }

  /* ---------- ligar a tela ---------- */
  /* o miolo em WebGL (5.11.0): quadro3d.js é carregado depois da primeira pintura e toma o lugar das faces de CSS do
     miolo. Sem WebGL, sem os arquivos ou com a chave "eletricafacil.sem3d" no aparelho, fica o desenho em CSS. */
  let modulo3d = null;
  function soltarEntrada() {   // o 3D está no lugar, falhou ou passou do tempo: a porta pode abrir
    if (!carrega) return; carrega = false;
    const raiz = document.querySelector('.qd'); if (!raiz) return;
    raiz.classList.remove('qd-carrega'); if (segura || pulou) return;
    const agora = Date.now(), ja = Math.min(agora - nasceu, FECHADO);
    t0 = agora - ja; raiz.style.setProperty('--qd-ja', `${(-ja / 1000).toFixed(2)}s`); raiz.classList.remove('qd-espera');
  }
  const tresD = raiz => {
    if (sem3d()) return;
    if (carrega) setTimeout(soltarEntrada, Math.max(0, nasceu + ESPERA_3D - Date.now()));
    (modulo3d ||= import('./quadro3d.js')).then(async m => {
      if (!m.pronta()) {
        if (!await m.preparar()) return;
        const falta = t0 && !pulou && !parado() && !raiz.classList.contains('qd-off') ? t0 + T_ENTRADA - Date.now() : 0;
        if (falta > 0) await new Promise(ok => setTimeout(ok, falta));   // ficou pronto com a cena andando: troca quando ela parar
      }
      m.ligar(raiz);
    }, () => { modulo3d = null; }).then(soltarEntrada, soltarEntrada); };
  function ligar(tela, { novo } = {}) {
    const raiz = tela.querySelector('.qd'); if (!raiz) return;
    acertar(raiz);
    tresD(raiz);
    const A = medir(raiz), bt = raiz.querySelector('#qd-novo'), nav = raiz.querySelector('.qd-menu');
    bt.setAttribute('aria-expanded', String(aberto));
    porAlvos(raiz, A);
    // o primeiro toque, ou o foco do teclado no menu, pula a entrada: o desenho fica onde o toque acontece
    const pular = () => { if (pulou) return; pulou = true; carrega = false; raiz.classList.add('qd-ja'); raiz.classList.remove('qd-carrega', 'qd-espera'); };
    const abrir = sim => { aberto = !!sim; raiz.classList.toggle('qd-nb', aberto); bt.setAttribute('aria-expanded', String(aberto)); porAlvos(raiz, A); };
    raiz.addEventListener('pointerdown', pular, { passive: true });
    nav.addEventListener('focusin', pular);
    bt.addEventListener('click', () => { pular(); abrir(!aberto); });
    /* o movimento (5.15.0). A câmera, a porta e a sombra saem de "pos": o dedo leva "pos" enquanto arrasta, e uma mola
       a assenta na posição de chegada ao soltar, partindo da velocidade do dedo. Nada é trocado de uma vez: a porta gira
       junto com o dedo, e a câmera vai do menu ao quadro inteiro e dele à porta fechada num caminho só. */
    const cam = raiz.querySelector('.qd-cam'), porta = raiz.querySelector('.qd-abre'), sombra = raiz.querySelector('.qd-sombra'), lista = raiz.querySelector('.qd-lista');
    const entre = (v, a, b) => Math.max(a, Math.min(b, v)), mis = (a, b, u) => a + (b - a) * u;
    const chegada = () => trancado ? 2 : vista ? 1 : 0;
    const poe = () => { if (!VISTAS) return; const u = entre(pos, 0, 2), a = VISTAS[u <= 1 ? 0 : 1], b = VISTAS[u <= 1 ? 1 : 2], f = u <= 1 ? u : u - 1;
      const sc = mis(a.s, b.s, f), o = mis(a.o, b.o, f) + (pos - u) * PUXA, g = entre(pos - 1, 0, 1);   // g: quanto a porta já fechou (0 a 1)
      cam.style.transform = `scale(${sc.toFixed(4)}) translateX(${(o / sc).toFixed(2)}px)`;
      porta.style.transform = `rotateY(${(180 * g).toFixed(2)}deg)`;
      sombra.style.opacity = entre(1 - g * 7, 0, 1).toFixed(2);     // a sombra na parede só existe com a porta quase encostada nela
      lista.style.visibility = g > .5 ? 'hidden' : 'visible'; };    // passada a metade do giro, o que se vê é o lado de fora da porta
    const calmo = () => raiz.classList.contains('qd-off') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    let quadroAnim = 0, antes = 0;
    const anda = agora => { quadroAnim = 0; if (!raiz.isConnected) return; const alvo = chegada();
      for (let dt = Math.min(.05, Math.max(0, (agora - antes) / 1000)); dt > 0; dt -= .008) { const h = Math.min(.008, dt); vel += (-MOLA * (pos - alvo) - FREIO * vel) * h; pos += vel * h; }
      antes = agora;
      if (Math.abs(pos - alvo) < .0015 && Math.abs(vel) < .02) { pos = alvo; vel = 0; poe(); return; }
      poe(); quadroAnim = requestAnimationFrame(anda); };
    const para = () => { if (quadroAnim) cancelAnimationFrame(quadroAnim); quadroAnim = 0; };
    const vai = () => { if (calmo()) { para(); pos = chegada(); vel = 0; poe(); return; } if (!quadroAnim) { antes = performance.now(); quadroAnim = requestAnimationFrame(anda); } };
    if (!raiz.classList.contains('qd-ja')) { pos = 0; vel = 0; }   // durante a entrada, quem manda é a animação do CSS, que termina no menu
    poe(); vai();
    repor = () => { if (raiz.isConnected) poe(); };
    /* a altura da tela é conferida de novo logo depois de a tela nascer: no iPhone, o app instalado às vezes informa a
       altura errada no primeiro instante e não avisa quando ela muda, e o quadro ficava fora do meio */
    [300, 1200].forEach(ms => setTimeout(() => { if (raiz.isConnected) { acertar(raiz); poe(); } }, ms));
    // fechar e abrir o quadro: fechado, o menu sai do alcance e a porta inteira abre
    const tampa = raiz.querySelector('#qd-tampa');
    const ver = sim => { pular(); vista = !!sim; if (vista) abrir(false); raiz.classList.toggle('qd-vq', vista); vai(); };
    const trancar = sim => { pular(); ver(false); if (sim) abrir(false); trancado = !!sim; raiz.classList.toggle('qd-tr', trancado); tampa.firstElementChild.firstChild.textContent = trancado ? 'Abrir' : 'Fechar'; tampa.setAttribute('aria-label', trancado ? 'Abrir quadro' : 'Fechar quadro'); vai(); };
    tampa.addEventListener('click', () => trancar(!trancado));
    raiz.querySelector('#qd-porta').addEventListener('click', () => { trancar(false); tampa.focus({ preventScroll: true }); });
    nav.addEventListener('click', e => { const b = e.target.closest('[data-novo-tipo]'); if (b && novo) novo(b.dataset.novoTipo); });
    raiz.addEventListener('keydown', e => { if (e.key === 'Escape' && aberto) { abrir(false); bt.focus(); } });
    /* o dedo. Arrastar para a direita avança (menu, quadro inteiro, fechado); para a esquerda, volta (do fechado direto
       ao menu). É o sentido da porta (5.15.1, pedido do Bruno): ela fica à esquerda da caixa e fecha da esquerda para a
       direita, então o dedo que vai para a direita a fecha e o que vai para a esquerda a abre. A cena anda com o dedo
       desde o primeiro instante: do menu ao quadro inteiro a câmera se afasta; dali em diante a porta gira com o dedo. Ao soltar, a mola leva a cena à posição
       seguinte, se o dedo passou de um terço do caminho ou soltou com impulso, ou a devolve. Para um lado sem posição, a
       cena cede um pouco e volta. Arrastar para cima e para baixo inclina o quadro, que volta ao soltar. O gesto começa
       em qualquer ponto, também em cima do menu; o toque que virou arrasto não conta como clique. */
    const dedo = raiz.querySelector('.qd-dedo'), lim = v => Math.max(-1, Math.min(1, v));
    let d0 = null, gesto = false, comeu = false, p0 = 0, x0 = 0, ult = null, impulso = 0;
    const passo = () => Math.max(190, raiz.clientWidth * .58);   // px de dedo entre uma posição e a seguinte
    const poeDedo = () => { dedo.style.transform = inclina ? `rotateX(${(-inclina * 16).toFixed(1)}deg)` : ''; };
    poeDedo();
    const solta = e => { if (!d0) return; const dx = e.clientX - d0.x, dy = e.clientY - d0.y, era = gesto; d0 = null; gesto = false; dedo.classList.remove('qd-seg'); raiz.classList.remove('qd-arr'); inclina = 0; poeDedo();
      if (!era) return; comeu = true; setTimeout(() => { comeu = false; }, 60);
      const de = chegada(), v = e.type === 'pointerup' && ult && performance.now() - ult.t < 90 ? entre(impulso, -7, 7) : 0, andou = pos - de + v * .14;
      let para_ = de;
      if (e.type === 'pointerup' && Math.abs(dx) > Math.abs(dy) * 1.2) { if (andou > .3 && de < 2) para_ = de + 1; else if (andou < -.3 && de > 0) para_ = de === 2 ? 0 : de - 1; }
      vel = v;
      if (para_ === de) vai(); else if (para_ === 2) trancar(true); else if (de === 2) trancar(false); else ver(para_ === 1); };
    raiz.addEventListener('pointerdown', e => { if (e.target.closest('.qd-tampa') || (e.pointerType === 'mouse' && e.button)) return; d0 = { x: e.clientX, y: e.clientY }; gesto = false; });
    raiz.addEventListener('pointermove', e => { if (!d0) return; const k = +raiz.dataset.k || 1, dx = e.clientX - d0.x, dy = e.clientY - d0.y, agora = performance.now();
      if (!gesto) { if (Math.hypot(dx, dy) < 10) return; gesto = true; pular(); para(); p0 = pos; x0 = e.clientX; vel = 0; impulso = 0; ult = { x: e.clientX, t: agora }; dedo.classList.add('qd-seg'); raiz.classList.add('qd-arr'); try { raiz.setPointerCapture(e.pointerId); } catch {} }
      let q = p0 + (e.clientX - x0) / passo();
      if (q < 0) q *= .3; else if (q > 2) q = 2 + (q - 2) * .3;   // sem posição para esse lado: a cena resiste
      if (agora - ult.t > 4) { const vq = (e.clientX - ult.x) / passo() / ((agora - ult.t) / 1000); impulso = impulso * .5 + vq * .5; ult = { x: e.clientX, t: agora }; }
      pos = q; inclina = lim(dy / (150 * k)); poe(); poeDedo(); });
    ['pointerup', 'pointercancel'].forEach(t => raiz.addEventListener(t, solta));
    raiz.addEventListener('click', e => { if (comeu) { e.preventDefault(); e.stopPropagation(); } }, true);
    raiz.addEventListener('dragstart', e => e.preventDefault());
  }
  if (typeof window !== 'undefined' && window.visualViewport) window.visualViewport.addEventListener('resize', () => { const r = document.querySelector('.qd'); if (r) { acertar(r); if (repor) repor(); } });
  if (typeof window !== 'undefined') window.addEventListener('resize', () => { const r = document.querySelector('.qd'); if (r) { acertar(r); if (repor) repor(); } });

  return { html, ligar, segurar, fecharNovo, acertar, cabos: () => LISTA };
})();
