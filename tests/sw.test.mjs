/* Elétrica Fácil · o service worker de verdade (5.18.0), num servidor que conta os pedidos: a cópia inteira, a abertura
   com uma pergunta só à rede, a rede lenta, o uso sem internet, a versão nova e a publicação pela metade. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { preparar, RAIZ } from '../comum/testes/ambiente.mjs';

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
// o servidor imita o GitHub Pages: a mesma data em todos os arquivos de um envio e 10 minutos de prazo no navegador
const no = { pedidos: [], troca: {}, data: 'Tue, 01 Dec 2026 00:00:00 GMT', atraso: 0, fora: false };
let amb, srv, url, versao;
before(async () => {
  amb = await preparar(); versao = JSON.parse(await readFile(RAIZ + '/package.json', 'utf8')).version;
  srv = createServer(async (req, res) => {
    const p = new URL(req.url, 'http://x').pathname.replace('/eletrica-facil/', '') || 'index.html'; no.pedidos.push(p);
    if (no.fora) return req.socket.destroy();
    if (no.atraso) await new Promise(r => setTimeout(r, no.atraso));
    try { let b = await readFile(resolve(RAIZ, p)); if (no.troca[p]) b = Buffer.from(no.troca[p](b.toString()));
      res.writeHead(200, { 'content-type': TIPOS[extname(p)] || 'text/plain', 'last-modified': no.data, 'cache-control': 'max-age=600' }); res.end(b); }
    catch { res.writeHead(404); res.end(); }
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); url = `http://127.0.0.1:${srv.address().port}/eletrica-facil/`;
});
after(async () => { await amb?.encerrar(); srv?.close(); srv?.closeAllConnections(); });

test('5.18.0: instalado, o app abre da cópia com uma pergunta só à rede; abre sem internet e com sinal fraco; a versão nova entra na hora, sem juntar arquivos de duas versões', async () => {
  const ctx = await amb.browser.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), erros = []; p.on('pageerror', e => erros.push(String(e)));
  const abrir = async () => { no.pedidos = []; const t = Date.now(); await p.goto(url + '?x=' + Math.random()); await p.locator('main.inicio').waitFor(); return Date.now() - t; };
  const copias = () => p.evaluate(async () => { const o = {}; for (const k of await caches.keys()) o[k] = (await (await caches.open(k)).keys()).length; return o; });
  const noAr = async (data, troca = {}) => { no.data = data; no.troca = troca; };
  // depois de o servidor derrubar as conexões, o navegador leva um instante para voltar a usá-lo
  const voltaRede = async () => { no.fora = false; await p.waitForTimeout(1500); };
  const ate = async (f, arg) => { for (const fim = Date.now() + 15000; !(await p.evaluate(f, arg));) { assert.ok(Date.now() < fim, String(f)); await p.waitForTimeout(60); } };
  await abrir();
  await p.evaluate(() => navigator.serviceWorker.register('sw.js')); await ate(() => !!navigator.serviceWorker.controller);
  const n = (await readFile(RAIZ + '/sw.js', 'utf8')).match(/const APP = \[([^\]]*)\]/)[1].split(',').length;
  assert.equal((await copias())[`eletrica-facil-${versao}`], n, 'a cópia tem todos os arquivos da lista');
  // a mesma versão: só o package.json é pedido (o navegador confere o sw.js por conta própria)
  await abrir(); await p.waitForTimeout(400);
  assert.deepEqual([...new Set(no.pedidos)].filter(x => x !== 'sw.js'), ['package.json']);
  // sinal fraco: a pergunta não segura a abertura por mais que o prazo; sem internet, abre e mostra as telas
  no.atraso = 9000; assert.ok(await abrir() < 4000, 'abre sem esperar a rede lenta'); no.atraso = 0;
  no.fora = true; await abrir(); await p.evaluate(() => ir('/precos')); await p.locator('.kf-titulo').waitFor(); await voltaRede();
  assert.deepEqual(await p.evaluate(async () => { await document.fonts.load('800 20px "Red Hat Display"'); return document.fonts.check('800 20px "Red Hat Display"') && [...document.fonts].filter(f => f.status === 'loaded').length > 1; }), true, 'as fontes vêm da cópia');
  // publicação com a mesma versão (só a data muda): esta abertura já mostra o arquivo novo, e a cópia é refeita inteira
  await noAr('Wed, 02 Dec 2026 00:00:00 GMT', { 'raio.js': s => s + '\nwindow.__novo = 1;' });
  await abrir(); assert.equal(await p.evaluate(() => window.__novo), 1);
  await ate(async () => /__novo/.test(await (await caches.match('./raio.js')).text()));
  await abrir(); await p.waitForTimeout(300); assert.deepEqual([...new Set(no.pedidos)].filter(x => x !== 'sw.js'), ['package.json']); assert.equal(await p.evaluate(() => window.__novo), 1);
  // versão nova no ar: a abertura vem toda da rede, já nova; o service worker novo guarda a cópia dele e apaga a antiga
  const sobe = v => s => s.replaceAll(versao, v), novos = { 'package.json': sobe('99.0.0'), 'sw.js': sobe('99.0.0'), 'motor.js': sobe('99.0.0') };
  await noAr('Thu, 03 Dec 2026 00:00:00 GMT', novos);
  await abrir(); assert.equal(await p.evaluate(() => VERSAO), '99.0.0', 'nenhum arquivo da versão antiga na página nova');
  await ate(async v => !(await caches.keys()).includes(`eletrica-facil-${v}`), versao);
  no.fora = true; await abrir(); assert.equal(await p.evaluate(() => VERSAO), '99.0.0'); await voltaRede();
  // publicação pela metade (o sw.js novo com o resto antigo): não assume, e o app segue na versão inteira
  await noAr('Fri, 04 Dec 2026 00:00:00 GMT', { ...novos, 'sw.js': sobe('99.1.0') });
  await abrir(); await p.waitForTimeout(1200);
  no.fora = true; await abrir(); assert.equal(await p.evaluate(() => VERSAO), '99.0.0'); no.fora = false;
  assert.deepEqual(erros, []);
  await ctx.close();
});
