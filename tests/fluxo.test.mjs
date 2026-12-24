/* App de orçamento · o caminho inteiro: orçamento, relatório, recebimento, recibo e PDF. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { preparar } from '../comum/testes/ambiente.mjs';
import { abrir, ir } from './apoio.mjs';
let amb; before(async () => { amb = await preparar(); }); after(async () => { await amb?.encerrar(); });
const br = s => s.replace(/\u00a0/g, ' ');
const cli = (p, act, v = '') => p.locator(`[data-act="${act}"]${v ? `[data-v="${v}"]` : ''}:visible`).first().click();
async function baixar(p, fn) { const [d] = await Promise.all([p.waitForEvent('download'), fn()]); const f = await d.path(); assert.equal((await readFile(f)).subarray(0, 5).toString(), '%PDF-'); return d.suggestedFilename(); }

const linha = (p, k) => p.locator(`[data-act="abrir"][data-v="${k}"]`).first().click();
const texto = async (p, s) => br(await p.locator(s).innerText());

test('do zero, fora de ordem: serviço antes do cliente, hora, envio, aprovação, entrada, resto e recibos', async () => {
  const a = await abrir(amb), p = a.page; await a.ctx.route('https://wa.me/**', r => r.fulfill({ body: 'ok' }));
  await cli(p, 'comecar', 'orc'); assert.ok(await p.locator('[data-v="pagamento"]').isVisible() && await p.locator('[data-v="cliente"]').isVisible()); // tudo à vista desde o começo
  await cli(p, 'novo-item', 'serv'); await p.fill('#p-item', 'Pintar a sala'); await cli(p, 'minha-hora');
  await p.fill('#h-g', '400000'); await p.fill('#h-c', '80000'); assert.match(await texto(p, '.hora-r'), /R\$ 48,00/); await p.click('#h-u'); await p.locator('.kf-dlg [type=submit]').click();
  await cli(p, 'minutos', '480'); await cli(p, 'cont', '1'); assert.match(await texto(p, '#p-total'), /R\$ 432,00/);
  for (const [t, m] of [['1,5', 90], ['1h30', 90], ['0:45', 45], ['45 min', 45], ['9', 540]]) { await p.fill('#p-min', t); assert.equal(await p.evaluate(() => itemAberto().min), m, t); }
  await cli(p, 'novo-item', 'mat'); await p.fill('#p-item', 'Tinta'); await p.fill('#p-preco', '20000'); assert.match(await texto(p, '#p-total'), /R\$ 632,00/);
  assert.match(await texto(p, '[data-res="quando"]'), /2 para fazer/); // 9 h de serviço: dois dias
  await linha(p, 'pagamento'); await cli(p, 'pag', 'metade'); await linha(p, 'desconto'); await p.fill('#p-desc', '3200'); assert.match(await texto(p, '#p-total'), /R\$ 600,00/);
  await cli(p, 'enviar'); assert.equal(await p.evaluate(() => [ed.aberto, document.activeElement.id].join()), 'cliente,p-nome'); // aponta o que falta
  await p.fill('#p-nome', 'Renata Lima'); await p.fill('#p-fone', '123'); await cli(p, 'enviar'); assert.equal(await p.evaluate(() => document.activeElement.id), 'p-fone'); await p.fill('#p-fone', '61 98888-7777');
  await cli(p, 'enviar'); await p.fill('#e-n', 'Alves Reformas'); await p.fill('#e-p', 'pix@exemplo.org'); await p.locator('.kf-dlg [type=submit]').click(); await p.waitForTimeout(200);
  await cli(p, 'previa'); assert.match(await texto(p, '.previa .folha'), /Renata Lima[\s\S]*R\$ 600,00[\s\S]*Entrada de R\$ 300,00/); await p.evaluate(() => fecharJanela(true));
  assert.match(await baixar(p, () => p.locator('[data-act="pdf"]').click()), /^orcamento-0001-renata-lima\.pdf$/);
  await p.waitForSelector('.situ.e-enviado'); await cli(p, 'aprovar'); await p.waitForSelector('.situ.e-cobrar'); assert.match(await texto(p, '.situ'), /a entrada: R\$ 300,00/);
  await cli(p, 'receber'); assert.equal(br(await p.inputValue('#r-v')), 'R$ 300,00'); await p.locator('.kf-dlg [type=submit]').click(); await p.waitForSelector('.rec');
  assert.match(await baixar(p, () => p.locator('[data-act="recibo"]').click()), /^recibo-0001-1-renata-lima\.pdf$/);
  await cli(p, 'receber'); await p.fill('#r-v', '99900'); await p.locator('.kf-dlg [type=submit]').click(); assert.ok(await p.locator('.kf-dlg').isVisible()); // mais do que falta não entra
  await p.fill('#r-v', '30000'); await p.locator('.kf-dlg [data-m="Dinheiro"]').click(); await p.locator('.kf-dlg [type=submit]').click(); await p.waitForSelector('.situ.e-recebido');
  assert.match(await p.evaluate(() => mensagemRecibo(DB.docs[0], DB.docs[0].pagos[1])).then(br), /R\$ 300,00 \(Dinheiro\)[\s\S]*total de R\$ 600,00 está quitado[\s\S]*0001-2/);
  // relatório com cliente e serviço salvos: poucos toques, e o WhatsApp abre com o número e o total
  await p.locator('[data-act="fechar-doc"]').click(); await ir(p, 'inicio'); await cli(p, 'comecar', 'rel'); await linha(p, 'cliente'); await cli(p, 'usar-cliente'); await cli(p, 'somar'); assert.match(await texto(p, '#p-total'), /R\$ 432,00/);
  const [w] = await Promise.all([a.ctx.waitForEvent('page'), cli(p, 'enviar')]); await w.waitForURL(/wa\.me/); const u = br(decodeURIComponent(w.url())); assert.match(u, /wa\.me\/5561988887777/); assert.match(u, /Total: R\$ 432,00/); await w.close();
  await p.waitForSelector('.situ.e-cobrar'); assert.deepEqual(a.erros, []); await a.fechar();
});
test('grava enquanto digita, recarrega na mesma folha, voltar guarda e folha em branco some', async () => {
  const a = await abrir(amb, { exemplo: true }), p = a.page;
  await cli(p, 'comecar', 'orc'); await cli(p, 'novo-item', 'serv'); await p.fill('#p-item', 'Montar armário'); await cli(p, 'modo', 'fixo'); await p.fill('#p-preco', '15000'); await p.fill('#p-q', '3'); assert.match(await texto(p, '#p-total'), /R\$ 450,00/);
  await p.reload(); await p.waitForSelector('.ed'); assert.equal(await p.inputValue('#p-item'), 'Montar armário'); await linha(p, 'cliente'); await p.fill('#p-nome', 'Ana');
  await p.goBack(); await p.waitForSelector('.comecos'); assert.match(await p.locator('.cont-l').innerText(), /Ana/); assert.deepEqual(await p.evaluate(() => [DB.servicos.some(s => s.nome === 'Montar armário'), DB.clientes.some(c => c.nome === 'Ana')]), [true, true]);
  const n = await p.evaluate(() => DB.docs.length); await cli(p, 'comecar', 'orc'); await cli(p, 'novo-item', 'mat'); await cli(p, 'sair-editor'); assert.equal(await p.evaluate(() => DB.docs.length), n);
  await p.locator('.linha', { hasText: 'Ana' }).click(); await p.waitForSelector('.ed'); await p.locator('[data-act="abrir"][data-v^="item:"]').click(); await cli(p, 'item-tirar'); await p.waitForFunction(() => !document.querySelector('[data-v^="item:"]')); await p.locator('.kf-toast button', { hasText: 'Desfazer' }).click(); await p.waitForSelector('[data-v^="item:"]');
  await cli(p, 'excluir-doc'); await p.locator('.kf-dlg button', { hasText: 'Excluir documento' }).click(); await p.waitForSelector('.comecos'); assert.equal(await p.evaluate(() => DB.docs.length), n - 1);
  assert.deepEqual(a.erros, []); await a.fechar();
});
test('documento aprovado pede acordo antes de mudar, e outro nome não apaga o cliente que já existia', async () => {
  const a = await abrir(amb, { exemplo: true }), p = a.page;
  await p.evaluate(() => { const d = DB.docs[2]; d.etapa = 'aprovado'; salvar(); abrirDoc(d.id); }); await cli(p, 'editar'); assert.match(await p.locator('.kf-dlg').innerText(), /já recebeu/);
  await p.locator('.kf-dlg button', { hasText: 'Mudar o documento' }).click(); await p.waitForSelector('.ed');
  await linha(p, 'cliente'); await p.fill('#p-nome', 'Outra Pessoa'); await p.press('#p-nome', 'Enter'); assert.equal(await p.inputValue('#p-fone'), ''); await linha(p, 'cliente');
  assert.deepEqual(await p.evaluate(() => [DB.clientes.find(c => c.nome === 'Edifício Ipê').fone, DB.clientes.find(c => c.nome === 'Outra Pessoa').fone]), ['6133330000', '']);
  assert.deepEqual(a.erros, []); await a.fechar();
});
test('computador e tablet: itens, condições e envio na mesma tela, e o total muda enquanto se digita', async () => {
  for (const [w, h] of [[1440, 900], [820, 1180]]) {
    const a = await abrir(amb, { exemplo: true, w, h }), p = a.page; await p.evaluate(() => abrirEditor(DB.docs[0]));
    for (const s of ['[data-v="cliente"]', '[data-v^="item:"]', '[data-v="obs"]', '[data-act="enviar"]']) { const b = await p.locator(s).last().boundingBox(); assert.ok(b.y >= 0 && b.y + b.height <= h, `${s} em ${w}`); }
    assert.deepEqual(a.erros, []); await a.fechar();
  }
});
test('os dados do app antigo não são tocados, nem ao restaurar de fábrica, e a página deles abre', async () => {
  const velho = JSON.stringify([{ id: '1', num: 7, tipo: 'orc', etapa: 'enviado', cliente: { nome: 'Cliente Antigo' }, linhas: [{ nome: 'Tomada', q: 2, pu: 5000 }] }]);
  const a = await abrir(amb, { exemplo: true, antes: `if(!localStorage.getItem('eletricafacil.docs'))localStorage.setItem('eletricafacil.docs',${JSON.stringify(velho)})` }), p = a.page;
  await ir(p, 'mais'); await cli(p, 'antigos'); await p.waitForSelector('#lista li'); assert.match(br(await p.locator('#lista').innerText()), /Cliente Antigo[\s\S]*R\$ 100,00/);
  await p.goBack(); await p.waitForSelector('#view'); await p.evaluate(() => { const b = document.createElement('button'); b.dataset.kf = 'restaurar-fabrica'; document.body.append(b); b.click(); }); await p.locator('.kf-dlg button', { hasText: 'Apagar e recomeçar' }).click(); await p.waitForTimeout(500);
  assert.deepEqual(await p.evaluate(() => [localStorage.getItem('eletricafacil.docs').length, localStorage.getItem('orcamentofacil.dados')]), [velho.length, null]); await a.fechar();
});
test('conexão lenta: o último arquivo demora e nada quebra', async () => {
  const a = await abrir(amb, { antes: 'window.KF_TESTE_ABERTURA=true' }), p = a.page; await a.ctx.route('**/casca.js*', async r => { await new Promise(s => setTimeout(s, 2500)); await r.continue(); });
  await p.reload(); await p.waitForSelector('.comecos'); assert.deepEqual(a.erros, []); await a.fechar();
});
