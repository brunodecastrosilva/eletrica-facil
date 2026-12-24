/* App de orçamento · motor: documentos, contas, clientes, serviços salvos, datas e o Kit Fácil.
   A folha em que o documento é montado fica em editor.js; as telas, em telas.js; o papel do cliente (tela, PDF, mensagem e recibo), em
   documento.js; o login com o Google e a nuvem, em conta.js; a moldura e o arranque, em casca.js. */
"use strict";
const VERSAO = '7.1.0';
const NOME = 'Orçamento Fácil'; // provisório: o Bruno ainda vai escolher
const KEY = 'orcamentofacil.';  // as chaves eletricafacil.* são do app antigo: este app nunca grava nelas

/* ---------- utilidades ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const novoId = () => [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(36).padStart(2, '0')).join('').slice(0, 14);
const plural = (n, s, p) => `${n.toLocaleString('pt-BR')} ${n === 1 ? s : p}`;
const norm = s => String(s || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const soma = (L, f) => L.reduce((a, x) => a + (f(x) || 0), 0);
const txt = (v, n) => String(v ?? '').trim().slice(0, n);
const DIA = 864e5;
const BRL = c => (Math.round(c || 0) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const num = v => (+v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
const lerNum = s => { const v = parseFloat(String(s ?? '').trim().replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return Number.isFinite(v) && v > 0 ? Math.min(99999, Math.round(v * 100) / 100) : 0; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const deISO = s => { const [a, m, d] = String(s).split('-').map(Number); return new Date(a, (m || 1) - 1, d || 1); };
const ehISO = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
// nos testes, ?hoje=AAAA-MM-DD fixa o dia (só em endereço local)
const HOJE_FIXO = (() => { const m = /[?&]hoje=(\d{4}-\d{2}-\d{2})/.exec(location.search); return m && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? m[1] : null; })();
const hojeISO = () => HOJE_FIXO || iso(new Date());
const maisDias = (s, n) => { const d = deISO(s); d.setDate(d.getDate() + n); return iso(d); };
const dataBR = s => deISO(s).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const dataLonga = s => deISO(s).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
const fmtTempo = m => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? (r ? `${h} h ${r}` : `${h} h`) : `${r} min`; };
const soDigitos = s => String(s || '').replace(/\D/g, '');
function fone(s) { const d = soDigitos(s); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : String(s || '').trim(); }
// telefone copiado com o código do país (+55) perde o 55; sem DDD, fica como foi digitado
const foneGuardar = s => { let d = soDigitos(s); if (d.length > 11 && d.startsWith('55')) d = d.slice(2); return d.length === 10 || d.length === 11 ? d : txt(s, 30); };
const foneOk = s => /^\d{10,11}$/.test(foneGuardar(s));
// CNPJ: desde julho de 2026 a Receita também emite com letras nas doze primeiras posições
const cnpjDe = s => { const c = String(s || '').toUpperCase().replace(/[\s./-]/g, ''); return /^[0-9A-Z]{12}\d{2}$/.test(c) ? c : ''; };
function docFiscal(s) {
  const d = soDigitos(s), c = cnpjDe(s);
  if (c) return 'CNPJ ' + c.replace(/(.{2})(.{3})(.{3})(.{4})(.{2})/, '$1.$2.$3/$4-$5');
  return d.length === 11 ? 'CPF ' + d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : String(s || '').trim();
}
// o Kit não conhece o CNPJ com letras: com 10 ou 11 números no meio, ele o tomaria por um telefone
const chavePix = k => { const c = cnpjDe(k); return /[A-Z]/.test(c) ? c : KitFacil.pix.chave(k); };
const primeiroNome = s => String(s || '').trim().split(/\s+/)[0] || '';

/* ---------- armazenamento ---------- */
const LS = {
  get(k, def) { try { const v = localStorage.getItem(KEY + k); return v ? JSON.parse(v) : def; } catch { return def; } },
  set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(KEY + k); } catch {} },
};

/* ---------- modelo ----------
   Um objeto só (orcamentofacil.dados). Cada lista tem registros com id, e a sincronização junta registro a registro.
   Dinheiro em centavos; tempo em minutos; datas AAAA-MM-DD.
   eu        um registro só, id "eu": { nome, fone, doc, cidade, pix, hora (centavos), ganho, custo, horas (por semana), dur, validade }
   clientes  { id, nome, fone, end, doc }
   servicos  { id, nome, modo: hora | fixo, min, preco, un, uso }
   docs      { id, tipo: orc | rel, num, etapa: rascunho | enviado | aprovado | recusado, em (criado), enviado, cli (id do
               cliente), cliente: cópia dos dados dele, itens: [{ id, tipo: serv | mat | desl, nome, q, un, modo, min, hora, preco }],
               feito (rel), ini, apos, dias, pag, pagTxt, dur, garAd (meses), validade, desc, obs, pagos: [{ id, v, meio, em, tot }] } */
