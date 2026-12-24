/* App de orçamento · moldura (navegação e troca de tela), ações, Ajustes, abertura e arranque. */
"use strict";
let tab = 'inicio';
const TELAS = { inicio: viewInicio, documentos: viewDocumentos, servicos: viewServicos, clientes: viewClientes, mais: viewMais };
const TITULOS = { inicio: 'Início', documentos: 'Documentos', servicos: 'Serviços', clientes: 'Clientes', mais: 'Mais', ajustes: 'Ajustes', editor: 'Documento' };
function irPara(t) {
  if (t === 'ajustes') { abrirAjustes(); return; }
  sairDosAjustes(); fecharJanela(true); if (tab === 'editor') { sairEditor(t); return; }
  if (t === 'documentos' && !largo()) docAberto = ''; tab = t; camada(false); render(); scrollTo({ top: 0 });
}
function pintarNav() {
  const it = (id, rotulo, icone) => ({ id, rotulo, icone, atual: tab === id }), por = (el, h) => { if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; } };
  const i = it('inicio', 'Início', I.inicio), d = it('documentos', 'Documentos', I.docs), s = it('servicos', 'Serviços', I.servicos);
  por($('#tabs'), KitFacil.nav.barra({ itens: [i, d, s], mais: { atual: ['mais', 'clientes'].includes(tab) } }));
  por($('#trilho'), KitFacil.nav.trilho({ itens: [i, d, s, it('clientes', 'Clientes', I.pessoa)], mais: { atual: tab === 'mais' } }));
}
/* o botão voltar do aparelho: sai da folha, com tudo salvo, ou volta do documento para a lista */
let naCamada = false, ignorar = 0;
function camada(on) { if (on === naCamada) return; naCamada = on; try { if (on) history.pushState({ camada: true }, ''); else if (history.state && history.state.camada) { ignorar++; history.back(); } } catch {} }
addEventListener('popstate', () => {
  if (ignorar) { ignorar--; return; }
  if (tab === 'ajustes') { if (!(history.state && history.state.ajustes)) { tab = tabAntes; fecharJanela(true); render(); scrollTo({ top: 0 }); } return; }
  if (!naCamada || (history.state && history.state.camada)) return;
  naCamada = false; if (KitFacil.dialogo.aberto()) { fecharJanela(); camada(true); return; }
  if (tab === 'editor') sairEditor(); else { docAberto = ''; render(); }
});

/* ---------- ações ---------- */
const D = b => doc(b.dataset.id);
const mudar = (d, o, msg) => { const antes = { etapa: d.etapa, enviado: d.enviado }; Object.assign(d, o); salvar(); avisar(msg, { label: 'Desfazer', run: () => { const x = doc(d.id); if (x) { Object.assign(x, antes); salvar(); } } }); };
function marcarEnviado(d) { const antes = { etapa: d.etapa, enviado: d.enviado }; ed = null; guardarEditor(); d.etapa = 'enviado'; d.enviado = hojeISO(); salvar({ quieto: true }); abrirDoc(d.id); avisar('Marcado como enviado.', { label: 'Não enviei', run: () => { const x = doc(d.id); if (x) { Object.assign(x, antes); salvar(); } } }); }
const editar = d => { const ir = () => { d.etapa = 'rascunho'; abrirEditor(d); }; if (d.etapa === 'rascunho') abrirEditor(d);
  else if (estado(d) === 'cobrar' || estado(d) === 'recebido') confirmar('Mudar o documento?', `${d.tipo === 'orc' ? 'O cliente já aprovou, e a lei pede um novo acordo para mudar.' : 'O cliente já recebeu este relatório.'} O documento volta para rascunho e precisa ser enviado de novo.${d.pagos.length ? ' Os recibos continuam.' : ''}`, 'Mudar o documento', ir, ''); else ir(); };
