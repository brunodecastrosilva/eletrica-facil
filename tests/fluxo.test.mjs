/* App de orçamento · o caminho inteiro: orçamento, relatório, recebimento, recibo e PDF. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { preparar } from '../comum/testes/ambiente.mjs';
import { abrir, ir, ok, titulo } from './apoio.mjs';
let amb; before(async () => { amb = await preparar(); }); after(async () => { await amb?.encerrar(); });
const br = s => s.replace(/\u00a0/g, ' ');
const cli = (p, act, v = '') => p.locator(`[data-act="${act}"]${v ? `[data-v="${v}"]` : ''}:visible`).first().click();
async function baixar(p, fn) { const [d] = await Promise.all([p.waitForEvent('download'), fn()]); const f = await d.path(); assert.equal((await readFile(f)).subarray(0, 5).toString(), '%PDF-'); return d.suggestedFilename(); }

test('do zero: descobre a hora, orça, envia, aprova, recebe a entrada e o resto, com recibos', async () => {
  const a = await abrir(amb), p = a.page;
  await cli(p, 'comecar', 'orc'); await ok(p); assert.equal(await titulo(p), 'Para quem é o serviço?'); // sem nome não anda
  await p.fill('#p-nome', 'Renata Lima'); await p.press('#p-nome', 'Enter'); await p.fill('#p-fone', '123'); await ok(p); assert.equal(await titulo(p), 'Qual é o WhatsApp?');
  await p.fill('#p-fone', '61 98888-7777'); await ok(p); await cli(p, 'pular');
  await p.fill('#p-serv', 'Pintar a sala'); await ok(p); assert.equal(await titulo(p), 'Quanto vale a sua hora?');
  await cli(p, 'descobrir'); await p.fill('#p-ganho', '400000'); await ok(p); await p.fill('#p-custo', '80000'); await ok(p); assert.match(br(await p.locator('#conta1').innerText()), /R\$ 48,00/); await ok(p);
  assert.equal(await titulo(p), 'A sua hora sai por'); await ok(p); assert.equal(await titulo(p), 'Quanto tempo leva?');
  await cli(p, 'minutos', '480'); await cli(p, 'cont', '1'); assert.match(br(await p.locator('#conta1').innerText()), /9 h × R\$ 48,00[\s\S]*R\$ 432,00/); await ok(p);
  await cli(p, 'mais-material'); await p.fill('#p-serv', 'Tinta'); await ok(p); await p.fill('#p-preco', '20000'); await ok(p);
  assert.equal(await titulo(p), 'É só isso?'); await ok(p); assert.equal(await p.inputValue('#p-dias'), '2'); await ok(p); // 9 h de serviço: dois dias
  await cli(p, 'pag', 'metade'); await ok(p); await ok(p); await p.fill('#p-desc', '3200'); await ok(p);
  await p.fill('#p-eu', 'Alves Reformas'); await ok(p); await p.fill('#p-pix', 'pix@exemplo.org'); await ok(p);
  assert.equal(await titulo(p), 'Confira antes de enviar'); assert.match(br(await p.locator('.so-celular .folha').innerText()), /Orçamento 0001[\s\S]*R\$ 600,00[\s\S]*Entrada de R\$ 300,00/);
  const href = decodeURIComponent(await p.locator('[data-act="enviar"]').getAttribute('href')); assert.match(href, /wa\.me\/5561988887777/); assert.match(br(href), /\*Total: R\$ 600,00\*/);
  assert.match(await baixar(p, () => p.locator('[data-act="pdf"]').click()), /^orcamento-0001-renata-lima\.pdf$/);
  await p.waitForSelector('.situ.e-enviado'); await cli(p, 'aprovar'); await p.waitForSelector('.situ.e-cobrar'); assert.match(br(await p.locator('.situ').innerText()), /a entrada: R\$ 300,00/);
  await cli(p, 'receber'); assert.equal(br(await p.inputValue('#r-v')), 'R$ 300,00'); await p.locator('.kf-dlg [type=submit]').click(); await p.waitForSelector('.rec');
  assert.match(await baixar(p, () => p.locator('[data-act="recibo"]').click()), /^recibo-0001-1-renata-lima\.pdf$/);
  await cli(p, 'receber'); await p.fill('#r-v', '99900'); await p.locator('.kf-dlg [type=submit]').click(); assert.ok(await p.locator('.kf-dlg').isVisible()); // mais do que falta não entra
  await p.fill('#r-v', '30000'); await p.locator('.kf-dlg [data-m="Dinheiro"]').click(); await p.locator('.kf-dlg [type=submit]').click(); await p.waitForSelector('.situ.e-recebido');
  assert.match(await p.evaluate(() => mensagemRecibo(DB.docs[0], DB.docs[0].pagos[1])).then(br), /R\$ 300,00 \(Dinheiro\)[\s\S]*total de R\$ 600,00 está quitado[\s\S]*0001-2/);
  // o serviço ficou salvo com o tempo, e o próximo documento usa um toque
  await p.locator('[data-act="fechar-doc"]').click(); await ir(p, 'inicio'); await cli(p, 'comecar', 'rel'); await cli(p, 'usar-cliente'); assert.equal(await titulo(p), 'Quando o serviço foi feito?'); await ok(p);
  await cli(p, 'somar'); assert.equal(await p.locator('#p-ok').innerText(), 'Colocar 1 serviço'); await ok(p); assert.match(br(await p.locator('.itens').innerText()), /Pintar a sala[\s\S]*R\$ 432,00/); await ok(p); assert.equal(await titulo(p), 'Qual é a garantia?');
  assert.deepEqual(a.erros, []); await a.fechar();
});
test('voltar desfaz o item pela metade, sair guarda e recarregar continua da mesma pergunta', async () => {
  const a = await abrir(amb, { exemplo: true }), p = a.page;
  await cli(p, 'comecar', 'orc'); await p.fill('#p-nome', 'Ana'); await ok(p); await cli(p, 'pular'); await cli(p, 'pular'); await p.fill('#p-serv', 'Montar armário'); await ok(p);
  assert.equal(await titulo(p), 'Quanto tempo leva?'); await cli(p, 'voltar'); assert.equal(await p.evaluate(() => fDoc().itens.length), 0);
  await p.fill('#p-serv', 'Montar armário'); await ok(p); await cli(p, 'sem-horas'); await p.fill('#p-preco', '15000'); await cli(p, 'qtd'); await p.fill('#p-q', '3'); await ok(p); assert.match(br(await p.locator('.itens').innerText()), /R\$ 450,00/); await ok(p);
  await p.reload(); await p.waitForSelector('#p-t'); assert.equal(await titulo(p), 'Quando você começa?');
  await p.goBack(); await p.waitForTimeout(150); assert.equal(await titulo(p), 'É só isso?'); // o voltar do aparelho volta uma pergunta
  await cli(p, 'sair-perg'); await p.waitForSelector('.comecos'); assert.match(await p.locator('.cont-l').innerText(), /Ana/);
  await cli(p, 'comecar', 'orc'); await cli(p, 'sair-perg'); assert.equal(await p.evaluate(() => DB.docs.filter(d => !d.cliente.nome).length), 0);
  assert.deepEqual(a.erros, []); await a.fechar();
});
test('mudar pelo Confira volta para o Confira; documento aprovado pede acordo antes de mudar', async () => {
  const a = await abrir(amb, { exemplo: true }), p = a.page;
  await p.evaluate(() => { const d = DB.docs[1]; d.etapa = 'aprovado'; salvar(); abrirDoc(d.id); }); await cli(p, 'editar'); assert.match(await p.locator('.kf-dlg').innerText(), /novo acordo/);
  await p.locator('.kf-dlg button', { hasText: 'Mudar o documento' }).click(); await p.waitForSelector('#p-t'); assert.equal(await titulo(p), 'Confira antes de enviar');
  for (const q of ['quando', 'pagamento', 'garantia', 'extras', 'lista']) { await cli(p, 'mudar', q); await ok(p); assert.equal(await titulo(p), 'Confira antes de enviar', q); }
  await cli(p, 'mudar', 'cliente'); await p.fill('#p-nome', 'Outra Pessoa'); await ok(p); await cli(p, 'pular'); await cli(p, 'pular'); assert.equal(await titulo(p), 'Confira antes de enviar');
  assert.deepEqual(await p.evaluate(() => [DB.clientes.some(c => c.nome === 'Carlos Menezes'), DB.clientes.some(c => c.nome === 'Outra Pessoa')]), [true, true]); // não troca o nome de um cadastro que já existia
  assert.deepEqual(a.erros, []); await a.fechar();
});
test('computador: a folha acompanha o que se digita e a lista fica ao lado do documento', async () => {
  const a = await abrir(amb, { exemplo: true, w: 1440, h: 900 }), p = a.page;
  await ir(p, 'documentos'); assert.ok(await p.locator('.du-l').isVisible() && await p.locator('.du-r .folha').isVisible());
  await ir(p, 'inicio'); await cli(p, 'comecar', 'orc'); await p.fill('#p-nome', 'Bia'); assert.match(await p.locator('#p-folha').innerText(), /Bia/); assert.deepEqual(a.erros, []); await a.fechar();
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