const COLLS = ['eu', 'clientes', 'servicos', 'docs'];
const UNIDADES = [['un', 'unidade'], ['m²', 'm²'], ['m', 'metro'], ['h', 'hora'], ['dia', 'dia'], ['visita', 'visita'], ['kg', 'kg'], ['L', 'litro'], ['peça', 'peça']];
const MEIOS = ['Pix', 'Dinheiro', 'Cartão', 'Transferência'];
const PAGS = { fim: ['Tudo no fim', 0], metade: ['Metade antes, metade no fim', 50], trinta: ['30% antes, o resto no fim', 30], antes: ['Tudo antes de começar', 100], outro: ['De outro jeito', 0] };
const EU_PADRAO = { id: 'eu', nome: '', fone: '', doc: '', cidade: '', pix: '', hora: 0, ganho: 0, custo: 0, horas: 0, dur: true, validade: 10 };
const LIM = 99999999; // R$ 999.999,99
/* tudo o que entra (aparelho, nuvem ou arquivo) passa por aqui: tipo e tamanho certos */
const cent = v => clamp(Math.round(+v || 0), 0, LIM), int = (v, a, b, p) => Number.isFinite(+v) && v !== null && v !== '' ? clamp(Math.round(+v), a, b) : p;
const data = v => ehISO(v) ? v : '', umDe = (v, L, p) => L.includes(v) ? v : p;
const idOk = v => /^[\w-]{1,40}$/.test(v || '') ? v : novoId();
const limparItem = i => ({ id: idOk(i.id), tipo: umDe(i.tipo, ['serv', 'mat', 'desl'], 'serv'), nome: txt(i.nome, 120), q: clamp(+i.q || 1, 0.01, 99999), un: txt(i.un, 12) || 'un', modo: umDe(i.modo, ['hora', 'fixo'], 'fixo'), min: int(i.min, 0, 60000, 0), hora: cent(i.hora), preco: cent(i.preco) });
const limparCliente = c => ({ nome: txt(c.nome, 80), fone: txt(c.fone, 30), end: txt(c.end, 160), doc: txt(c.doc, 24) });
const LIMPAR = {
  eu: r => ({ id: 'eu', nome: txt(r.nome, 80), fone: txt(r.fone, 30), doc: txt(r.doc, 24), cidade: txt(r.cidade, 60), pix: txt(r.pix, 90), hora: cent(r.hora), ganho: cent(r.ganho), custo: cent(r.custo), horas: int(r.horas, 0, 100, 0), dur: r.dur !== false, validade: int(r.validade, 1, 365, 10) }),
  clientes: r => ({ id: idOk(r.id), ...limparCliente(r) }),
  servicos: r => ({ id: idOk(r.id), nome: txt(r.nome, 120), modo: umDe(r.modo, ['hora', 'fixo'], 'fixo'), min: int(r.min, 0, 60000, 0), preco: cent(r.preco), un: txt(r.un, 12) || 'un', uso: int(r.uso, 0, 1e6, 0) }),
  docs: r => ({ id: idOk(r.id), tipo: umDe(r.tipo, ['orc', 'rel'], 'orc'), num: int(r.num, 0, 999999, 0), etapa: umDe(r.etapa, ['rascunho', 'enviado', 'aprovado', 'recusado'], 'rascunho'), em: data(r.em) || hojeISO(), enviado: data(r.enviado), cli: txt(r.cli, 40), cliente: limparCliente(r.cliente || {}),
    itens: (Array.isArray(r.itens) ? r.itens : []).slice(0, 300).filter(Boolean).map(limparItem), feito: data(r.feito), ini: data(r.ini), apos: int(r.apos, 0, 365, 3), dias: int(r.dias, 1, 365, 1), pag: umDe(r.pag, Object.keys(PAGS), 'fim'), pagTxt: txt(r.pagTxt, 200),
    dur: r.dur !== false, garAd: int(r.garAd, 0, 120, 0), validade: int(r.validade, 1, 365, 10), desc: cent(r.desc), obs: txt(r.obs, 1500),
    pagos: (Array.isArray(r.pagos) ? r.pagos : []).slice(0, 100).filter(Boolean).map(p => ({ id: idOk(p.id), v: cent(p.v), meio: umDe(p.meio, MEIOS, 'Pix'), em: data(p.em) || hojeISO(), tot: cent(p.tot) })) }),
};
function arrumar(o) {
  if (!o || typeof o !== 'object' || o.v !== 1) return null;
  const b = { v: 1 };
  for (const c of COLLS) { const vistos = new Set(); b[c] = (Array.isArray(o[c]) ? o[c] : []).filter(r => r && typeof r === 'object' && r.id != null).map(LIMPAR[c]).filter(r => !vistos.has(r.id) && vistos.add(r.id)); }
  return b;
}
let DB = arrumar(LS.get('dados', null)) || { v: 1, eu: [], clientes: [], servicos: [], docs: [] };
const eu = () => DB.eu[0] || EU_PADRAO;
const mudarEu = o => { if (DB.eu[0]) Object.assign(DB.eu[0], o); else DB.eu = [{ ...EU_PADRAO, ...o }]; };
const doc = id => DB.docs.find(d => d.id === id);