const porTempo = (i, m) => { i.min = m; $('#p-min').value = fmtTempo(m); marcarTempo(i); vivo(); salvar({ quieto: true }); };
const ACOES = {
  comecar: b => comecar(b.dataset.v), 'sair-editor': () => sairEditor(), abrir: b => abrirLinha(b.dataset.v), 'novo-item': b => novoItem(b.dataset.v), previa: () => janelaPrevia(),
  'usar-cliente': b => { const d = fDoc(); usarCliente(d, DB.clientes.find(c => c.id === b.dataset.id)); if (d.cliente.fone) abrirLinha('cliente'); else { vivo(); pintarSugestoes(); salvar({ quieto: true }); $('#p-fone').focus(); } },
  somar: b => somarServico(DB.servicos.find(s => s.id === b.dataset.id)),
  cont: b => { const i = itemAberto(), n = +b.dataset.v, p = passoTempo(n < 0 ? i.min - 1 : i.min); porTempo(i, clamp((n > 0 ? Math.floor(i.min / p) + 1 : Math.ceil(i.min / p) - 1) * p, 15, 60000)); }, minutos: b => porTempo(itemAberto(), +b.dataset.v),
  modo: b => { const i = itemAberto(); if (i.modo === b.dataset.v) return; if (b.dataset.v === 'fixo') { i.preco ||= Math.round(i.min * i.hora / 60); i.modo = 'fixo'; } else { i.modo = 'hora'; i.min ||= 60; i.hora ||= eu().hora; } vivo(); salvar(); },
  'item-tirar': b => { const d = fDoc(), k = d.itens.findIndex(i => i.id === b.dataset.id), i = d.itens[k]; fecharJanela(); d.itens.splice(k, 1); salvar(); avisar('Item tirado.', { label: 'Desfazer', run: () => { const x = doc(d.id); if (x) { x.itens.splice(k, 0, i); salvar(); } } }); },
  quando: b => { fDoc().ini = b.dataset.v === 'dia' ? fDoc().ini || maisDias(hojeISO(), 1) : ''; render(); }, pag: b => { fDoc().pag = b.dataset.v; render(); }, dur: b => { fDoc().dur = b.dataset.v === '1'; render(); }, garad: b => { fDoc().garAd = +b.dataset.v; render(); },
  // o link abre o WhatsApp; aqui o documento é conferido, ganha número e fica marcado
  enviar: b => { const d = fDoc(); if (!pronto(d)) return false; const url = linkWhats(d.cliente.fone, mensagem(d)); if (b.isConnected) { b.href = url; setTimeout(() => marcarEnviado(d), 60); return true; } window.open(url, '_blank', 'noopener'); marcarEnviado(d); return false; },
  pdf: async b => { const d = D(b), env = b.dataset.env; if (env) { if (!pronto(d)) return; b = $('.ed-pe [data-act="pdf"]'); } darNumero(d); if (await gerarPDF(b, () => montarPDF(d), nomeArquivo(d.tipo === 'rel' ? 'relatorio' : 'orcamento', d, numero(d))) && env && ed && ed.id === d.id) marcarEnviado(d); },
  'abrir-doc': b => { const d = D(b); if (d.etapa === 'rascunho' && !d.pagos.length) abrirEditor(d); else abrirDoc(d.id); }, 'fechar-doc': () => { docAberto = ''; camada(false); render(); }, filtro: b => { filtro = b.dataset.v; if (largo()) docAberto = ''; render(); },
  editar: b => editar(D(b)), aprovar: b => mudar(D(b), { etapa: 'aprovado' }, 'Aprovado.'), recusar: b => mudar(D(b), { etapa: 'recusado' }, 'Marcado como recusado.'), reabrir: b => mudar(D(b), { etapa: 'rascunho' }, 'Voltou para rascunho.'),
  receber: b => janelaReceber(D(b)), recibo: b => { const d = D(b), p = d.pagos.find(x => x.id === b.dataset.p); gerarPDF(b, () => montarRecibo(d, p), nomeArquivo('recibo', d, reciboNum(d, p))); },
  'tirar-pago': b => { const d = D(b), p = d.pagos.find(x => x.id === b.dataset.p); confirmar('Excluir este recebimento?', `O recibo de ${BRL(p.v)} deixa de existir aqui. O que já foi enviado continua com o cliente.`, 'Excluir recebimento', () => { const x = doc(d.id); x.pagos = x.pagos.filter(y => y.id !== p.id); salvar(); avisar('Recebimento excluído.'); }); },
  duplicar: b => { const d = D(b), n = LIMPAR.docs({ ...JSON.parse(JSON.stringify(d)), id: novoId(), num: 0, etapa: 'rascunho', em: hojeISO(), enviado: '', pagos: [], ini: '', feito: d.tipo === 'rel' ? hojeISO() : '' }); n.itens.forEach(i => { i.id = novoId(); }); DB.docs.push(n); n.cli = ''; n.cliente = limparCliente({}); abrirEditor(n); abrirLinha('cliente', { foco: '#p-nome' }); },
  'excluir-doc': b => { const d = D(b); confirmar(`Excluir ${d.tipo === 'rel' ? 'este relatório' : 'este orçamento'}?`, `${d.pagos.length ? 'Saem também os recibos dele. ' : ''}O que já foi enviado continua com o cliente.`, 'Excluir documento', () => { DB.docs = DB.docs.filter(x => x.id !== d.id); docAberto = ''; if (tab === 'editor') { tab = ed.volta; ed = null; guardarEditor(); } camada(false); salvar(); avisar('Documento excluído.'); }); },
  'minha-hora': () => janelaHora(), servico: b => janelaServico(DB.servicos.find(s => s.id === b.dataset.id)), 'excluir-servico': b => { const id = b.dataset.id; confirmar('Excluir este serviço?', 'Os documentos que já usam o serviço não mudam.', 'Excluir serviço', () => { DB.servicos = DB.servicos.filter(s => s.id !== id); salvar(); avisar('Serviço excluído.'); }); },
  cliente: b => janelaCliente(DB.clientes.find(c => c.id === b.dataset.id)), 'orc-cliente': b => comecar('orc', DB.clientes.find(c => c.id === b.dataset.id)), 'excluir-cliente': b => { const id = b.dataset.id; confirmar('Excluir este cliente?', 'O nome continua nos documentos que você já fez para ele.', 'Excluir cliente', () => { DB.clientes = DB.clientes.filter(c => c.id !== id); salvar(); avisar('Cliente excluído.'); }); },
  eu: janelaEu, antigos: () => { location.href = 'antigos.html'; }, abertura: () => aberturaAbrir(true),
  conta: () => CONTA.janela(), 'conta-entrar': async b => { b.disabled = true; const ok = await CONTA.entrar(); b.disabled = false; if (ok) { if (KitFacil.dialogo.aberto() && $('.kf-dlg [data-conta-corpo]')) fecharJanela(); render(); } }, 'conta-agora': async () => { if (await CONTA.agora({ manual: true })) avisar('Tudo sincronizado.'); }, 'conta-sair': () => CONTA.sair(), 'conta-excluir': () => CONTA.excluir(),
};
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-kf-ir], [data-act]'); if (!b) return;
  if (b.dataset.kfIr) { e.preventDefault(); irPara(b.dataset.kfIr); return; }
  const fn = ACOES[b.dataset.act]; if (fn && fn(b) !== true) e.preventDefault();
});
// "Restaurar padrões de fábrica" é do Kit, que apagaria também os dados do app antigo: aqui saem só os deste
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-kf="restaurar-fabrica"]'); if (!b) return; e.preventDefault(); e.stopPropagation();
  confirmar('Restaurar os padrões de fábrica?', `O app volta como novo neste aparelho: saem os documentos, os clientes, os serviços e os ajustes.${CONTA.ligada() ? ' O que já está na sua conta continua nela.' : ' Para guardar os dados, baixe antes uma cópia de segurança.'}`, 'Apagar e recomeçar', async () => { await CONTA.fabrica(); for (const k of Object.keys(localStorage)) if (k.startsWith(KEY) || k.startsWith('kitfacil.eletrica-facil.')) localStorage.removeItem(k); location.replace(location.pathname + location.search); }); }, true);

