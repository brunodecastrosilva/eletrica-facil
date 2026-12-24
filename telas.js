/* App de orçamento · as telas: Início, Documentos (lista e documento aberto), Serviços, Clientes e Mais. */
"use strict";
const svgI = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  inicio: svgI('<path d="M4 11.500 12 5l8 6.500V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/>'),
  docs: svgI('<path d="M7 3.500h7.500L19 8v11.500a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1z"/><path d="M9.500 12h6M9.500 16h6"/>'),
  servicos: svgI('<path d="M4.500 4.500h7l8 8-7 7-8-8z"/><circle cx="8.500" cy="8.500" r=".8"/>'),
  pessoa: svgI('<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20c.8-3.700 3.700-5.500 7.500-5.500s6.700 1.800 7.500 5.500"/>'),
  eu: svgI('<rect x="3.500" y="5.500" width="17" height="13" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.5-1.500 1.600-2.200 3-2.200s2.500.7 3 2.200M14.500 10H18M14.500 14H18"/>'),
  antigo: svgI('<path d="M4 8.500h16v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM5.500 4.500h13l1.500 4H4zM9.500 12.500h5"/>'),
  seta: svgI('<path d="m9.500 6 6 6-6 6"/>'), volta: svgI('<path d="m14.500 6-6 6 6 6"/>'), check: svgI('<path d="m5 12.500 4.500 4.500L19 7.500"/>'),
  mais: svgI('<path d="M12 5v14M5 12h14"/>'), menos: svgI('<path d="M5 12h14"/>'), relogio: svgI('<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>'),
  zap: svgI('<path d="M4 20l1.200-4A8 8 0 1 1 8.500 19z"/>'),
};
const cab = (titulo, sub = '', acoes = '') => KitFacil.ui.cabecalho({ titulo, sub, acoes });
const largo = () => matchMedia('(min-width:1024px)').matches;
const linhaDoc = (d, { marcar = false } = {}) => { const c = conta(d), s = estado(d, c); return `<li><button type="button" class="linha" data-act="abrir-doc" data-id="${esc(d.id)}"${marcar && d.id === docAberto ? ' aria-current="true"' : ''}><span class="bl-tx"><b>${esc(d.cliente.nome || 'Sem nome')}</b><small><span class="est e-${s}">${ESTADOS[s]}</span>${tituloDoc(d) ? ` · ${esc(tituloDoc(d))}` : ''}</small></span><span class="bl-v">${BRL(s === 'cobrar' ? c.falta : c.total)}</span>${I.seta}</button></li>`; };
const porData = (a, b) => (b.enviado || b.em).localeCompare(a.enviado || a.em) || b.num - a.num;

/* ---------- Início ---------- */
const blocoComecar = (tipo, ic, t, s) => `<button type="button" class="comeco c-${tipo}" data-act="comecar" data-v="${tipo}">${ic}<b>${t}</b><span>${s}</span></button>`;
const viewInicio = {
  html() {
    const ordem = { cobrar: 0, rascunho: 1, enviado: 2 }, L = DB.docs.filter(d => estado(d) in ordem).sort((a, b) => ordem[estado(a)] - ordem[estado(b)] || porData(a, b));
    const falta = soma(DB.docs.filter(d => estado(d) === 'cobrar'), d => conta(d).falta);
    return `<h1 class="tit">O serviço já foi feito?</h1><div class="comecos">${blocoComecar('orc', I.docs, 'Ainda não', 'Fazer um orçamento')}${blocoComecar('rel', I.check, 'Já foi feito', 'Fazer um relatório para cobrar')}</div>
      ${L.length ? `<section class="cont-l"><div class="sec-cab"><h2>Continuar</h2>${falta ? `<p>Falta receber <b>${BRL(falta)}</b></p>` : ''}</div><ul class="itens">${L.slice(0, 6).map(d => linhaDoc(d)).join('')}</ul>${L.length > 6 ? `<button type="button" class="lig" data-kf-ir="documentos">Ver todos</button>` : ''}</section>`
        : `<p class="texto vaz">${DB.docs.length ? 'Nada para enviar nem para receber agora.' : 'O que falta enviar, aprovar ou receber vai aparecer aqui.'}</p>`}`;
  },
};

