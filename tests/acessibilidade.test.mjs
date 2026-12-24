/* App de orçamento · acessibilidade (axe, WCAG 2.2 AA) na folha com cada linha aberta, em todas as telas e janelas, nos dois temas, e larguras. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { AxeBuilder } from '@axe-core/playwright';
import { preparar } from '../comum/testes/ambiente.mjs';
import { abrir } from './apoio.mjs';
let amb; before(async () => { amb = await preparar(); }); after(async () => { await amb?.encerrar(); });
const LINHA = ['', 'cliente', 'tempo', 'preco', 'sem-hora', 'feito', 'quando', 'pagamento', 'garantia', 'validade', 'desconto', 'obs'];
const irLinha = (p, q) => p.evaluate(q => { const d = DB.docs[q === 'feito' ? 2 : 0], i = d.itens[q === 'preco' ? 2 : 1]; if (q === 'sem-hora') i.hora = 0; else if (i && i.modo === 'hora') i.hora = 6500; ed = { id: d.id, aberto: ['tempo', 'preco', 'sem-hora'].includes(q) ? 'item:' + i.id : q, volta: 'inicio' }; tab = 'editor'; render(); }, q);
const telas = { inicio: () => irPara('inicio'), documentos: () => irPara('documentos'), documento: () => abrirDoc(DB.docs[2].id), servicos: () => irPara('servicos'), clientes: () => irPara('clientes'), mais: () => irPara('mais'), ajustes: () => irPara('ajustes') };
const janelas = { receber: () => janelaReceber(DB.docs[1]), servico: () => janelaServico(DB.servicos[0]), cliente: () => janelaCliente(DB.clientes[0]), eu: () => janelaEu(), hora: () => janelaHora(), conta: () => CONTA.janela() };
for (const tema of ['light', 'dark']) test(`axe, tema ${tema}`, async () => {
  const a = await abrir(amb, { exemplo: true, w: tema === 'dark' ? 1280 : 390 }), p = a.page; await p.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' });
  const varrer = async onde => { await p.waitForFunction(() => document.getAnimations().every(x => x.playState !== 'running' || x.effect.getTiming().iterations === Infinity)); const r = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze(); assert.deepEqual(r.violations.map(v => `${onde}: ${v.id} ${v.nodes.slice(0, 3).map(n => n.target.join(' ') + ' ' + (n.any[0]?.message || '')).join(' | ')}`), []); };
  for (const q of LINHA) { await irLinha(p, q); await varrer(q); }
  await p.evaluate(() => { ed = null; tab = 'inicio'; render(); });
  for (const [n, f] of Object.entries(telas)) { await p.evaluate(f); await varrer(n); }
  await p.evaluate(() => irPara('inicio')); for (const [n, f] of Object.entries(janelas)) { await p.evaluate(() => KitFacil.dialogo.fechar(true)); await p.evaluate(f); await varrer('janela ' + n); }
  assert.deepEqual(a.erros, []); await a.fechar();
});
test('nada passa da largura e os alvos têm 44 px, de 320 a 1440', async () => {
  for (const w of [320, 390, 820, 1440]) {
    const a = await abrir(amb, { exemplo: true, w }), p = a.page, medir = async onde => assert.deepEqual(await p.evaluate(() => { const r = []; if (document.documentElement.scrollWidth > innerWidth) r.push('rola ' + document.documentElement.scrollWidth); for (const e of document.querySelectorAll('#view button, #view a, #view input:not([hidden]), .kf-nav button')) { const b = e.getBoundingClientRect(); if (!b.width || e.closest('.kf-quantidade,.kf-ajustes,.kf-aj,.v-ajustes')) continue; if (b.height < 43.5) r.push(`${e.dataset.act || e.id || e.className} ${Math.round(b.height)}`); if (b.right > innerWidth + 1 && !e.closest('.us')) r.push('sai: ' + (e.dataset.act || e.id)); } return r; }), [], `${onde} em ${w}`);
    for (const q of LINHA) { await irLinha(p, q); await medir(q); }
    await p.evaluate(() => { ed = null; tab = 'inicio'; render(); }); for (const [n, f] of Object.entries(telas)) { await p.evaluate(f); await medir(n); } await a.fechar();
  }
});