/* ---------- desenhar ---------- */
function render() {
  if (tab === 'editor' && !fDoc()) { ed = null; guardarEditor(); tab = 'inicio'; camada(false); }
  const v = $('#view'), tela = tab === 'ajustes' ? viewAjustes : tab === 'editor' ? viewEditor : TELAS[tab], chave = tab === 'editor' ? 'editor-' + ed.id : tab === 'documentos' && !largo() ? 'documentos-' + docAberto : tab, trocou = v.dataset.tela !== chave; v.dataset.tela = chave;
  document.body.classList.toggle('em-editor', tab === 'editor'); document.body.classList.toggle('em-doc', tab === 'documentos' && !!docAberto); pintarNav();
  const at = document.activeElement, volta = !trocou && at && v.contains(at) ? at.id ? '#' + CSS.escape(at.id) : at.dataset.act ? `[data-act="${at.dataset.act}"]${['id', 'v', 'p'].filter(k => at.dataset[k] != null).map(k => `[data-${k}="${CSS.escape(at.dataset[k])}"]`).join('')}` : '' : '';
  const desenhar = () => { v.innerHTML = `<section class="view v-${tab}">${tela.html()}</section>`; tela.ligar?.(v); KitFacil.campo.preparar(v); if (volta) $(volta, v)?.focus({ preventScroll: true }); };
  if (trocou) { desenhar(); KitFacil.movimento.entrar(v, { de: 'tela' }); document.title = tab === 'inicio' ? NOME : `${TITULOS[tab]} · ${NOME}`; } else KitFacil.movimento.redesenhar(v, desenhar);
  KitFacil.topo.atualizar();
}
addEventListener('scroll', () => $('#barra').classList.toggle('kf-rolou', scrollY > 4), { passive: true });
matchMedia('(min-width:1024px)').addEventListener('change', () => { if (tab === 'documentos' && !KitFacil.dialogo.aberto()) render(); });