/* ---------- contas ---------- */
const precoUn = i => i.modo === 'hora' ? Math.round(i.min * i.hora / 60) : i.preco;
const totalItem = i => Math.round(i.q * precoUn(i));
function conta(d) {
  const de = t => soma(d.itens.filter(i => i.tipo === t), totalItem), mao = de('serv'), mat = de('mat'), desl = de('desl');
  const sub = mao + mat + desl, desc = Math.min(d.desc, sub), total = sub - desc, pago = soma(d.pagos, p => p.v);
  return { mao, mat, desl, sub, desc, total, pago, falta: Math.max(0, total - pago), minutos: soma(d.itens.filter(i => i.modo === 'hora'), i => i.min * i.q) };
}
// o que cobrar agora: a entrada combinada ou o que falta
function cobrar(d, c = conta(d)) {
  const ent = d.tipo === 'orc' ? Math.round(c.total * PAGS[d.pag][1] / 100) : 0;
  return ent && c.pago < ent && ent < c.total ? { v: ent - c.pago, que: 'entrada' } : { v: c.falta, que: c.pago ? 'restante' : 'total' };
}
const ESTADOS = { rascunho: 'Falta enviar', enviado: 'Esperando resposta', cobrar: 'Falta receber', recebido: 'Recebido', recusado: 'Recusado' };
function estado(d, c = conta(d)) {
  if (d.etapa === 'rascunho' || d.etapa === 'recusado') return d.etapa;
  if (c.total > 0 && !c.falta) return 'recebido';
  return d.etapa === 'aprovado' || d.tipo === 'rel' ? 'cobrar' : 'enviado';
}
const numero = d => d.num ? String(d.num).padStart(4, '0') : '';
const nomeTipo = d => d.tipo === 'rel' ? 'Relatório de serviço' : 'Orçamento';
const nomeDoc = d => `${d.tipo === 'rel' ? 'Relatório' : 'Orçamento'}${d.num ? ' ' + numero(d) : ''}`;
// o número só nasce quando o documento fica pronto, para um rascunho abandonado não deixar buraco
const darNumero = d => { if (!d.num) d.num = Math.max(0, ...DB.docs.map(x => x.num)) + 1; };
function novoDoc(tipo) { const e = eu(); return LIMPAR.docs({ id: novoId(), tipo, em: hojeISO(), feito: tipo === 'rel' ? hojeISO() : '', dur: e.dur, validade: e.validade }); }
const tituloDoc = d => { const L = d.itens.filter(i => i.tipo === 'serv'); return !L.length ? '' : L.length === 1 ? L[0].nome : `${L[0].nome} e mais ${L.length - 1}`; };

/* A hora de trabalho: o que quer ganhar mais o que gasta, dividido pelas horas que o cliente paga.
   São 48 semanas de trabalho no ano: sobram 4 para descanso, feriados e imprevistos. */
const calcularHora = (ganho, custo, horas) => horas > 0 ? Math.ceil((ganho + custo) * 12 / (horas * 48) / 100) * 100 : 0;

/* serviço usado fica salvo com o tempo e o preço: da próxima vez, entra com um toque */
function guardarServico(i) {
  if (i.tipo !== 'serv' || !i.nome) return;
  const s = DB.servicos.find(x => norm(x.nome) === norm(i.nome)), o = { modo: i.modo, min: i.min, preco: i.modo === 'fixo' ? i.preco : 0, un: i.un };
  if (s) Object.assign(s, o); else DB.servicos.push({ id: novoId(), nome: i.nome, uso: 1, ...o });
}
const itemDe = s => limparItem({ id: novoId(), tipo: 'serv', nome: s.nome, un: s.un, modo: s.modo, min: s.min, hora: s.modo === 'hora' ? eu().hora : 0, preco: s.preco });
const precoServico = s => s.modo === 'hora' ? Math.round(s.min * eu().hora / 60) : s.preco;
const servicosPorUso = () => [...DB.servicos].sort((a, b) => b.uso - a.uso || a.nome.localeCompare(b.nome, 'pt-BR'));
const clientesEmOrdem = () => [...DB.clientes].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
// o cadastro do cliente acompanha o que foi escrito no documento
function guardarCliente(d) {
  if (!d.cliente.nome) return;
  let c = DB.clientes.find(x => x.id === d.cli);
  if (!c) { c = { id: novoId(), ...d.cliente }; DB.clientes.push(c); d.cli = c.id; } else Object.assign(c, d.cliente);
}

