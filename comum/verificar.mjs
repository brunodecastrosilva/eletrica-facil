#!/usr/bin/env node
/* Kit Fácil · verificação do padrão do Elétrica Fácil. Uso: npm run verificar
   Confere, sem precisar de internet:
   1. se a pasta comum/ mudou sem o manifesto ser refeito (MANIFESTO.json);
   2. se não há segredos no repositório (chaves do GitHub, chaves privadas, senhas);
   3. se a versão é a mesma no package.json, no app, no service worker e no CHANGELOG;
   4. se o service worker guarda arquivos que existem;
   5. regras de acessibilidade da página (idioma e zoom liberado) e se o Kit Fácil está carregado;
   6. a interface comum: fonte do texto, moldura (barra, navegação e trilho), área superior com nuvem, presente e
      balão, a navegação do Kit 0.7.0 (barra baixa com a ação principal no centro e Mais; trilho com Mais e Ajustes no
      pé), a tela de Ajustes em guias e um relógio só (nada de trocar a duração das animações do Kit);
   7. o manifesto do app web: id, start_url e scope do próprio caminho (há outros apps no mesmo endereço);
   8. componentes (Kit 0.9.0): botão, segmento, cartão, faixa e guias com as medidas comuns do Kit.
   Para atualizar o manifesto depois de mudar o kit: node comum/verificar.mjs --gerar */
import { readFile, writeFile, readdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, dirname, relative, sep, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const COMUM = dirname(fileURLToPath(import.meta.url));
const RAIZ = resolve(COMUM, '..');
const COMPARTILHADOS = ['kit-facil.js', 'kit-facil.css', 'kit-jogo.js', 'servidor.mjs', 'verificar.mjs', 'testar.mjs', 'CODIGO.md', 'ANEXOS.md', 'LEIAME.md',
  'testes/ambiente.mjs', 'testes/kit.test.mjs', 'testes/pagina-kit.html'];

const sha = b => createHash('sha256').update(b).digest('hex');
const ler = (p, enc = 'utf8') => readFile(resolve(RAIZ, p), enc);
const existe = async p => { try { await stat(resolve(RAIZ, p)); return true; } catch { return false; } };
const falhas = [], avisos = [];
const ok = m => console.log('  ok   ' + m);
const falha = m => { falhas.push(m); console.log('  FALHA ' + m); };
const aviso = m => { avisos.push(m); console.log('  aviso ' + m); };

async function versaoKit() {
  const m = (await readFile(join(COMUM, 'kit-facil.js'), 'utf8')).match(/const VERSAO = '([^']+)'/);
  return m ? m[1] : '?';
}
async function manifesto() {
  const arquivos = {};
  for (const f of COMPARTILHADOS) arquivos[f] = sha(await readFile(join(COMUM, f)));
  return { kit: await versaoKit(), arquivos };
}

if (process.argv.includes('--gerar')) {
  const m = await manifesto();
  await writeFile(join(COMUM, 'MANIFESTO.json'), JSON.stringify(m, null, 2) + '\n');
  console.log(`MANIFESTO.json atualizado (Kit Fácil ${m.kit}).`);
  process.exit(0);
}

console.log('Kit Fácil');
try {
  const salvo = JSON.parse(await readFile(join(COMUM, 'MANIFESTO.json'), 'utf8'));
  const agora = await manifesto();
  const dif = COMPARTILHADOS.filter(f => salvo.arquivos[f] !== agora.arquivos[f]);
  if (salvo.kit !== agora.kit) falha(`versão do kit ${agora.kit} diferente do manifesto (${salvo.kit})`);
  if (dif.length) falha(`arquivos do kit diferentes do manifesto: ${dif.join(', ')}. Se a mudança foi de propósito, rode node comum/verificar.mjs --gerar.`);
  else ok(`comum/ igual ao manifesto (Kit Fácil ${agora.kit})`);
} catch (e) { falha('comum/MANIFESTO.json ausente ou inválido: ' + e.message); }

