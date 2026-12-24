/* Elétrica Fácil 5 · testes do app (npm test). Rodam num Chromium, sem internet: o GitHub (sincronização) é simulado por
   comum/testes/ambiente.mjs. Escritos junto com o app enxuto: seguem o orçamento e o relatório, o botão do pé, os preços
   em blocos, as contas, os documentos, o começo sem apagar a versão 3, o raio que cai sozinho, a apresentação e o guia.
   Desde a 5.6.0 o Início é o quadro de distribuição (quadro.js), com o menu na porta e sem a barra de baixo. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { preparar, aparelho, githubFalso, semRolagemLateral, conferirTopo, guiasAjustes, GUIAS_COMUNS, TOKEN_TESTE, RAIZ, semCampoEmFoco } from '../comum/testes/ambiente.mjs';

let amb, versao;
before(async () => { amb = await preparar(); versao = JSON.parse(await readFile(RAIZ + '/package.json', 'utf8')).version; });
after(async () => { await amb?.encerrar(); });
const esperar = async (cond, ms = 8000) => { const fim = Date.now() + ms; while (Date.now() < fim) { if (await cond()) return true; await new Promise(r => setTimeout(r, 50)); } return false; };
const fecharJanela = async p => { await p.evaluate(() => KitFacil.dialogo.fechar(true)); await p.waitForTimeout(150); };
const TELAS = [[{ width: 320, height: 568 }, 'celular mínimo'], [{ width: 390, height: 844 }, 'celular'], [{ width: 820, height: 1180 }, 'tablet'], [{ width: 1440, height: 900 }, 'computador']];
const pronto = p => p.locator('main.inicio').waitFor();
// no Início, o menu é a porta do quadro: o Novo mostra Orçamento e Relatório na própria linha (5.6.0)
const novoNoInicio = async (p, tipo) => { await p.click('#qd-novo'); await p.click(tipo === 'rel' ? '#qd-rel' : '#qd-orc'); };
// campo de dinheiro do Kit: os dígitos entram como centavos (Regras do app, Art. 15)
// duração em rodas (5.3.1): abre, toca a hora, toca o minuto (que fecha); devolve 3 toques
const rodas = async (p, id, h, m) => { await p.click(`#${id}`); await p.click(`#${id}-cal [data-rh="${h}"]`); await p.click(`#${id}-cal [data-rm="${m}"]`); await p.locator(`#${id}-cal`).waitFor({ state: 'hidden' }); return 3; };
const digitar = async (p, sel, digitos) => { await p.locator(sel).click(); await p.locator(sel).pressSequentially(digitos); await p.locator(sel).blur(); };
// os seus dados e a sua hora são pedidos antes do primeiro serviço; os testes que não são sobre eles começam com eles
// informados, com o deslocamento de R$ 20 por ida e alguns itens que a pessoa já criou nos Preços (o app não traz nenhum)
const comHora = p => p.evaluate(() => {
  if (!ajustes.hora || !dadosOk()) { ajustes.hora = ajustes.hora || 12000; ajustes.nome = ajustes.nome || 'Carlos Pereira'; ajustes.fone = ajustes.fone || '11987654321'; ajustes.deslIda = ajustes.deslIda || 2000; salvarAjustes(); }
  if (precos.length) return;
  const S = (id, cat, nome, acao, obj, min) => acertaPreco({ id, cat, nome, un: 'un', min, acao, obj }), M = (id, nome, preco) => acertaPreco({ id, cat: CAT_MATERIAL, nome, un: 'un', fixo: true, preco });
  precos.push(S('p-tomadas-1', 'c-tomadas', 'Instalação de tomada 10 A', 'instalacao', 'tomada 10 A', 30), S('p-tomadas-2', 'c-tomadas', 'Troca de tomada 10 A', 'troca', 'tomada 10 A', 20),
    S('p-tomadas-10', 'c-tomadas', 'Troca de interruptor simples', 'troca', 'interruptor simples', 20), S('p-tomadas-8', 'c-tomadas', 'Troca de espelho ou placa', 'troca', 'espelho ou placa', 10),
    S('p-iluminacao-1', 'c-iluminacao', 'Instalação de luminária ou plafon', 'instalacao', 'luminária ou plafon', 45), S('p-aparelhos-1', 'c-aparelhos', 'Instalação de chuveiro', 'instalacao', 'chuveiro', 60),
    S('p-quadro-1', 'c-quadro', 'Troca de disjuntor monopolar', 'troca', 'disjuntor monopolar', 20), S('p-quadro-9', 'c-quadro', 'Troca de disjuntor geral', 'troca', 'disjuntor geral', 30),
    M('p-materiais-5', 'Tomada 10 A', 1800), M('p-materiais-7', 'Interruptor simples', 1600), M('p-materiais-20', 'Disjuntor monopolar', 1800));
  salvarPrecos();
});
// o documento nasce com o cliente: nome, telefone e endereço do serviço
const cliente = async (p, nome = 'Mariana Souza') => { await p.locator('#cl-nome').waitFor(); await p.fill('#cl-nome', nome); await p.fill('#cl-fone', '11988887777'); await p.fill('#cl-end', 'Rua das Acácias, 120'); await p.click('.kf-dlg [data-salvar]'); await p.locator('#pe-doc').waitFor(); };
const novoPelaBarra = async (p, tipo) => { await comHora(p); await p.evaluate(() => irPara('novo')); await p.locator(`.kf-dlg [data-novo-tipo="${tipo}"]`).click(); await cliente(p); };
const pe = p => p.evaluate(() => ({ rotulo: document.querySelector('#pe-doc [data-prox]').textContent.trim(), total: document.querySelector('#pnl-total').textContent.trim().replace(/\s/g, ' '), que: document.querySelector('#pnl .pnl-t small').textContent.trim() }));
// as condições ficam numa linha do painel; cada uma abre a sua janela
const cond = async (p, j) => { await p.click('#conteudo [data-cond]'); await p.click(`.kf-dlg [data-j="${j}"]`); };
const aqui = p => p.evaluate(() => getDoc(rota().id));

test('abre sem erros em celular, tablet e computador, sem rolagem lateral; topo, navegação e nomes inteiros', async () => {
  for (const [viewport, nome] of TELAS) {
    const a = await aparelho(amb, { viewport }); const p = a.page;
    await pronto(p);
    assert.equal(await p.evaluate(() => VERSAO), versao, 'a versão do código é a do package.json');
    assert.deepEqual((await conferirTopo(p, { presente: true })).erros, [], `topo (${nome})`);
    assert.equal(await semRolagemLateral(p), true, `rolagem lateral em ${nome}`);
    // o Início é o quadro: o menu é a porta dele, sem a barra de baixo e sem o trilho (Anexo IX, Art. 59, parágrafo único)
    assert.deepEqual(await p.evaluate(() => ['.kf-nav', '.kf-trilho'].map(s => document.querySelector(s).getClientRects().length)), [0, 0], `Início sem barra de baixo nem trilho (${nome})`);
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.qd-menu .qd-ov')].filter(b => b.getClientRects().length).map(b => b.textContent.trim().split(/[.:]/)[0])), ['Novo', 'Documentos', 'Preços', 'Mais'], `menu do Início (${nome})`);
    assert.equal(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), true, `o Início cabe na tela, sem rolar (${nome})`);
    // nas outras telas principais, a navegação do Kit
    await p.evaluate(() => { location.hash = '#/docs'; }); await p.waitForTimeout(140);
    const nomes = await p.evaluate(() => [...document.querySelectorAll(innerWidth >= 768 ? '.kf-trilho [data-kf-ir]' : '.kf-nav [data-kf-ir]')].filter(b => b.getClientRects().length).map(b => (b.getAttribute('aria-label') || b.textContent).trim()));
    for (const n of ['Início', 'Documentos', 'Preços', 'Mais', 'Novo documento']) assert.ok(nomes.some(x => x.includes(n)), `${n} na navegação (${nome}): ${nomes.join(' | ')}`);
    assert.equal(nomes.filter(x => !x.includes('Novo')).length, 4, 'quatro seções e a ação do centro: no máximo cinco posições');
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.kf-nav .kf-nav-it:not(.kf-nav-centro) .kf-nav-l')].filter(e => e.getClientRects().length && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent)), [], `rótulo cortado na barra de baixo (${nome})`);
    for (const h of ['#/docs', '#/precos', '#/precos/c-quadro', '#/mais', '#/ajustes']) { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(140); assert.equal(await semRolagemLateral(p), true, `rolagem lateral em ${h} (${nome})`); }
    await p.evaluate(() => { criarExemplo(); }); await p.locator('#pe-doc').waitFor();
    assert.equal(await semRolagemLateral(p), true, `rolagem lateral no documento (${nome})`);
    assert.deepEqual((await conferirTopo(p, { presente: false })).erros, [], `topo da tela interna (${nome})`);
    assert.deepEqual(a.erros, [], `erros no console (${nome})`);
    await a.fechar();
  }
});

test('começo novo: vêm da versão 3 os dados dos documentos e a ligação da nuvem, e o resto dela sai do aparelho (5.17.0); dado torto não trava', async () => {
  const a = await aparelho(amb, { antes: () => {
    if (sessionStorage.getItem('ja')) return; sessionStorage.setItem('ja', '1');
    const L = (k, v) => localStorage.setItem('eletricafacil.' + k, typeof v === 'string' ? v : JSON.stringify(v));
    L('formato', '3'); L('abertura', '1');
    L('settings', { name: 'Carlos Antigo', company: 'CA Elétrica', phone: '11999990000', pix: 'antigo@exemplo.com', city: 'Fortaleza', seq: 41 });
    L('quotes', [{ id: 'q1', client: { name: 'Cliente da versão 3' } }]); L('prices', [{ id: 'velho', kind: 'svc', name: 'Preço antigo', unit: 'un', price: 1 }]);
    L('sync', { token: 'ghp_antigo', gistId: 'abc', login: 'fulano', lastSync: 123, st: { 's:name': 5 }, del: { x: 1 } });
    L('checks', [1]); L('tools', [1]); L('jogo', { pontos: 3 });
    L('docs', '{"isto":"não é uma lista"'); L('precos', '"texto"'); // lixo de propósito nas chaves novas
  } });
  const p = a.page; await pronto(p);
  const antigo = () => p.evaluate(() => ['settings', 'quotes', 'prices', 'checks', 'tools', 'jogo'].map(k => localStorage.getItem('eletricafacil.' + k)));
  assert.deepEqual(await antigo(), Array(6).fill(null), 'os dados da versão 3, com clientes, saem do aparelho (LGPD)');
  assert.deepEqual(await p.evaluate(() => [ajustes.nome, ajustes.empresa, ajustes.fone, ajustes.pix, ajustes.cidade, ajustes.seq]), ['Carlos Antigo', 'CA Elétrica', '11999990000', 'antigo@exemplo.com', 'Fortaleza', 0]);
  assert.deepEqual(await p.evaluate(() => [docs.length, cats.length, precos.length, precos.some(x => x.nome === 'Preço antigo')]), [0, 8, 0, false], 'o app começa com as categorias do banco e nenhum preço, mesmo com lixo guardado');
  assert.deepEqual(await p.evaluate(() => [SY.ligada(), sinc.token, sinc.gistId, Object.keys(sinc.st).filter(k => k.startsWith('s:')).length, localStorage.getItem('eletricafacil.formato'), localStorage.getItem('eletricafacil.abertura')]), [true, 'ghp_antigo', '', 0, '4', null]);
  await p.evaluate(() => { ajustes.nome = 'Nome Novo'; salvarAjustes(); });
  await p.reload(); await pronto(p);
  assert.equal(await p.evaluate(() => ajustes.nome), 'Nome Novo', 'a passagem roda uma vez só');
  assert.deepEqual(await antigo(), Array(6).fill(null));
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('contas: subtotal, desconto, total, entrada e restante fecham no centavo; a etapa acompanha o que falta', async () => {
  const a = await aparelho(amb); const p = a.page; await pronto(p);
  const r = await p.evaluate(() => {
    const d = acertaDoc({ tipo: 'orc', linhas: [{ nome: 'A', un: 'un', q: 3, pu: 6000 }, { nome: 'B', un: 'm', q: 12, pu: 350 }, { nome: 'C', un: 'un', q: 1, pu: 11550 }], desc: 1250, pag: 'entrada', entradaPct: 40 });
    const o = { c1: conta(d), cob1: cobrarAgora(d) };
    d.pagos.push({ id: 'a', v: 5000, em: 1, meio: 'Pix' }); o.cob2 = cobrarAgora(d);
    d.pagos.push({ id: 'b', v: 8000, em: 1, meio: 'Pix' }); o.cob3 = cobrarAgora(d);
    d.etapa = 'aprovado'; d.pagos.push({ id: 'c', v: 19500, em: 1, meio: 'Dinheiro' }); acertaEtapa(d); o.etapa1 = d.etapa; o.c2 = conta(d);
    d.linhas.push({ id: 'x', pid: '', nome: 'D', un: 'un', q: 1, pu: 1000 }); acertaEtapa(d); o.etapa2 = d.etapa; o.falta2 = conta(d).falta;
    const q = acertaDoc({ tipo: 'orc', linhas: [{ nome: 'A', un: 'un', q: 1, pu: 33333 }], pag: 'entrada', entradaPct: 30 }); o.quebrado = conta(q);
    const g = acertaDoc({ tipo: 'orc', linhas: [{ nome: 'A', un: 'un', q: 1, pu: 5000 }], desc: 99999999 }); o.descMaior = conta(g);
    const rel = acertaDoc({ tipo: 'rel', pag: 'entrada', etapa: 'aprovado', linhas: [{ nome: 'A', un: 'un', q: 2, pu: 5000 }] });
    o.rel = [rel.pag, rel.etapa, ETAPAS.rel.length, conta(rel).entrada, proximo(rel).id, proximo({ ...rel, etapa: 'enviado' }).id];
    o.ext = [extenso(143550), extenso(100), extenso(1), extenso(100000000), extenso(2000), extenso(101)];
    return o;
  });
  const { sub, desc, total, entrada, resto, pago, falta } = r.c1;
  assert.deepEqual({ sub, desc, total, entrada, resto, pago, falta }, { sub: 33750, desc: 1250, total: 32500, entrada: 13000, resto: 19500, pago: 0, falta: 32500 });
  assert.deepEqual([r.cob1, r.cob2, r.cob3], [{ v: 13000, que: 'a entrada' }, { v: 8000, que: 'a entrada' }, { v: 19500, que: 'o restante' }]);
  assert.deepEqual([r.etapa1, r.c2.falta, r.etapa2, r.falta2], ['recebido', 0, 'aprovado', 1000], 'quitou, vira Recebido; mexeu no valor, volta a cobrar');
  assert.equal(r.quebrado.entrada + r.quebrado.resto, r.quebrado.total, 'entrada e restante somam o total');
  assert.deepEqual([r.descMaior.desc, r.descMaior.total], [5000, 0], 'o desconto não passa do subtotal');
  assert.deepEqual(r.rel, ['vista', 'rascunho', 3, 0, 'enviar', 'receber'], 'o relatório não tem entrada nem etapa Aprovado');
  assert.deepEqual(r.ext, ['mil quatrocentos e trinta e cinco reais e cinquenta centavos', 'um real', 'um centavo', 'um milhão de reais', 'vinte reais', 'um real e um centavo']);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('a hora como base: o caso da prima dá R$ 240 de mão de obra mais as idas, com o serviço criado na hora; mínimo por ida, condição, desconto, cortesia e tempo real', async () => {
  const a = await aparelho(amb, { antes: PDF_FALSO }); const p = a.page; await pronto(p);
  const r = await p.evaluate(() => {
    ajustes.hora = 12000; const o = {};
    const t = acertaPreco({ id: 't1', cat: 'c-quadro', nome: 'Troca de disjuntor geral', un: 'un', min: 30 }), f = acertaPreco({ id: 'f1', cat: 'c-quadro', nome: 'Instalação de padrão de entrada', un: 'un', fixo: true, preco: 150000 });
    o.precos = [precoDe(t), precoDe(f)]; ajustes.hora = 15000; o.sobe = [precoDe(t), precoDe(f)]; ajustes.hora = 12000;
    const prima = acertaDoc({ tipo: 'rel', minIda: 10000, linhas: [{ tipo: 'diag', nome: 'Diagnóstico do defeito', min: 90, pu: 12000 }, { pid: 't1', nome: 'Troca de disjuntor geral', q: 1, pu: 6000 }, { tipo: 'desl', nome: 'Deslocamento', q: 2, pu: 2000 }] });
    o.prima = conta(prima); o.cliente = linhasCliente(prima).map(l => [l.nome, l.total]);
    const peq = acertaDoc({ tipo: 'orc', minIda: 10000, linhas: [{ pid: 'x', nome: 'Troca de disjuntor monopolar', q: 1, pu: 4000 }, { tipo: 'desl', nome: 'Deslocamento', q: 1, pu: 2000 }, { tipo: 'mat', nome: 'Disjuntor', q: 1, pu: 3000 }] });
    o.peq = conta(peq); o.peqCli = linhasCliente(peq).map(l => [l.nome, l.total]);
    peq.descPct = 50; o.meio = conta(peq); peq.descPct = 100; o.cem = conta(peq);
    prima.descPct = 100; prima.descNome = 'Desconto de família'; prima.etapa = 'enviado'; o.cortesia = [conta(prima).total, pagTxt(prima), proximo(prima).id, descTxt(prima)];
    o.velho = acertaPreco({ id: 'p-tomadas-2', cat: 'c-tomadas', nome: 'Troca', un: 'un', preco: 4500 }); o.meu = acertaPreco({ id: 'abc', cat: 'c-x', nome: 'Meu', un: 'un', preco: 7700 });
    o.tempo = [5, 20, 60, 90, 450].map(tempoTxt);
    o.fabrica = [precos.length, ajustes.deslIda, ajustes.deslKm, ajustes.diaria];
    return o;
  });
  assert.deepEqual(r.fabrica, [0, 0, 0, 0], 'nenhum preço de fábrica: nem serviço, nem deslocamento, nem diária');
  assert.deepEqual(r.precos, [6000, 150000], 'tempo vezes a hora; o preço em reais é fixo');
  assert.deepEqual(r.sobe, [7500, 150000], 'a hora muda, o preço dado pelo tempo acompanha e o fixo fica');
  assert.deepEqual([r.prima.mao, r.prima.minimo, r.prima.desl, r.prima.total], [24000, 0, 4000, 28000], 'caso da prima: R$ 240 de mão de obra mais duas idas');
  assert.deepEqual(r.cliente, [['Diagnóstico do defeito (1h30)', 18000], ['Troca de disjuntor geral', 6000], ['Deslocamento (2 idas)', 4000]]);
  assert.deepEqual([r.peq.minimo, r.peq.mao, r.peq.desl, r.peq.mat, r.peq.total], [6000, 10000, 2000, 3000, 15000], 'o serviço de 20 minutos é completado até o mínimo por ida');
  assert.deepEqual(r.peqCli, [['Troca de disjuntor monopolar', 4000], ['Atendimento mínimo', 6000], ['Deslocamento (1 ida)', 2000], ['Disjuntor', 3000]]);
  assert.deepEqual([r.meio.desc, r.meio.total, r.cem.desc, r.cem.total], [6000, 9000, 12000, 3000], 'o desconto em porcentagem não incide sobre o material');
  assert.deepEqual(r.cortesia, [0, 'Cortesia: nada a pagar.', 'concluir', 'Desconto de família (100%)']);
  assert.deepEqual([r.velho.min, r.velho.fixo, r.meu.fixo, r.meu.preco], [20, false, true, 7700], 'preço de fábrica de antes da versão 5 ganha o tempo; o que a pessoa criou vira preço fixo');
  assert.deepEqual(r.tempo, ['5 min', '20 min', '1 h', '1h30', '7h30']);
  // pela tela, com os dados já informados e sem a hora: +, Relatório, a cliente; Somar pede a hora (pela conta do mês),
  // 1h30 de diagnóstico, a primeira ida pede o valor (fica em Ajustes), a segunda ida, e o disjuntor geral criado na hora
  await p.evaluate(() => { ajustes.hora = 0; ajustes.nome = 'Carlos Pereira'; ajustes.fone = '11987654321'; salvarAjustes(); });
  await novoNoInicio(p, 'rel'); await cliente(p, 'Prima');
  let toques = 0; const t = async sel => { await p.click(sel); toques++; };
  await t('#pe-doc [data-prox]'); await p.locator('#hr-v').waitFor();
  await p.click('.kf-dlg [data-hm="conta"]'); await digitar(p, '#hr-t', '600000'); await digitar(p, '#hr-c', '120000'); await p.fill('#hr-h', '60');
  assert.match(await p.locator('#hr-r').innerText(), /R\$\s120,00/, '(6.000 + 1.200) / 60 horas');
  await p.click('.kf-dlg [data-salvar]'); await p.locator('.kf-dlg [data-diag-mais]').waitFor();
  assert.deepEqual(await p.evaluate(() => [ajustes.hora, ajustes.hHoras]), [12000, 60]);
  // o diagnóstico entra com 30 min (o último usado, ou 30); o tempo vai nas rodas, até 1h30
  await t('.kf-dlg [data-diag-mais]'); assert.equal((await p.locator('#so-dg').innerText()).trim(), '30 min');
  toques += await rodas(p, 'so-dg', 1, 30); assert.equal((await p.locator('#so-dg').innerText()).trim(), '1h30');
  await t('.kf-dlg [data-ida="1"]'); await p.locator('#ln-p').waitFor();
  await digitar(p, '#ln-p', '2000'); await t('.kf-dlg [data-salvar]'); await p.locator('.kf-dlg [data-ida="1"]').waitFor();
  assert.equal(await p.evaluate(() => ajustes.deslIda), 2000, 'o valor da ida fica em Ajustes');
  await t('.kf-dlg [data-ida="1"]');
  await t('.kf-dlg [data-novo-serv]'); await t('.kf-dlg [data-it-cat="c-quadro"]'); await t('.kf-dlg [data-it-obj="disjuntor geral"]');
  assert.equal(await p.inputValue('#it-n'), 'Troca de disjuntor geral', 'o objeto traz a ação mais comum, e o nome se monta');
  assert.match(await p.locator('#it-corpo [role="status"]').innerText(), /30 min × R\$\s120,00 a hora = R\$\s60,00/, 'o tempo começa em 30 min');
  await t('.kf-dlg [data-salvar]'); await p.locator('#so-q').waitFor();
  await t('.kf-dlg [data-kf-fechar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.equal(toques, 13, 'toques do Somar serviço até fechar, com o serviço criado na hora (fora a hora, pedida uma vez)');
  assert.deepEqual(await pe(p), { rotulo: 'Enviar', total: 'R$ 280,00', que: 'Total' });
  assert.match(await p.locator('#pnl').innerText(), /Total\s+R\$\s280,00[\s\S]*Mão de obra\s+R\$\s240,00\s+Deslocamento\s+R\$\s40,00\s+Material\s+não incluído/i);
  assert.match(await p.locator('#conteudo .itens').innerText(), /1h30 × R\$\s120,00 a hora[\s\S]*2 idas × R\$\s20,00/);
  const idDj = await p.evaluate(() => precos.find(x => x.nome === 'Troca de disjuntor geral').id);
  // condição num toque, na linha
  await p.locator('#conteudo .itens .item', { hasText: 'disjuntor geral' }).click(); await p.locator('#ln-cs').waitFor();
  await p.click('.kf-dlg [data-cond="2"]'); assert.match(await p.locator('#ln-cs').innerText(), /Muito difícil soma 50%: R\$\s90,00 cada/);
  await p.fill('#ln-m', 'Quadro antigo'); await p.click('.kf-dlg [data-salvar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.equal((await pe(p)).total, 'R$ 310,00');
  assert.deepEqual(await p.evaluate(id => { const l = getDoc(rota().id).linhas.find(x => x.pid === id); return [l.base, l.cond, l.pu]; }, idDj), [6000, 2, 9000]);
  // desconto de 100%: o cliente vê o valor cheio e a linha do desconto; o documento vira cortesia
  await cond(p, 'desc'); await p.fill('#cd-dn', 'Desconto de família'); await p.click('.kf-dlg [data-dp="100"]'); await p.click('.kf-dlg [data-salvar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.equal((await pe(p)).total, 'R$ 0,00');
  const pdf = (await p.evaluate(async () => { await montarPDF(getDoc(rota().id)); return window.__pdf.t.join('\n') + '\n---\n' + mensagem(getDoc(rota().id)); })).replace(/[  ]/g, ' ');
  for (const x of ['Diagnóstico do defeito (1h30)', 'Troca de disjuntor geral', 'Quadro antigo', 'Deslocamento (2 idas)', 'Valor do serviço', 'R$ 310,00', 'Desconto de família (100%)', 'Cortesia: nada a pagar.']) assert.ok(pdf.includes(x), `o documento do cliente sem "${x}"`);
  for (const x of ['a hora', '120,00', 'PAGUE COM PIX', 'Muito difícil', 'difícil']) assert.ok(!pdf.includes(x), `o cliente não deve ver "${x}"`);
  // tempo real: um toque; com três anotações, a média aparece no item
  await p.click('#conteudo [data-j="tempo"]'); await p.click('.kf-dlg [data-igual]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.deepEqual(await p.evaluate(id => { const x = precos.find(y => y.id === id); const o = [x.reais, getDoc(rota().id).tempoOk]; x.reais = [30, 45, 45]; o.push(mediaReal(x)); return o; }, idDj), [[30], true, 40]);
  // cortesia: Enviar e Concluir, sem Receber
  await p.click('#pe-doc [data-prox]'); await p.fill('#ev-nome', 'Prima'); await p.click('.kf-dlg [data-ja]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.equal((await pe(p)).rotulo, 'Concluir'); await p.click('#pe-doc [data-prox]');
  assert.ok(await esperar(async () => (await pe(p)).rotulo === 'Ver o PDF')); assert.equal((await aqui(p)).etapa, 'recebido');
  // deslocamento por quilômetro e mínimo por ida, num orçamento novo: o serviço criado no relatório já está lá, com o preço
  await p.evaluate(() => { ajustes.deslModo = 'km'; ajustes.deslKm = 200; ajustes.minIda = 10000; });
  await p.evaluate(() => irPara('novo')); await p.locator('.kf-dlg [data-novo-tipo="orc"]').click(); await cliente(p);
  await p.click('#conteudo [data-somar], #pe-doc [data-prox="somar"]'); await p.click('.kf-dlg [data-ida="1"]'); await p.locator('#ln-k').waitFor();
  await p.click('.kf-dlg [data-salvar]'); assert.equal(await p.getAttribute('#ln-k', 'aria-invalid'), 'true');
  await p.fill('#ln-k', '16'); await p.click('.kf-dlg [data-salvar]'); await p.locator('#so-q').waitFor();
  assert.match(await p.locator(`.kf-dlg .so-lin:has([data-soma="${idDj}"])`).innerText(), /Troca de disjuntor geral\s+R\$\s60,00 cada · 30 min/);
  await p.click(`.kf-dlg [data-soma="${idDj}"]`); await p.click('.kf-dlg [data-kf-fechar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.match(await p.locator('#conteudo .itens').innerText(), /Atendimento mínimo\s+Completa R\$\s100,00 por ida\s+R\$\s40,00/);
  assert.equal((await pe(p)).total, 'R$ 132,00', '60 + 40 do mínimo + 16 km × R$ 2,00');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('lei: garantia de 90 dias sempre (só a adicional se escolhe), dados antigos abaixo de 90 sobem, validade de 10 dias, prazo para enviar, cliente obrigatório', async () => {
  const a = await aparelho(amb, { antes: PDF_FALSO }); const p = a.page; await pronto(p);
  const r = await p.evaluate(() => ({
    velhos: [0, 30, 90, 180, 365, 3650].map(g => acertaDoc({ tipo: 'orc', garantia: g }).garAd),
    aj: acertaAjustes({ garantia: 180 }).garAd, padrao: [acertaAjustes({}).validade, acertaAjustes({}).garAd, acertaDoc({ tipo: 'orc' }).validade],
    txt0: garantiaTxt(acertaDoc({ tipo: 'orc', garAd: 0 })), txt6: garantiaTxt(acertaDoc({ tipo: 'orc', garAd: 6 })), curta: [garCurta({ garAd: 0 }), garCurta({ garAd: 12 })],
    invalido: acertaDoc({ tipo: 'orc', garAd: 1 }).garAd,
    ok: [clienteOk({ nome: 'Ana', fone: '(85) 98888-7777', end: 'Rua A, 1' }), clienteOk({ nome: 'Ana', fone: '9888', end: 'Rua A' }), clienteOk({ nome: '', fone: '85988887777', end: 'Rua A' })],
    prazo: prazoTxt({ inicio: new Date(2026, 11, 1, 12).getTime(), dias: 3 }) }));
  assert.deepEqual(r.velhos, [0, 0, 0, 3, 12, 12], 'garantia antiga: abaixo de 90 vira a da lei; acima, o menor adicional que cobre');
  assert.equal(r.aj, 3); assert.deepEqual(r.padrao, [10, 0, 10]);
  assert.match(r.txt0, /^Garantia legal de 90 dias[\s\S]*art\. 26, II[\s\S]*não pode ser excluída nem reduzida\.$/);
  assert.match(r.txt6, /garantia contratual de 6 meses[\s\S]*somada à legal \(art\. 50\)/);
  assert.deepEqual(r.curta, ['90 dias, da lei', '90 dias da lei + 1 ano']); assert.equal(r.invalido, 0);
  assert.deepEqual(r.ok, [true, false, false]);
  assert.equal(r.prazo, 'Início previsto em 01/12/2026 e término até 03/12/2026 (3 dias de serviço).');
  // a janela da garantia: a lei aparece sempre; as escolhas são só a mais
  await novoPelaBarra(p, 'orc');
  assert.match(await p.locator('#conteudo [data-cond]').innerText(), /garantia de 90 dias, da lei/);
  assert.match(await p.locator('#conteudo [data-cond]').innerText(), /falta o prazo/);
  await p.click('#conteudo [data-cond]'); assert.match(await p.locator('.kf-dlg [data-j="prazo"]').innerText(), /Início e quantos dias leva/); await fecharJanela(p);
  await cond(p, 'garantia'); await p.locator('.kf-dlg [data-gar="6"]').waitFor();
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.kf-dlg [data-gar]')].map(b => b.textContent.trim())), ['Nenhuma além da lei', '+3 meses', '+6 meses', '+1 ano']);
  await p.click('.kf-dlg [data-gar="6"]'); await fecharJanela(p);
  assert.equal((await aqui(p)).garAd, 6);
  // o cliente fica no documento e é conferido de novo ao salvar
  await p.click('#conteudo [data-j="cliente"]'); await p.fill('#cl-fone', '123'); await p.click('.kf-dlg [data-salvar]');
  assert.equal(await p.getAttribute('#cl-fone', 'aria-invalid'), 'true');
  // textos: nenhum campo vazio diz que é opcional nem usa "se quiser"
  const telas = await p.evaluate(() => document.body.innerText);
  assert.ok(!/opcional|se quiser|só é preciso/i.test(telas), 'texto de opcional na tela');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('5.2: painel fixo, um cartão por cômodo, Ver em lista, trilha só depois de enviar; disjuntor e faísca, parados com movimento reduzido', async () => {
  const a = await aparelho(amb); const p = a.page; await pronto(p);
  await novoPelaBarra(p, 'orc');
  // sem cômodos: um cartão só, "Separar por cômodo" e nada de trilha antes de enviar
  assert.equal(await p.locator('#conteudo .cr').count(), 1); assert.equal((await p.locator('#conteudo [data-levantar]').innerText()).trim(), 'Separar por cômodo');
  assert.equal(await p.locator('#conteudo .tr-passos').count(), 0); assert.equal(await p.locator('#conteudo [data-vista]').count(), 0);
  await p.click('#conteudo [data-levantar]'); await p.click('.kf-dlg [data-cm="Sala"]'); await p.locator('.kf-dlg [data-com="Sala"]').waitFor();
  await p.click('.kf-dlg [data-soma="p-tomadas-2"]'); await p.click('.kf-dlg [data-kf-fechar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  // um cartão por cômodo, e o Geral no fim; a faísca corre no da Sala, que foi onde o valor subiu
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('#dc-car .cr')].map(c => c.dataset.g)), ['Sala', 'Geral']);
  await p.locator('#dc-car .cr[data-g="Sala"].faisca').waitFor({ timeout: 400 });
  assert.match(await p.locator('#pnl').innerText(), /R\$\s40,00/);
  // Ver em lista: todos os cômodos de uma vez, e volta aos cartões
  await p.click('#conteudo [data-vista]'); assert.equal(await p.locator('#dc-car').count(), 0); assert.match(await p.locator('#conteudo .sec-g').first().innerText(), /Sala\s+R\$\s40,00/);
  await p.click('#conteudo [data-vista]'); await p.locator('#dc-car').waitFor();
  // com movimento reduzido, somar não acende nada
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.click('#conteudo [data-somar-com="Sala"]'); await p.click('.kf-dlg [data-soma="p-tomadas-2"]'); await p.click('.kf-dlg [data-kf-fechar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.equal(await p.locator('#dc-car .faisca').count(), 0); assert.match(await p.locator('#pnl').innerText(), /R\$\s80,00/);
  // ao enviar: a trilha aparece no painel; o disjuntor arma só sem movimento reduzido
  await p.evaluate(() => { const d = getDoc(rota().id); d.inicio = Date.now() + 864e5; d.dias = 1; tocarDoc(d); redesenhar(); });
  await p.click('#pe-doc [data-prox="enviar"]'); await p.click('.kf-dlg [data-ja]'); await p.locator('#conteudo .tr-passos').waitFor();
  assert.equal(await p.locator('#pnl.arma').count(), 0, 'com movimento reduzido, o disjuntor não se mexe'); assert.equal(await p.locator('#pnl .dj').count(), 1);
  await p.locator('.kf-toast .kf-toast-acao').click(); await p.locator('#conteudo .tr-passos').waitFor({ state: 'detached' });
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await p.click('#pe-doc [data-prox="enviar"]'); await p.click('.kf-dlg [data-ja]'); await p.locator('#pnl.arma').waitFor({ timeout: 600 });
  assert.ok(await esperar(async () => (await p.locator('#pnl.arma').count()) === 0), 'a animação termina sozinha');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('levantamento por cômodo: a visita do apartamento de dois quartos dá R$ 680 e a lista de materiais; Repetir o cômodo; PDF e mensagem por cômodo', async () => {
  const a = await aparelho(amb, { antes: PDF_FALSO }); const p = a.page; await pronto(p);
  await novoPelaBarra(p, 'orc'); let toques = 2;
  const t = async sel => { await p.click(sel); toques++; };
  await t('#conteudo [data-levantar]'); await t('.kf-dlg [data-cm="Sala"]'); await p.locator('.kf-dlg [data-com="Sala"]').waitFor();
  await t('.kf-dlg [data-soma="p-tomadas-2"]'); await t('.kf-dlg [data-soma="p-tomadas-2"]'); await t('.kf-dlg [data-soma="p-tomadas-10"]');
  await t('.kf-dlg [data-soma="p-iluminacao-1"]'); await t('.kf-dlg [data-soma="p-iluminacao-1"]');
  await t('.kf-dlg [data-aba="mat"]'); await t('.kf-dlg [data-mts="p:p-materiais-5"]'); await t('.kf-dlg [data-mts="p:p-materiais-5"]'); await t('.kf-dlg [data-mts="p:p-materiais-7"]');
  await t('.kf-dlg [data-com-novo]'); await t('.kf-dlg [data-cm="Quarto"]'); await p.locator('.kf-dlg [data-com="Quarto"]').waitFor();
  await t('.kf-dlg [data-mts="p:p-materiais-5"]'); await t('.kf-dlg [data-mts="p:p-materiais-5"]'); await t('.kf-dlg [data-mts="p:p-materiais-7"]');
  await t('.kf-dlg [data-aba="serv"]'); await t('.kf-dlg [data-soma="p-tomadas-2"]'); await t('.kf-dlg [data-soma="p-tomadas-2"]'); await t('.kf-dlg [data-soma="p-tomadas-10"]');
  await t('.kf-dlg [data-com-novo]'); await t('.kf-dlg [data-cm="Quarto"]'); await p.locator('.kf-dlg [data-com="Quarto 2"]').waitFor();
  assert.equal((await p.locator('.kf-dlg [data-repetir]').innerText()).trim(), 'Repetir o Quarto 1');
  await t('.kf-dlg [data-repetir]');
  await t('.kf-dlg [data-com-novo]'); await t('.kf-dlg [data-cm="Banheiro"]'); await p.locator('.kf-dlg [data-com="Banheiro"]').waitFor();
  await t('.kf-dlg [data-soma="p-aparelhos-1"]'); await t('.kf-dlg [data-ida="1"]');
  await t('.kf-dlg [data-kf-fechar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.equal(toques, 30, 'toques do + até fechar a janela, com os serviços já salvos (sem abrir categoria: 5 a menos que na 5.2)');
  assert.equal((await pe(p)).total, 'R$ 680,00');
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('#conteudo .sec-g')].map(h => h.innerText.replace(/\s+/g, ' ').trim())),
    ['Sala R$ 300,00', 'Quarto 1 R$ 120,00', 'Quarto 2 R$ 120,00', 'Banheiro R$ 120,00', 'Geral R$ 20,00']);
  // o cômodo: renomear vale para todas as linhas; uma linha muda de cômodo pela janela dela; apagar leva o que tem dentro, com Desfazer
  await p.click('#conteudo [data-cmd="Quarto 2"]'); await p.locator('#cmd-n').waitFor(); await p.fill('#cmd-n', 'Sala'); await p.click('.kf-dlg [data-salvar]');
  assert.equal(await p.getAttribute('#cmd-n', 'aria-invalid'), 'true', 'nome repetido não vale');
  await p.fill('#cmd-n', 'Quarto de hóspedes'); await p.click('.kf-dlg [data-salvar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.deepEqual(await p.evaluate(() => { const d = getDoc(rota().id); return [d.comodos, d.linhas.filter(l => l.com === 'Quarto de hóspedes').length, d.mats.filter(m => m.com === 'Quarto de hóspedes').length]; }), [['Sala', 'Quarto 1', 'Quarto de hóspedes', 'Banheiro'], 2, 2]);
  await p.locator('#conteudo .itens .item', { hasText: 'luminária' }).click(); await p.locator('#ln-cm').waitFor({ state: 'attached' });
  await p.evaluate(() => { const e = document.querySelector('#ln-cm'); e.value = 'Quarto 1'; e.dispatchEvent(new Event('change', { bubbles: true })); }); await p.click('.kf-dlg [data-salvar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('#conteudo .sec-g')].map(h => h.innerText.replace(/\s+/g, ' ').trim())),
    ['Sala R$ 120,00', 'Quarto 1 R$ 300,00', 'Quarto de hóspedes R$ 120,00', 'Banheiro R$ 120,00', 'Geral R$ 20,00']);
  await p.click('#conteudo [data-cmd="Banheiro"]'); await p.click('.kf-dlg [data-apagar]'); await p.click('.kf-dlg [data-kf-ok]');
  assert.ok(await esperar(async () => (await pe(p)).total === 'R$ 560,00'), 'o chuveiro sai junto com o Banheiro');
  await p.locator('.kf-toast .kf-toast-acao').click();
  assert.ok(await esperar(async () => (await pe(p)).total === 'R$ 680,00'), 'Desfazer devolve o Banheiro');
  assert.equal(await p.evaluate(() => getDoc(rota().id).comodos.join('|')), 'Sala|Quarto 1|Quarto de hóspedes|Banheiro');
  await p.click('#conteudo [data-j="mats"]'); await p.locator('.kf-dlg [data-por]').waitFor();
  assert.match(await p.locator('#ml-corpo').innerText(), /Eu levo\s+R\$\s156,00[\s\S]*Tomada 10 A\s+6 un\.\s+R\$\s108,00[\s\S]*Interruptor simples\s+3 un\.\s+R\$\s48,00/);
  await p.click('.kf-dlg [data-pc="1"]'); assert.equal(await p.locator('#ml-corpo h4.sec-g').count(), 3, 'Sala, Quarto 1 e Quarto de hóspedes');
  assert.match(await p.locator('#ml-corpo').innerText(), /Quarto de hóspedes/);
  await p.click('.kf-dlg [data-ok]'); assert.equal(await p.getAttribute('.kf-dlg [data-ok] >> nth=0', 'aria-pressed'), 'true', 'marcar o que já comprou');
  await p.click('.kf-dlg [data-por]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.equal((await pe(p)).total, 'R$ 836,00', 'R$ 680 + R$ 156 do material');
  const txt = (await p.evaluate(async () => { const d = getDoc(rota().id); await montarPDF(d); return window.__pdf.t.join('\n') + '\n---\n' + mensagem(d); })).replace(/[  ]/g, ' ');
  for (const x of ['SALA · R$ 120,00', 'QUARTO 1 · R$ 300,00', 'QUARTO DE HÓSPEDES · R$ 120,00', 'BANHEIRO · R$ 120,00', 'GERAL · R$ 20,00', 'MATERIAL · R$ 156,00', '*Sala* · R$ 120,00', '*Quarto de hóspedes* · R$ 120,00', 'Tomada 10 A']) assert.ok(txt.includes(x), `sem "${x}"`);
  // quem não usa cômodos não vê diferença: o mesmo documento sem cômodos sai sem grupos
  assert.equal(await p.evaluate(() => { const d = clone(getDoc(rota().id)); d.comodos = []; return linhasCliente(d).every(l => l.grupo === ''); }), true);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('materiais: caso misto (eu levo e o cliente compra no mesmo orçamento), complemento em linha separada, material novo pela busca', async () => {
  const a = await aparelho(amb, { antes: PDF_FALSO }); const p = a.page; await pronto(p);
  await novoPelaBarra(p, 'orc');
  await p.click('#conteudo [data-somar], #pe-doc [data-prox="somar"]'); await p.click('.kf-dlg [data-aba="mat"]');
  await p.click('.kf-dlg [data-mts="p:p-materiais-5"]'); await p.click('.kf-dlg [data-mts="p:p-materiais-5"]');
  // a exceção: o chuveiro que o cliente compra, cadastrado na hora pela busca
  await p.click('.kf-dlg [data-qc="cli"]'); await p.fill('#so-q', 'Chuveiro'); await p.click('.kf-dlg [data-mnovo]');
  await p.locator('#mn-n').waitFor(); assert.equal(await p.inputValue('#mn-n'), 'Chuveiro'); await p.click('.kf-dlg [data-salvar]');
  await p.locator('.kf-dlg [data-aba="mat"][aria-pressed="true"]').waitFor();
  // o complemento: "220 V, 7.500 W"
  const idCh = await p.evaluate(() => getDoc(rota().id).mats.find(m => m.nome === 'Chuveiro').id);
  await p.click(`.kf-dlg [data-mt="${idCh}"]`); await p.locator('#mt-c').waitFor(); await p.fill('#mt-c', '220 V, 7.500 W'); await p.click('.kf-dlg [data-salvar]');
  await p.locator('.kf-dlg [data-aba="mat"][aria-pressed="true"]').waitFor();
  // complementos diferentes ficam em linhas separadas: um disjuntor de 20 A e um sem complemento
  await p.click('.kf-dlg [data-qc="eu"]'); await p.click('.kf-dlg [data-mts="p:p-materiais-20"]');
  const idDj = await p.evaluate(() => getDoc(rota().id).mats.find(m => m.pid === 'p-materiais-20').id);
  await p.click(`.kf-dlg [data-mt="${idDj}"]`); await p.locator('#mt-c').waitFor(); await p.fill('#mt-c', '20 A, curva C'); await p.click('.kf-dlg [data-salvar]');
  await p.locator('.kf-dlg [data-aba="mat"][aria-pressed="true"]').waitFor(); await p.click('.kf-dlg [data-mts="p:p-materiais-20"]');
  // material do banco, ainda sem preço: conta igual
  assert.match(await p.locator('.kf-dlg .so-lin:has([data-mts="b:Caixa 4x2"])').innerText(), /Caixa 4x2\s+Unidade · sem preço ainda/);
  await p.click('.kf-dlg [data-mts="b:Caixa 4x2"]'); await p.click('.kf-dlg [data-mts="b:Caixa 4x2"]');
  await p.click('.kf-dlg [data-kf-fechar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  const r = await p.evaluate(() => listaMats(getDoc(rota().id)).map(m => [m.quem, m.nome, m.comp, m.q]));
  assert.deepEqual(r, [['eu', 'Tomada 10 A', '', 2], ['cli', 'Chuveiro', '220 V, 7.500 W', 1], ['eu', 'Disjuntor monopolar', '20 A, curva C', 1], ['eu', 'Disjuntor monopolar', '', 1], ['eu', 'Caixa 4x2', '', 2]]);
  assert.equal(await p.evaluate(() => precos.some(x => x.nome === 'Chuveiro')), false, 'material novo sem preço não vai para os Preços');
  assert.equal((await pe(p)).total, 'R$ 0,00', 'material contado não entra sozinho no orçamento');
  await p.click('#conteudo [data-j="mats"]'); await p.locator('.kf-dlg [data-por]').waitFor();
  assert.match(await p.locator('#ml-corpo').innerText(), /Eu levo\s+R\$\s72,00[\s\S]*Caixa 4x2\s+2 un\.\s+sem preço[\s\S]*O cliente compra[\s\S]*Chuveiro\s+1 un\. · 220 V, 7\.500 W/);
  const lista = await p.evaluate(() => mensagemLista(getDoc(rota().id)));
  assert.ok(lista.includes('Chuveiro (220 V, 7.500 W)') && !lista.includes('Tomada') && !lista.includes('R$'), lista);
  // o preço que o banco não traz é pedido aqui, e fica nos Preços
  assert.equal((await p.locator('.kf-dlg [data-por]').innerText()).trim(), 'Dar o preço e pôr no orçamento');
  await p.click('.kf-dlg [data-por]'); await p.locator('#pm-0').waitFor(); await p.click('.kf-dlg [data-salvar]');
  assert.equal(await p.getAttribute('#pm-0', 'aria-invalid'), 'true', 'sem o preço, não põe');
  await digitar(p, '#pm-0', '250'); await p.click('.kf-dlg [data-salvar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.equal((await pe(p)).total, 'R$ 77,00', 'só a parte "Eu levo": 2 × 18 + 18 + 18 + 2 × 2,50');
  assert.deepEqual(await p.evaluate(() => { const x = precos.find(y => y.nome === 'Caixa 4x2'); return [x.cat, x.preco, x.fixo]; }), ['c-materiais', 250, true]);
  const pdf = (await p.evaluate(async () => { await montarPDF(getDoc(rota().id)); return window.__pdf.t.join('\n'); })).replace(/[  ]/g, ' ');
  assert.ok(pdf.includes('20 A, curva C') && !pdf.includes('Chuveiro'), 'o complemento sai no documento; o que o cliente compra, não');
  // mudar o padrão do orçamento leva todo o material para o cliente
  await p.evaluate(() => janelaMats(getDoc(rota().id))); await p.click('.kf-dlg [data-qm="cli"]');
  assert.deepEqual(await p.evaluate(() => [...new Set(getDoc(rota().id).mats.map(m => m.quem))]), ['cli']);
  // o cadastro: ação e objeto montam o nome
  await fecharJanela(p); await p.evaluate(() => ir('/precos/c-tomadas', true)); await p.locator('#conteudo [data-novo-preco]').click();
  await p.click('.kf-dlg [data-it-acao="troca"]'); await p.click('.kf-dlg [data-it-obj="tomada 20 A"]');
  assert.equal(await p.inputValue('#it-n'), 'Troca de tomada 20 A', 'a ação escolhida antes do objeto fica');
  // o filtro pela ação em Somar
  await p.evaluate(() => fecharJanela(true)); await novoPelaBarra(p, 'orc'); await p.click('#conteudo [data-somar], #pe-doc [data-prox="somar"]');
  await p.click('.kf-dlg [data-acf="troca"]');
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.kf-dlg .so-lista .so-tx b')].map(b => b.textContent)), ['Troca de espelho ou placa', 'Troca de interruptor simples', 'Troca de tomada 10 A', 'Troca de disjuntor geral', 'Troca de disjuntor monopolar']);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('dados do Bruno na 5.3: documentos, ajustes, a hora e o que ele criou ou mudou ficam; o item de fábrica intocado volta ao banco', async () => {
  const a = await aparelho(amb, { antes: () => {
    if (sessionStorage.getItem('ja')) return; sessionStorage.setItem('ja', '1');
    const L = (k, v) => localStorage.setItem('eletricafacil.' + k, JSON.stringify(v));
    localStorage.setItem('eletricafacil.formato', '4'); L('abertura', 1);
    L('ajustes', { hora: 15000, tab: 6, nome: 'Bruno', fone: '85999990000', deslIda: 2000, deslKm: 200, minIda: 9000, cond1: 30, cond2: 60, seq: 7, pix: 'bruno@exemplo.com', usos: { 'p-tomadas-1': 4, 'p-quadro-9': 2 } });
    L('cats', [{ id: 'c-tomadas', nome: 'Tomadas e interruptores', icone: 'tomada' }, { id: 'c-quadro', nome: 'Quadro', icone: 'quadro' }, { id: 'c-visita', nome: 'Diária', icone: 'visita' }, { id: 'c-materiais', nome: 'Materiais', icone: 'material' }, { id: 'c-meu', nome: 'Solar', icone: 'solar' }]);
    const F = (id, cat, nome, un, min, fixo, preco, acao, obj, reais = []) => ({ id, cat, nome, un, min, fixo, preco, reais, acao, obj });
    L('precos', [
      F('p-tomadas-1', 'c-tomadas', 'Instalação de tomada 10 A', 'un', 30, false, 0, 'instalacao', 'tomada 10 A'), // intocado (só usado): sai
      F('p-tomadas-2', 'c-tomadas', 'Troca de tomada 10 A', 'un', 25, false, 0, 'troca', 'tomada 10 A'), // tempo mudado: fica
      F('p-tomadas-10', 'c-tomadas', 'Troca de interruptor', 'un', 20, false, 0, 'troca', 'interruptor simples'), // nome mudado: fica
      F('p-quadro-9', 'c-quadro', 'Troca de disjuntor geral', 'un', 30, false, 0, 'troca', 'disjuntor geral', [30, 45]), // tempo real anotado: fica
      F('p-quadro-2', 'c-quadro', 'Instalação de DR', 'un', 75, false, 0, 'instalacao', 'DR'), // intocado: sai
      F('p-materiais-5', 'c-materiais', 'Tomada 10 A', 'un', 0, true, 1990, '', ''), // preço mudado: fica
      F('p-materiais-6', 'c-materiais', 'Tomada 20 A', 'un', 0, true, 2200, '', ''), // intocado: sai
      F('p-visita-4', 'c-visita', 'Diária técnica', 'dia', 0, true, 50000, '', ''), // diária com preço dele: vai para Ajustes
      F('meu-1', 'c-meu', 'Limpeza de painel', 'un', 0, true, 7700, '', '')]); // criado por ele: fica
    L('docs', [{ id: 'd1', num: 7, tipo: 'orc', etapa: 'enviado', cliente: { nome: 'Prima', fone: '85988887777', end: 'Rua 1' }, linhas: [{ id: 'l1', pid: 'p-tomadas-1', nome: 'Instalação de tomada 10 A', un: 'un', q: 2, pu: 7500 }, { id: 'l2', pid: 'p-visita-4', nome: 'Diária técnica', un: 'dia', q: 1, pu: 50000 }], minIda: 9000, criado: 1, mudou: 2 }]);
  } });
  const p = a.page; await p.locator('main.inicio').waitFor();
  const r = await p.evaluate(() => ({ aj: [ajustes.hora, ajustes.nome, ajustes.fone, ajustes.deslIda, ajustes.deslKm, ajustes.minIda, ajustes.cond1, ajustes.pix, ajustes.diaria, ajustes.tab],
    doc: (({ num, etapa, linhas }) => [num, etapa, linhas.map(l => [l.nome, l.q, l.pu])])(getDoc('d1')), total: conta(getDoc('d1')).total,
    ids: precos.map(x => x.id), cats: cats.map(c => c.id), salvo: JSON.parse(localStorage.getItem('eletricafacil.precos')).map(x => x.id),
    mexidos: precos.filter(x => x.id === 'p-tomadas-2' || x.id === 'p-materiais-5').map(x => [x.nome, x.min, x.preco]) }));
  assert.deepEqual(r.aj, [15000, 'Bruno', '85999990000', 2000, 200, 9000, 30, 'bruno@exemplo.com', 50000, 7], 'ajustes e a hora ficam; a diária dele vira o valor da diária');
  assert.deepEqual(r.doc, [7, 'enviado', [['Instalação de tomada 10 A', 2, 7500], ['Diária técnica', 1, 50000]]], 'o documento fica como estava');
  assert.equal(r.total, 65000);
  assert.deepEqual(r.ids, ['p-tomadas-2', 'p-tomadas-10', 'p-quadro-9', 'p-materiais-5', 'meu-1'], 'ficam o que ele criou e o que ele mudou');
  assert.deepEqual(r.salvo, r.ids, 'gravado no aparelho');
  assert.deepEqual(r.cats, ['c-tomadas', 'c-quadro', 'c-materiais', 'c-meu'], 'a categoria Diária, vazia, sai; as dele ficam, com o nome que ele deu');
  assert.deepEqual(r.mexidos, [['Troca de tomada 10 A', 25, 0], ['Tomada 10 A', 0, 1990]]);
  // o serviço que saiu volta pelo banco: a busca sugere, e ele dá o preço uma vez
  await p.evaluate(() => { ir('/d/d1', true); }); await p.locator('#pe-doc').waitFor();
  await p.evaluate(() => janelaSomar(getDoc('d1'))); await p.fill('#so-q', 'tomada 10');
  assert.match(await p.locator('.kf-dlg #so-corpo').innerText(), /Nos seus preços\s+Troca de tomada 10 A[\s\S]*Criar a partir do banco\s+Instalação de tomada 10 A/);
  await p.reload(); await p.locator('#pe-doc').waitFor();
  assert.deepEqual(await p.evaluate(() => [precos.length, ajustes.tab]), [5, 7], 'a passagem roda uma vez só');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('primeiro orçamento depois de pular a abertura: cliente sem Pular, depois os seus dados e a hora; o serviço novo é criado, somado e reaproveitado; do + ao recibo', async () => {
  const a = await aparelho(amb); const p = a.page; await pronto(p);
  await novoNoInicio(p, 'orc');
  // o cliente vem ao criar o documento (a lei pede): sem nome, telefone e endereço o documento não nasce
  await p.locator('#cl-nome').waitFor(); await p.click('.kf-dlg [data-salvar]');
  for (const c of ['#cl-nome', '#cl-fone', '#cl-end']) assert.equal(await p.getAttribute(c, 'aria-invalid'), 'true', `${c} apontado`);
  assert.equal(await p.evaluate(() => docs.filter(d => !d.exemplo).length), 0, 'sem cliente, nenhum documento');
  await cliente(p);
  assert.equal(await semCampoEmFoco(p), true, 'nenhum campo é selecionado sozinho');
  assert.deepEqual(await pe(p), { rotulo: 'Somar serviço', total: 'R$ 0,00', que: 'Total' });
  // quem pulou: antes de somar o primeiro serviço vêm os seus dados e a sua hora
  await p.click('#pe-doc [data-prox]'); await p.locator('#el-nome').waitFor();
  assert.match(await p.locator('.kf-dlg').innerText(), /Antes do primeiro serviço[\s\S]*Seus dados na proposta/); assert.equal(await semCampoEmFoco(p), true);
  await p.click('.kf-dlg [data-salvar]'); for (const c of ['#el-nome', '#el-fone']) assert.equal(await p.getAttribute(c, 'aria-invalid'), 'true', `${c} apontado`);
  await p.fill('#el-nome', 'Carlos Pereira'); await p.fill('#el-fone', '11987654321'); await p.fill('#el-empresa', 'CP Elétrica'); await p.click('.kf-dlg [data-salvar]');
  await p.locator('#hr-v').waitFor(); await p.click('.kf-dlg [data-salvar]'); assert.equal(await p.getAttribute('#hr-v', 'aria-invalid'), 'true', 'sem a hora, não segue');
  await digitar(p, '#hr-v', '12000'); assert.match(await p.locator('#hr-ex').innerText(), /troca de tomada \(20 min\), R\$\s40,00/);
  await p.click('.kf-dlg [data-salvar]'); await p.locator('#so-q').waitFor();
  assert.deepEqual(await p.evaluate(() => { const a = JSON.parse(localStorage.getItem('eletricafacil.ajustes')); return [a.nome, a.fone, a.empresa, a.hora]; }), ['Carlos Pereira', '11987654321', 'CP Elétrica', 12000]);
  assert.match(await p.locator('#so-corpo').innerText(), /Você ainda não tem serviços salvos/);
  // serviço novo, dentro do orçamento: Novo serviço, objeto, tempo, Salvar e somar (Tomadas já vem marcada; Instalação vem com o objeto)
  let toques = 0; const t = async sel => { await p.click(sel); toques++; };
  await t('.kf-dlg [data-novo-serv]'); await t('.kf-dlg [data-it-obj="tomada 10 A"]');
  assert.equal((await p.locator('#it-t').innerText()).trim(), '30 min', 'as rodas começam em 30 min');
  assert.equal(await p.inputValue('#it-n'), 'Instalação de tomada 10 A'); assert.equal((await p.locator('.kf-dlg [data-salvar]').innerText()).trim(), 'Salvar e somar');
  await t('.kf-dlg [data-salvar]'); await p.locator('#so-q').waitFor();
  assert.equal(toques, 3, 'criar e somar um serviço novo, em 30 min: 3 toques dentro de Somar serviço');
  // volta para a busca limpa, sem abrir o teclado (nenhuma caixa selecionada sozinha)
  await p.waitForTimeout(700); assert.equal(await p.inputValue('#so-q'), ''); assert.equal(await semCampoEmFoco(p), true, 'a busca não recebe o foco sozinha');
  const idT = await p.evaluate(() => precos.find(x => x.nome === 'Instalação de tomada 10 A').id);
  assert.match(await p.locator('#so-conta').innerText(), /1 item no orçamento\s+R\$\s60,00/);
  for (let i = 0; i < 2; i++) await p.click(`.kf-dlg [data-soma="${idT}"]`);
  assert.match(await p.locator('#so-conta').innerText(), /3 itens no orçamento\s+R\$\s180,00/);
  await p.click(`.kf-dlg [data-tira="${idT}"]`); assert.match(await p.locator('#so-conta').innerText(), /2 itens no orçamento\s+R\$\s120,00/);
  await p.click(`.kf-dlg [data-soma="${idT}"]`);
  // pela busca: o banco sugere o que você ainda não tem
  await p.fill('#so-q', 'chuveiro'); assert.match(await p.locator('#so-corpo').innerText(), /Criar a partir do banco\s+Instalação de chuveiro/);
  await p.click('.kf-dlg [data-sug]'); assert.equal(await p.inputValue('#it-n'), 'Instalação de chuveiro'); await rodas(p, 'it-t', 1, 0); await p.click('.kf-dlg [data-salvar]');
  await p.locator('#so-q').waitFor(); assert.equal(await p.inputValue('#so-q'), '', 'a busca recomeça');
  await p.click('.kf-dlg [data-kf-fechar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.equal(await p.locator('#conteudo .itens .item').count(), 2);
  assert.deepEqual(await pe(p), { rotulo: 'Enviar', total: 'R$ 300,00', que: 'Total' });
  assert.deepEqual(await p.evaluate(() => precos.map(x => [x.cat, x.nome, x.acao, x.obj, x.min, precoDe(x)])), [['c-tomadas', 'Instalação de tomada 10 A', 'instalacao', 'tomada 10 A', 30, 6000], ['c-aparelhos', 'Instalação de chuveiro', 'instalacao', 'chuveiro', 60, 12000]], 'os dois ficaram nos Preços');
  // a linha: quantidade no passo a passo e preço em centavos ("1290" = R$ 12,90)
  await p.locator('#conteudo .itens .item').first().click(); await p.locator('#ln-p').waitFor();
  assert.equal(await semCampoEmFoco(p), true);
  await digitar(p, '#ln-p', '1290'); assert.match(await p.inputValue('#ln-p'), /R\$\s12,90/);
  await p.click('.kf-dlg [data-kf-passo="1"]'); await p.click('.kf-dlg [data-salvar]');
  assert.equal((await pe(p)).total, 'R$ 171,60', '4 × 12,90 + 120,00');
  assert.equal(await p.evaluate(id => precoDe(precos.find(x => x.id === id)), idT), 6000, 'mudar a linha não muda a lista de preços');
  // desconto: em porcentagem, de 0 a 100, com nome
  await cond(p, 'desc'); await p.locator('#cd-dp').waitFor();
  await p.fill('#cd-dp', '150'); await p.click('.kf-dlg [data-salvar]');
  assert.equal(await p.getAttribute('#cd-dp', 'aria-invalid'), 'true'); assert.equal((await aqui(p)).descPct, 0);
  await p.fill('#cd-dn', 'Desconto de amigo'); await p.click('.kf-dlg [data-dp="25"]');
  assert.match(await p.locator('.kf-dlg .resumo').innerText(), /Valor do serviço\s+R\$\s171,60[\s\S]*Desconto de amigo \(25%\)\s+− R\$\s42,90[\s\S]*Total\s+R\$\s128,70/);
  await p.click('.kf-dlg [data-salvar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.equal((await pe(p)).total, 'R$ 128,70');
  // pagamento com entrada
  await cond(p, 'pag'); await p.click('.kf-dlg [data-pag="entrada"]'); await p.click('.kf-dlg [data-ep="40"]');
  assert.match(await p.locator('.kf-dlg [role="status"]').innerText(), /Entrada de 40% \(R\$\s51,48\) na aprovação e R\$\s77,22 na conclusão/);
  await p.click('.kf-dlg [data-kf-fechar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  // enviar: sem o início e o prazo do serviço, o orçamento não sai (CDC, art. 40)
  await p.click('#pe-doc [data-prox="enviar"]'); await p.locator('#cd-i').waitFor({ state: 'attached' });
  assert.equal((await aqui(p)).etapa, 'rascunho');
  await p.evaluate(() => { const e = document.querySelector('#cd-i'); e.value = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10); e.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.click('.kf-dlg [data-pz="2"]');
  assert.match(await p.locator('.kf-dlg [role="status"]').innerText(), /Início previsto em \d\d\/\d\d\/\d{4} e término até \d\d\/\d\d\/\d{4} \(2 dias de serviço\)/);
  await p.click('.kf-dlg [data-kf-fechar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  await p.click('#pe-doc [data-prox="enviar"]'); await p.locator('#ev-nome').waitFor();
  assert.equal(await semCampoEmFoco(p), true);
  assert.equal(await p.inputValue('#ev-nome'), 'Mariana Souza', 'o nome do cliente já vem do começo');
  await p.click('.kf-dlg [data-ja]');
  assert.ok(await esperar(async () => (await aqui(p)).etapa === 'enviado'));
  assert.equal((await pe(p)).rotulo, 'Aprovou');
  assert.match(await p.evaluate(() => linkWhats(getDoc(rota().id).cliente.fone, 'oi')), /^https:\/\/wa\.me\/5511988887777\?text=oi$/);
  await p.click('#pe-doc [data-prox="aprovou"]');
  assert.equal((await aqui(p)).etapa, 'aprovado'); assert.equal((await pe(p)).rotulo, 'Receber');
  assert.equal(await p.locator('.kf-toast .kf-toast-acao').innerText(), 'Desfazer');
  // receber: primeiro a entrada, depois o restante; valor maior que o que falta é recusado
  await p.evaluate(() => { document.querySelector('.kf-toast').hidden = true; });
  await p.click('#pe-doc [data-prox="receber"]'); await p.locator('#rc-v').waitFor();
  assert.match(await p.inputValue('#rc-v'), /R\$\s51,48/, 'o valor sugerido é a entrada');
  await digitar(p, '#rc-v', '99999'); await p.click('.kf-dlg [data-recebi]');
  assert.equal(await p.getAttribute('#rc-v', 'aria-invalid'), 'true'); assert.equal((await aqui(p)).pagos.length, 0);
  await digitar(p, '#rc-v', '5148'); await p.click('.kf-dlg [data-recebi]');
  assert.ok(await esperar(async () => (await aqui(p)).pagos.length === 1));
  assert.deepEqual(await pe(p).then(x => [x.rotulo, x.que, x.total]), ['Receber', 'Falta receber', 'R$ 77,22']);
  await p.evaluate(() => { document.querySelector('.kf-toast').hidden = true; });
  await p.click('#pe-doc [data-prox="receber"]'); await p.locator('#rc-v').waitFor();
  assert.match(await p.inputValue('#rc-v'), /R\$\s77,22/);
  await p.click('.kf-dlg [data-meio="Dinheiro"]'); await p.click('.kf-dlg [data-recebi]');
  assert.ok(await esperar(async () => (await aqui(p)).etapa === 'recebido'));
  assert.deepEqual((await aqui(p)).pagos.map(x => [x.v, x.meio]), [[5148, 'Pix'], [7722, 'Dinheiro']]);
  assert.equal((await pe(p)).rotulo, 'Enviar recibo');
  // recibo: um por pagamento
  await p.evaluate(() => { document.querySelector('.kf-toast').hidden = true; });
  await p.click('#pe-doc [data-prox="recibo"]'); await p.locator('.kf-dlg [data-pg]').first().waitFor();
  assert.equal(await p.locator('.kf-dlg [data-pg]').count(), 2);
  assert.match(await p.evaluate(() => { const d = getDoc(rota().id); return mensagemRecibo(d, d.pagos[0]); }), /Olá, Mariana![\s\S]*Recebi R\$\s51,48 \(pix\)/);
  await fecharJanela(p);
  // voltar uma etapa tira os recebimentos, e Desfazer devolve
  await p.click('#pe-doc [data-menu]'); await p.click('.kf-dlg [data-m="volta"]');
  assert.deepEqual(await aqui(p).then(d => [d.etapa, d.pagos.length]), ['aprovado', 0]);
  await p.click('.kf-toast .kf-toast-acao');
  assert.deepEqual(await aqui(p).then(d => [d.etapa, d.pagos.length]), ['recebido', 2]);
  // Documentos (o resumo que abria o Início até a 5.5.2): nada em andamento, e o recebido do mês
  await p.evaluate(() => ir('/', true)); assert.equal(await p.locator('#conteudo .painel, #conteudo .doc').count(), 0, 'o Início não tem contas nem lista');
  await p.click('#qd-docs'); await p.locator('#dc-lista').waitFor();
  assert.match(await p.locator('.painel').innerText(), /Recebido neste mês\s+R\$\s128,70/);
  assert.equal(await p.locator('#dc-and').count(), 0, 'nada em andamento');
  assert.match(await p.locator('#dc-lista').innerText(), /Recebidos e recusados · 1/);
  assert.equal(await p.locator('#dc-lista .doc').count(), 1);
  await p.fill('#dc-q', 'ninguém'); assert.equal(await p.locator('#dc-lista .doc').count(), 0);
  await p.fill('#dc-q', 'mariana'); assert.equal(await p.locator('#dc-lista .doc').count(), 1);
  // o orçamento seguinte: nada é pedido de novo, e o serviço criado antes já está lá, com o preço; somar é um toque
  await p.click('#kf-nav-novo'); await p.locator('.kf-dlg [data-novo-tipo="orc"]').click(); await cliente(p, 'João Lima');
  toques = 0; await t('#pe-doc [data-prox]'); await p.locator('#so-q').waitFor();
  assert.match(await p.locator('#so-corpo').innerText(), /Seus serviços · 2[\s\S]*Instalação de tomada 10 A\s+R\$\s60,00 cada · 30 min/);
  await t(`.kf-dlg [data-soma="${idT}"]`); await t('.kf-dlg [data-kf-fechar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.equal(toques, 3, 'somar um serviço já salvo: abrir, +, fechar');
  assert.equal((await pe(p)).total, 'R$ 60,00');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('relatório: cobra o que já foi feito; três etapas, sem entrada e sem Aprovou; linha avulsa; documento vazio some ao sair', async () => {
  const a = await aparelho(amb); const p = a.page; await pronto(p);
  await novoPelaBarra(p, 'rel');
  assert.deepEqual(await p.evaluate(() => ETAPAS.rel.map(e => NOME_ETAPA[e])), ['Rascunho', 'Enviado', 'Recebido']);
  assert.equal(await p.locator('#conteudo .tr-passos').count(), 0, 'a trilha das etapas só aparece depois de enviar');
  await p.click('#conteudo [data-cond]'); assert.equal(await p.locator('.kf-dlg [data-j="feito"]').count(), 1); assert.equal(await p.locator('.kf-dlg [data-j="validade"]').count(), 0); await fecharJanela(p);
  await cond(p, 'pag'); assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.kf-dlg [data-pag]')].map(b => b.dataset.pag)), ['vista', 'combinar']); await fecharJanela(p);
  await cond(p, 'feito'); await p.locator('.kf-dlg').waitFor();
  assert.equal(await p.locator('.kf-dlg input[type="date"]:not([hidden])').count(), 0, 'o calendário é o do Kit, não o do sistema'); await fecharJanela(p);
  await p.click('#conteudo [data-somar], #pe-doc [data-prox="somar"]'); await p.click('.kf-dlg [data-avulsa]'); await p.locator('#ln-n').waitFor();
  await p.click('.kf-dlg [data-salvar]'); assert.equal(await p.getAttribute('#ln-n', 'aria-invalid'), 'true');
  await p.fill('#ln-n', 'Troca da fiação do banheiro'); await digitar(p, '#ln-p', '35000'); await p.click('.kf-dlg [data-salvar]');
  await p.locator('#conteudo .itens .item').waitFor();
  assert.equal((await pe(p)).total, 'R$ 350,00');
  await p.click('#pe-doc [data-prox="enviar"]'); await p.fill('#ev-nome', 'João Lima'); await p.click('.kf-dlg [data-ja]');
  assert.ok(await esperar(async () => (await aqui(p)).etapa === 'enviado'));
  assert.equal((await pe(p)).rotulo, 'Receber', 'no relatório, depois de enviar vem receber');
  assert.match(await p.evaluate(() => mensagem(getDoc(rota().id))), /Olá, João![\s\S]*relatório do serviço executado em[\s\S]*• 1 un\. · Troca da fiação do banheiro: R\$\s350,00[\s\S]*\*Total: R\$\s350,00\*[\s\S]*Pagamento à vista\./);
  assert.equal(await p.evaluate(() => painel().receber), 35000, 'relatório enviado entra em Para receber');
  // documento novo só com o cliente não some ao sair: o nome, o telefone e o endereço já foram escritos
  const antes = await p.evaluate(() => [docs.length, ajustes.seq]);
  await p.evaluate(() => { fecharJanela(true); ir('/', true); irPara('novo'); }); await p.locator('.kf-dlg [data-novo-tipo="orc"]').click(); await cliente(p);
  assert.equal(await p.evaluate(() => ajustes.seq), antes[1] + 1);
  await p.click('.barra-app [data-voltar]'); await pronto(p);
  assert.deepEqual(await p.evaluate(() => [docs.length, ajustes.seq]), [antes[0] + 1, antes[1] + 1]);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('Preços: começa vazia; Novo serviço pelo objeto e pela ação, pelo tempo ou em reais; material; busca, filtro, categoria nova e excluir com Desfazer', async () => {
  const a = await aparelho(amb); const p = a.page; await pronto(p);
  await p.evaluate(() => ir('/precos', true)); await p.locator('#conteudo .hora-pn').waitFor();
  // sem nenhum preço de fábrica: a tabela começa vazia e diz como começar
  assert.equal(await p.locator('#conteudo .prc-sec').count(), 0); assert.match(await p.locator('#conteudo').innerText(), /Sua tabela começa vazia/);
  assert.match(await p.locator('#conteudo .hora-pn').innerText(), /Sem valor/);
  // o primeiro preço pede a hora antes
  await p.click('#conteudo [data-novo-preco]'); await p.locator('#hr-v').waitFor(); await digitar(p, '#hr-v', '12000'); await p.click('.kf-dlg [data-salvar]');
  await p.locator('#it-corpo').waitFor(); assert.equal(await semCampoEmFoco(p), true);
  await p.click('.kf-dlg [data-salvar]'); assert.equal(await p.getAttribute('#it-n', 'aria-invalid'), 'true', 'sem objeto nem nome, não salva');
  // categoria, objeto (a ação mais comum vem marcada), o tempo; o nome se monta
  await p.click('.kf-dlg [data-it-cat="c-quadro"]'); await p.click('.kf-dlg [data-it-obj="disjuntor geral"]');
  assert.equal(await p.getAttribute('.kf-dlg [data-it-acao="troca"]', 'aria-pressed'), 'true'); assert.equal(await p.inputValue('#it-n'), 'Troca de disjuntor geral');
  // 8 objetos à vista e "Ver todos"; a fila de categorias termina em degradê enquanto há mais para o lado
  assert.equal(await p.locator('.kf-dlg [data-it-obj]').count(), 8); assert.equal((await p.locator('.kf-dlg [data-it-todos]').innerText()).trim(), 'Ver todos (14)');
  await p.waitForTimeout(100); assert.equal(await p.evaluate(() => document.querySelector('.kf-dlg [data-it-cat]').parentElement.className.includes('fade')), true, 'degradê na fila de categorias');
  await p.click('.kf-dlg [data-it-todos]'); assert.equal(await p.locator('.kf-dlg [data-it-obj]').count(), 14); assert.equal(await p.locator('.kf-dlg [data-it-todos]').count(), 0);
  assert.equal((await p.locator('#it-t').innerText()).trim(), '30 min', 'o tempo começa em 30 min');
  await p.click('.kf-dlg [data-salvar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  const idDj = await p.evaluate(() => precos[0].id);
  assert.match(await p.locator(`#conteudo [data-preco="${idDj}"]`).innerText(), /Troca de disjuntor geral\s+30 min · por unidade\s+R\$\s60,00/);
  // trocar a ação tira o nome montado e põe o novo; tocar de novo na ação a mantém; "Sem ação" a tira (5.12.0)
  await p.click('#conteudo [data-novo-preco]'); await p.click('.kf-dlg [data-it-cat="c-quadro"]'); await p.click('.kf-dlg [data-it-obj="DR"]');
  assert.equal(await p.inputValue('#it-n'), 'Instalação de DR'); await p.click('.kf-dlg [data-it-acao="troca"]'); assert.equal(await p.inputValue('#it-n'), 'Troca de DR');
  await p.click('.kf-dlg [data-it-acao="troca"]'); assert.equal(await p.inputValue('#it-n'), 'Troca de DR');
  await p.click('.kf-dlg [data-it-acao=""]'); assert.equal(await p.inputValue('#it-n'), 'DR');
  assert.equal(await p.locator('.kf-dlg [data-it-acao="passagem"]').count(), 0); // ação que não cabe na categoria não aparece
  await p.click('.kf-dlg [data-it-acao="instalacao"]');
  await rodas(p, 'it-t', 1, 15); assert.equal(await p.getAttribute('#it-t', 'aria-label'), 'Quanto tempo leva: 1h15');
  assert.match(await p.locator('#it-corpo [role="status"]').innerText(), /1h15 × R\$\s120,00 a hora = R\$\s150,00/);
  await p.click('.kf-dlg [data-salvar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  // o mesmo nome na mesma categoria não entra duas vezes
  await p.click('#conteudo [data-novo-preco]'); await p.click('.kf-dlg [data-it-cat="c-quadro"]'); await p.click('.kf-dlg [data-it-obj="DR"]'); await p.click('.kf-dlg [data-salvar]');
  assert.equal(await p.getAttribute('#it-n', 'aria-invalid'), 'true'); assert.match(await p.locator('.kf-toast').innerText(), /Você já tem "Instalação de DR"/); await fecharJanela(p);
  // editar: em reais, o preço fica fixo, em centavos ("8550" = R$ 85,50)
  await p.click(`#conteudo [data-preco="${idDj}"]`); await p.locator('#it-corpo').waitFor(); assert.equal(await semCampoEmFoco(p), true);
  assert.equal((await p.locator('#it-t').innerText()).trim(), '30 min', 'editar: as rodas começam no tempo daquele serviço');
  await p.click('.kf-dlg [data-it-modo="reais"]'); assert.match(await p.inputValue('#it-p'), /R\$\s60,00/, 'o preço do tempo vem para o campo');
  await digitar(p, '#it-p', '8550'); await p.click('.kf-dlg [data-salvar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.deepEqual(await p.evaluate(id => { const x = precos.find(y => y.id === id); return [x.fixo, precoDe(x)]; }, idDj), [true, 8550]);
  // a hora muda: o que foi dado pelo tempo acompanha, o fixo fica
  await p.click('#conteudo [data-hora]'); await p.locator('#hr-v').waitFor(); await digitar(p, '#hr-v', '15000'); await p.click('.kf-dlg [data-salvar]');
  assert.match(await p.locator('#conteudo .prc-sec[data-sec="c-quadro"]').innerText(), /Troca de disjuntor geral\s+fixo\s+· por unidade\s+R\$\s85,50[\s\S]*Instalação de DR\s+1h15 · por unidade\s+R\$\s187,50/);
  await p.evaluate(() => { ajustes.hora = 12000; salvarAjustes(); redesenhar(); });
  // material: só em reais; a unidade vem do banco
  await p.click('#conteudo [data-novo-preco]'); await p.click('.kf-dlg [data-it-cat="c-materiais"]'); assert.equal(await p.locator('.kf-dlg [data-it-modo]').count(), 0);
  await p.click('.kf-dlg [data-it-obj="Cabo flexível 2,5 mm²"]'); assert.equal(await p.inputValue('#it-u'), 'm');
  await digitar(p, '#it-p', '350'); await p.click('.kf-dlg [data-salvar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.equal(await p.evaluate(() => document.querySelector('#conteudo .prc-sec:last-of-type').dataset.sec), 'c-materiais', 'o material fica no fim');
  assert.match(await p.locator('#conteudo .prc-sec[data-sec="c-materiais"]').innerText(), /Cabo flexível 2,5 mm²\s+fixo\s+· por metro\s+R\$\s3,50/);
  // busca sem acento e filtro
  await p.fill('#pr-q', 'disjuntor geral'); assert.equal(await p.locator('#conteudo [data-preco]:visible').count(), 1); assert.match(await p.locator('#pr-st').innerText(), /1 item/);
  await p.fill('#pr-q', 'xyz'); await p.locator('#pr-nada').waitFor(); await p.fill('#pr-q', '');
  await p.click('#conteudo [data-fcat="c-quadro"]'); assert.equal(await p.locator('#conteudo [data-preco]:visible').count(), 2);
  // categoria nova: aparece vazia (para poder editar), já filtrada; o item novo nela começa nela, com objeto escrito
  await p.click('#conteudo [data-nova-cat]'); await p.locator('#ct-n').waitFor();
  await p.fill('#ct-n', 'Ar-condicionado'); await p.click('.kf-dlg [data-ic="ar"]'); await p.click('.kf-dlg [data-salvar]');
  await p.locator('#conteudo .prc-sec:not([hidden])').waitFor();
  assert.deepEqual(await p.evaluate(() => { const c = cats[cats.length - 1]; return [cats.length, c.nome, c.icone, filtroPreco === c.id]; }), [9, 'Ar-condicionado', 'ar', true], 'a categoria nova já vem filtrada');
  await p.click('#conteudo [data-novo-preco]'); await p.locator('.kf-dlg [data-it-outro]').waitFor();
  assert.equal(await p.evaluate(() => document.querySelector('.kf-dlg [data-it-cat][aria-pressed="true"]').textContent), 'Ar-condicionado');
  await p.click('.kf-dlg [data-it-outro]'); await p.fill('#it-on', 'split'); await p.locator('#it-on').blur(); await p.click('.kf-dlg [data-it-acao="manutencao"]');
  assert.equal(await p.inputValue('#it-n'), 'Manutenção de split'); await rodas(p, 'it-t', 1, 30); await p.click('.kf-dlg [data-salvar]');
  await p.locator('#conteudo [data-preco]:visible').first().waitFor();
  // excluir a categoria leva os itens dela; Desfazer devolve tudo
  await p.evaluate(() => { document.querySelector('.kf-toast').hidden = true; });
  await p.click('#conteudo .prc-sec:not([hidden]) [data-editar-cat]'); await p.click('.kf-dlg [data-tirar]');
  assert.match(await p.locator('.kf-dlg').innerText(), /O preço dela também sai da sua lista[\s\S]*Dá para desfazer logo depois/);
  await p.click('.kf-dlg [data-kf-ok]');
  assert.ok(await esperar(() => p.evaluate(() => rota().nome === 'precos')));
  assert.deepEqual(await p.evaluate(() => [cats.length, precos.some(x => x.nome === 'Manutenção de split')]), [8, false]);
  await p.click('.kf-toast .kf-toast-acao');
  assert.deepEqual(await p.evaluate(() => [cats.length, precos.some(x => x.nome === 'Manutenção de split')]), [9, true]);
  // excluir um item, com Desfazer
  await p.evaluate(() => { filtroPreco = 'todas'; redesenhar(); document.querySelector('.kf-toast').hidden = true; });
  await p.click(`#conteudo [data-preco="${idDj}"]`); await p.click('.kf-dlg [data-tirar]'); await p.click('.kf-dlg [data-kf-ok]');
  assert.ok(await esperar(() => p.evaluate(id => !precos.some(x => x.id === id), idDj)));
  await p.click('.kf-toast .kf-toast-acao'); assert.equal(await p.evaluate(id => precos.some(x => x.id === id), idDj), true);
  // o preço vale para os documentos seguintes
  await novoPelaBarra(p, 'orc'); await p.click('#conteudo [data-somar], #pe-doc [data-prox="somar"]'); await p.click(`.kf-dlg [data-soma="${idDj}"]`);
  assert.equal((await aqui(p)).linhas[0].pu, 8550);
  assert.equal(await p.evaluate(id => ajustes.usos[id], idDj), 1, 'o que você usa sobe para o alto');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

/* um jsPDF de mentira, que só anota os textos: assim o teste lê o que sai no documento, sem internet */
const PDF_FALSO = () => {
  class F {
    constructor() { this.t = []; this.pg = 1; window.__pdf = this; }
    text(s) { this.t.push(String(s)); } splitTextToSize(s) { return String(s).split('\n'); }
    addPage() { this.pg++; } getTextWidth(s) { return String(s).length * 2; } getNumberOfPages() { return this.pg; } output() { return new Blob(['%PDF-falso'], { type: 'application/pdf' }); }
  }
  for (const m of ['setFont', 'setFontSize', 'setTextColor', 'setFillColor', 'setDrawColor', 'setLineWidth', 'rect', 'roundedRect', 'line', 'lines', 'addImage', 'setPage', 'setLineDashPattern', 'setLineJoin', 'triangle']) F.prototype[m] = function () {};
  window.jspdf = { jsPDF: F };
};
test('documentos: o PDF do orçamento e do relatório, o recibo, o código do Pix (QR code, sem o símbolo do Pix) e a cópia de segurança', async () => {
  const a = await aparelho(amb, { antes: PDF_FALSO }); const p = a.page; await pronto(p);
  const r = await p.evaluate(async () => {
    Object.assign(ajustes, { nome: 'Carlos Pereira', fone: '11987654321', cidade: 'São Paulo', pix: 'carlos@exemplo.com.br' }); salvarAjustes();
    const d = criarExemplo(); d.exemplo = false; d.num = 7; d.desc = 4000; d.etapa = 'enviado'; d.enviadoEm = new Date('2026-11-20T12:00').getTime();
    const o = {};
    await montarPDF(d); o.orc = window.__pdf.t.join('\n');
    const rel = acertaDoc({ ...clone(d), tipo: 'rel', id: 'r1', num: 8, feito: new Date('2026-11-18T12:00').getTime() }); docs.push(rel);
    await montarPDF(rel); o.rel = window.__pdf.t.join('\n');
    const pg = { id: 'p', v: 55000, em: new Date('2026-11-21T12:00').getTime(), meio: 'Pix' };
    await montarRecibo(d, pg); o.rec = window.__pdf.t.join('\n');
    o.pix = codigoPix(55000); ajustes.pix = ''; o.semPix = codigoPix(55000); ajustes.pix = 'carlos@exemplo.com.br';
    o.arq = [nomeArquivo('Orcamento', d), nomeArquivo('Recibo', rel)];
    o.icones = [/<rect width="5" height="5" x="3" y="3" rx="1"\/>/.test(IC.qr), Object.keys(IC).some(k => /pix/i.test(k))];
    return o;
  });
  for (const t of ['ORÇAMENTO', 'Nº 0007', '20/11/2026', 'Carlos Pereira', '(11) 98765-4321', 'Mariana Souza', 'Reforma elétrica da cozinha', 'Ponto novo de tomada 10 A', '6 pontos', 'Valor do serviço', '- R$ 40,00', 'TOTAL', 'R$ 1.100,00', 'Entrada de 50% (R$ 550,00) na aprovação e R$ 550,00 na conclusão do serviço.', 'Este orçamento vale até 30/11/2026.', 'PAGUE COM PIX', 'R$ 550,00', 'De acordo: Mariana Souza', 'Material por conta do cliente.'])
    assert.ok(r.orc.replace(/ /g, ' ').includes(t), `o PDF do orçamento sem "${t}"`);
  // CDC: garantia legal sempre, datas de início e término, mão de obra e material discriminados, o orçamento obriga (art. 40, § 2º)
  const orcTx = r.orc.replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ');
  for (const t of ['Garantia legal de 90 dias', 'art. 26, II', 'Início previsto em', 'Mão de obra', 'Material', 'não incluído', 'obriga as duas partes', 'art. 40, § 2º', 'art. 14, § 3º, II']) assert.ok(orcTx.includes(t), `o PDF do orçamento sem "${t}"`);
  assert.ok(!/Sem garantia|Não cobre/.test(orcTx), 'nada de garantia menor que a da lei');
  assert.ok(r.rel.replace(/\s+/g, ' ').includes('Garantia legal de 90 dias'), 'o relatório também traz a garantia da lei');
  for (const t of ['RELATÓRIO DE SERVIÇO', 'Nº 0008', 'Executado em 18/11/2026', 'Pagamento à vista.', 'R$ 1.100,00']) assert.ok(r.rel.replace(/ /g, ' ').includes(t), `o PDF do relatório sem "${t}"`);
  assert.ok(!/vale até|De acordo/.test(r.rel), 'o relatório não tem validade nem "de acordo"');
  for (const t of ['RECIBO', 'R$ 550,00', 'quinhentos e cinquenta reais', 'Recebi de Mariana Souza', 'Forma de pagamento: Pix.', 'São Paulo, 21 de novembro de 2026.']) assert.ok(r.rec.replace(/ /g, ' ').includes(t), `o recibo sem "${t}"`);
  assert.match(r.pix, /^000201.*br\.gov\.bcb\.pix0121carlos@exemplo\.com\.br.*5406550\.00.*5802BR5914CARLOS PEREIRA6009SAO PAULO.*6304[0-9A-F]{4}$/);
  assert.equal(r.semPix, '', 'sem chave, não há código');
  assert.deepEqual(r.arq, ['Orcamento-0007-mariana-souza.pdf', 'Recibo-0008-mariana-souza.pdf']);
  assert.deepEqual(r.icones, [true, false], 'onde há Pix, o ícone é um QR code');
  // cópia de segurança: baixa no formato da família e restaura por cima; cópia de versão anterior é recusada
  await comHora(p);
  const copia = await p.evaluate(() => JSON.stringify(KitFacil.copia.envelope({ ajustes, cats, precos, docs: docs.filter(d => !d.exemplo) }, 4)));
  await p.evaluate(() => { docs = []; precos = precos.slice(0, 3); salvarDocs(); salvarPrecos(); });
  await p.evaluate(j => restaurarCopia(new File([j], 'copia.json', { type: 'application/json' })), copia);
  await p.locator('.kf-dlg [data-kf-ok]').click();
  assert.deepEqual(await p.evaluate(() => [docs.length, precos.length, ajustes.seq >= 8, ajustes.nome]), [2, 11, true, 'Carlos Pereira']);
  await p.evaluate(j => restaurarCopia(new File([JSON.stringify({ ...JSON.parse(j), esquema: 2 })], 'velha.json')), copia);
  assert.match(await p.locator('.kf-toast').innerText(), /versão anterior/);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('sincronização: arquivo novo na nuvem (o da versão 3 não é tocado), conteúdo criptografado, e dois aparelhos se juntam', async () => {
  const gh = githubFalso();
  const A = await aparelho(amb, { github: gh }), B = await aparelho(amb, { github: gh });
  const criar = (p, nome) => p.evaluate(nome => { const d = acertaDoc({ tipo: 'orc', cliente: { nome }, linhas: [{ nome: 'Troca de tomada', un: 'un', q: 1, pu: 15000 }] }); d.num = ++ajustes.seq; docs.push(d); salvarAjustes(); salvarDocs(); desenhar(); return d.id; }, nome);
  await pronto(A.page); await pronto(B.page);
  const idA = await criar(A.page, 'Cliente do A');
  assert.equal(await A.page.evaluate(t => SY.conectar(t), TOKEN_TESTE), true);
  assert.ok(await esperar(() => A.page.evaluate(() => SY.ligada() && sinc.lastSync > 0)), 'A não sincronizou');
  assert.ok(gh.arquivo('eletrica-facil-4.json'), 'o arquivo novo na nuvem');
  assert.ok(!gh.arquivo('eletrica-facil-3.json') && !gh.arquivo('eletrica-facil.json'), 'os arquivos das versões anteriores não são tocados');
  assert.ok(!/Cliente do A/.test(gh.arquivo('eletrica-facil-4.json').conteudo), 'o conteúdo vai criptografado');
  await criar(B.page, 'Cliente do B');
  assert.equal(await B.page.evaluate(t => SY.conectar(t), TOKEN_TESTE), true);
  assert.ok(await esperar(() => B.page.evaluate(() => docs.length === 2)), 'B não recebeu o documento do A');
  await A.page.evaluate(() => SY.agora({ quiet: true }));
  assert.deepEqual(await A.page.evaluate(() => docs.map(d => d.cliente.nome).sort()), ['Cliente do A', 'Cliente do B']);
  assert.deepEqual(await A.page.evaluate(() => docs.map(d => d.num).sort()), [1, 2], 'números repetidos são refeitos');
  // um serviço criado no A, um preço mudado no A e um documento excluído no A chegam ao B
  await A.page.evaluate(id => { precos.push(acertaPreco({ id: 'meu-a', cat: 'c-quadro', nome: 'Troca de DR', un: 'un', fixo: true, preco: 9000, acao: 'troca', obj: 'DR' })); salvarPrecos(); return SY.agora({ quiet: true }); }, idA);
  await B.page.evaluate(() => SY.agora({ quiet: true }));
  await A.page.evaluate(id => { precos.find(x => x.id === 'meu-a').preco = 14000; salvarPrecos(); docs = docs.filter(d => d.id !== id); salvarDocs(); return SY.agora({ quiet: true }); }, idA);
  await B.page.evaluate(() => SY.agora({ quiet: true }));
  assert.deepEqual(await B.page.evaluate(() => [precos.map(x => [x.nome, x.preco]), docs.map(d => d.cliente.nome)]), [[['Troca de DR', 14000]], ['Cliente do B']]);
  assert.deepEqual([...A.erros, ...B.erros], []);
  await A.fechar(); await B.fechar();
});

test('Ajustes: as oito guias comuns e as do app; os dados dos documentos, a chave Pix, o padrão do documento novo e o raio', async () => {
  const a = await aparelho(amb); const p = a.page; await pronto(p);
  await p.evaluate(() => { location.hash = '#/ajustes'; }); await p.locator('[data-kf-aj]').waitFor();
  const guias = await guiasAjustes(p);
  assert.deepEqual(guias.comuns, GUIAS_COMUNS);
  assert.deepEqual(guias.produto, ['Hora e cobrança', 'Chave Pix', 'Padrões do documento', 'Animações e apresentação']);
  // Cobrança: deslocamento nas duas formas, mínimo por ida e as porcentagens da condição
  await p.evaluate(() => KitFacil.ajustes.abrir('cobranca')); await p.click('[data-aj-dm="km"]'); await p.locator('#aj-deslKm').waitFor();
  await digitar(p, '#aj-deslKm', '250'); await digitar(p, '#aj-minIda', '10000'); await p.fill('#aj-cond1', '30'); await p.locator('#aj-cond1').blur();
  assert.deepEqual(await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('eletricafacil.ajustes')); return [s.deslModo, s.deslKm, s.minIda, s.cond1, s.cond2]; }), ['km', 250, 10000, 30, 50]);
  await p.evaluate(() => history.back()); await p.waitForTimeout(200);
  await p.evaluate(() => KitFacil.ajustes.abrir('conta')); await p.fill('#aj-nome', 'Carlos Pereira'); await p.fill('#aj-fone', '11987654321'); await p.locator('#aj-fone').blur();
  assert.deepEqual(await p.evaluate(() => [ajustes.nome, document.querySelector('#aj-fone').value, JSON.parse(localStorage.getItem('eletricafacil.ajustes')).nome]), ['Carlos Pereira', '(11) 98765-4321', 'Carlos Pereira']);
  await p.evaluate(() => KitFacil.ajustes.abrir('pix')); await p.fill('#aj-pix', ' Carlos@Exemplo.com.br '); await p.locator('#aj-pix').blur();
  assert.equal(await p.evaluate(() => ajustes.pix), 'carlos@exemplo.com.br', 'a chave fica do jeito que o Banco Central espera');
  await p.evaluate(() => KitFacil.ajustes.abrir('padrao')); await p.click('[data-aj-val="30"]'); await p.click('[data-aj-pag="entrada"]'); await p.click('[data-aj-ep="30"]'); await p.click('[data-aj-gar="0"]');
  assert.deepEqual(await p.evaluate(() => [ajustes.validade, ajustes.pag, ajustes.entradaPct, ajustes.garAd]), [30, 'entrada', 30, 0]);
  await novoPelaBarra(p, 'orc');
  assert.deepEqual(await aqui(p).then(d => [d.validade, d.pag, d.entradaPct, d.garAd]), [30, 'entrada', 30, 0], 'o documento novo começa com o padrão');
  await p.evaluate(() => { ir('/ajustes', true); KitFacil.ajustes.abrir('raio'); });
  await p.locator('#aj-raio').evaluate(el => el.click());
  assert.deepEqual(await p.evaluate(() => [ajustes.raio, Raio.ligado()]), [false, false]);
  // a chave do quadro do Início: desligada, o quadro nasce aberto e parado
  await p.locator('#aj-cena').evaluate(el => el.click());
  assert.deepEqual(await p.evaluate(() => [ajustes.cena, JSON.parse(localStorage.getItem('eletricafacil.ajustes')).cena]), [false, false]);
  assert.match(await p.evaluate(() => resumosAjustes().raio), /Quadro parado · raio desligado/);
  await p.evaluate(() => ir('/', true)); await pronto(p);
  assert.deepEqual(await p.evaluate(() => [document.querySelector('.qd').classList.contains('qd-off'), document.getAnimations().filter(x => x.effect && x.effect.target && x.effect.target.closest('.qd')).length]), [true, 0]);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('primeiro uso (5.5.0): a proposta, os seus dados, a sua hora e o convite ao guia, numa sequência só; o primeiro orçamento já soma sem pedir nada', async () => {
  const a = await aparelho(amb, { antes: () => { window.EF_TESTE_ABERTURA = true; } }); const p = a.page;
  const ab = p.locator('.kf-abertura'); await ab.waitFor();
  // enquanto a apresentação cobre a tela, o quadro do Início espera fechado: a entrada dele não toca escondida
  assert.equal(await p.locator('.qd.qd-espera').count(), 1, 'o quadro espera a apresentação');
  assert.equal(await ab.locator('.kf-ab-pontos i').count(), 4, 'quatro telas, uma sequência só');
  assert.equal(await ab.locator('.kf-ab-t').innerText(), 'Orçamento profissional, direto no WhatsApp');
  assert.match(await ab.locator('.ab-prop').innerText(), /Total[\s\S]*R\$\s670,00[\s\S]*PDF enviado ao cliente/);
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.kf-ab-t')).outlineStyle), 'none', 'o título não ganha moldura de foco');
  assert.equal(await ab.locator('#kf-ab-pular:visible').count(), 1);
  await ab.locator('#kf-ab-prox').click();
  // os seus dados: nome e WhatsApp para continuar; o telefone toma forma enquanto se digita
  await ab.locator('#ab-nome').waitFor(); assert.equal(await ab.locator('.kf-ab-t').innerText(), 'Seus dados na proposta'); assert.equal(await semCampoEmFoco(p), true);
  assert.equal(await p.locator('.kf-abertura.ab-cadastro').count(), 1);
  await ab.locator('#kf-ab-prox').click(); assert.equal(await p.getAttribute('#ab-nome', 'aria-invalid'), 'true', 'sem o nome, não continua');
  await p.fill('#ab-nome', 'Carlos Pereira'); await p.click('#ab-fone'); await p.keyboard.type('11987654321');
  assert.equal(await p.inputValue('#ab-fone'), '(11) 98765-4321');
  // o botão de continuar fica à vista, mesmo com a tela dos dados rolando
  const pe = await p.evaluate(() => { const r = document.querySelector('#kf-ab-prox').getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; });
  assert.equal(pe, true, 'Continuar à vista');
  await p.fill('#ab-cidade', 'São Paulo'); await ab.locator('#kf-ab-prox').click();
  // a hora: digitar ou descobrir pela conta do mês; Pular no alto
  await ab.locator('#ab-hv').waitFor(); assert.equal(await ab.locator('.kf-ab-t').innerText(), 'Quanto vale a sua hora?');
  assert.equal(await ab.locator('#kf-ab-prox').innerText(), 'Continuar'); assert.equal(await ab.locator('#kf-ab-pular:visible').count(), 1);
  await ab.locator('#kf-ab-prox').click(); assert.equal(await p.getAttribute('#ab-hv', 'aria-invalid'), 'true', 'sem a hora, não continua');
  await p.click('[data-ab-hm="conta"]'); await digitar(p, '#ab-ht', '600000'); await digitar(p, '#ab-hc', '120000'); await p.fill('#ab-hh', '60');
  assert.match(await p.locator('#ab-hr').innerText(), /R\$\s120,00/);
  await ab.locator('#kf-ab-prox').click();
  // o convite ao guia: "Fazer o guia" e "Agora não", sem Pular
  await ab.locator('.ab-guia').waitFor(); assert.equal(await ab.locator('.kf-ab-t').innerText(), 'Vamos fazer um orçamento juntos?');
  assert.equal(await ab.locator('#kf-ab-prox').innerText(), 'Fazer o guia'); assert.equal(await ab.locator('#kf-ab-ex:visible').innerText(), 'Agora não');
  assert.equal(await ab.locator('#kf-ab-pular:visible').count(), 0);
  await ab.locator('#kf-ab-ex').click(); await p.locator('.kf-abertura:not(.kf-sai)').waitFor({ state: 'detached' }); await pronto(p);
  assert.deepEqual(await p.evaluate(() => [ajustes.nome, ajustes.fone, ajustes.cidade, ajustes.hora, ajustes.hHoras, KitFacil.abertura.vista(), guiaAtivo()]), ['Carlos Pereira', '11987654321', 'São Paulo', 12000, 60, true, false]);
  // a apresentação saiu: o quadro faz a entrada, e a etiqueta de perigo da porta leva o nome do eletricista
  assert.deepEqual(await p.evaluate(() => { const q = document.querySelector('.qd'); return [q.classList.contains('qd-espera'), q.classList.contains('qd-ja')]; }), [false, false]);
  assert.match(await p.evaluate(() => document.querySelector('.qd-perigo').textContent.replace(/\s+/g, ' ')), /PERIGO\s?Risco de choque elétrico.*Eletricista responsável · Carlos Pereira/);
  // o primeiro orçamento: só o cliente; Somar abre direto
  await novoNoInicio(p, 'orc'); await cliente(p);
  await p.click('#pe-doc [data-prox]'); await p.locator('#so-q').waitFor(); assert.equal(await p.locator('#el-nome, #hr-v').count(), 0);
  await p.evaluate(() => { fecharJanela(true); ir('/', true); });
  await p.reload(); await pronto(p); await p.waitForTimeout(400);
  assert.equal(await p.locator('.kf-abertura').count(), 0, 'a abertura aparece uma vez só');
  // rever, nos Ajustes: a proposta e o convite; "Fazer o guia" começa o guia
  await p.evaluate(() => aberturaAbrir({ rever: true })); await p.locator('.kf-abertura').waitFor();
  assert.equal(await p.locator('.kf-ab-pontos i').count(), 2, 'rever não pede o cadastro');
  await p.click('#kf-ab-prox'); await p.locator('.ab-guia').waitFor(); await p.click('#kf-ab-prox');
  await p.locator('.kf-abertura:not(.kf-sai)').waitFor({ state: 'detached' });
  await p.waitForFunction(() => guiaAtivo(), null, { timeout: 5000 });
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('primeiro uso pulado: Pular passa só a tela; o que foi escrito fica, a hora não; tudo volta no primeiro orçamento', async () => {
  const a = await aparelho(amb, { antes: () => { window.EF_TESTE_ABERTURA = true; } }); const p = a.page;
  const ab = p.locator('.kf-abertura'); await ab.waitFor(); await p.click('#kf-ab-pular');
  await ab.locator('#ab-nome').waitFor();
  await p.fill('#ab-nome', 'Ca'); await ab.locator('#kf-ab-pular').click(); await ab.locator('#ab-hv').waitFor();
  assert.equal(await ab.locator('.kf-ab-t').innerText(), 'Quanto vale a sua hora?', 'Pular nos dados passa para a hora, sem fechar');
  await ab.locator('#kf-ab-pular').click(); await ab.locator('.ab-guia').waitFor();
  await ab.locator('#kf-ab-ex').click(); await p.locator('.kf-abertura:not(.kf-sai)').waitFor({ state: 'detached' }); await pronto(p);
  assert.deepEqual(await p.evaluate(() => [ajustes.nome, ajustes.fone, ajustes.hora, dadosOk(), KitFacil.abertura.vista()]), ['Ca', '', 0, false, true], 'o que foi escrito fica; a hora, não');
  // o primeiro orçamento pede o que faltou, antes de somar; o nome escrito na abertura já vem no campo
  await novoNoInicio(p, 'orc'); await cliente(p);
  await p.click('#pe-doc [data-prox]'); await p.locator('#el-nome').waitFor(); assert.equal(await p.inputValue('#el-nome'), 'Ca');
  await p.fill('#el-nome', 'Carla Dias'); await p.fill('#el-fone', '21999998888'); await p.click('.kf-dlg [data-salvar]');
  await p.locator('#hr-v').waitFor(); await digitar(p, '#hr-v', '10000'); await p.click('.kf-dlg [data-salvar]'); await p.locator('#so-q').waitFor();
  assert.deepEqual(await p.evaluate(() => [ajustes.nome, ajustes.fone, ajustes.hora]), ['Carla Dias', '21999998888', 10000]);
  // quem apaga o nome e chega a Enviar recebe o pedido ali
  await p.evaluate(() => { fecharJanela(true); ajustes.nome = ''; salvarAjustes(); const d = getDoc(rota().id); d.linhas.push(acertaLinha({ nome: 'X', q: 1, pu: 1000 })); d.inicio = Date.now(); d.dias = 1; tocarDoc(d); redesenhar(); });
  await p.click('#pe-doc [data-prox="enviar"]'); await p.locator('#el-nome').waitFor();
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

// quanto o aviso cobre de botões e campos à vista (na janela ou na abertura que está na tela), em px²
const avisoCobre = p => p.evaluate(() => {
  const t = document.querySelector('.kf-toast'); if (!t || t.hidden) return -1;
  const r0 = t.getBoundingClientRect(), esc = document.querySelector('.kf-abertura') || [...document.querySelectorAll('.kf-ov')].pop() || document;
  const visto = e => { const r = e.getBoundingClientRect(); let [l, tp, rt, bt] = [r.left, r.top, r.right, r.bottom];
    for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const st = getComputedStyle(x); if (/(auto|scroll|hidden|clip)/.test(st.overflowX + st.overflowY)) { const c = x.getBoundingClientRect(); l = Math.max(l, c.left); tp = Math.max(tp, c.top); rt = Math.min(rt, c.right); bt = Math.min(bt, c.bottom); } }
    return { left: l, top: tp, right: rt, bottom: bt }; };
  return [...esc.querySelectorAll('button,input:not([type="hidden"]),select,textarea')].filter(e => !t.contains(e) && e.getClientRects().length).map(visto).filter(r => r.right > r.left && r.bottom > r.top)
    .reduce((n, r) => n + Math.max(0, Math.min(r0.right, r.right) - Math.max(r0.left, r.left)) * Math.max(0, Math.min(r0.bottom, r.bottom) - Math.max(r0.top, r.top)), 0);
});
const esperarAviso = async p => { await p.locator('.kf-toast:not([hidden])').waitFor(); await p.waitForTimeout(750); };

test('5.3.1: o aviso nunca cobre botão nem campo e some ao trocar de tela; a seta do documento; tablet com trilho; setas do carrossel; sem caixa alta', async () => {
  const a = await aparelho(amb, { antes: () => { window.EF_TESTE_ABERTURA = true; } }); const p = a.page;
  await p.locator('.kf-abertura').waitFor(); await p.click('#kf-ab-prox');
  // abertura, Seus dados: Continuar sem o nome mostra o aviso, que não cobre Voltar, Continuar nem os campos
  const cad = p.locator('.kf-abertura.ab-cadastro'); await cad.locator('#ab-nome').waitFor(); await cad.locator('#kf-ab-prox').click();
  // na abertura (5.5.0), o que falta aparece na própria tela, abaixo do texto, e não num aviso flutuante
  assert.match(await cad.locator('.ab-msg').innerText(), /Falta o seu nome e o WhatsApp com DDD/); assert.equal(await p.locator('.kf-toast:not([hidden])').count(), 0);
  // Pular passa para a hora: a mensagem da tela anterior some
  await cad.locator('#kf-ab-pular').click(); await cad.locator('#ab-hv').waitFor(); await p.waitForTimeout(700);
  assert.equal(await cad.locator('.ab-msg').count(), 0, 'a mensagem some ao trocar de tela');
  await cad.locator('#kf-ab-prox').click(); assert.match(await cad.locator('.ab-msg').innerText(), /valor da sua hora/);
  await cad.locator('#kf-ab-pular').click(); await p.locator('.ab-guia').waitFor();
  await p.click('#kf-ab-ex'); await p.locator('.kf-abertura').waitFor({ state: 'detached' }); await pronto(p);
  // cliente faltando: o aviso não cobre os campos nem o Salvar
  await comHora(p); await novoNoInicio(p, 'rel'); await p.locator('#cl-nome').waitFor();
  await p.click('.kf-dlg [data-salvar]'); await esperarAviso(p); assert.equal(await avisoCobre(p), 0, 'cliente faltando: o aviso não cobre nada');
  await cliente(p, 'Prima');
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.pnl-t small, .doc-tipo, .pe-total small')].map(e => getComputedStyle(e).textTransform).filter(t => t !== 'none')), []);
  // relatório: anota o tempo ("Igual à tabela") e abre Enviar com o aviso "Tempo anotado" na tela
  await p.evaluate(() => { const d = getDoc(rota().id), x = precos.find(y => y.id === 'p-quadro-9'); d.linhas.push(acertaLinha({ pid: x.id, nome: x.nome, un: 'un', q: 1, pu: precoDe(x) })); d.feito = Date.now(); tocarDoc(d); redesenhar(); });
  await p.click('#conteudo [data-j="tempo"]'); await p.locator('.kf-dlg [data-igual]').waitFor();
  assert.equal((await p.locator('.kf-dlg [data-igual]').innerText()).trim(), 'Igual à tabela');
  assert.equal((await p.locator('#tr-0').innerText()).trim(), '30 min', 'as rodas começam no tempo da tabela');
  await p.click('.kf-dlg [data-igual]'); await p.locator('.kf-toast:not([hidden])').waitFor();
  await p.click('#pe-doc [data-prox]'); await p.locator('.kf-dlg #ev-nome, .kf-dlg [data-ja]').first().waitFor(); await p.waitForTimeout(750);
  const vis = await p.locator('.kf-toast:not([hidden])').count();
  assert.equal(vis, 1, 'o aviso "Tempo anotado" ainda está na tela com Enviar aberto'); assert.equal(await avisoCobre(p), 0, 'Enviar: o aviso não cobre o envio');
  await p.evaluate(() => fecharJanela(true));
  // as rodas do diagnóstico abertas, com um aviso na tela: o aviso sai de cima delas
  await p.click('#pe-doc [data-prox="somar"], #conteudo [data-somar]'); await p.locator('#so-q').waitFor(); await p.click('.kf-dlg [data-diag-mais]');
  await p.evaluate(() => { document.querySelector('#so-dg').scrollIntoView({ block: 'center' }); aviso('Um aviso qualquer, para conferir onde ele fica.'); }); await p.click('#so-dg'); await p.locator('#so-dg-cal [data-rh]').first().waitFor(); await p.waitForTimeout(750);
  assert.equal(await avisoCobre(p), 0, 'rodas abertas: o aviso não cobre as opções');
  await p.keyboard.press('Escape'); await p.evaluate(() => fecharJanela(true));
  // a seta do documento: a pessoa veio de Documentos, volta a Documentos
  const id = await p.evaluate(() => rota().id);
  await p.evaluate(() => ir('/docs')); await p.locator(`#conteudo [data-abrir="${id}"]`).waitFor();
  // Documentos: sem o raio de enfeite no cartão "Para receber"; rótulos sem caixa alta
  assert.equal(await p.locator('#conteudo .pn-raio').count(), 0);
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.painel .resumo dt')).textTransform), 'none');
  await p.locator(`#conteudo [data-abrir="${id}"]`).click(); await p.locator('#pe-doc').waitFor();
  await p.click('[data-voltar]'); assert.ok(await esperar(() => p.evaluate(() => rota().nome === 'docs')), 'veio de Documentos, volta a Documentos');
  // veio do Mais (documento novo criado lá): volta ao Início, não ao Mais
  await p.evaluate(() => ir('/mais')); await p.click('#kf-nav-novo'); await p.locator('.kf-dlg [data-novo-tipo="orc"]').click(); await cliente(p);
  await p.evaluate(() => { const d = getDoc(rota().id); d.linhas.push(acertaLinha({ nome: 'X', q: 1, pu: 1000 })); tocarDoc(d); });
  await p.click('[data-voltar]'); assert.ok(await esperar(() => p.evaluate(() => rota().nome === 'inicio')), 'veio do Mais, vai ao Início');
  // carrossel de cômodos: com mouse, setas nos lados; a da direita anda um cartão
  await p.evaluate(() => { const d = getDoc(docs.find(x => x.tipo === 'orc' && !x.exemplo).id); d.comodos = ['Sala', 'Quarto 1', 'Banheiro']; d.linhas.forEach(l => { l.com = 'Sala'; }); tocarDoc(d); ir('/d/' + d.id); });
  await p.locator('#dc-car').waitFor();
  if (await p.evaluate(() => matchMedia('(pointer: fine)').matches)) {
    assert.equal(await p.locator('.crs-seta.ant').isVisible(), false, 'no começo, sem seta para trás');
    await p.click('.crs-seta.prox'); assert.ok(await esperar(() => p.evaluate(() => document.querySelector('#dc-car').scrollLeft > 100)));
    assert.equal(await p.locator('.crs-seta.ant').isVisible(), true);
  }
  assert.deepEqual(a.erros, []);
  await a.fechar();
  // tablet (820 px): no Início, o quadro ocupa a tela, sem trilho nem barra; nas outras telas, o trilho do lado, como no
  // computador, e sem a barra de baixo
  const t = await aparelho(amb, { viewport: { width: 820, height: 1180 } }); await pronto(t.page);
  assert.deepEqual(await t.page.evaluate(() => [getComputedStyle(document.querySelector('.kf-trilho')).display, getComputedStyle(document.querySelector('.kf-nav')).display, Math.round(document.querySelector('.qd').getBoundingClientRect().left)]), ['none', 'none', 0]);
  await t.page.evaluate(() => ir('/docs', true));
  assert.deepEqual(await t.page.evaluate(() => [getComputedStyle(document.querySelector('.kf-trilho')).display, getComputedStyle(document.querySelector('.kf-nav')).display, Math.round(document.querySelector('#conteudo').getBoundingClientRect().left) >= 240]), ['flex', 'none', true]);
  assert.deepEqual(t.erros, []);
  await t.fechar();
});

test('5.4.0: o Mais com Seu trabalho, Ajuda e Ajustes; cada atalho abre a guia certa e a volta leva ao Mais', async () => {
  const a = await aparelho(amb); const p = a.page; await pronto(p);
  await p.evaluate(() => { ajustes.hora = 0; ajustes.pix = ''; ajustes.nome = ''; salvarAjustes(); ir('/mais'); }); await p.locator('#ms-t').waitFor();
  const txt = (await p.locator('#conteudo').innerText()).replace(/\s+/g, ' ');
  assert.match(txt, /Seu trabalho Hora e cobrança .* Sem valor Chave Pix .* Falta Padrões do documento .* Seus dados e logotipo .* Falta Ajuda Ver o guia .* Abrir um exemplo .* Ajustes/);
  // Hora e cobrança: abre a guia de mesmo nome; o voltar diz "Mais" e leva ao Mais
  await p.click('[data-mais-aj="cobranca"]'); assert.ok(await esperar(() => p.evaluate(() => document.querySelector('[data-kf-aj]')?.dataset.ativa === 'cobranca')));
  const volta = p.locator('[data-kf-aj-sec="cobranca"] [data-kf-aj-voltar]');
  assert.equal((await volta.innerText()).trim(), 'Mais');
  await volta.click(); assert.ok(await esperar(() => p.evaluate(() => rota().nome === 'mais')), 'a volta leva ao Mais');
  // com a hora e o Pix, os valores mudam
  await p.evaluate(() => { ajustes.hora = 12000; ajustes.pix = 'carlos@exemplo.com'; ajustes.nome = 'Carlos'; ajustes.fone = '11987654321'; salvarAjustes(); redesenhar(); });
  assert.match((await p.locator('[data-mais-aj="cobranca"]').innerText()).replace(/\s+/g, ' '), /R\$ 120,00/);
  assert.equal(await p.locator('[data-mais-aj="pix"] .mais-v, [data-mais-aj="conta"] .mais-v').count(), 0);
  // Chave Pix: o voltar do aparelho também leva ao Mais
  await p.click('[data-mais-aj="pix"]'); assert.ok(await esperar(() => p.evaluate(() => document.querySelector('[data-kf-aj]')?.dataset.ativa === 'pix')));
  await p.goBack(); assert.ok(await esperar(() => p.evaluate(() => rota().nome === 'mais')), 'o voltar do aparelho leva ao Mais');
  for (const [k, sec] of [['padrao', 'padrao'], ['conta', 'conta']]) {
    await p.click(`[data-mais-aj="${k}"]`); assert.ok(await esperar(() => p.evaluate(s => document.querySelector('[data-kf-aj]')?.dataset.ativa === s, sec)), `abre ${sec}`);
    await p.click(`[data-kf-aj-sec="${sec}"] [data-kf-aj-voltar]`); assert.ok(await esperar(() => p.evaluate(() => rota().nome === 'mais')));
  }
  // Ajustes pela linha do Kit: a volta da guia é a de sempre, para a lista dos Ajustes
  await p.click('#conteudo [data-kf="ajustes"]'); await p.locator('[data-kf-aj]').waitFor();
  await p.click('[data-kf-aj-ir="pix"]'); assert.equal((await p.locator('[data-kf-aj-sec="pix"] [data-kf-aj-voltar]').innerText()).trim(), 'Ajustes');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('5.6.0: o Início é o quadro de distribuição: o menu da porta responde com ela ainda fechada; Novo com Orçamento e Relatório; a entrada toca uma vez; etiquetas, movimento reduzido, tema escuro e telas pequenas', async () => {
  const comNome = () => { if (sessionStorage.getItem('ja')) return; sessionStorage.setItem('ja', '1'); localStorage.setItem('eletricafacil.formato', '4'); localStorage.setItem('eletricafacil.ajustes', JSON.stringify({ nome: 'Carlos Pereira', fone: '11987654321', hora: 12000 })); };
  const a = await aparelho(amb, { antes: comNome }); const p = a.page;
  // logo que a tela nasce, com a porta ainda fechada, o centro de cada linha do menu já responde por ela
  await p.locator('.qd-menu .qd-ov').first().waitFor({ state: 'attached' });
  const cedo = await p.evaluate(() => { const q = document.querySelector('.qd'); return { entrando: !q.classList.contains('qd-ja'), passado: parseFloat(q.style.getPropertyValue('--qd-ja')),
    alvos: [...q.querySelectorAll('.qd-menu .qd-ov')].filter(b => b.getClientRects().length).map(b => { const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return [b.id, e === b || b.contains(e)]; }) }; });
  assert.deepEqual(cedo, { entrando: true, passado: 0, alvos: [['qd-novo', true], ['qd-docs', true], ['qd-precos', true], ['qd-mais', true]] }, 'o menu responde com a porta fechada');
  await pronto(p);
  // as três etiquetas, no modelo das etiquetas de quadro: perigo na tampa (com o eletricista responsável), a identificação dos
  // circuitos por dentro da tampa (é o menu) e a etiqueta de cada aparelho, com o nome e a corrente
  const tx = sel => p.evaluate(s => document.querySelector(s).textContent.replace(/\s+/g, ' ').trim(), sel);
  assert.equal(await tx('.qd-perigo'), 'PERIGORisco de choque elétrico Eletricista responsável · Carlos Pereira');
  // 5.6.1: a tampa interna só tem o menu; os aparelhos e os barramentos não têm rótulo; os eletrodutos não aparecem
  assert.match(await tx('.qd-lista'), /^Novo\s?Orçamento, relatório ou quadro/);
  assert.equal(await p.evaluate(() => [...document.querySelectorAll('.qd-palco .qd-f:not(.qd-folha):not(.qd-perigo)')].map(e => e.textContent.trim()).join('')), 'C5063A30mADPSC16C16C20C20', 'nenhum rótulo de circuito nos aparelhos nem nos barramentos: só a impressão de fábrica e as marcas dos bornes (5.10.1)');
  assert.equal(await p.evaluate(() => document.querySelectorAll('.qd-parede svg, .qd-rasgo').length), 0, 'sem eletrodutos na parede');
  // 5.6.1: o Início não rola; o botão fecha e abre o quadro; fechado, o menu sai do alcance e a porta também abre
  assert.deepEqual(await p.evaluate(() => [document.documentElement.classList.contains('qd-trava'), getComputedStyle(document.body).overflowY, getComputedStyle(document.querySelector('.qd')).touchAction]), [true, 'hidden', 'none']);
  const tampa = () => p.evaluate(() => { const b = document.querySelector('#qd-tampa'), r = b.getBoundingClientRect(); return [b.getAttribute('aria-label') + '|' + b.textContent.trim(), getComputedStyle(b).opacity === '0', document.querySelector('.qd').classList.contains('qd-tr'), getComputedStyle(document.querySelector('.qd-menu')).display, getComputedStyle(document.querySelector('#qd-porta')).display]; });
  assert.deepEqual(await tampa(), ['Fechar quadro|Fechar quadro', true, false, 'block', 'none']);
  // o valor da regra: não depende de o miolo de CSS estar à vista (ele some quando o 3D fica pronto)
  const alavancas = () => p.locator('.qd-alav').evaluateAll(el => el.map(e => String(e.computedStyleMap().get('transform'))));
  await p.emulateMedia({ reducedMotion: 'reduce' });
  const emServico = await alavancas();
  assert.equal(emServico.length, 6); assert.ok(emServico.every(t => /\b30deg\)$/.test(t)), `os seis aparelhos armados: ${emServico}`);
  await p.evaluate(() => document.querySelector('#qd-tampa').click()); assert.deepEqual(await tampa(), ['Abrir quadro|Abrir quadro', true, true, 'none', 'block']);
  assert.deepEqual(await alavancas(), emServico, 'fechar a tampa não desarma os aparelhos');
  assert.equal(await p.locator('.qd-lista').evaluate(e => getComputedStyle(e).visibility), 'hidden', 'o menu não vaza pela tampa fechada');
  await p.evaluate(() => redesenhar()); assert.deepEqual(await tampa(), ['Abrir quadro|Abrir quadro', true, true, 'none', 'block'], 'redesenhada, a tela continua com o quadro fechado');
  await p.click('#qd-porta'); assert.deepEqual(await tampa(), ['Fechar quadro|Fechar quadro', true, false, 'block', 'none']);
  await p.evaluate(() => document.querySelector('#qd-tampa').click()); await p.evaluate(() => document.querySelector('#qd-tampa').click()); assert.deepEqual(await tampa(), ['Fechar quadro|Fechar quadro', true, false, 'block', 'none']);
  assert.deepEqual(await alavancas(), emServico, 'reabrir a tampa mantém os aparelhos no mesmo estado');
  // 5.11.1: fecha-se e abre-se arrastando para os lados, de qualquer ponto, também de cima do menu; arrastar para cima inclina e volta
  const arrasta = async (x0, y0, x1, y1) => { await p.mouse.move(x0, y0); await p.mouse.down(); await p.mouse.move((x0 + x1) / 2, (y0 + y1) / 2, { steps: 4 }); await p.mouse.move(x1, y1, { steps: 4 }); const meio = await p.evaluate(() => document.querySelector('.qd-dedo').style.transform); await p.mouse.up(); return meio; };
  const hash0 = await p.evaluate(() => location.hash);
  const vq = () => p.evaluate(() => { const q = document.querySelector('.qd'); return [q.classList.contains('qd-vq'), q.classList.contains('qd-tr'), getComputedStyle(document.querySelector('.qd-menu')).display]; });
  await arrasta(120, 500, 300, 505); assert.deepEqual(await vq(), [true, false, 'none'], 'do menu, arrastar para a direita leva a câmera ao quadro inteiro (5.15.1: o dedo segue a porta)');
  // 5.15.0: no quadro inteiro, a caixa e a porta aberta cabem na tela, no meio dela; a porta fica à esquerda da caixa (5.15.1)
  const lados = () => p.evaluate(() => { const u = sel => { let l = 1e9, r = -1e9; document.querySelectorAll(sel).forEach(e => { const b = e.getBoundingClientRect(); if (b.width) { l = Math.min(l, b.left); r = Math.max(r, b.right); } }); return [l, r]; }; return { caixa: u('[data-g="Moldura da caixa"] .qd-f'), porta: u('.qd-abre > .qd-f'), tela: innerWidth }; });
  { const { caixa, porta, tela } = await lados();
    assert.ok(porta[0] >= 4 && caixa[1] <= tela - 4, `o quadro inteiro cabe na tela: ${porta[0]} a ${caixa[1]} de ${tela}`);
    assert.ok(Math.abs(porta[0] - (tela - caixa[1])) <= 10, `e fica no meio: sobram ${porta[0]} à esquerda e ${tela - caixa[1]} à direita`);
    assert.ok(porta[1] <= caixa[0] + 6, 'a porta aberta fica à esquerda da caixa'); }
  // 5.15.1: a porta gira junto com o dedo, da esquerda para a direita, antes de soltar
  { await p.mouse.move(120, 500); await p.mouse.down(); await p.mouse.move(170, 500, { steps: 3 }); await p.mouse.move(220, 501, { steps: 3 });
    const giro = await p.evaluate(() => +(/rotateY\((-?[0-9.]+)deg\)/.exec(document.querySelector('.qd-abre').style.transform) || [])[1]);
    assert.ok(giro > 20 && giro < 160, `no meio do arrasto, a porta está a caminho: ${giro} graus`);
    const { caixa, porta } = await lados(); assert.ok(porta[0] < caixa[0] + 2, 'a porta vem do lado esquerdo da caixa');
    await p.mouse.move(124, 500, { steps: 3 }); await p.waitForTimeout(120); await p.mouse.up();
    assert.deepEqual(await vq(), [true, false, 'none'], 'devolvida ao ponto de partida e solta, a porta fica aberta'); }
  await arrasta(300, 500, 120, 505); assert.deepEqual(await vq(), [false, false, 'block'], 'e para a esquerda volta ao menu');
  await arrasta(120, 500, 300, 505); await arrasta(120, 500, 300, 505); assert.deepEqual(await vq(), [false, true, 'none'], 'do quadro inteiro, mais um arrasto para a direita fecha');
  await arrasta(300, 500, 120, 505); assert.deepEqual(await vq(), [false, false, 'block'], 'fechado, arrastar para a esquerda abre no menu');
  assert.match(await arrasta(200, 600, 204, 480), /rotateX\(1[0-9.]+deg\)/, 'arrastar para cima inclina o quadro');
  assert.deepEqual(await p.evaluate(() => [document.querySelector('.qd-dedo').style.transform, document.querySelector('.qd').classList.contains('qd-tr')]), ['', false], 'ao soltar, a cena volta e o quadro continua aberto');
  assert.equal(await p.evaluate(() => location.hash), hash0, 'o arrasto em cima do menu não abre nenhuma tela');
  await p.waitForTimeout(120);

  await p.emulateMedia({ reducedMotion: 'no-preference' });
  // a cena é enfeite, fora do leitor de tela; o menu é uma navegação com nome, e o Início tem o seu título
  assert.deepEqual(await p.evaluate(() => [document.querySelector('.qd-palco').getAttribute('aria-hidden'), document.querySelector('.qd-menu').getAttribute('aria-label'), document.querySelector('main h1').textContent, document.querySelectorAll('.qd-palco a, .qd-palco button').length]), ['true', 'Menu principal', 'Início', 0]);
  assert.equal(await p.evaluate(() => document.querySelector('#nav').hidden), true, 'o Início não tem a barra de baixo');
  // alvos de toque (Anexo IX, Art. 16, IV): 44 px ou mais, com o Novo recolhido e aberto
  const menor = pg => pg.evaluate(() => Math.min(...[...document.querySelectorAll('.qd-menu .qd-ov')].filter(b => b.getClientRects().length).map(b => { const r = b.getBoundingClientRect(); return Math.min(r.width, r.height); })));
  assert.ok(await menor(p) >= 44, 'alvos do menu');
  // Novo: um toque mostra Orçamento e Relatório na própria linha e pula a entrada; Esc recolhe e devolve o foco
  await p.click('#qd-novo');
  assert.deepEqual(await p.evaluate(() => [document.querySelector('#qd-novo').getAttribute('aria-expanded'), document.querySelector('.qd').classList.contains('qd-ja'), ...['#qd-orc', '#qd-rel', '#qd-qdr'].map(s => document.querySelector(s).getClientRects().length > 0)]), ['true', true, true, true, true]);
  assert.ok(await menor(p) >= 44, 'alvos com o Novo aberto');
  await p.keyboard.press('Escape');
  assert.deepEqual(await p.evaluate(() => [document.querySelector('#qd-novo').getAttribute('aria-expanded'), document.activeElement.id, document.querySelector('#qd-orc').getClientRects().length]), ['false', 'qd-novo', 0]);
  // Orçamento cria o documento (o cliente é pedido ao criar, como manda a lei); fechando a janela, continua-se no Início
  await novoNoInicio(p, 'orc'); await p.locator('#cl-nome').waitFor(); await fecharJanela(p);
  assert.equal(await p.evaluate(() => rota().nome), 'inicio');
  // as linhas do menu levam às telas, que têm a barra de baixo; na volta, o quadro nasce pronto (a entrada toca uma vez) e o Novo, recolhido
  await p.click('#qd-precos'); assert.ok(await esperar(() => p.evaluate(() => rota().nome === 'precos')), 'Preços pelo menu');
  assert.equal(await p.evaluate(() => document.querySelector('#nav').hidden), false, 'nas outras telas, a barra de baixo');
  await p.click('#kf-nav-inicio'); await pronto(p);
  assert.deepEqual(await p.evaluate(() => { const q = document.querySelector('.qd'); return [q.classList.contains('qd-ja'), q.classList.contains('qd-nb'), document.querySelector('#qd-novo').getAttribute('aria-expanded'), document.querySelector('#nav').hidden]; }), [true, false, 'false', true]);
  assert.equal(await semRolagemLateral(p), true, 'sem rolagem lateral');
  // movimento reduzido no aparelho: nada se mexe (o quadro fica aberto e parado)
  const noQuadro = () => p.evaluate(() => document.getAnimations().filter(x => x.effect && x.effect.target && x.effect.target.closest && x.effect.target.closest('.qd')).length);
  assert.equal(await p.evaluate(() => document.getAnimations().filter(x => x.effect && x.effect.target && x.effect.target.closest && x.effect.target.closest('.qd') && x.effect.getComputedTiming().iterations === Infinity).length), 0, 'a cena não tem movimento sem fim: só se move com o dedo (5.9.6)');
  assert.equal(await p.evaluate(() => document.querySelectorAll('.qd-pf, .qd-pn').length), 0, 'sem corrente correndo pelos cabos (5.8.1)');
  // 5.9.6: cada cabo é um objeto; nenhum ocupa o lugar de outro nem atravessa um aparelho, o pente, um trilho ou um barramento
  assert.deepEqual(await p.evaluate((() => {
  const cabos = Quadro.cabos();
  // o cabo como o desenho o faz: com o trecho reto de 4,5 antes de inclinar
  const eixo = c => { let p = c.pts.map(q => q.slice()); const reto = (a, b) => [a[0], a[1] + Math.sign(b[1] - a[1]) * 4.5, a[2]];
    if (p[1][2] !== p[0][2]) p = [p[0], reto(p[0], p[1]), ...p.slice(1)]; const u = p.length - 1; if (p[u][2] !== p[u - 1][2]) p = [...p.slice(0, u), reto(p[u], p[u - 1]), p[u]]; return p; };
  const amostra = c => { const p = eixo(c), o = []; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.ceil(L / 0.5)); for (let k = 0; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n]); } return o; };
  const A = cabos.map(c => ({ ...c, s: amostra(c) })), ruim = [];
  for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
    const lim = (A[i].w + A[j].w) / 2; let m = 1e9, onde = null;
    for (const p of A[i].s) for (const q of A[j].s) { const dx = p[0] - q[0]; if (dx > 12 || dx < -12) continue; const d = Math.hypot(dx, p[1] - q[1], p[2] - q[2]); if (d < m) { m = d; onde = p; } }
    if (m < lim - 0.01) ruim.push(`${A[i].nome}x${A[j].nome} dist=${m.toFixed(1)} precisa=${lim.toFixed(1)} em ${onde.map(v => v.toFixed(0))}`);
  }
  // peças: [nome, x0, x1, y0, y1, z0, z1]
  const P = [['geral', 22.9, 45.1, 38.7, 155.3, -54, 6], ['idr', 46.9, 93.1, 38.7, 155.3, -54, 6], ['dps', 94.9, 117.1, 35.5, 158.5, -54, 6],
    ...[34, 58, 82, 106].map((x, k) => ['disj' + k, x - 11.1, x + 11.1, 186.7, 303.3, -54, 6]), ['pente', 24, 116, 174.5, 185, -22, -10], ['ressalto', 97.5, 102.5, 172.7, 174.5, -22, -10], ['conector', 52.5, 63.5, 175, 184.5, -9.5, -0.5],
    ['trilho1', 14, 126, 84, 110, -64, -54], ['trilho2', 14, 126, 232, 258, -64, -54], ['bep', 4, 72, 356.5, 365.5, -6, 6], ['nbar', 98, 134, 356.5, 365.5, -6, 6]];
  for (const c of A) { const r = c.w / 2, n = c.s.length; c.s.forEach((p, i) => { if (i < 12 || i > n - 13) return; for (const [nome, x0, x1, y0, y1, z0, z1] of P) { const d = Math.hypot(Math.max(x0 - p[0], 0, p[0] - x1), Math.max(y0 - p[1], 0, p[1] - y1), Math.max(z0 - p[2], 0, p[2] - z1)); if (d < r - 0.01) { const t = `${c.nome} dentro de ${nome}`; if (!ruim.includes(t)) ruim.push(t); } }
    if (p[0] - r < -0.01 || p[0] + r > 140.01 || p[2] - r < -64) { const t = `${c.nome} fora da caixa em ${p.map(v => v.toFixed(0))}`; if (!ruim.some(x => x.startsWith(c.nome + ' fora'))) ruim.push(t); } }); }
  return [cabos.length, ruim];
})), [21, []]);
  await p.emulateMedia({ reducedMotion: 'reduce' }); assert.equal(await noQuadro(), 0, 'com movimento reduzido, nada se mexe');
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  // tema escuro do aparelho, no automático: o quadro é redesenhado à meia-luz, e volta
  await p.emulateMedia({ colorScheme: 'dark' }); assert.ok(await esperar(() => p.evaluate(() => !!document.querySelector('.qd.qd-noite'))), 'o quadro no tema escuro');
  await p.emulateMedia({ colorScheme: 'light' }); assert.ok(await esperar(() => p.evaluate(() => !!document.querySelector('.qd') && !document.querySelector('.qd.qd-noite'))), 'o quadro de volta ao claro');
  // sem o nome nos seus dados, a etiqueta de perigo fica só com o aviso (5.8.1)
  await p.evaluate(() => { ajustes.nome = ''; salvarAjustes(); redesenhar(); });
  assert.equal(await tx('.qd-perigo'), 'PERIGORisco de choque elétrico');
  assert.deepEqual(a.erros, []);
  await a.fechar();
  // celular mínimo e celular deitado: os alvos continuam com 44 px; deitado, a tela rola em vez de encolher a letra
  for (const [viewport, rola] of [[{ width: 320, height: 568 }, false], [{ width: 844, height: 390 }, true]]) {
    const b = await aparelho(amb, { viewport, antes: comNome }); await pronto(b.page);
    await b.page.click('#qd-novo');
    assert.ok(await menor(b.page) >= 44, `alvos de 44 px em ${viewport.width} × ${viewport.height}`);
    assert.equal(await b.page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1), rola, `rolagem em ${viewport.width} × ${viewport.height}`);
    assert.equal(await semRolagemLateral(b.page), true, `rolagem lateral em ${viewport.width} × ${viewport.height}`);
    assert.deepEqual(b.erros, []);
    await b.fechar();
  }
});

