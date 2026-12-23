/* Elétrica Fácil · defeitos achados na revisão da 5.18.0, um teste para cada: ícone que não existia, lista que pulava
   debaixo do dedo, janela cortada em tela baixa, foco perdido, entrada paga em parte, CNPJ com letras, quadros da pessoa
   no meio do guia e a entrada do Início esperando o desenho em 3D. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { preparar, aparelho, RAIZ } from '../comum/testes/ambiente.mjs';

let amb;
before(async () => { amb = await preparar(); });
after(async () => { await amb?.encerrar(); });
const pronto = p => p.locator('main.inicio').waitFor();
const semJanela = p => p.locator('.kf-dlg').waitFor({ state: 'detached' });
const emFoco = p => p.evaluate(() => { const e = document.activeElement; return e.id || [...e.attributes].filter(a => a.name.startsWith('data-')).map(a => `${a.name}=${a.value}`)[0] || e.tagName; });
// um aparelho em uso: os dados da pessoa, oito serviços e um orçamento com dois cômodos
const comDados = p => p.evaluate(() => {
  Object.assign(ajustes, { nome: 'Carlos Pereira', fone: '11987654321', hora: 12000, deslIda: 2000, pix: 'carlos@exemplo.com.br' }); salvarAjustes();
  const S = (id, cat, nome, min) => acertaPreco({ id, cat, nome, un: 'un', min });
  precos.push(S('a1', 'c-tomadas', 'Instalação de tomada 10 A', 30), S('a2', 'c-tomadas', 'Troca de tomada 10 A', 20), S('a3', 'c-tomadas', 'Troca de interruptor simples', 20), S('a4', 'c-tomadas', 'Troca de espelho ou placa', 10),
    S('a5', 'c-iluminacao', 'Instalação de luminária ou plafon', 45), S('a6', 'c-aparelhos', 'Instalação de chuveiro', 60), S('a7', 'c-quadro', 'Troca de disjuntor monopolar', 20), S('a8', 'c-quadro', 'Troca de disjuntor geral', 30));
  salvarPrecos();
  docs.unshift(acertaDoc({ id: 'd1', tipo: 'orc', num: 1, titulo: 'Reforma da sala', cliente: { nome: 'Mariana Souza', fone: '11988887777', end: 'Rua das Acácias, 120' }, comodos: ['Sala', 'Quarto'], pag: 'entrada', entradaPct: 40, etapa: 'rascunho',
    linhas: [{ nome: 'Instalação de tomada 10 A', pid: 'a1', q: 10, un: 'un', pu: 6000, com: 'Sala' }], criado: Date.now(), mudou: Date.now() }));
  salvarDocs();
});

test('todo ícone usado no código existe, e Somar serviço não mostra "undefined"', async () => {
  const a = await aparelho(amb), p = a.page; await pronto(p); await comDados(p);
  const fontes = (await Promise.all(['telas.js', 'casca.js', 'circuitos.js', 'motor.js', 'guia.js', 'quadro.js'].map(f => readFile(`${RAIZ}/${f}`, 'utf8')))).join('\n');
  const usados = n => [...new Set([...fontes.matchAll(new RegExp(`(?<![.\\w])${n}\\.([a-zA-Z]\\w*)`, 'g'))].map(m => m[1]))];
  assert.ok(usados('IC').length > 20 && usados('PIC').length > 1, 'a busca pelos ícones acha os nomes');
  assert.deepEqual(await p.evaluate(([i, k]) => [...i.filter(n => !IC[n]).map(n => 'IC.' + n), ...k.filter(n => !PIC[n]).map(n => 'PIC.' + n)], [usados('IC'), usados('PIC')]), []);
  await p.evaluate(() => { ir('/d/d1'); janelaSomar(getDoc('d1'), 'Sala'); }); await p.locator('#so-q').waitFor();
  assert.doesNotMatch(await p.locator('.kf-dlg').innerText(), /undefined|NaN|\[object/);
  assert.equal(await p.locator('.kf-dlg .so-ic .lin-ic:not(:has(svg))').count(), 0, 'toda linha de Por tempo, por ida e por dia tem ícone');
  assert.deepEqual(a.erros, []); await a.fechar();
});

test('Somar serviço: a linha tocada não sai do lugar, a busca e a soma ficam à vista', async () => {
  const a = await aparelho(amb), p = a.page; await pronto(p); await comDados(p);
  await p.evaluate(() => { ir('/d/d1'); janelaSomar(getDoc('d1'), 'Quarto'); }); await p.locator('#so-q').waitFor(); await p.waitForTimeout(700);
  // o último + de cada serviço é o da lista de baixo: o primeiro toque cria, acima dela, o grupo "Neste orçamento"
  const onde = () => p.evaluate(() => { const L = document.querySelectorAll('.kf-dlg [data-soma="a7"]'), r = L[L.length - 1].getBoundingClientRect(); return { n: L.length, x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.evaluate(() => { document.querySelector('.kf-dlg [data-soma="a7"]').scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(100);
  const antes = await onde();
  for (let i = 1; i <= 3; i++) { await p.mouse.click(antes.x, antes.y); await p.waitForTimeout(60); const d = await onde(); assert.ok(Math.abs(d.y - antes.y) <= 1, `toque ${i}: a linha foi de ${antes.y} para ${d.y}`); }
  assert.equal(await p.evaluate(() => soma(getDoc('d1').linhas.filter(l => l.pid === 'a7').map(l => l.q))), 3, 'os três toques somaram o mesmo serviço');
  assert.deepEqual(await p.evaluate(() => { const c = document.querySelector('.kf-dlg').getBoundingClientRect(), dentro = s => { const r = document.querySelector(s).getBoundingClientRect(); return r.top >= c.top && r.bottom <= c.bottom + 1; }; return [document.querySelector('.kf-dlg-corpo').scrollTop > 0, dentro('#so-q'), dentro('#so-conta')]; }), [true, true, true], 'com a lista rolada, a busca e a soma continuam à vista');
  assert.match(await p.locator('#so-conta').innerText(), /13 itens no orçamento\s+R\$\s720,00/);
  await p.click('.kf-dlg [data-pronto]'); await semJanela(p);
  assert.deepEqual(a.erros, []); await a.fechar();
});

test('em celular de tela baixa, a janela Condições rola até a última opção, sem cortar nenhuma', async () => {
  const a = await aparelho(amb, { viewport: { width: 320, height: 480 } }), p = a.page; await pronto(p); await comDados(p);
  await p.evaluate(() => { ir('/d/d1'); janelaCondicoes(getDoc('d1')); }); await p.locator('.kf-dlg [data-j="obs"]').waitFor({ state: 'attached' });
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.kf-dlg-corpo > *')].filter(e => e.scrollHeight > e.clientHeight + 1).map(e => `${e.className}: ${e.scrollHeight} em ${e.clientHeight}`)), [], 'conteúdo cortado');
  await p.click('.kf-dlg [data-j="obs"]'); await p.locator('#cd-o').waitFor();
  assert.deepEqual(a.erros, []); await a.fechar();
});

test('teclado: ao excluir, o foco começa em Cancelar; depois de um filtro ou de redesenhar, ele volta ao mesmo controle; por toque, sem contorno', async () => {
  const a = await aparelho(amb), p = a.page; await pronto(p); await comDados(p);
  await p.evaluate(() => { ir('/d/d1'); janelaMenu(getDoc('d1')); }); await p.click('.kf-dlg [data-m="excluir"]'); await p.locator('.kf-confirmar').waitFor();
  await p.waitForTimeout(450); assert.match(await emFoco(p), /^data-kf-cancelar/);
  await p.keyboard.press('Enter'); await p.waitForTimeout(300); assert.equal(await p.evaluate(() => !!getDoc('d1')), true, 'Enter no Cancelar não exclui');
  await p.evaluate(() => { fecharJanela(true); ir('/docs'); }); await p.locator('[data-filtro="orc"]').waitFor();
  await p.focus('[data-filtro="orc"]'); await p.keyboard.press('Enter'); assert.equal(await emFoco(p), 'data-filtro=orc');
  assert.equal(await p.locator('#dc-st').textContent(), '1 documento na lista', 'o leitor de tela ouve quantos ficaram');
  await p.evaluate(() => redesenhar()); assert.equal(await emFoco(p), 'data-filtro=orc', 'redesenhada, a tela devolve o foco');
  assert.equal(await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), 'solid', 'no teclado, o contorno aparece');
  await p.click('[data-filtro="rel"]'); await p.evaluate(() => redesenhar());
  assert.equal(await p.evaluate(() => { const e = document.activeElement; return e === document.body ? 'none' : getComputedStyle(e).outlineStyle; }), 'none', 'depois de um toque, sem contorno');
  assert.deepEqual(a.erros, []); await a.fechar();
  // no celular, a janela que se abre sozinha não traz o contorno, nem o traz quem digita num campo; a tecla Tab, sim (5.18.1)
  const c = await aparelho(amb, { toque: true }), q = c.page; await pronto(q); await comDados(q);
  const contorno = () => q.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  assert.equal(await q.evaluate(() => KitFacil.novidades.abrir()), true); await q.locator('.kf-dlg [data-kf-fechar][autofocus]').waitFor(); await q.waitForTimeout(450);
  assert.equal(await contorno(), 'none', 'as Novidades abrem sem o contorno');
  await q.keyboard.press('Tab'); assert.equal(await contorno(), 'solid', 'com o Tab, o contorno aparece');
  await q.evaluate(() => { fecharJanela(true); ir('/precos'); }); await q.locator('#pr-q').waitFor(); await q.tap('#pr-q'); await q.keyboard.type('to');
  assert.equal(await q.evaluate(() => document.documentElement.hasAttribute('data-toque')), true, 'digitar num campo não liga o contorno');
  assert.deepEqual(c.erros, []); await c.fechar();
});

test('entrada paga em parte: a tela e a mensagem dizem quanto falta dela', async () => {
  const a = await aparelho(amb), p = a.page; await pronto(p); await comDados(p);
  const ler = pago => p.evaluate(v => { const d = getDoc('d1'); d.etapa = 'aprovado'; d.pagos = v ? [{ id: 'p', v, em: Date.now(), meio: 'Pix' }] : []; return [proximo(d).frase, mensagem(d).split('\n').find(l => l.startsWith('Pix'))].map(t => t.replace(/\s/g, ' ')); }, pago);
  assert.deepEqual(await ler(0), ['Aprovado. A entrada, de R$ 240,00, já pode entrar em Receber.', 'Pix (a entrada, R$ 240,00): carlos@exemplo.com.br']);
  assert.deepEqual(await ler(20000), ['Aprovado. Falta R$ 40,00 da entrada.', 'Pix (o que falta da entrada, R$ 40,00): carlos@exemplo.com.br']);
  assert.deepEqual(await ler(24000), ['Entrada recebida. Depois do serviço, o restante entra em Receber.', 'Pix (o restante, R$ 360,00): carlos@exemplo.com.br']);
  assert.deepEqual(a.erros, []); await a.fechar();
});

test('CNPJ com letras: forma, nome no documento e chave Pix, sem virar telefone; CPF, CNPJ de números e telefone como antes', async () => {
  const a = await aparelho(amb), p = a.page; await pronto(p);
  assert.deepEqual(await p.evaluate(() => ['12.abc.345/01de-35', '12ABC34501DE35', '12345678000195', '12345678909', ''].map(docFiscal)), ['CNPJ 12.ABC.345/01DE-35', 'CNPJ 12.ABC.345/01DE-35', 'CNPJ 12.345.678/0001-95', 'CPF 123.456.789-09', '']);
  assert.deepEqual(await p.evaluate(() => ['12.ABC.345/01DE-35', '1A2B34567890C1'.slice(0, 12) + '10', '12.345.678/0001-95', '(11) 98765-4321', 'carlos@exemplo.com.br'].map(chavePix)), ['12ABC34501DE35', '1A2B3456789010', '12345678000195', '+5511987654321', 'carlos@exemplo.com.br']);
  await a.fechar();
});

test('o guia não mistura os quadros da pessoa com o exemplo e os devolve no fim', async () => {
  const a = await aparelho(amb), p = a.page; await pronto(p); await comDados(p);
  await p.evaluate(() => { quadros = [acertaQuadro({ id: 'q1', nome: 'Quadro da pessoa' })]; salvarQuadros(); guiaIniciar(); });
  await p.waitForFunction(() => guiaAtivo()); assert.deepEqual(await p.evaluate(() => [quadros.length, docs.length]), [0, 0], 'a demonstração começa sem nada da pessoa');
  await p.click('#kf-gu-sai'); await p.waitForFunction(() => !guiaAtivo());
  assert.deepEqual(await p.evaluate(() => [quadros.map(q => q.id), docs.map(d => d.id), JSON.parse(localStorage.getItem('eletricafacil.quadros')).length]), [['q1'], ['d1'], 1]);
  assert.deepEqual(a.erros, []); await a.fechar();
});

test('Início: a entrada espera o 3D com a porta fechada; sem ele, a porta abre assim mesmo; o tema escolhido vale antes da página', async () => {
  const quadro = p => p.evaluate(() => { const q = document.querySelector('.qd'); return { espera: q.classList.contains('qd-espera'), carrega: q.classList.contains('qd-carrega'), porta: Math.round(new DOMMatrix(getComputedStyle(document.querySelector('.qd-abre')).transform).m11) }; });
  // os arquivos do 3D demoram: até lá, tudo parado e a porta fechada (cosseno de 180 graus = -1); depois, a porta abre
  const a = await aparelho(amb), p = a.page; await pronto(p);
  let soltar; const presa = new Promise(ok => { soltar = ok; });
  await a.ctx.route('**/quadro3d/modelo.json', async r => { await presa; await r.continue(); });
  await p.reload(); await pronto(p); await p.waitForTimeout(500);
  assert.deepEqual(await quadro(p), { espera: true, carrega: true, porta: -1 }, 'esperando o 3D, a porta fica fechada');
  // se ele não vem em 1,8 s, a entrada toca com o miolo em CSS
  await p.waitForFunction(() => !document.querySelector('.qd-espera'), null, { timeout: 3000 });
  await p.waitForFunction(() => new DOMMatrix(getComputedStyle(document.querySelector('.qd-abre')).transform).m11 > .99, null, { timeout: 4000 });
  soltar(); await a.fechar();
  // sem o arquivo do 3D, a espera acaba na hora; e o tema escuro escolhido já está posto quando só o tema.js rodou
  const b = await aparelho(amb, { antes: () => localStorage.setItem('eletricafacil.pref', JSON.stringify({ tema: 'escuro' })) }), s = b.page; await pronto(s);
  await b.ctx.route(/quadro3d\.js|\/motor\.js/, r => r.abort()); await s.reload(); await s.waitForTimeout(200);
  assert.deepEqual(await s.evaluate(() => [document.documentElement.dataset.theme, getComputedStyle(document.body).backgroundColor !== 'rgba(0, 0, 0, 0)', typeof VERSAO]), ['dark', true, 'undefined']);
  await b.ctx.unroute(/quadro3d\.js|\/motor\.js/); await b.ctx.route('**/quadro3d.js', r => r.abort()); await s.reload(); await pronto(s);
  await s.waitForFunction(() => !document.querySelector('.qd-espera'), null, { timeout: 1200 });
  await b.fechar();
});
