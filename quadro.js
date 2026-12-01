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
    let o = caixa(cx, cy, zc, w, alt, 60, C, polos.map(x => parafuso(x, 5) + parafuso(x, alt - 15)).join('')) + caixa(cx, cy, zn, w - 2, 62, nariz, N, frente);
    if (alav) o += `<div class="qd-g" style="transform:translate3d(${cx}px,${cy - 3}px,${ZTR + 60 + nariz}px)"><div class="qd-g qd-alav qd-a${alav[0]}">${caixa(0, 0, 7, alav[1], 11, 14, ALAV, '<i class="qd-risco" style="background:#6C7078"></i>', 'ftdeb')}</div></div>`;
    return o;
  }
  const FENDA = '<i class="qd-fenda" style="background:#C9C6BE"></i>';   // o rasgo por onde a alavanca corre
  // disjuntor geral, de 1 polo, na primeira posição; arma junto com o IDR
  const geral = () => aparelho(IX0 + IXS[0], CY2, MOD, [MOD / 2], luz(0) + FENDA, [0, 12]);
  // IDR de 2 polos: dois módulos, alavanca larga e botão de teste
  const idr = () => aparelho(IX0 + (IXS[1] + IXS[2]) / 2, CY2, MOD * 2, [MOD / 2, MOD * 1.5], luz(0) + FENDA + '<i class="qd-tst" style="background:#C3C5CA"></i>', [0, 30]);
  // DPS monopolar: vermelho, com a faixa branca da frente e o visor de estado (verde: em serviço)
  const dps = ix => aparelho(IX0 + ix, CY2, MOD, [MOD / 2], '<i class="qd-faixa" style="background:#F7F6F2"></i><i class="qd-visor" style="background:#2E9F5C;box-shadow:0 0 0 1px #1F7A44"></i>', null, { alt: 123, nariz: 41, C: DPSC, N: DPSC });
  const disjuntor = k => aparelho(IX0 + IXS[k], CY1, MOD, [MOD / 2], luz(k + 1) + FENDA, [k + 1, 12]);

  /* ---------- fios, barramentos e eletrodutos ---------- */
  // cabo: o contorno escuro por baixo e a cor por cima; sem sombra
  const fio = (d, cor, larg) => `<path d="${d}" fill="none" stroke="${BORDA[cor] || '#16171A'}" stroke-width="${n1(larg + 1.1)}" stroke-linecap="butt" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="${larg}" stroke-linecap="butt" stroke-linejoin="round"/>`;
  /* Os fios ocupam a profundidade da caixa (pedido do Bruno, 01/12/2026): entram e saem pelas bocas dos eletrodutos, que
     ficam no meio do teto e do piso da caixa (z = ZB). Os eletrodutos seguem por dentro da parede e não aparecem. */
  const ZB = ZT + PROF / 2, ZF = ZT + 17.6;           // o plano das bocas e dos bornes dos aparelhos; o plano da frente dos barramentos
  const plano = (alto, tf, dentro) => `<svg class="qd-f qd-svg" width="${LI}" height="${alto}" viewBox="0 0 ${LI} ${alto}" style="overflow:visible;transform-origin:0 0;transform:${tf}">${dentro}</svg>`;
  /* terminal ilhós (pedido do Bruno, 01/12/2026, pelas fotos de quadros reais): a ponta do cabo leva uma luva de plástico,
     da cor da bitola, e um tubo de metal, que entra no furo do barramento ou no borne do aparelho; o parafuso aperta
     por cima. (x, y) é onde a capa do cabo acaba; "ang" 0 aponta o tubo para baixo, 180 para cima. */
  const ilhos = (x, y, ang, w) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${ang})"><rect x="${n1(-w * 0.3)}" y="3.6" width="${n1(w * 0.6)}" height="6" fill="#C9CCD2" stroke="#8E9299" stroke-width=".4"/><rect x="${n1(-w / 2 - 0.9)}" y="-0.6" width="${n1(w + 1.8)}" height="4.4" rx="0.9" fill="${LUVA[w]}" stroke="#16171A" stroke-opacity=".35" stroke-width=".4"/></g>`;
  // medidas da fiação (x e y do interior)
  const YB = 344, BEP0 = 30, BEPL = 106;                       // o BEP, embaixo: de onde começa e o comprimento
  const TB = { pen: 38, pe: [50, 58, 66, 74], n: 82, dps: 106, terra: 127 }; // os terminais do BEP
  const YN = 24, NB0 = 18, NBL = 104;                          // o barramento de neutro, em cima, junto às saídas dos circuitos
  const TN = { c: IXS.map(x => x - 6), sobe: 114 };            // os terminais dele: um por circuito e o que recebe o neutro do IDR
  const YBT = YB - 4.5 - 9.6, YNT = YN - 4.5 - 9.6;            // onde a capa do cabo acaba, acima de cada barramento
  const canto = (pts, r = 4) => pts.map(([x, y], i) => {      // caminho em ângulo reto, com os cantos arredondados, como num chicote arrumado
    if (i === 0) return `M${x} ${y}`;
    if (i === pts.length - 1) return `L${x} ${y}`;
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i + 1], a = Math.hypot(x - x0, y - y0), b = Math.hypot(x1 - x, y1 - y), q = Math.min(r, a / 2, b / 2);
    return `L${n1(x - (x - x0) / a * q)} ${n1(y - (y - y0) / a * q)}Q${x} ${y} ${n1(x + (x1 - x) / b * q)} ${n1(y + (y1 - y) / b * q)}`;
  }).join('');
  const fita = (x, y, w, h) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="0.8" fill="#F1EFEA" stroke="#8E9299" stroke-width=".4"/>`; // abraçadeira
  /* plano de trás, rente aos barramentos: o neutro da alimentação chega ao BEP e sai dele, equipotencializado, para o
     IDR; o DPS descarrega no BEP; os condutores de proteção sobem em chicote pela esquerda e os neutros saem do
     barramento de cima; o neutro do IDR sobe pela direita até esse barramento; o aterramento desce para o eletrodo. */
  function fiosFundo() {
    const [a, b, c, d] = IXS;
    const pe = k => canto([[TB.pe[k], YBT], [TB.pe[k], 326 - 4 * k], [2.6 + 3.7 * k, 326 - 4 * k], [2.6 + 3.7 * k, 5 + 3.9 * k], [IXS[k] + 6, 5 + 3.9 * k], [IXS[k] + 6, 0]], 3);
    let s = [3, 2, 1, 0].map(k => fio(pe(k), VD, W25)).join('')
      + fita(0.4, 250, 15.6, 3) + fita(0.4, 90, 15.6, 3)
      + fio(`M${c} 307L${c} ${YBT}`, AZ, W10)                                                          // do BEP ao IDR: o neutro, já equipotencializado
      + fio(`M${d} 310L${d} ${YBT}`, VD, W4)                                                           // DPS: ao BEP
      + fio(canto([[134, 370], [134, 322], [TB.terra, 322], [TB.terra, YBT]], 4), VD, W10)             // aterramento: do eletrodo ao BEP
      + fio(canto([[c, 183], [c, 172], [131, 172], [131, 6], [TN.sobe, 6], [TN.sobe, YNT]], 5), AZ, W10) // neutro: do IDR ao barramento de neutro
      + IXS.map((x, k) => fio(`M${x - 6} 0L${x - 6} ${YNT}`, AZ, W25)).join('')                        // neutro de cada circuito
      + IXS.map((x, k) => `<path class="qd-pn qd-pn${k}" pathLength="100" d="M${x - 6} 0L${x - 6} ${YNT}" fill="none" stroke-width="${n1(W25 + 0.6)}" stroke-linecap="butt"/>`).join('');
    s += TB.pe.map(x => ilhos(x, YBT, 0, W25)).join('') + ilhos(c, YBT, 0, W10) + ilhos(c, 307, 180, W10) + ilhos(d, YBT, 0, W4) + ilhos(d, 310, 180, W4)
      + ilhos(TB.terra, YBT, 0, W10) + ilhos(c, 183, 0, W10) + ilhos(TN.sobe, YNT, 0, W10) + TN.c.map(x => ilhos(x, YNT, 0, W25)).join('');
    return plano(370, `translate3d(${IX0}px,${IY0}px,${ZF}px)`, s);
  }
  /* plano da frente, o dos bornes: a alimentação entra por baixo; a fase sobe pela esquerda até o disjuntor geral, passa
     por baixo para o IDR e sai dele para o pente; dali, cada disjuntor manda a sua fase para o eletroduto de cima. A
     derivação do DPS sai do borne de entrada do IDR, depois do geral, e sobe pela direita. O neutro da alimentação vai
     direto ao BEP. */
  function fiosMeio() {
    const [a, b, c, d] = IXS;
    let s = fio(canto([[18, 370], [18, 174], [a, 174], [a, 183]], 5), PRETO, W10)                      // fase da alimentação: ao disjuntor geral
      + fio(canto([[12, 370], [12, 317], [TB.pen, 317], [TB.pen, YBT]], 5), AZ, W10)                   // neutro da alimentação: ao BEP
      + fio(canto([[a, 307], [a, 316], [b - 2.5, 316], [b - 2.5, 307]], 4), PRETO, W10)                // fase: do geral ao IDR
      + fio(canto([[b + 3.5, 307], [b + 3.5, 313], [124, 313], [124, 173], [d, 173], [d, 179.5]], 4), PRETO, W4) // derivação para o DPS
      + fio(`M${b} 183L${b} 164`, VERM, W10)                                                           // fase: do IDR ao pente
      + fita(120.5, 240, 7, 3);
    IXS.forEach(x => { s += fio(`M${x} 35L${x} 0`, VERM, W25); });
    IXS.forEach((x, k) => { s += `<path class="qd-pf qd-pf${k}" pathLength="100" d="M${x} 35L${x} 0" fill="none" stroke-width="${n1(W25 + 0.6)}" stroke-linecap="butt"/>`; });
    s += ilhos(a, 183, 0, W10) + ilhos(TB.pen, YBT, 0, W10) + ilhos(a, 307, 180, W10) + ilhos(b - 2.5, 307, 180, W10) + ilhos(b + 3.5, 307, 180, W4) + ilhos(d, 179.5, 0, W4)
      + ilhos(b, 183, 0, W10) + ilhos(b, 164, 180, W10) + IXS.map(x => ilhos(x, 35, 0, W25)).join('');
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
    face(LI, PROF, `translate3d(${IX0}px,${IY0 + 370 - PROF / 2}px,${ZB}px) rotateX(90deg)`, 'background:linear-gradient(180deg,#D9D6CE,#F1EFEA)', bocas([15], 21, 30) + bocas([134], 12, 18, 9)),
    face(LI, PROF, `translate3d(${IX0}px,${IY0 - PROF / 2}px,${ZB}px) rotateX(-90deg)`, 'background:#C2BFB7', bocas(IXS, 18, 42, ZP + 11)),
    fiosFundo(),
    // trilhos dos aparelhos
    caixa(IX0 + 70, CY1, ZT + 5, 112, 26, 10, TRILHO),
    caixa(IX0 + 70, CY2, ZT + 5, 112, 26, 10, TRILHO),
    // barramentos: o de neutro (suportes azuis, isolado) e o BEP (suportes verdes)
    barra(NB0, NBL, YN, AZUL, [...TN.c, TN.sobe]),
    barra(BEP0, BEPL, YB, VERDE, [TB.pen, ...TB.pe, TB.n, TB.dps, TB.terra]),
    fiosMeio(),
    geral(), idr(), dps(IXS[3]), ...[0, 1, 2, 3].map(disjuntor),
    // o pente de fase, nos bornes de baixo dos quatro disjuntores
    caixa(IX0 + 70, IY0 + 160, ZTR + 38, MOD * 4 - 4, 9, 12, PENTE),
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
