/* App de orçamento · contas, datas, textos da lei e dados que entram de fora. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar } from '../comum/testes/ambiente.mjs';
import { abrir } from './apoio.mjs';
let amb, a, p; before(async () => { amb = await preparar(); a = await abrir(amb, { exemplo: true }); p = a.page; }); after(async () => { await amb?.encerrar(); });
const br = s => s.replace(/\u00a0/g, ' ');

test('hora de trabalho: ganho mais gastos, em 48 semanas por ano, arredondado para cima no real', async () => {
  // (4.000 + 800) × 12 ÷ (25 × 48) = 48,00
  assert.deepEqual(await p.evaluate(() => [calcularHora(400000, 80000, 25), calcularHora(400100, 80000, 25), calcularHora(1, 1, 0)]), [4800, 4900, 0]);
});
test('totais: tempo, quantidade, desconto, entrada e o que falta', async () => {
  const r = await p.evaluate(() => { const d = novoDoc('orc'); d.itens = [{ tipo: 'serv', nome: 'a', modo: 'hora', min: 90, hora: 6500, q: 2 }, { tipo: 'mat', nome: 'b', preco: 1999, q: 2.5 }, { tipo: 'desl', nome: 'c', preco: 3000 }].map(limparItem); d.desc = 500; d.pag = 'metade'; const c = conta(d), q = cobrar(d); d.pagos = [{ id: 'x', v: q.v, meio: 'Pix', em: hojeISO(), tot: c.total }]; const q2 = cobrar(d); d.desc = 99999999; return { c, q, q2, zero: conta(d).total }; });
  assert.deepEqual([r.c.mao, r.c.mat, r.c.desl, r.c.total], [19500, 4998, 3000, 26998]); assert.deepEqual(r.q, { v: 13499, que: 'entrada' }); assert.deepEqual(r.q2, { v: 13499, que: 'restante' }); assert.equal(r.zero, 0);
});
test('garantia da lei muda com o tipo de serviço e a do prestador soma', async () => {
  const [a1, b1] = await p.evaluate(() => [garantiaTxt({ dur: true, garAd: 0 }), garantiaTxt({ dur: false, garAd: 12 })]);
  assert.match(a1, /90 dias.*art\. 26, II\)/); assert.match(b1, /30 dias.*art\. 26, I\).*1 ano, somada à da lei/);
});
test('o papel e as mensagens discriminam mão de obra e material e nunca mostram as horas', async () => {
  const r = await p.evaluate(() => { const d = DB.docs[0]; darNumero(d); return [folha(d), mensagem(d)]; });
  for (const t of r) { assert.match(t, /Mão de obra/); assert.match(t, /Material/); assert.doesNotMatch(br(t), /65,00|10 h\b|4 h\b|sua hora/); }
});
test('telefone, número e valor por extenso', async () => {
  assert.deepEqual(await p.evaluate(() => [foneGuardar('+55 (61) 98888-7777'), foneOk('8888'), lerNum('1.234,5'), lerNum('2.5'), lerNum('-3'), extenso(123456), extenso(100), linkWhats('61988887777', 'a&b')]),
    ['61988887777', false, 1234.5, 2.5, 0, 'mil duzentos e trinta e quatro reais e cinquenta e seis centavos', 'um real', 'https://wa.me/5561988887777?text=a%26b']);
});
test('dados estragados ou com código dentro não quebram nem rodam', async () => {
  const r = await p.evaluate(() => { const b = arrumar({ v: 1, docs: [{ id: 'x" onx="', cliente: null, itens: [null, { nome: '<img src=x onerror=window.mal=1>', q: 'a', preco: -5 }], pagos: 7, etapa: 'zzz' }, null], clientes: 'nada' }); DB.docs.push(b.docs[0]); abrirDoc(b.docs[0].id); return { n: b.docs.length, id: b.docs[0].id, q: b.docs[0].itens[0].q, preco: b.docs[0].itens[0].preco, etapa: b.docs[0].etapa, nulo: arrumar({ v: 9 }) }; });
  await p.waitForTimeout(100); assert.equal(r.n, 1); assert.match(r.id, /^[\w-]+$/); assert.deepEqual([r.q, r.preco, r.etapa, r.nulo], [1, 0, 'rascunho', null]); assert.equal(await p.evaluate(() => window.mal), undefined);
  assert.deepEqual(a.erros, []);
});