/* ---------- CSS do Kit sem regra repetida (Kit 0.9.0) ---------- */
{
  const css = (await readFile(join(COMUM, 'kit-facil.css'), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '');
  const vistas = new Map(), rep = [];
  (function andar(t, ctx) {
    let i = 0, ini = 0;
    while (i < t.length) {
      if (t[i] !== '{') { i++; continue; }
      const sel = t.slice(ini, i).replace(/\s+/g, ' ').trim(); let n = 1, j = i + 1;
      while (n && j < t.length) { if (t[j] === '{') n++; else if (t[j] === '}') n--; j++; }
      const corpo = t.slice(i + 1, j - 1);
      if (/^@(media|supports)/.test(sel)) andar(corpo, ctx + sel + ' ');
      else { const k = ctx + sel + '{' + corpo.replace(/\s+/g, ' ').trim() + '}'; if (vistas.has(k)) rep.push(ctx + sel); else vistas.set(k, 1); }
      i = ini = j;
    }
  })(css, '');
  if (rep.length) falha(`kit-facil.css tem ${rep.length} regra(s) repetida(s): ${rep.slice(0, 4).join(' · ')}`); else ok('kit-facil.css sem regra repetida');
}

/* ---------- segredos ---------- */
console.log('Segredos');
async function arquivosDoRepo() {
  try { return execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: RAIZ, encoding: 'utf8' }).split('\n').filter(Boolean); }
  catch {
    const out = [];
    async function andar(d) { for (const e of await readdir(d, { withFileTypes: true })) { if (['.git', 'node_modules'].includes(e.name)) continue; const p = join(d, e.name); if (e.isDirectory()) await andar(p); else out.push(relative(RAIZ, p).split(sep).join('/')); } }
    await andar(RAIZ); return out;
  }
}
const PADROES = [
  [/gh[pousr]_[A-Za-z0-9]{36,}/, 'chave do GitHub'],
  [/github_pat_[A-Za-z0-9_]{40,}/, 'chave do GitHub (fine-grained)'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'chave privada'],
  [/AKIA[0-9A-Z]{16}/, 'chave da AWS'],
  [/xox[baprs]-[A-Za-z0-9-]{10,}/, 'token do Slack'],
  [/sk-(?:ant-)?[A-Za-z0-9_-]{32,}/, 'chave de API (sk-…)'],
  [/(?:senha|password|passwd|secret)\s*[:=]\s*['"][^'"\s]{6,}['"]/i, 'senha escrita no código'],
];
/* desde a 8.3.0 o app não usa Firebase nem outra chave do Google */
const PERMITIDOS = [];
let achados = 0;
for (const f of await arquivosDoRepo()) {
  if (/\.(png|jpe?g|gif|ico|pdf|woff2?)$/i.test(f)) continue;
  let t; try { t = await ler(f); } catch { continue; }
  for (const [re, nome] of PADROES) {
    const m = t.match(re);
    if (m && !PERMITIDOS.some(p => p.test(m[0]))) { falha(`${nome} em ${f}`); achados++; }
  }
  const fb = t.match(/AIza[0-9A-Za-z_-]{35}/g) || [];
  for (const k of fb) if (!PERMITIDOS.some(p => p.test(k))) aviso(`chave Google/Firebase desconhecida em ${f}: confirme que é pública e restrita por referenciador`);
}
for (const f of ['index.html', 'comum/kit-facil.js', 'motor.js', 'casca.js', 'telas.js', 'documento.js', 'sw.js'])
  if (/firebase|firestore|recaptcha|gstatic\.com/i.test(await ler(f))) { falha(`${f} voltou a usar o Firebase ou o reCAPTCHA (saíram na 8.3.0)`); achados++; }
if (!achados) ok('nenhum segredo encontrado nos arquivos do repositório');