/* ---------- Ajustes ---------- */
let tabAntes = 'inicio';
function abrirAjustes() { if (tab === 'ajustes') return; tabAntes = tab; tab = 'ajustes'; try { history.pushState({ ajustes: true }, ''); } catch {} fecharJanela(true); render(); scrollTo({ top: 0 }); }
function fecharAjustes() { if (tab !== 'ajustes') return; if (history.state && history.state.ajustes) { history.go(history.state.kfAjPush ? -2 : -1); return; } tab = tabAntes; render(); }
function sairDosAjustes() { if (tab === 'ajustes' && history.state && history.state.ajustes) { tab = tabAntes; ignorar++; history.go(history.state.kfAjPush ? -2 : -1); } }
const viewAjustes = {
  html: () => KitFacil.ajustes.html({ resumos: { conta: CONTA.resumoConta(), sincronizacao: CONTA.resumoNuvem() }, produto: [
    { id: 'documento', titulo: 'Documento e hora', icone: '<path d="M7 3.500h7.500L19 8v12.500H6v-16a1 1 0 0 1 1-1zM9.500 12h6M9.500 16h6"/>', resumo: eu().nome || 'Seu nome, chave Pix e valor da hora', html: `<div class="kf-bloco"><h3>Seus dados no documento</h3><button type="button" class="kf-btn kf-sec" data-act="eu">Mudar os dados</button></div><div class="kf-bloco"><h3>Sua hora de trabalho</h3><p class="kf-ajuda">${eu().hora ? BRL(eu().hora) : 'Ainda sem valor.'}</p><button type="button" class="kf-btn kf-sec" data-act="hora-aj">Mudar o valor</button></div>` },
    { id: 'apresentacao', titulo: 'Apresentação', icone: '<path d="M8.500 5.500v13l10-6.500z"/>', resumo: 'As telas da primeira vez', html: '<div class="kf-bloco"><h3>Apresentação</h3><button type="button" class="kf-btn kf-sec" data-act="abertura">Rever a apresentação</button></div>' },
  ] }),
  ligar(v) { KitFacil.ajustes.ligar(v); CONTA.ligarAjustes(v); CONTA.preparar(); },
};
ACOES['hora-aj'] = () => { sairDosAjustes(); tab = 'servicos'; setTimeout(() => { render(); janelaHora(); }, 60); };