/* ---------- gravar ---------- */
let pintarPendente = false;
function salvar({ quieto = false } = {}) {
  if (!LS.set('dados', DB)) avisar('O armazenamento do aparelho está cheio. Baixe uma cópia de segurança nos Ajustes.');
  CONTA.agendar(); if (!quieto) agendarPintura();
}
function agendarPintura() { if (pintarPendente) return; pintarPendente = true; requestAnimationFrame(() => { pintarPendente = false; if (typeof render === 'function') render(); }); }
// outra aba mudou os dados
addEventListener('storage', e => { if (e.key === KEY + 'dados') { const b = arrumar(LS.get('dados', null)); if (b) { DB = b; CONTA.recarregar(); agendarPintura(); } } });

/* ---------- Kit Fácil ---------- */
const avisar = (m, acao) => KitFacil.avisar(m, acao);
const abrirJanela = ({ alto = false, ...o }) => KitFacil.dialogo.abrir({ ...o, classe: alto ? 'kf-alto' : '' });
const fecharJanela = quieto => KitFacil.dialogo.fechar(quieto);
const confirmar = (titulo, texto, ok, aoConfirmar, desfaz = 'Não dá para desfazer.') => KitFacil.dialogo.confirmar({ titulo, texto, desfaz, ok, perigo: /^(Excluir|Remover|Apagar)/.test(ok), aoConfirmar });
KitFacil.iniciar({
  // "app" segue o nome do repositório: é ele que a regra das avaliações aceita; o prefixo separa os dados dos do app antigo
  app: 'eletrica-facil', prefixo: KEY, nome: NOME, versao: VERSAO, icone: 'icons/icon-192.png',
  resumo: 'Orçamento, relatório de serviço e recibo para quem trabalha por conta própria.',
  tela: () => (typeof tab !== 'undefined' ? tab : 'inicio'), exemploDados: 'os documentos, os clientes e os serviços',
  abrirAjustes: secao => { if (secao || tab !== 'ajustes') abrirAjustes(); else fecharAjustes(); },
  emAjustes: () => typeof tab !== 'undefined' && tab === 'ajustes',
  novidades: [{ versao: '7.1.0', itens: ['O orçamento inteiro em uma tela só: toque no que quiser mudar, na ordem que preferir, com o total sempre à vista.', 'Serviço já usado entra com um toque, sem sair da folha.', 'O valor da sua hora e a conta para descobrir ficam na mesma janela.'] }, { versao: '7.0.0', itens: ['App novo, para qualquer serviço: uma pergunta por vez, do orçamento ao recibo.', 'O preço sai da sua hora de trabalho, e o app ajuda a descobrir quanto ela vale.', 'Entre com a conta Google e continue no celular, no tablet ou no computador.'] }],
  ocupado: () => typeof tab === 'undefined' || KitFacil.abertura.ativa() || tab === 'editor',
  copia: { descricao: 'Baixe um arquivo com os documentos, os clientes, os serviços e os seus dados.', baixar: () => KitFacil.copia.baixar(DB, 1), restaurar: f => restaurarCopia(f) },
  textos: { notificacoes: `O ${NOME} não envia notificações. O que falta enviar ou receber aparece no Início.` },
  privacidade: ['Documentos, clientes, serviços e os seus dados ficam guardados neste aparelho.', 'O cliente só recebe o que você envia. As horas e o valor da sua hora não aparecem para ele.', 'Os dados dos clientes são responsabilidade sua: guarde só o que o serviço pede.'],
});
KitFacil.tema.iniciar({ chave: KEY + 'pref', cores: { claro: '#FFFFFF', escuro: '#171412' } });
async function restaurarCopia(arquivo) {
  const r = await KitFacil.copia.ler(arquivo), b = r && r.esquema === 1 && arrumar(r.dados);
  if (!b) { avisar(`Este arquivo não é uma cópia do ${NOME}.`); return; }
  confirmar('Restaurar a cópia?', `O arquivo tem ${plural(b.docs.length, 'documento', 'documentos')} e ${plural(b.clientes.length, 'cliente', 'clientes')}. Os dados de agora são trocados por eles${CONTA.ligada() ? ', também na sua conta' : ''}.`, 'Restaurar cópia', () => { DB = b; salvar(); avisar('Cópia restaurada.'); });
}
// o app antigo deixou documentos neste aparelho? (só lê)
const temAntigos = () => { try { return JSON.parse(localStorage.getItem('eletricafacil.docs') || '[]').some(d => d && !d.exemplo); } catch { return false; } };