/* ---------- versão ---------- */
console.log('Versão');
const pkg = JSON.parse(await ler('package.json'));
const app = pkg.name, versao = pkg.version;
const fontes = (await arquivosDoRepo()).filter(f => /\.(html|js)$/.test(f) && !f.startsWith('comum/') && !f.startsWith('tests/') && f !== 'sw.js');
let versaoApp = null;
for (const f of fontes) { const m = (await ler(f)).match(/const VERSAO = ['"](\d+\.\d+\.\d+)['"]/); if (m) { versaoApp = m[1]; break; } }
if (versaoApp === versao) ok(`app ${app} ${versao} (package.json e código)`); else falha(`versão do código (${versaoApp}) diferente do package.json (${versao})`);
const sw = await ler('sw.js').catch(() => '');
const cache = (sw.match(/const CACHE = '([^']+)'/) || [])[1];
if (cache === `${app}-${versao}`) ok(`cache do service worker ${cache}`); else falha(`cache do service worker deveria ser '${app}-${versao}' (está '${cache}')`);
const log = await ler('CHANGELOG.md').catch(() => '');
const topo = (log.match(/^## \[?(\d+\.\d+\.\d+)/m) || [])[1];
if (topo === versao) ok(`CHANGELOG começa na ${versao}`); else falha(`CHANGELOG.md deveria começar pela versão ${versao} (está ${topo || 'sem versão'})`);

/* ---------- service worker ---------- */
console.log('Service worker');
const lista = (sw.match(/const APP = \[([^\]]*)\]/) || [])[1] || '';
const guardados = [...lista.matchAll(/'([^']+)'/g)].map(m => m[1]);
let faltam = 0;
for (const g of guardados) { if (g === './') continue; if (!(await existe(g))) { falha(`sw.js guarda ${g}, que não existe`); faltam++; } }
for (const k of ['./comum/kit-facil.js', './comum/kit-facil.css', './comum/kit-jogo.js']) if (!guardados.includes(k)) { falha(`sw.js não guarda ${k} (o app não abriria sem internet)`); faltam++; }
if (!faltam) ok(`${guardados.length} arquivos guardados para uso sem internet`);

/* ---------- página ---------- */
console.log('Página');
const html = await ler('index.html');
if (/<html[^>]*\blang="pt-BR"/.test(html)) ok('idioma pt-BR declarado'); else falha('<html> sem lang="pt-BR" (leitores de tela)');
const vp = (html.match(/<meta name="?viewport"?[^>]*>/) || [''])[0];
if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(?![.\d])/.test(vp)) falha('o zoom está bloqueado na meta viewport (acessibilidade)'); else ok('zoom liberado');
if (/comum\/kit-facil\.js/.test(html) && /comum\/kit-facil\.css/.test(html)) ok('Kit Fácil carregado'); else falha('index.html não carrega comum/kit-facil.js e comum/kit-facil.css');
if (/rel="manifest"/.test(html)) ok('manifesto do app web'); else falha('sem manifest.webmanifest');

/* ---------- manifesto: identidade própria de cada app (lei 2) ---------- */
console.log('Manifesto');
try {
  const mf = JSON.parse(await ler('manifest.webmanifest'));
  const caminho = `/${app}/`;
  // o id é resolvido a partir da raiz do endereço: "./" vira o mesmo id para os três apps e o Chrome acha que um já instalou o outro
  if (mf.id === caminho) ok(`id próprio do app (${caminho})`);
  else falha(`manifest.webmanifest: "id" deveria ser "${caminho}" (está "${mf.id}"). Com "./", os três apps ficam com a mesma identidade e o Chrome diz que um já está instalado quando o outro está`);
  if (typeof mf.start_url === 'string' && (mf.start_url.startsWith('./') || mf.start_url.startsWith(caminho))) ok('start_url dentro da pasta do app'); else falha(`manifest.webmanifest: "start_url" fora da pasta do app (${mf.start_url})`);
  if (mf.scope === './' || mf.scope === caminho) ok('scope limitado à pasta do app'); else falha(`manifest.webmanifest: "scope" deveria ser "./" ou "${caminho}" (está "${mf.scope}")`);
} catch (e) { falha('manifest.webmanifest ausente ou inválido: ' + e.message); }

/* ---------- segurança (Código 3.1, Título IV, capítulo Da segurança) ---------- */
console.log('Segurança');
{
  const csp = (html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
  if (!csp) falha('index.html sem política de segurança de conteúdo (CSP) — veja o ANEXOS.md, Anexo VIII');
  else if (/script-src[^;]*'unsafe-inline'/.test(csp) || /<script>/.test(html) || /'unsafe-eval'|(^|[ ;])\*[ ;]/.test(csp) || !/object-src 'none'/.test(csp)) falha('CSP fraca: script só de arquivo (sem unsafe-inline nem <script> dentro do HTML), sem unsafe-eval, sem curinga * e com object-src none');
  else ok('política de segurança de conteúdo (CSP)');
  const todo = html + '\n' + (await Promise.all(fontes.map(f => ler(f)))).join('\n');
  const semSri = [...todo.matchAll(/https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/[^'"`\s]+?\.js(?=['"`])/g)].map(m => m[0])
    .filter(u => !/worker/.test(u));
  if (semSri.length && !/integrity/.test(todo)) falha('biblioteca de CDN sem impressão digital (SRI): ' + semSri[0]);
  else ok('bibliotecas de CDN com impressão digital (SRI)');
}

/* ---------- interface comum (Kit Fácil 2) ---------- */
console.log('Interface comum');
const codigo = (await Promise.all(fontes.map(f => ler(f)))).join('\n');
// a fonte vem do Google Fonts ou, desde o Kit 0.9.4, de um arquivo do próprio app (@font-face com url local que existe)
const fonteLocal = async () => {
  const css = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+\.css)"/g)].map(m => m[1]).filter(h => !/^https?:/.test(h));
  for (const h of css) {
    const t = await ler(h).catch(() => '');
    for (const m of t.matchAll(/@font-face\s*\{[^}]*font-family:\s*["']Atkinson Hyperlegible Next["'][^}]*url\(["']?([^"')]+)["']?\)/g)) if (await existe(join(dirname(h), m[1]))) return true;
  }
  return false;
};
if (/fonts\.googleapis\.com\/css2\?[^"']*family=Atkinson\+Hyperlegible\+Next/.test(html)) ok('fonte do texto (Atkinson Hyperlegible, do Google Fonts)');
else if (await fonteLocal()) ok('fonte do texto (Atkinson Hyperlegible, guardada no app)');
else falha('index.html não carrega a fonte comum (Atkinson Hyperlegible Next) — veja o ANEXOS.md, Anexos II e IX');
if (/class="kf-casca"/.test(html) && /kf-barra/.test(codigo) && /kf-nav/.test(codigo) && /kf-trilho/.test(codigo)) ok('moldura comum: barra de cima, navegação embaixo e trilho lateral');
else falha('moldura comum incompleta: use body.kf-casca, kf-barra, kf-nav e kf-trilho (ANEXOS.md, Anexo IX)');
if (/KitFacil\.topo\.html\(\s*\{\s*principal:\s*true/.test(codigo)) ok('área superior direita: nuvem, presente e balão (KitFacil.topo)');
else falha('a tela principal não usa KitFacil.topo.html({ principal: true }) (nuvem, presente e balão)');
/* Kit 0.7.0 (Anexo IX, Arts. 59, 60 e 93): barra baixa com a ação principal no centro e "Mais" (tela com os Ajustes por
   último); trilho com Mais e Ajustes no pé. Os apps ainda em 0.x seguem a navegação antiga até a vez de cada um
   (Art. 93, § 2º): para eles, a falta da moldura nova é aviso, e vale a conferência antiga (Ajustes na navegação). */
const molduraNova = /KitFacil\.nav\.barra\(/.test(codigo) && /KitFacil\.nav\.trilho\(/.test(codigo);
const segueConta = !/^0\./.test(versao);
const navAj = (codigo.match(/KitFacil\.nav\.ajustes\(/g) || []).length;
if (molduraNova) ok('navegação do Kit 0.7.0: ação principal no centro, Mais e trilho com Ajustes no pé (KitFacil.nav.barra e .trilho)');
else if (segueConta) falha('a versão 1.x segue o Conta Fácil: use KitFacil.nav.barra e KitFacil.nav.trilho (Anexo IX, Arts. 59, 60 e 93)');
else {
  aviso('navegação antiga: na vez deste app seguir o Conta Fácil, troque por KitFacil.nav.barra e KitFacil.nav.trilho (Anexo IX, Art. 93, § 2º)');
  if (navAj >= 2 || (/KitFacil\.nav\.ajustes\(\s*['"]nav['"]/.test(codigo) && /KitFacil\.nav\.ajustes\(\s*['"]trilho['"]/.test(codigo))) ok('Ajustes na navegação: barra de baixo e trilho (KitFacil.nav.ajustes)');
  else falha('Ajustes precisa estar na barra de baixo e no trilho: use KitFacil.nav.ajustes("nav") e KitFacil.nav.ajustes("trilho")');
}
// um relógio só (Art. 72, § 1º): o app não troca as durações do Kit por baixo
if (/Element\.prototype\.animate\s*=/.test(codigo)) falha('o app troca Element.prototype.animate: as durações são as do Kit (KitFacil.movimento, --kf-ms)');
else ok('um relógio só: o app não troca as durações do Kit');
if (/novidades\s*:\s*\[/.test(codigo)) ok('novidades da versão informadas ao Kit'); else aviso('KitFacil.iniciar sem novidades: quem atualiza o app não vê o que mudou');
if (/KitFacil\.ajustes\.html\(/.test(codigo) && /KitFacil\.ajustes\.ligar\(/.test(codigo)) ok('Ajustes em guias (KitFacil.ajustes)');
else falha('a tela de Ajustes não usa KitFacil.ajustes.html e KitFacil.ajustes.ligar');
if (/abrirAjustes\s*:/.test(codigo) && /emAjustes\s*:/.test(codigo)) ok('item Ajustes da navegação ligado à tela de Ajustes do app');
else falha('KitFacil.iniciar sem abrirAjustes e emAjustes (o item Ajustes da navegação não saberia abrir os Ajustes)');
/* ---------- Kit 0.9.0: componentes com as medidas comuns (lei 6) ---------- */
// botão, segmento, cartão, faixa e guias do app usam as medidas do Kit; guias de uma tela são as do Kit (kf-abas)
{
  const estilos = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]);
  for (const f of (await arquivosDoRepo()).filter(f => f.endsWith('.css') && !f.startsWith('comum/') && !f.startsWith('tests/'))) estilos.push(await ler(f));
  const css = estilos.join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@(media|supports)[^{]*\{/g, '');
  const COMP = /^\.(btn|seg|card|cartao|banner|faixa|tabs?|abas?|chip)(\.[\w-]+)*(\s*>?\s*(button|label\s*>\s*span|label\s*>\s*input:checked\s*\+\s*span))?(\[[^\]]*\])?(:[\w-]+)?$/;
  const medida = v => /^(0|99px|999px|50%|inherit|var\(--kf-[\w-]+\)|calc\(var\(--kf-[\w-]+\)[^;]*\))$/.test(v.replace(/!important\s*$/, '').trim());
  const erros = new Set();
  for (const [, sel, dec] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const comps = sel.split(',').map(x => x.trim()).filter(x => COMP.test(x));
    if (!comps.length) continue;
    const r = (dec.match(/(?:^|;)\s*border-radius\s*:\s*([^;]+)/) || [])[1];
    if (r && !medida(r)) erros.add(`${comps[0]} com canto ${r.trim()} (use var(--kf-r-btn) ou var(--kf-r-cartao))`);
    const h = (dec.match(/(?:^|;)\s*min-height\s*:\s*([^;]+)/) || [])[1];
    if (h && /^\.btn/.test(comps[0]) && !medida(h)) erros.add(`${comps[0]} com altura ${h.trim()} (use var(--kf-btn-h) ou var(--kf-btn-h-p))`);
    if (comps.some(c => /^\.seg\b.*(aria-pressed="?true|:checked)/.test(c))) {
      const bg = (dec.match(/(?:^|;)\s*background(?:-color)?\s*:\s*([^;]+)/) || [])[1] || '';
      if (bg && !/var\(--kf-seg-on\)/.test(bg)) erros.add(`${comps[0]} com fundo ${bg.trim()}: o segmento escolhido é claro, como o do Kit (var(--kf-seg-on))`);
    }
  }
  // a barra de baixo e o trilho também são role="tablist"; o resto tem de ser a guia do Kit
  const abasProprias = [...codigo.matchAll(/<[a-z]+[^<>]*role="tablist"[^<>]*>/g)].filter(m => !/kf-abas|kf-nav|kf-trilho/.test(m[0] + codigo.slice(m.index + m[0].length, m.index + m[0].length + 300))).length;
  const classesAbas = (codigo.match(/class="(?:tabs|abas|g-abas|guias)[\s"]/g) || []).length;
  if (classesAbas) erros.add(`${classesAbas} barra(s) de guias própria(s) (class="tabs"/"abas"): use KitFacil.ui.abas`);
  if (abasProprias > 0) erros.add(`${abasProprias} lista(s) de guias própria(s) (role="tablist"): use KitFacil.ui.abas`);
  if (erros.size) [...erros].forEach(e => falha('componente fora do padrão (Kit 0.9.0): ' + e)); else ok('botões, segmentos, cartões, faixas e guias nas medidas do Kit');
}
if (/aoEstado\s*:/.test(codigo)) aviso('aoEstado no motor de sincronização: o estado da nuvem já é mostrado pelo kit; confira se não há um indicador duplicado');

console.log(falhas.length ? `\n${falhas.length} falha(s).` : `\nTudo certo${avisos.length ? ` (${avisos.length} aviso(s))` : ''}.`);
process.exit(falhas.length ? 1 : 0);