/* ---------- abertura ---------- */
function aberturaAbrir(rever = false) {
  let m = 120; const demo = () => `<div class="ab-d"><div class="tempo"><button type="button" class="redondo" data-ab data-v="-1" aria-label="Menos tempo no exemplo">${I.menos}</button><output aria-live="polite">${fmtTempo(m)}</output><button type="button" class="redondo" data-ab data-v="1" aria-label="Mais tempo no exemplo">${I.mais}</button></div><p class="ab-c"><span>${fmtTempo(m)} × R$ 60,00, a sua hora</span><b>${BRL(m * 100)}</b></p></div>`;
  const papel = `<div class="ab-f"><b>Orçamento 0001</b><span>Pintar a sala</span><i></i><span>Material</span><i></i><strong>R$ 840,00</strong></div>`;
  KitFacil.abertura.abrir({ rever, rotulo: `Apresentação do ${NOME}`, fim: rever ? 'Concluir' : 'Começar', extra: rever ? null : { rotulo: 'Entrar com o Google' }, telas: [
    { arte: papel, titulo: 'Tudo em uma folha só', texto: 'Cliente, serviços, prazo e total à vista. Toque no que quiser mudar, na ordem que preferir.' },
    { arte: demo, falada: true, titulo: 'O preço sai da sua hora', texto: 'Diga quanto tempo leva. O app faz a conta, e o cliente só vê o preço.' },
    { arte: `<div class="ab-f"><b>Recibo 0001-1</b><span>Recebi de Renata</span><i></i><strong>R$ 840,00</strong></div>`, titulo: 'Do envio ao recibo', texto: 'Mande pelo WhatsApp ou em PDF, com o Pix no valor certo. Quando o dinheiro entrar, o recibo já está pronto.' }],
    aoMontar: (el, { redesenharArte }) => el.addEventListener('click', e => { const b = e.target.closest('[data-ab]'); if (b) { m = clamp(m + b.dataset.v * 30, 30, 960); redesenharArte(); $(`[data-ab][data-v="${b.dataset.v}"]`, el)?.focus({ preventScroll: true }); } }),
    aoFechar: ({ como }) => { if (como === 'extra') return () => CONTA.janela(); } });
}

/* ---------- arranque ---------- */
KitFacil.campo.ligar();
$('#topo').outerHTML = KitFacil.topo.html({ principal: true });
CONTA.ligarTopo();
if (!KitFacil.abertura.vista()) try { localStorage.setItem('kitfacil.eletrica-facil.visto', JSON.stringify(VERSAO)); } catch {}
if (history.state && (history.state.camada || history.state.ajustes)) try { history.replaceState(null, ''); } catch {}
if (fDoc()) { tab = 'editor'; camada(true); } else ed = null; // recarregou no meio: continua na mesma folha
for (const k of Object.keys(localStorage)) if (k === KEY + 'fluxo' || k.startsWith(KEY + 'ponto-')) localStorage.removeItem(k); // sobras do passo a passo da 7.0
render(); CONTA.iniciar();
if (!DB.docs.length && !KitFacil.abertura.vista() && !(navigator.webdriver && !window.EF_TESTE_ABERTURA)) aberturaAbrir();
try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(e => console.warn('sw', e)); } catch (e) { console.warn('sw', e); }