/* ---------- Documentos ---------- */
let docAberto = '', filtro = 'todos', busca = '';
const FILTROS = [['todos', 'Todos'], ['cobrar', 'Falta receber'], ['enviado', 'Esperando'], ['rascunho', 'Rascunhos'], ['recebido', 'Recebidos'], ['recusado', 'Recusados']];
function docsFiltrados() { const b = norm(busca); return DB.docs.filter(d => (filtro === 'todos' || estado(d) === filtro) && (!b || norm([d.cliente.nome, numero(d), ...d.itens.map(i => i.nome)].join(' ')).includes(b))).sort(porData); }
const listaDocs = () => { const L = docsFiltrados(); return L.length ? `<ul class="itens">${L.map(d => linhaDoc(d, { marcar: true })).join('')}</ul>` : '<p class="texto vaz">Nenhum documento com esse filtro.</p>'; };
const viewDocumentos = {
  html() {
    if (!DB.docs.length) return `${cab('Documentos')}${KitFacil.ui.vazio({ titulo: 'Nenhum documento ainda', texto: 'Os orçamentos, os relatórios e os recibos ficam guardados aqui.', icone: I.docs, acao: '<button type="button" class="kf-btn kf-pri" data-act="comecar" data-v="orc">Fazer um orçamento</button>' })}`;
    if (docAberto && !doc(docAberto)) docAberto = '';
    if (!docAberto && largo()) docAberto = (docsFiltrados()[0] || {}).id || '';
    const usados = FILTROS.filter(([f]) => f === 'todos' || f === filtro || DB.docs.some(d => estado(d) === f)), d = doc(docAberto);
    return `<div class="dupla${d ? ' com-doc' : ''}"><div class="du-l">${cab('Documentos')}${DB.docs.length > 5 || busca ? `<input id="busca" class="kf-entrada" type="search" aria-label="Procurar documento" placeholder="Cliente, serviço ou número" value="${esc(busca)}" autocomplete="off">` : ''}${usados.length > 2 ? `<div class="atalhos" role="group" aria-label="Mostrar">${usados.map(([f, t]) => `<button type="button" class="pilula" data-act="filtro" data-v="${f}" aria-pressed="${f === filtro}">${t}</button>`).join('')}</div>` : ''}<div id="lista">${listaDocs()}</div></div>${d ? `<div class="du-r">${telaDoc(d)}</div>` : ''}</div>`;
  },
  ligar(v) { $('#busca', v)?.addEventListener('input', e => { busca = e.target.value; $('#lista').innerHTML = listaDocs(); }); },
};
const zap = (d, texto, t, cl = 'cheio', act = '') => `<a class="${cl}" ${act ? `data-act="${act}" data-id="${esc(d.id)}"` : ''} href="${esc(linkWhats(d.cliente.fone, texto))}" target="_blank" rel="noopener">${I.zap}${t}</a>`;
const bt = (act, d, t, cl = 'cheio claro') => `<button type="button" class="${cl}" data-act="${act}" data-id="${esc(d.id)}">${t}</button>`;
function telaDoc(d) {
  const c = conta(d), s = estado(d, c), q = cobrar(d, c), orc = d.tipo === 'orc';
  const T = { rascunho: ['Falta enviar', 'Confira e mande para o cliente.'], enviado: ['Esperando resposta', `Vale até ${dataBR(validoAte(d))}${validoAte(d) < hojeISO() ? ', prazo que já passou' : ''}.`], cobrar: [`Falta receber ${BRL(c.falta)}`, q.que === 'entrada' ? `Agora, a entrada: ${BRL(q.v)}.` : c.pago ? `Já entraram ${BRL(c.pago)}.` : orc ? 'O cliente aprovou.' : 'Relatório enviado.'], recebido: ['Tudo recebido', `${BRL(c.pago)} no total.`], recusado: ['O cliente não quis', 'O documento fica guardado.'] }[s];
  const A = { rascunho: bt('continuar', d, d.num ? 'Conferir e enviar' : 'Continuar', 'cheio'), enviado: bt('aprovar', d, 'O cliente aprovou', 'cheio') + zap(d, mensagem(d), 'Enviar de novo', 'cheio claro') + bt('recusar', d, 'Não quis'), cobrar: bt('receber', d, 'Recebi', 'cheio') + zap(d, mensagemCobranca(d), 'Cobrar', 'cheio claro'), recebido: '', recusado: bt('reabrir', d, 'Reabrir') }[s];
  return `<header class="doc-topo"><button type="button" class="volta" data-act="fechar-doc" aria-label="Voltar para Documentos">${I.volta}</button><div><h1 id="doc-t" tabindex="-1">${esc(d.cliente.nome || 'Sem nome')}</h1><p>${nomeDoc(d)}</p></div></header>
    <section class="situ e-${s}"><h2>${T[0]}</h2><p>${T[1]}</p>${A ? `<div class="situ-a">${A}</div>` : ''}</section>
    ${d.pagos.length ? `<section class="recs"><h2>Recibos</h2><ul class="itens">${d.pagos.map(p => `<li class="rec"><span class="bl-tx"><b>${BRL(p.v)}</b><small>${esc(p.meio)}, ${dataBR(p.em)} · nº ${reciboNum(d, p)}</small></span><span class="rec-a"><a class="pilula" href="${esc(linkWhats(d.cliente.fone, mensagemRecibo(d, p)))}" target="_blank" rel="noopener" aria-label="Enviar o recibo de ${BRL(p.v)} pelo WhatsApp">WhatsApp</a><button type="button" class="pilula" data-act="recibo" data-id="${esc(d.id)}" data-p="${esc(p.id)}" aria-label="Recibo de ${BRL(p.v)} em PDF">PDF</button><button type="button" class="pilula" data-act="tirar-pago" data-id="${esc(d.id)}" data-p="${esc(p.id)}" aria-label="Excluir o recebimento de ${BRL(p.v)}">Excluir</button></span></li>`).join('')}</ul></section>` : ''}
    <div class="doc-papel">${folha(d)}</div>
    <div class="doc-ac">${s === 'rascunho' && !d.num ? '' : bt('pdf', d, 'PDF', 'pilula')}${bt('editar', d, 'Editar', 'pilula')}${bt('duplicar', d, 'Fazer outro igual', 'pilula')}${bt('excluir-doc', d, 'Excluir', 'pilula perigo')}</div>`;
}
function abrirDoc(id) { docAberto = id; tab = 'documentos'; camada(true); render(); scrollTo({ top: 0 }); $('#doc-t')?.focus({ preventScroll: true }); }
function janelaReceber(d) {
  const q = cobrar(d); let meio = 'Pix';
  abrirJanela({ titulo: 'Quanto entrou?', sub: `Falta receber ${BRL(conta(d).falta)}`, corpo: `<form id="f-rec" class="form">${campo('r-v', 'Valor recebido', dinheiro('r-v', q.v))}<div class="kf-campo"><span class="kf-rotulo" id="r-ml">Como pagou</span><div class="atalhos" role="group" aria-labelledby="r-ml">${MEIOS.map(m => `<button type="button" class="pilula" data-m="${m}" aria-pressed="${m === meio}">${m}</button>`).join('')}</div></div>${campo('r-d', 'Dia', `<input type="date" id="r-d" max="${hojeISO()}" value="${hojeISO()}">`)}</form>`, pe: '<button type="submit" form="f-rec" class="kf-btn kf-pri">Guardar e fazer o recibo</button>',
    aoMontar: el => {
      el.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { meio = b.dataset.m; $$('[data-m]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); } });
      $('#f-rec', el).addEventListener('submit', e => { e.preventDefault(); const D = doc(d.id), v = valor('r-v'), em = $('#r-d').value, falta = conta(D).falta; if (!v) return pedir('r-v'); if (v > falta) { avisar(`Falta receber ${BRL(falta)}. Confira o valor.`); return pedir('r-v'); } if (!ehISO(em) || em > hojeISO()) { avisar('Confira o dia.'); return; }
        D.pagos.push({ id: novoId(), v, meio, em, tot: conta(D).total }); fecharJanela(); salvar(); avisar('Recebimento guardado. O recibo está no documento.'); });
    } });
}

/* ---------- Serviços ---------- */
const viewServicos = {
  html() {
    const L = servicosPorUso(), h = eu().hora;
    return `${cab('Serviços')}<button type="button" class="hora-c" data-act="minha-hora">${I.relogio}<span class="bl-tx"><small>A sua hora</small><b>${h ? BRL(h) : 'Descobrir quanto vale'}</b></span>${I.seta}</button>
      ${L.length ? `<ul class="itens">${L.map(s => `<li><button type="button" class="linha" data-act="servico" data-id="${esc(s.id)}"><span class="bl-tx"><b>${esc(s.nome)}</b><small>${s.modo === 'hora' ? fmtTempo(s.min) : 'Preço fixo'}${s.un === 'un' ? '' : ` por ${esc(s.un)}`}</small></span><span class="bl-v">${BRL(precoServico(s))}</span>${I.seta}</button></li>`).join('')}</ul>` : '<p class="texto vaz">Os serviços que você usar ficam salvos aqui, com o tempo e o preço. No próximo orçamento, eles entram com um toque.</p>'}
      <button type="button" class="pilula novo" data-act="servico">${I.mais}Novo serviço</button>`;
  },
};
function janelaServico(s) {
  let modo = s ? s.modo : 'hora'; const pinta = el => { $$('[data-m]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.m === modo)); $('#s-t', el).hidden = modo !== 'hora'; $('#s-p', el).hidden = modo === 'hora'; $('#s-r', el).textContent = modo === 'hora' ? eu().hora ? `Sai por ${BRL(min() * eu().hora / 60)}.` : 'Diga o valor da sua hora em Serviços para ver o preço.' : ''; };
  const min = () => int($('#s-h').value, 0, 999, 0) * 60 + int($('#s-m').value, 0, 59, 0);
  abrirJanela({ titulo: s ? 'Serviço' : 'Novo serviço', corpo: `<form id="f-s" class="form">${campo('s-n', 'Nome', `<input id="s-n" class="kf-entrada" maxlength="120" autocomplete="off" value="${esc(s ? s.nome : '')}">`)}<div class="kf-campo"><label class="kf-rotulo" for="s-u">Medida</label><select id="s-u">${opUn(s ? s.un : 'un')}</select></div><div class="kf-seg" role="group" aria-label="Preço"><button type="button" data-m="hora">Pelo tempo</button><button type="button" data-m="fixo">Preço fixo</button></div><div class="qtd" id="s-t">${campo('s-h', 'Horas', `<input id="s-h" class="kf-entrada" inputmode="numeric" maxlength="3" autocomplete="off" value="${s ? Math.floor(s.min / 60) : 1}">`)}${campo('s-m', 'Minutos', `<input id="s-m" class="kf-entrada" inputmode="numeric" maxlength="2" autocomplete="off" value="${s ? s.min % 60 : 0}">`)}</div><div id="s-p">${campo('s-v', 'Preço', dinheiro('s-v', s && s.preco))}</div><p class="kf-ajuda" id="s-r" aria-live="polite"></p></form>`,
    pe: `${s ? `<button type="button" class="kf-btn kf-perigo-sec" data-act="excluir-servico" data-id="${esc(s.id)}">Excluir</button>` : ''}<button type="submit" form="f-s" class="kf-btn kf-pri">Salvar serviço</button>`,
    aoMontar: el => { pinta(el); el.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { modo = b.dataset.m; pinta(el); } }); el.addEventListener('input', () => pinta(el));
      $('#f-s', el).addEventListener('submit', e => { e.preventDefault(); const nome = txt(val('s-n'), 120), S = s && DB.servicos.find(x => x.id === s.id); if (!nome) return pedir('s-n'); if (DB.servicos.some(x => x !== S && norm(x.nome) === norm(nome))) { avisar('Já existe um serviço com esse nome.'); return pedir('s-n'); } if (modo === 'hora' && !min()) return pedir('s-h'); if (modo === 'fixo' && !valor('s-v')) return pedir('s-v');
        const o = { nome, un: $('#s-u').value, modo, min: modo === 'hora' ? min() : 0, preco: modo === 'fixo' ? valor('s-v') : 0 }; if (S) Object.assign(S, o); else DB.servicos.push({ id: novoId(), uso: 0, ...o }); fecharJanela(); salvar(); avisar('Serviço salvo.'); }); } });
}
/* um item do documento: nome, quantidade e o caminho para mudar o tempo ou o preço */
function janelaItem(i) {
  abrirJanela({ titulo: 'Mudar o item', corpo: `<form id="f-i" class="form">${campo('i-n', 'Nome', `<input id="i-n" class="kf-entrada" maxlength="120" autocomplete="off" value="${esc(i.nome)}">`)}<div class="qtd">${campo('i-q', 'Quantidade', `<input id="i-q" class="kf-entrada" inputmode="decimal" maxlength="8" autocomplete="off" value="${num(i.q)}">`)}<div class="kf-campo"><label class="kf-rotulo" for="i-u">Medida</label><select id="i-u">${opUn(i.un)}</select></div></div>${conta1('Total', BRL(totalItem(i)))}<button type="button" class="lig" data-act="item-preco" data-id="${esc(i.id)}">${i.modo === 'hora' ? 'Mudar o tempo ou o preço' : 'Mudar o preço'}</button></form>`,
    pe: `<button type="button" class="kf-btn kf-perigo-sec" data-act="item-tirar" data-id="${esc(i.id)}">Tirar</button><button type="submit" form="f-i" class="kf-btn kf-pri">Salvar item</button>`,
    aoMontar: el => { $('#i-q', el).addEventListener('input', () => { $('#conta1 b', el).textContent = BRL(totalItem({ ...i, q: lerNum(val('i-q')) })); });
      $('#f-i', el).addEventListener('submit', e => { e.preventDefault(); const x = fDoc().itens.find(y => y.id === i.id), n = txt(val('i-n'), 120), q = lerNum(val('i-q')); if (!n) return pedir('i-n'); if (!q) return pedir('i-q'); Object.assign(x, { nome: n, q, un: $('#i-u').value }); fecharJanela(); salvar(); }); } });
}

/* ---------- Clientes e Mais ---------- */
const viewClientes = { html: () => { const L = clientesEmOrdem(); return `<div class="sub-topo"><button type="button" class="volta" data-kf-ir="mais" aria-label="Voltar para Mais">${I.volta}</button>${cab('Clientes')}</div>${L.length ? `<ul class="itens">${L.map(c => { const n = DB.docs.filter(d => d.cli === c.id).length; return `<li><button type="button" class="linha" data-act="cliente" data-id="${esc(c.id)}"><span class="bl-tx"><b>${esc(c.nome)}</b><small>${[c.fone ? fone(c.fone) : '', n ? plural(n, 'documento', 'documentos') : ''].filter(Boolean).join(' · ') || 'Sem telefone'}</small></span>${I.seta}</button></li>`; }).join('')}</ul>` : '<p class="texto vaz">Quem entra em um orçamento ou relatório fica salvo aqui.</p>'}<button type="button" class="pilula novo" data-act="cliente">${I.mais}Novo cliente</button>`; } };
const campoTx = (id, r, v, max, attrs = '', ajuda = '') => campo(id, r, `<input id="${id}" class="kf-entrada" maxlength="${max}" autocomplete="off" value="${esc(v)}" ${attrs}>`, ajuda);
function janelaCliente(c) {
  abrirJanela({ titulo: c ? 'Cliente' : 'Novo cliente', corpo: `<form id="f-c" class="form">${campoTx('c-n', 'Nome', c ? c.nome : '', 80)}${campoTx('c-f', 'WhatsApp', c && c.fone ? fone(c.fone) : '', 20, 'type="tel" inputmode="tel"')}${campoTx('c-e', 'Endereço', c ? c.end : '', 160)}${campoTx('c-d', 'CPF ou CNPJ', c ? c.doc : '', 24, '', 'Sai no documento e no recibo.')}${c ? `<button type="button" class="pilula novo" data-act="orc-cliente" data-id="${esc(c.id)}">${I.mais}Orçamento para ${esc(primeiroNome(c.nome))}</button>` : ''}</form>`,
    pe: `${c ? `<button type="button" class="kf-btn kf-perigo-sec" data-act="excluir-cliente" data-id="${esc(c.id)}">Excluir</button>` : ''}<button type="submit" form="f-c" class="kf-btn kf-pri">Salvar cliente</button>`,
    aoMontar: el => $('#f-c', el).addEventListener('submit', e => { e.preventDefault(); const n = val('c-n'), f = val('c-f'), C = c && DB.clientes.find(x => x.id === c.id); if (!n) return pedir('c-n'); if (f && !foneOk(f)) { avisar('Confira o número: são o DDD e mais 8 ou 9 números.'); return pedir('c-f'); }
      const o = limparCliente({ nome: n, fone: f ? foneGuardar(f) : '', end: val('c-e'), doc: val('c-d') }); if (C) { Object.assign(C, o); for (const d of DB.docs) if (d.cli === C.id && d.etapa === 'rascunho') d.cliente = { ...o }; } else DB.clientes.push({ id: novoId(), ...o }); fecharJanela(); salvar(); avisar('Cliente salvo.'); }) });
}
function janelaEu() {
  const e = eu();
  abrirJanela({ titulo: 'Seus dados no documento', corpo: `<form id="f-e" class="form">${campoTx('e-n', 'Seu nome ou o da empresa', e.nome, 80)}${campoTx('e-f', 'WhatsApp', e.fone ? fone(e.fone) : '', 20, 'type="tel" inputmode="tel"')}${campoTx('e-d', 'CPF ou CNPJ', e.doc, 24)}${campoTx('e-c', 'Cidade', e.cidade, 60)}${campoTx('e-p', 'Chave Pix', e.pix, 90, 'autocapitalize="none" spellcheck="false"', 'O PDF sai com o QR code no valor certo.')}</form>`, pe: '<button type="submit" form="f-e" class="kf-btn kf-pri">Salvar dados</button>',
    aoMontar: el => $('#f-e', el).addEventListener('submit', x => { x.preventDefault(); const f = val('e-f'); if (f && !foneOk(f)) { avisar('Confira o número: são o DDD e mais 8 ou 9 números.'); return pedir('e-f'); } mudarEu({ nome: txt(val('e-n'), 80), fone: f ? foneGuardar(f) : '', doc: txt(val('e-d'), 24), cidade: txt(val('e-c'), 60), pix: txt(val('e-p'), 90) }); fecharJanela(); salvar(); avisar('Dados salvos.'); }) });
}
const viewMais = { html: () => `${cab('Mais')}${KitFacil.nav.mais({ linhas: [
  { id: 'clientes', titulo: 'Clientes', texto: DB.clientes.length ? plural(DB.clientes.length, 'cliente salvo', 'clientes salvos') : 'Quem já recebeu um documento seu', icone: I.pessoa },
  { titulo: 'Seus dados no documento', texto: eu().nome || 'Nome, telefone e chave Pix', icone: I.eu, attrs: 'data-act="eu"' },
  ...(temAntigos() ? [{ titulo: 'Documentos do Elétrica Fácil', texto: 'Continuam neste aparelho, para baixar', icone: I.antigo, attrs: 'data-act="antigos"' }] : []),
] })}` };
