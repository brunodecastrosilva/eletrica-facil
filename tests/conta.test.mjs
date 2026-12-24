/* App de orçamento · login com o Google e os mesmos documentos em dois aparelhos. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar } from '../comum/testes/ambiente.mjs';
import { abrir, googleFalso } from './apoio.mjs';
let amb; before(async () => { amb = await preparar(); }); after(async () => { await amb?.encerrar(); });
const nomes = p => p.evaluate(() => DB.docs.map(d => d.cliente.nome).sort());
test('entra, junta os dois aparelhos, leva mudança e exclusão, e sair esvazia só o aparelho', async () => {
  const g = googleFalso(), a = await abrir(amb, { exemplo: true, google: g }), b = await abrir(amb, { google: g });
  await b.page.evaluate(() => { const d = novoDoc('orc'); d.cliente.nome = 'Só no tablet'; DB.docs.push(d); mudarEu({ nome: 'Nome do tablet' }); salvar(); });
  assert.equal(await a.page.evaluate(() => CONTA.entrar()), true); assert.equal(await b.page.evaluate(() => CONTA.entrar()), true); assert.equal((await nomes(b.page)).length, 4);
  assert.equal(await b.page.evaluate(() => eu().nome), 'Alves Reformas'); // o que já estava na conta vale
  await a.page.evaluate(() => CONTA.agora()); assert.deepEqual(await nomes(a.page), await nomes(b.page));
  await b.page.evaluate(async () => { DB.docs = DB.docs.filter(d => d.cliente.nome !== 'Renata Lima'); DB.docs.find(d => d.cliente.nome === 'Carlos Menezes').etapa = 'aprovado'; salvar(); await CONTA.agora(); }); await a.page.evaluate(() => CONTA.agora());
  assert.ok(!(await nomes(a.page)).includes('Renata Lima')); assert.equal(await a.page.evaluate(() => DB.docs.find(d => d.cliente.nome === 'Carlos Menezes').etapa), 'aprovado');
  await b.page.evaluate(() => CONTA.sair()); await b.page.locator('.kf-dlg button', { hasText: 'Sair da conta' }).last().click(); await b.page.waitForTimeout(400); assert.equal((await nomes(b.page)).length, 0); assert.equal(g.docs.size, 1);
  await a.page.evaluate(() => CONTA.agora()); assert.equal((await nomes(a.page)).length, 3); // sair não apaga nada da conta
  await a.page.evaluate(() => CONTA.excluir()); await a.page.locator('.kf-dlg button', { hasText: 'Excluir conta' }).click(); await a.page.waitForTimeout(500); assert.equal(g.docs.size, 0);
  assert.deepEqual([...a.erros, ...b.erros], []); await a.fechar(); await b.fechar();
});