test('raio: cai sozinho, sem toque na tela; é enfeite (não recebe toque); não cai com janela aberta, desligado ou com movimento reduzido', async () => {
  const a = await aparelho(amb, { antes: () => { window.__raios = 0; document.addEventListener('DOMContentLoaded', () => new MutationObserver(M => M.forEach(m => m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('rz')) window.__raios++; }))).observe(document.body, { childList: true, subtree: true })); } });
  const p = a.page; await pronto(p);
  assert.equal(await p.evaluate(() => window.__raios), 0, 'em teste, o raio só cai quando o teste pede');
  await p.evaluate(() => Raio.comecar({ primeiro: 150, entre: [1500, 1600] }));
  assert.ok(await esperar(() => p.evaluate(() => window.__raios === 1), 1500), 'o primeiro raio cai sozinho, sem nenhum toque');
  assert.deepEqual(await p.evaluate(() => { const c = document.querySelector('#raio-cena'); return [getComputedStyle(c).pointerEvents, document.querySelectorAll('#raio-cena .rz-f').length]; }), ['none', 1], 'não recebe toque; um clarão por raio na tela');
  await p.evaluate(() => Raio.ligar(false)); await p.waitForTimeout(2000);
  assert.equal(await p.evaluate(() => window.__raios), 1, 'desligado nos Ajustes, não cai');
  assert.equal(await p.locator('#raio-cena .rz').count(), 0, 'o raio some em pouco mais de um segundo');
  await p.evaluate(() => { Raio.ligar(true); janelaNovo(); }); await p.waitForTimeout(2000);
  assert.equal(await p.evaluate(() => window.__raios), 1, 'com janela aberta, não cai');
  await fecharJanela(p);
  assert.ok(await esperar(() => p.evaluate(() => window.__raios === 2), 2500), 'fechada a janela, volta a cair sozinho');
  await p.waitForTimeout(1400); await p.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await p.evaluate(() => Raio.cair({ forcar: true })), false, 'com movimento reduzido, não há raio');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('guia: um só, do começo ao fim, sem avisos e sem gravar nada', async () => {
  const a = await aparelho(amb, { antes: () => { window.__avisos = []; const w = console.warn; console.warn = (...x) => { window.__avisos.push(x.map(String).join(' ')); w.apply(console, x); }; } });
  const p = a.page; await pronto(p);
  await p.evaluate(() => { const d = acertaDoc({ tipo: 'orc', cliente: { nome: 'Cliente Real' }, linhas: [{ nome: 'x', un: 'un', q: 1, pu: 100 }] }); d.num = ++ajustes.seq; docs.push(d); ajustes.nome = 'Eu Mesmo'; salvarAjustes(); salvarDocs(); desenhar(); });
  const foto = () => p.evaluate(() => JSON.stringify(['docs', 'ajustes', 'precos', 'cats'].map(k => localStorage.getItem('eletricafacil.' + k))));
  const antes = await foto();
  await p.evaluate(() => ir('/mais', true)); await p.click('.kf-mais [data-kf-ir="guia"]');
  assert.ok(await esperar(() => p.evaluate(() => !!KitFacil.guia.estado())));
  assert.deepEqual(await p.evaluate(() => [semSalvar, docs.length, ajustes.nome]), [true, 0, 'Carlos Pereira'], 'a demonstração começa do zero');
  const fim = Date.now() + 300000; let maior = 0;
  while (Date.now() < fim && await p.evaluate(() => !!KitFacil.guia.estado())) {
    const e = await p.evaluate(() => KitFacil.guia.estado()); if (e) maior = Math.max(maior, e.i);
    await p.evaluate(() => { const s = KitFacil.guia.estado(); if (s && !s.rapido && s.fase === 'conta') document.querySelector('#kf-gu-pula').click(); });
    await p.waitForTimeout(100);
  }
  assert.equal(await p.evaluate(() => !!KitFacil.guia.estado()), false, 'o guia não chegou ao fim');
  assert.equal(maior, await p.evaluate(() => GUIA.length - 1), 'o guia passou por todos os passos');
  assert.deepEqual(await p.evaluate(() => window.__avisos.filter(x => /guia/i.test(x))), [], 'algum passo do guia falhou');
  assert.equal(await foto(), antes, 'o guia gravou alguma coisa');
  assert.deepEqual(await p.evaluate(() => [semSalvar, !!dadosReais, docs.length, docs[0].cliente.nome, ajustes.nome, rota().nome]), [false, false, 1, 'Cliente Real', 'Eu Mesmo', 'inicio']);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('5.11.0: o modelo em 3D do quadro foi gerado do quadro.js e do quadro.css atuais', async () => {
  const { marca } = await import('../ferramentas/quadro3d.mjs');
  const { readFileSync } = await import('node:fs');
  const raiz = new URL('..', import.meta.url).pathname, modelo = JSON.parse(readFileSync(raiz + 'quadro3d/modelo.json', 'utf8'));
  assert.equal(modelo.origem, await marca(raiz), 'quadro.js ou quadro.css mudou: rode node ferramentas/quadro3d.mjs');
  assert.ok(modelo.faces.length > 100 && modelo.tubos.length > 20);
});

/* ---------- 5.13.0: o quadro identificado (circuitos.js) ---------- */
const somarNoQuadro = async (p, k, tipo, o = {}) => {
  await p.click(`#conteudo [data-qsomar="${k}"]`); await p.locator('.kf-dlg [data-qt]').first().waitFor();
  await p.click(`.kf-dlg [data-qt="${tipo}"]`);
  if (o.polos) await p.click(`.kf-dlg [data-qp="${o.polos}"]`);
  if (o.amp) await p.click(`.kf-dlg [data-qa="${o.amp}"]`);
  if (o.cond) await p.click(`.kf-dlg [data-qc="${o.cond}"]`);
  if (o.v) await p.click(`.kf-dlg [data-qv="${o.v}"]`);
  if (o.dr) await p.locator('.kf-dlg #qi-dr').check({ force: true });
  if (o.desc) await p.fill('.kf-dlg #qi-desc', o.desc);
  if (o.n) await p.fill('.kf-dlg #qi-n', String(o.n));
  await p.click('.kf-dlg [data-salvar]');
};
const quadroAqui = p => p.evaluate(() => getQuadro(rota().id));
test('5.13.0: o quadro: nasce pelo Novo, guarda o que há em cada posição sem conferir dimensionamento, não deixa passar dos módulos, move, tira e desfaz; aparece em Documentos; sem rolagem lateral', async () => {
  const a = await aparelho(amb, { antes: PDF_FALSO }); const p = a.page; await pronto(p);
  // pelo menu do Início: Novo, Quadro; o tamanho da caixa e nada mais (o cliente não é pedido)
  await p.click('#qd-novo'); await p.click('#qd-qdr'); await p.locator('.kf-dlg [data-qm="12"]').waitFor();
  assert.equal(await p.locator('.kf-dlg #cl-nome').count(), 0, 'o quadro não pede o cliente para nascer');
  await p.click('.kf-dlg [data-qm="8"]'); await p.click('.kf-dlg [data-qfl="2"]'); await p.click('.kf-dlg [data-salvar]'); await p.locator('#pe-qd').waitFor();
  assert.deepEqual(await p.evaluate(() => { const q = getQuadro(rota().id); return [rota().nome, q.mods, q.fileiras.length, quadroVazio(q), document.querySelector('#pe-qd [data-qprox]').dataset.qprox]; }), ['quadro', 8, 2, true, 'somar']);
  // fileira 1: geral 2P 63 A, DR 2P 63 A 30 mA e um DPS; fileira 2: quatro circuitos iguais de uma vez
  await somarNoQuadro(p, 0, 'geral', { polos: 2, amp: 63, cond: '16', v: '220' });
  await somarNoQuadro(p, 0, 'dr', { amp: 63 });
  await somarNoQuadro(p, 0, 'dps');
  await somarNoQuadro(p, 1, 'circ', { amp: 20, cond: '2,5', v: '127', dr: true, desc: 'Tomadas da cozinha', n: 4 });
  await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  let q = await quadroAqui(p);
  assert.deepEqual(q.fileiras[0].map(i => [i.tipo, i.polos, i.amp]), [['geral', 2, 63], ['dr', 2, 63], ['dps', 1, 0]]);
  assert.deepEqual(q.fileiras[1].map(i => [i.tipo, i.polos, i.amp, i.cond, i.tensao, i.dr, i.desc]), Array(4).fill(['circ', 1, 20, '2,5', '127', true, 'Tomadas da cozinha']));
  assert.deepEqual(await p.evaluate(() => Object.values(qdRotulos(getQuadro(rota().id)))), ['GERAL', 'DR', 'DPS', 'C1', 'C2', 'C3', 'C4']);
  // só identifica: disjuntor de 63 A num condutor de 1,5 mm² entra sem aviso nem recusa (Regras do app, Art. 18)
  await somarNoQuadro(p, 1, 'circ', { amp: 63, cond: '1,5' }); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  q = await quadroAqui(p); assert.deepEqual([q.fileiras[1][4].amp, q.fileiras[1][4].cond], [63, '1,5']);
  // o que não cabe não entra: sobram 3 módulos na fileira 1, e um geral de 4 polos é recusado, com o motivo
  await p.click('#conteudo [data-qsomar="0"]'); await p.click('.kf-dlg [data-qt="geral"]'); await p.click('.kf-dlg [data-qp="4"]'); await p.click('.kf-dlg [data-salvar]');
  assert.match(await p.locator('.kf-toast').innerText(), /Não cabe: sobram 3 módulos/);
  assert.equal((await quadroAqui(p)).fileiras[0].length, 3); await fecharJanela(p);
  // o circuito novo começa igual ao último; mover para a esquerda renumera; tirar tem Desfazer
  await p.click('#conteudo [data-qsomar="1"]'); await p.locator('.kf-dlg [data-qa="63"]').waitFor();
  assert.equal(await p.locator('.kf-dlg [data-qa="63"]').getAttribute('aria-pressed'), 'true', 'o circuito novo repete o último'); await fecharJanela(p);
  const idC5 = (await quadroAqui(p)).fileiras[1][4].id;
  await p.click(`#conteudo [data-qitem="${idC5}"]`); await p.locator('.kf-dlg [data-qmv="-1"]').waitFor(); await p.click('.kf-dlg [data-qmv="-1"]');
  assert.equal(await p.evaluate(id => qdRotulos(getQuadro(rota().id))[id], idC5), 'C4', 'mover para a esquerda renumera os circuitos');
  assert.equal(await p.evaluate(() => document.activeElement && document.activeElement.closest('.kf-dlg') !== null), true, 'o foco fica na janela depois de mover');
  await p.click('.kf-dlg [data-qexcluir]'); assert.equal((await quadroAqui(p)).fileiras[1].length, 4);
  await p.click('.kf-toast .kf-toast-acao'); assert.equal((await quadroAqui(p)).fileiras[1].length, 5);
  // diminuir a caixa abaixo do que está ocupado é recusado; tirar fileira com aparelhos também
  await p.click('#conteudo [data-qj="tamanho"]'); await p.click('.kf-dlg [data-qm="4"]'); assert.equal((await quadroAqui(p)).mods, 8);
  await p.click('.kf-dlg [data-qfl="1"]'); assert.equal((await quadroAqui(p)).fileiras.length, 2);
  await p.click('.kf-dlg [data-qm="12"]'); assert.equal((await quadroAqui(p)).mods, 12); await fecharJanela(p);
  // nome do quadro, cliente e endereço
  await p.click('#conteudo [data-qj="local"]'); await p.fill('#ql-nome', 'Quadro da edícula'); await p.fill('#ql-cli', 'Mariana Souza'); await p.fill('#ql-end', 'Rua das Acácias, 120'); await p.click('.kf-dlg [data-salvar]');
  await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.match(await p.locator('.barra-sub').innerText(), /Quadro da edícula/);
  for (const vp of [{ width: 320, height: 568 }, { width: 1440, height: 900 }]) { await p.setViewportSize(vp); assert.equal(await semRolagemLateral(p), true, `rolagem lateral no quadro (${vp.width})`); }
  await p.setViewportSize({ width: 390, height: 844 });
  // em Documentos: o grupo Quadros, o filtro e a busca; guardado no aparelho
  await p.click('.barra-app [data-voltar]'); await p.evaluate(() => ir('/docs', true));
  assert.match(await p.locator('#dc-lista').innerText(), /Quadros\s*· 1[\s\S]*5 circuitos[\s\S]*Mariana Souza[\s\S]*Quadro da edícula/);
  await p.click('#conteudo [data-filtro="orc"]'); assert.equal(await p.locator('#conteudo [data-abrir-q]').count(), 0);
  await p.click('#conteudo [data-filtro="qdr"]'); assert.equal(await p.locator('#conteudo [data-abrir-q]').count(), 1);
  await p.fill('#dc-q', 'edicula'); assert.equal(await p.locator('#conteudo [data-abrir-q]').count(), 1);
  await p.fill('#dc-q', 'nada disso'); assert.equal(await p.locator('#conteudo [data-abrir-q]').count(), 0); await p.fill('#dc-q', '');
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('eletricafacil.quadros')).length), 1);
  // quadro novo em que nada foi posto some ao sair dele
  await p.evaluate(() => irPara('novo')); await p.click('.kf-dlg [data-novo-tipo="qdr"]'); await p.click('.kf-dlg [data-salvar]'); await p.locator('#pe-qd').waitFor();
  assert.equal(await p.evaluate(() => quadros.length), 2); await p.evaluate(() => ir('/docs', true)); assert.equal(await p.evaluate(() => quadros.length), 1);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('5.13.0: a folha do quadro em PDF: etiquetas por fileira, Advertência com o texto da NBR 5410 (6.5.4.10), Perigo e tabela de circuitos; nasce de um orçamento com o cliente e o endereço; cópia de segurança e sincronização', async () => {
  const gh = githubFalso();
  const a = await aparelho(amb, { antes: PDF_FALSO, github: gh }); const p = a.page; await pronto(p);
  // do orçamento: Mais opções, Identificar o quadro; o cliente e o endereço vêm do documento
  await novoPelaBarra(p, 'orc');
  const idDoc = (await aqui(p)).id;
  await p.click('#pe-doc [data-menu]'); await p.click('.kf-dlg [data-m="quadro"]'); await p.locator('.kf-dlg [data-qm="12"]').waitFor(); await p.click('.kf-dlg [data-salvar]'); await p.locator('#pe-qd').waitFor();
  let q = await quadroAqui(p);
  assert.deepEqual([q.cliente.nome, q.cliente.end, q.doc, q.mods], ['Mariana Souza', 'Rua das Acácias, 120', idDoc, 12]);
  // de novo pelo orçamento: abre o mesmo quadro, sem criar outro
  await p.evaluate(id => ir('/d/' + id), idDoc); await p.click('#pe-doc [data-menu]');
  assert.match(await p.locator('.kf-dlg [data-m="quadro"]').innerText(), /Abrir o quadro/); await p.click('.kf-dlg [data-m="quadro"]'); await p.locator('#pe-qd').waitFor();
  assert.deepEqual(await p.evaluate(() => [quadros.length, rota().id === quadros[0].id]), [1, true]);
  await somarNoQuadro(p, 0, 'reserva'); await somarNoQuadro(p, 0, 'dps', { n: 3 }); await somarNoQuadro(p, 0, 'geral', { polos: 3, amp: 50 }); await somarNoQuadro(p, 0, 'dr', { polos: 4, amp: 63 });
  await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  await p.click('#conteudo [data-qfila]'); await somarNoQuadro(p, 1, 'circ', { amp: 20, cond: '2,5', v: '220', dr: true, desc: 'Chuveiro da suíte' }); await somarNoQuadro(p, 1, 'circ', { n: 2 });
  await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  // o pé gera a folha; as quatro opções; cada parte sai com o seu conteúdo
  await p.click('#pe-qd [data-qprox="pdf"]'); assert.deepEqual(await p.locator('.kf-dlg [data-qpdf]').evaluateAll(B => B.map(b => b.dataset.qpdf)), ['tudo', 'etq', 'tampa', 'tab']); await fecharJanela(p);
  const r = await p.evaluate(async () => {
    const q = getQuadro(rota().id), o = {}, tx = () => window.__pdf.t.join('\n');
    await montarQuadroPDF(q); o.tudo = tx(); o.pgs = window.__pdf.pg;
    await montarQuadroPDF(q, ['etq']); o.etq = tx(); await montarQuadroPDF(q, ['tampa']); o.tampa = tx(); await montarQuadroPDF(q, ['tab']); o.tab = tx();
    o.linhas = qdLinhasTabela(q).map(l => [l.rot, l.desc, l.disj || '', l.cond || '', l.tensao || '', l.dr || ''].join('|'));
    return o;
  });
  assert.equal(r.pgs, 3, 'etiquetas, tampa e tabela: três páginas');
  const um = s => s.replace(/\s+/g, ' ');
  for (const t of ['Fileira 1 · 216 × 15 mm', 'Fileira 2 · 216 × 15 mm', 'Imprima em tamanho real (100%)', 'RESERVA', 'DPS', 'GERAL', '50 A', 'DR', '63 A', 'C1', 'C3', '20 A']) assert.ok(r.etq.includes(t), `as etiquetas sem "${t}"`);
  assert.ok(!/ADVERTÊNCIA|Circuito/.test(r.etq), 'as etiquetas saem sozinhas');
  // o texto da Advertência é o da norma, palavra por palavra (ABNT NBR 5410:2004, 6.5.4.10)
  for (const t of ['ADVERTÊNCIA', 'item 6.5.4.10', '1. Quando um disjuntor ou fusível atua, desligando algum circuito ou a instalação inteira, a causa pode ser uma sobrecarga ou um curto-circuito. Desligamentos frequentes são sinal de sobrecarga. Por isso, NUNCA troque seus disjuntores ou fusíveis por outros de maior corrente (maior amperagem) simplesmente. Como regra, a troca de um disjuntor ou fusível por outro de maior corrente requer, antes, a troca dos fios e cabos elétricos, por outros de maior seção (bitola).',
    '2. Da mesma forma, NUNCA desative ou remova a chave automática de proteção contra choques elétricos (dispositivo DR), mesmo em caso de desligamentos sem causa aparente.', 'A DESATIVAÇÃO OU REMOÇÃO DA CHAVE SIGNIFICA A ELIMINAÇÃO DE MEDIDA PROTETORA CONTRA CHOQUES ELÉTRICOS E RISCO DE VIDA PARA OS USUÁRIOS DA INSTALAÇÃO.',
    'PERIGO', 'Risco de choque elétrico', 'Apenas pessoas qualificadas podem abrir o quadro energizado.', 'Eletricista responsável · ', 'Carlos Pereira', '(11) 98765-4321', '176 × 91 mm', '141 × 63,5 mm']) assert.ok(um(r.tampa).includes(t), `a tampa sem "${t.slice(0, 60)}"`);
  for (const t of ['Identificação dos circuitos · fixar na parte interna da tampa', 'Mariana Souza · Rua das Acácias, 120', 'Circuito', 'Descrição', 'Disjuntor', 'Condutor', 'Tensão', 'FILEIRA 2', 'Chuveiro da suíte', '2,5 mm²', '220 V', 'Sim', 'Manter esta tabela atualizada a cada alteração no quadro. Eletricista responsável: Carlos Pereira · (11) 98765-4321.']) assert.ok(um(r.tab).includes(t), `a tabela sem "${t}"`);
  // a tabela: reservas vizinhas numa linha só, e o que sobra no fim da fileira conta como reserva
  assert.deepEqual(r.linhas, ['RESERVA|Reserva · 1 módulo||||', 'DPS|Dispositivo de proteção contra surtos|1P|||', 'DPS|Dispositivo de proteção contra surtos|1P|||', 'DPS|Dispositivo de proteção contra surtos|1P|||', 'GERAL|Disjuntor geral|3P 50 A|||', 'DR|DR 30 mA|4P 63 A|||', 'RESERVA|Reserva · 1 módulo||||',
    'C1|Chuveiro da suíte|1P 20 A|2,5 mm²|220 V|Sim', 'C2||1P 20 A|2,5 mm²|220 V|Sim', 'C3||1P 20 A|2,5 mm²|220 V|Sim', 'RESERVA|Reserva · 9 módulos||||']);
  // sem o nome e o WhatsApp, a folha pede os seus dados antes (saem na tampa)
  await p.evaluate(() => { ajustes.nome = ''; salvarAjustes(); }); await p.click('#pe-qd [data-qprox="pdf"]'); await p.locator('.kf-dlg #el-nome').waitFor(); await fecharJanela(p);
  await p.evaluate(() => { ajustes.nome = 'Carlos Pereira'; salvarAjustes(); });
  // duplicar: um quadro igual, sem o cliente e sem a ligação com o orçamento
  await p.click('#pe-qd [data-menu]'); await p.click('.kf-dlg [data-m="copia"]');
  assert.ok(await esperar(() => p.evaluate(() => quadros.length === 2 && rota().id === quadros[0].id)));
  assert.deepEqual(await p.evaluate(() => { const q = quadros[0]; return [q.cliente.nome, q.doc, qdItens(q).length, qdItens(q)[0].id !== qdItens(quadros[1])[0].id]; }), ['', '', 9, true]);
  // sincronização: os quadros vão e voltam; o excluído num aparelho sai do outro
  assert.equal(await p.evaluate(t => SY.conectar(t), TOKEN_TESTE), true);
  assert.ok(await esperar(() => p.evaluate(() => SY.ligada() && sinc.lastSync > 0)), 'não sincronizou');
  const B = await aparelho(amb, { github: gh }); await pronto(B.page);
  assert.equal(await B.page.evaluate(t => SY.conectar(t), TOKEN_TESTE), true);
  assert.ok(await esperar(() => B.page.evaluate(() => quadros.length === 2)), 'o outro aparelho não recebeu os quadros');
  assert.deepEqual(await B.page.evaluate(() => quadros.map(q => q.cliente.nome).sort()), ['', 'Mariana Souza']);
  await B.page.evaluate(() => { const q = quadros.find(x => x.cliente.nome); q.fileiras[1][0].desc = 'Chuveiro do banheiro social'; tocarQuadro(q); quadros = quadros.filter(x => x === q); salvarQuadros(); return SY.agora({ quiet: true }); });
  await p.evaluate(() => SY.agora({ quiet: true }));
  assert.deepEqual(await p.evaluate(() => quadros.map(q => [q.cliente.nome, q.fileiras[1][0].desc])), [['Mariana Souza', 'Chuveiro do banheiro social']]);
  // cópia de segurança: os quadros vão no arquivo; dado torto não trava
  assert.deepEqual(await p.evaluate(() => { const e = KitFacil.copia.envelope({ ajustes, cats, precos, docs, quadros }, 4); return [e.dados.quadros.length, acertaQuadro({ mods: 'x', fileiras: [[{ tipo: 'nada', polos: 99 }, null, { tipo: 'geral', polos: 4 }, { tipo: 'geral', polos: 4 }, { tipo: 'geral', polos: 4 }, { tipo: 'geral', polos: 4 }]] }).fileiras[0].map(i => i.tipo + i.polos)]; }), [1, ['circ4', 'circ1', 'geral4']]);
  assert.deepEqual(a.erros, []); assert.deepEqual(B.erros, []);
  await a.fechar(); await B.fechar();
});

test('5.14.0: o quadro: descrições numa tela só, rótulo escolhido, mudar de fileira, reserva com largura, medidas da etiqueta, régua na folha e o atalho do ícone', async () => {
  const a = await aparelho(amb, { antes: PDF_FALSO, caminho: '?novo=quadro' }); const p = a.page; await pronto(p);
  // o atalho "Novo quadro" do ícone abre a janela do tamanho
  await p.locator('.kf-dlg [data-qm="12"]').waitFor(); await p.click('.kf-dlg [data-qfl="2"]'); await p.click('.kf-dlg [data-salvar]'); await p.locator('#pe-qd').waitFor();
  await p.evaluate(() => { ajustes.nome = 'Carlos Pereira'; ajustes.fone = '11987654321'; salvarAjustes(); });
  // a reserva tem largura: uma linha só, de 3 módulos
  await somarNoQuadro(p, 0, 'reserva', { n: 3 }); await somarNoQuadro(p, 0, 'circ', { amp: 16, n: 3 }); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  let q = await quadroAqui(p);
  assert.deepEqual(q.fileiras[0].map(i => [i.tipo, i.polos]), [['reserva', 3], ['circ', 1], ['circ', 1], ['circ', 1]]);
  assert.equal(await p.locator('#conteudo .qi-faixa').first().locator('.qi-reserva').count(), 3, 'na faixa, a reserva aparece módulo a módulo');
  // descrições numa tela só: Enter passa para o seguinte e, no último, salva
  await p.click('#conteudo [data-qj="descr"]'); await p.locator('#qd-d0').waitFor();
  await p.fill('#qd-d0', 'Tomadas da cozinha'); await p.press('#qd-d0', 'Enter'); assert.equal(await p.evaluate(() => document.activeElement.id), 'qd-d1');
  await p.fill('#qd-d1', 'Chuveiro'); await p.fill('#qd-d2', 'Iluminação'); await p.press('#qd-d2', 'Enter'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  q = await quadroAqui(p); assert.deepEqual(q.fileiras[0].slice(1).map(i => i.desc), ['Tomadas da cozinha', 'Chuveiro', 'Iluminação']);
  assert.match(await p.locator('#conteudo [data-qj="descr"]').innerText(), /3 de 3 com descrição/);
  // rótulo escolhido: o segundo circuito vira CH; os outros continuam C1 e C3
  await p.click(`#conteudo [data-qitem="${q.fileiras[0][2].id}"]`); await p.fill('.kf-dlg #qi-rot', 'ch'); await p.click('.kf-dlg [data-salvar]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  assert.deepEqual(await p.evaluate(() => Object.values(qdRotulos(getQuadro(rota().id)))), ['RESERVA', 'C1', 'CH', 'C3']);
  // mudar de fileira: vai para o fim da outra; sem espaço, é recusado com o motivo
  await p.click(`#conteudo [data-qitem="${q.fileiras[0][2].id}"]`); await p.click('.kf-dlg [data-qfm="1"]'); await p.locator('.kf-dlg').waitFor({ state: 'detached' });
  q = await quadroAqui(p); assert.deepEqual([q.fileiras[0].length, q.fileiras[1].map(i => i.rot)], [3, ['ch']]);
  assert.match(await p.locator('.kf-toast').innerText(), /CH foi para o fim da fileira 2/);
  await p.evaluate(() => { const q = getQuadro(rota().id); q.fileiras[1].push(acertaItemQd({ tipo: 'reserva', polos: 11 })); tocarQuadro(q); redesenhar(); });
  await p.click(`#conteudo [data-qitem="${q.fileiras[0][1].id}"]`); await p.click('.kf-dlg [data-qfm="1"]');
  assert.match(await p.locator('.kf-toast').innerText(), /Não cabe na fileira 2/); await fecharJanela(p);
  // medidas da etiqueta: 17,5 mm por módulo e 12 mm de altura valem na folha; a régua de 100 mm confere a impressão
  await p.click('#pe-qd [data-qprox="pdf"]'); await p.click('.kf-dlg [data-qmm="17.5"]'); await p.click('.kf-dlg [data-qalt="12"]');
  assert.deepEqual(await p.evaluate(() => { const q = getQuadro(rota().id); return [q.mm, q.alt, document.querySelector('.kf-dlg [data-qmm="17.5"]').getAttribute('aria-pressed')]; }), [17.5, 12, 'true']); await fecharJanela(p);
  const etq = await p.evaluate(async () => { await montarQuadroPDF(getQuadro(rota().id), ['etq']); return window.__pdf.t.join('\n'); });
  for (const t of ['Fileira 1 · 210 × 12 mm', 'Cada módulo tem 17,5 mm; a tira, 12 mm de altura.', 'esta linha tem 100 mm', 'CH']) assert.ok(etq.includes(t), `as etiquetas sem "${t}"`);
  assert.equal(etq.split('\n').filter(l => l === 'RESERVA').length, 3 + 7 + 11, 'cada módulo de reserva tem a sua etiqueta');
  // o guia tem o passo do quadro
  assert.ok(await p.evaluate(() => GUIA.some(g => /quadro/i.test(g.t))));
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

/* ---------- 5.16.0: auditoria G-1 a G-11 ---------- */
test('5.16.0: janela que leva a outra troca num movimento só; rótulos do quadro sem repetição; filtro de Documentos inteiro em 320 px; PDF e QR code guardados na instalação', async () => {
  const a = await aparelho(amb, { viewport: { width: 320, height: 640 } }); const p = a.page; await pronto(p);
  // G-1: das Condições para o Pagamento, nenhuma cópia da janela velha descendo enquanto a nova sobe
  await p.evaluate(() => criarExemplo()); await p.locator('#pe-doc').waitFor(); await p.click('#conteudo [data-cond]'); await p.locator('.kf-dlg [data-j="pag"]').waitFor(); await p.waitForTimeout(700);
  await p.evaluate(() => { window.__fant = 0; window.__on = true; const f = () => { if (document.querySelector('#kf-saidas .kf-dlg-x')) __fant++; if (__on) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await p.click('.kf-dlg [data-j="pag"]'); await p.waitForTimeout(800);
  assert.equal(await p.evaluate(() => { __on = false; return __fant; }), 0, 'a janela velha não desce enquanto a nova sobe');
  assert.equal(await p.locator('.kf-dlg').count(), 1);
  await p.evaluate(() => KitFacil.dialogo.fechar(true));
  // G-11: rótulo escolhido não se repete com a numeração do app, e escolher um rótulo que já existe é recusado
  const R = await p.evaluate(() => { const q = acertaQuadro({ mods: 12, fileiras: [[{ tipo: 'circ', rot: 'C2' }, { tipo: 'circ' }, { tipo: 'circ' }, { tipo: 'outro', rot: 'c4' }, { tipo: 'circ' }]] }); const r = qdRotulos(q); return q.fileiras[0].map(i => r[i.id]); });
  assert.deepEqual(R, ['C2', 'C3', 'C5', 'C4', 'C6']);
  // 5.17.0: dois DR viram DR1 e DR2 (na tampa, "DR" duas vezes não diz qual desligar); DPS (um por fase), outros e reservas, não
  const R2 = await p.evaluate(() => { const q = acertaQuadro({ mods: 18, fileiras: [[{ tipo: 'geral' }, { tipo: 'dr' }, { tipo: 'circ' }, { tipo: 'dr' }, { tipo: 'outro' }, { tipo: 'outro' }, { tipo: 'outro', rot: 'dr1' }, { tipo: 'reserva' }, { tipo: 'reserva' }, { tipo: 'dps' }, { tipo: 'dps' }]] }); const r = qdRotulos(q); return q.fileiras[0].map(i => r[i.id]); });
  assert.deepEqual(R2, ['GERAL', 'DR2', 'C1', 'DR3', 'OUTRO', 'OUTRO', 'DR1', 'RESERVA', 'RESERVA', 'DPS', 'DPS']);
  await p.evaluate(() => { quadros.unshift(acertaQuadro({ id: 'qrot', mods: 12, fileiras: [[{ tipo: 'circ', desc: 'Iluminação' }, { tipo: 'circ' }]] })); ir('/q/qrot', true); });
  await p.locator('#pe-qd').waitFor();
  const id2 = await p.evaluate(() => getQuadro('qrot').fileiras[0][1].id);
  await p.click(`#conteudo [data-qitem="${id2}"]`); await p.locator('.kf-dlg #qi-rot').waitFor();
  assert.equal(await p.getAttribute('.kf-dlg #qi-rot', 'placeholder'), 'C2');
  await p.fill('.kf-dlg #qi-rot', 'c1'); await p.click('.kf-dlg [data-salvar]');
  assert.match(await p.locator('.kf-toast').innerText(), /C1 já está no quadro: Iluminação/);
  assert.equal(await p.getAttribute('.kf-dlg #qi-rot', 'aria-invalid'), 'true');
  assert.equal(await p.evaluate(() => getQuadro('qrot').fileiras[0][1].rot), '', 'o rótulo repetido não foi guardado');
  await p.evaluate(() => KitFacil.dialogo.fechar(true));
  // G-2: o filtro de Documentos não passa da coluna em 320 px
  await p.evaluate(() => ir('/docs', true)); await p.waitForTimeout(200);
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.busca + .kf-seg button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent)), []);
  // G-8: as bibliotecas do PDF e do QR code entram no service worker na instalação
  const sw = await readFile(RAIZ + '/sw.js', 'utf8'), kit = await readFile(RAIZ + '/comum/kit-facil.js', 'utf8'), docjs = await readFile(RAIZ + '/documento.js', 'utf8');
  const libs = [docjs.match(/https:\/\/cdnjs[^'"]+jspdf[^'"]+/)[0], kit.match(/QR_LIB = '([^']+)'/)[1]];
  for (const u of libs) assert.ok(sw.includes(u), `o service worker guarda ${u}`);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('5.17.0: o voltar do aparelho com uma janela aberta fecha só a janela; o segundo voltar sai da tela; quantidade com 44 px em 320 px', async () => {
  const a = await aparelho(amb, { viewport: { width: 320, height: 640 } }); const p = a.page; await pronto(p);
  await p.evaluate(() => criarExemplo()); await p.locator('#pe-doc').waitFor(); const rota1 = await p.evaluate(() => location.hash);
  await p.click('#conteudo [data-cond]'); await p.locator('.kf-dlg').waitFor(); await p.waitForTimeout(600);
  await p.goBack(); await p.waitForTimeout(1000);
  assert.equal(await p.locator('.kf-dlg').count(), 0, 'o voltar fecha a janela');
  assert.equal(await p.evaluate(() => location.hash), rota1, 'e fica na mesma tela');
  await p.goBack(); await p.waitForTimeout(1000);
  assert.notEqual(await p.evaluate(() => location.hash), rota1, 'sem janela, o voltar sai da tela');
  const q = await p.evaluate(() => { const c = document.createElement('div'); c.className = 'kf-quantidade'; c.innerHTML = '<button>−</button><input><button>+</button>'; document.body.append(c); const r = [...c.querySelectorAll('button')].map(b => Math.round(b.getBoundingClientRect().width)); c.remove(); return r; });
  q.forEach(w => assert.ok(w >= 44, `botão da quantidade com ${w} px`));
  assert.deepEqual(a.erros, []);
  await a.fechar();
});
