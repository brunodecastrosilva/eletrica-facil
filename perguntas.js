/* App de orçamento · as perguntas: uma por vez, em quatro passos (cliente, serviços, condições e conferir).
   Cada pergunta tem: passo; t (título); sobre (linha acima); html; ligar (campos vivos); ok (guarda e devolve a próxima).
   O rascunho é gravado a cada resposta: sair e voltar continua do mesmo ponto. */
"use strict";
let fluxo = LS.get('fluxo', null); // { id do documento, q, item, hist: [[q, item]], ret: volta para conferir, volta: tela de origem }
const PASSOS = ['cliente', 'serviços', 'condições', 'conferir'];
const fDoc = () => fluxo && fluxo.id ? doc(fluxo.id) : null, fItem = () => fDoc()?.itens.find(i => i.id === fluxo.item);
const guardarFluxo = () => fluxo ? LS.set('fluxo', fluxo) : LS.del('fluxo');

/* ---------- peças ---------- */
const campo = (id, rotulo, html, ajuda = '') => `<div class="kf-campo"><label class="kf-rotulo" for="${id}">${rotulo}</label>${html}${ajuda ? `<p class="kf-ajuda">${ajuda}</p>` : ''}</div>`;
const entrada = (id, valor, o = {}) => `<input id="${id}" class="kf-entrada grande-e" value="${esc(valor)}" maxlength="${o.max || 80}" autocomplete="off" placeholder="${esc(o.ph || '')}" ${o.attrs || ''}>`;
const dinheiro = (id, v) => KitFacil.campo.dinheiro.html({ id, valor: v || null, attrs: 'maxlength="16"' }).replace('kf-entrada', 'kf-entrada grande-e');
const bloco = (attrs, tit, sub, { on = null, lado = '' } = {}) => `<button type="button" class="bloco" ${attrs}${on === null ? '' : ` aria-pressed="${on}"`}><span class="bl-tx"><b>${esc(tit)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>${lado ? `<span class="bl-v">${lado}</span>` : ''}${on === null ? '' : `<span class="bl-ok" aria-hidden="true">${I.check}</span>`}</button>`;
const link = (act, t, attrs = '') => `<button type="button" class="lig" data-act="${act}" ${attrs}>${t}</button>`;
const contador = (id, texto, menos, mais) => `<div class="cont"><button type="button" class="redondo" data-act="cont" data-v="-1" aria-label="${menos}">${I.menos}</button><output id="${id}" aria-live="polite">${texto}</output><button type="button" class="redondo" data-act="cont" data-v="1" aria-label="${mais}">${I.mais}</button></div>`;
const conta1 = (r, v) => `<div class="conta1" id="conta1"><span>${r}</span><b>${v}</b></div>`;
const val = id => { const x = $('#' + id); return x ? x.value.trim() : ''; };
const valor = id => KitFacil.campo.dinheiro.ler(val(id)) || 0;
const pedir = id => { KitFacil.apontar($('#' + id)); return false; };
const passoTempo = m => m < 120 ? 15 : m < 480 ? 30 : 60;
let somando = new Set(); // serviços salvos marcados na pergunta "Qual é o serviço?"

const quantidade = i => i.q !== 1 || i.un !== 'un' || fluxo.qtd
  ? `<div class="qtd">${campo('p-q', 'Quantidade', `<input id="p-q" class="kf-entrada" inputmode="decimal" autocomplete="off" maxlength="8" value="${num(i.q)}">`)}<div class="kf-campo"><label class="kf-rotulo" for="p-un">Medida</label><select id="p-un">${opUn(i.un)}</select></div></div>`
  : link('qtd', 'Tem quantidade, como 3 portas ou 20 m²');
const opUn = un => (UNIDADES.some(u => u[0] === un) ? UNIDADES : [...UNIDADES, [un, un]]).map(([v, t]) => `<option value="${esc(v)}"${v === un ? ' selected' : ''}>${esc(t)}</option>`).join('');
const lerQtd = i => { if ($('#p-q')) { const q = lerNum(val('p-q')); if (q) i.q = q; i.un = $('#p-un').value; } };
const ligarQtd = (el, i) => { $('#p-q', el)?.addEventListener('input', () => { lerQtd(i); vivo(); }); $('#p-un', el)?.addEventListener('change', () => { lerQtd(i); vivo(); }); };
const cadaUm = i => i.q !== 1 || i.un !== 'un' ? ({ un: 'cada um', 'm²': 'cada m²', m: 'cada metro', dia: 'cada dia', visita: 'cada visita', L: 'cada litro' }[i.un] || 'cada ' + i.un) : '';
const resumoPreco = i => i.modo === 'hora' ? conta1(`${i.q !== 1 ? num(i.q) + ' ' + esc(i.un) + ' × ' : ''}${fmtTempo(i.min)} × ${BRL(i.hora)}, a sua hora`, BRL(totalItem(i))) : i.q !== 1 ? conta1(`${num(i.q)} ${esc(i.un)} × ${BRL(i.preco)}`, BRL(totalItem(i))) : '';

/* ---------- as perguntas ---------- */
const Q = {
  cliente: { passo: 1, t: d => d.tipo === 'rel' ? 'Para quem você fez o serviço?' : 'Para quem é o serviço?',
    html: d => `${campo('p-nome', 'Nome do cliente', entrada('p-nome', d.cliente.nome, { ph: 'Nome da pessoa ou da empresa', attrs: 'autocapitalize="words"' }))}<div class="blocos" id="p-lista"></div>`,
    ligar(el, d) {
      const L = $('#p-lista', el), pintar = () => { const b = norm(val('p-nome')), m = clientesEmOrdem().filter(c => !b || norm(c.nome).includes(b)).slice(0, b ? 5 : 8); L.innerHTML = m.length ? `<h2 class="mini">Clientes salvos</h2>${m.map(c => bloco(`data-act="usar-cliente" data-id="${esc(c.id)}"`, c.nome, c.fone ? fone(c.fone) : c.end)).join('')}` : ''; };
      $('#p-nome', el).addEventListener('input', () => { d.cliente.nome = txt(val('p-nome'), 80); pintar(); vivo(); }); pintar();
    },
    ok(d) {
      const n = txt(val('p-nome'), 80); if (!n) return pedir('p-nome');
      const igual = DB.clientes.find(c => norm(c.nome) === norm(n)), atual = DB.clientes.find(c => c.id === d.cli);
      if (igual && igual !== atual) return usarCliente(d, igual);
      // só muda o nome do cadastro que nasceu nesta mesma conversa; fora disso, outro nome é outro cliente
      if (atual && !igual && fluxo.criou !== atual.id) d.cli = '';
      if (!d.cli) d.cliente = { nome: n, fone: '', end: '', doc: '' }; else d.cliente.nome = n;
      const novo = !d.cli; guardarCliente(d); if (novo) fluxo.criou = d.cli; return 'fone';
    } },
  fone: { passo: 1, sobre: d => d.cliente.nome, t: () => 'Qual é o WhatsApp?', pular: 'Continuar sem número',
    html: d => campo('p-fone', 'Celular com DDD', entrada('p-fone', d.cliente.fone ? fone(d.cliente.fone) : '', { ph: '(00) 00000-0000', max: 20, attrs: 'type="tel" inputmode="tel"' }), 'O documento vai direto para a conversa com esse número.'),
    ok(d) { const f = val('p-fone'); if (f && !foneOk(f)) { avisar('Confira o número: são o DDD e mais 8 ou 9 números.'); return pedir('p-fone'); } if (!f && !fluxo.pulou) return pedir('p-fone'); d.cliente.fone = f ? foneGuardar(f) : ''; guardarCliente(d); return 'end'; } },
  end: { passo: 1, sobre: d => d.cliente.nome, t: d => d.tipo === 'rel' ? 'Onde foi o serviço?' : 'Onde vai ser o serviço?', pular: 'Continuar sem endereço',
    html: d => campo('p-end', 'Endereço', entrada('p-end', d.cliente.end, { ph: 'Rua, número e bairro', max: 160 })),
    ok(d) { const v = txt(val('p-end'), 160); if (!v && !fluxo.pulou) return pedir('p-end'); d.cliente.end = v; guardarCliente(d); return depoisDoCliente(d); } },
  feito: { passo: 1, sobre: d => d.cliente.nome, t: () => 'Quando o serviço foi feito?', html: d => campo('p-feito', 'Dia em que terminou', `<input type="date" id="p-feito" max="${hojeISO()}" value="${d.feito || hojeISO()}">`),
    ok(d) { const v = $('#p-feito').value; if (!ehISO(v)) return pedir('p-feito'); if (v > hojeISO()) { avisar('Esse dia ainda não chegou.'); return false; } d.feito = v; return d.itens.length ? 'lista' : 'servico'; } },

  servico: { passo: 2, t: d => d.itens.length ? 'O que mais entra?' : d.tipo === 'rel' ? 'O que você fez?' : 'Qual é o serviço?',
    html: d => `${campo('p-serv', 'Nome do serviço', entrada('p-serv', '', { ph: 'Exemplo: pintar a sala', max: 120, attrs: 'autocapitalize="sentences"' }))}<div class="blocos" id="p-lista"></div>`,
    ligar(el) {
      somando.clear(); const L = $('#p-lista', el);
      const pintar = () => { const b = norm(val('p-serv')), m = servicosPorUso().filter(s => somando.has(s.id) || !b || norm(s.nome).includes(b)).slice(0, 30); L.innerHTML = m.length ? `<h2 class="mini">Serviços que você já usou</h2>${m.map(s => bloco(`data-act="somar" data-id="${esc(s.id)}"`, s.nome, s.un === 'un' ? '' : 'por ' + s.un, { on: somando.has(s.id), lado: BRL(precoServico(s)) })).join('')}` : ''; pintarPe(); };
      $('#p-serv', el).addEventListener('input', pintar); el.addEventListener('somou', pintar); pintar();
    },
    botao: () => somando.size && !val('p-serv') ? `Colocar ${plural(somando.size, 'serviço', 'serviços')}` : 'Continuar',
    ok(d) {
      const n = txt(val('p-serv'), 120), igual = n && DB.servicos.find(s => norm(s.nome) === norm(n)); if (igual) somando.add(igual.id);
      if (!n && !somando.size) return pedir('p-serv');
      for (const id of somando) { const s = DB.servicos.find(x => x.id === id); if (s) { s.uso++; d.itens.push(itemDe(s)); } } somando.clear();
      if (!n || igual) return 'lista';
      const i = limparItem({ id: novoId(), tipo: 'serv', nome: n, modo: 'hora', min: 60, hora: eu().hora }); d.itens.push(i); fluxo.item = i.id; fluxo.novo = i.id; return eu().hora ? 'tempo' : 'hora';
    } },
  tempo: { passo: 2, sobre: () => fItem().nome, t: d => `Quanto tempo ${d.tipo === 'rel' ? 'levou' : 'leva'}${cadaUm(fItem()) ? ' ' + cadaUm(fItem()) : ''}?`,
    html() { const i = fItem(); return `${contador('p-min', fmtTempo(i.min), 'Menos tempo', 'Mais tempo')}<div class="atalhos" role="group" aria-label="Tempos comuns">${[[30, '30 min'], [60, '1 h'], [120, '2 h'], [240, 'Meio dia'], [480, '1 dia'], [960, '2 dias']].map(([v, t]) => `<button type="button" class="pilula" data-act="minutos" data-v="${v}" aria-pressed="${i.min === v}">${t}</button>`).join('')}</div>${resumoPreco(i)}<div class="ligs">${quantidade(i)}${link('sem-horas', 'Dar o preço sem contar horas')}</div>`; },
    ligar: el => ligarQtd(el, fItem()), cont(n) { const i = fItem(), p = passoTempo(n < 0 ? i.min - 1 : i.min); i.min = clamp((n > 0 ? Math.floor(i.min / p) + 1 : Math.ceil(i.min / p) - 1) * p, 15, 60000); },
    vivo() { const i = fItem(); $('#p-min').textContent = fmtTempo(i.min); $('#conta1').outerHTML = resumoPreco(i); $$('[data-act="minutos"]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === i.min)); },
    ok() { const i = fItem(); lerQtd(i); if ($('#p-q') && !lerNum(val('p-q'))) return pedir('p-q'); guardarServico(i); return 'lista'; } },
  preco: { passo: 2, sobre: () => fItem().nome, t: d => `Quanto ${d.tipo === 'rel' ? 'custou' : 'custa'}${cadaUm(fItem()) ? ' ' + cadaUm(fItem()) : ''}?`,
    html() { const i = fItem(); return `${campo('p-preco', 'Preço', dinheiro('p-preco', i.preco))}<div id="p-res">${resumoPreco(i)}</div><div class="ligs">${quantidade(i)}${i.tipo === 'serv' ? link('com-horas', 'Calcular pela minha hora') : ''}</div>`; },
    ligar(el) { const i = fItem(); ligarQtd(el, i); $('#p-preco', el).addEventListener('input', () => { i.preco = valor('p-preco'); vivo(); }); }, vivo() { $('#p-res').innerHTML = resumoPreco(fItem()); },
    ok() { const i = fItem(), v = valor('p-preco'); if (!v) return pedir('p-preco'); if ($('#p-q') && !lerNum(val('p-q'))) return pedir('p-q'); lerQtd(i); i.preco = v; guardarServico(i); return 'lista'; } },
  material: { passo: 2, t: () => 'Qual é o material?', html: () => campo('p-serv', 'Nome do material', entrada('p-serv', '', { ph: 'Exemplo: tinta branca, 18 litros', max: 120 }), 'Material que o cliente compra por conta própria não entra aqui.'),
    ok(d) { const n = txt(val('p-serv'), 120); if (!n) return pedir('p-serv'); const i = limparItem({ id: novoId(), tipo: 'mat', nome: n }); d.itens.push(i); fluxo.item = fluxo.novo = i.id; return 'preco'; } },
  lista: { passo: 2, t: d => d.tipo === 'rel' ? 'Foi só isso?' : 'É só isso?',
    html: d => `<ul class="itens">${d.itens.map(i => `<li><button type="button" class="linha" data-act="item" data-id="${esc(i.id)}"><span class="bl-tx"><b>${esc(i.nome)}</b><small>${esc([qtdTxt(i), i.modo === 'hora' ? `${fmtTempo(i.min * i.q)}, só você vê` : { mat: 'Material', desl: 'Deslocamento' }[i.tipo]].filter(Boolean).join(' · '))}</small></span><span class="bl-v">${BRL(totalItem(i))}</span>${I.seta}</button></li>`).join('')}</ul>
      <div class="somar">${[['mais-servico', 'Serviço'], ['mais-material', 'Material'], ['mais-desl', 'Deslocamento']].filter(x => x[0] !== 'mais-desl' || !d.itens.some(i => i.tipo === 'desl')).map(([a, t]) => `<button type="button" class="pilula" data-act="${a}">${I.mais}${t}</button>`).join('')}</div>`,
    botao: () => 'É só isso', ok: d => { if (!d.itens.length) { avisar('Coloque pelo menos um serviço.'); return 'servico'; } if (!conta(d).total) { avisar('O total está em zero. Confira os preços.'); return false; } return d.tipo === 'rel' ? 'garantia' : 'quando'; } },

  hora: { passo: 2, t: () => fluxo.calculou ? 'A sua hora sai por' : 'Quanto vale a sua hora?',
    html() { const e = eu(); return `${campo('p-hora', 'Valor da hora de trabalho', dinheiro('p-hora', fluxo.calculou || e.hora))}${fluxo.calculou ? `<p class="texto">Com ${plural(e.horas, 'hora cobrada', 'horas cobradas')} por semana, esse valor cobre os ${BRL(e.custo)} de gastos e deixa ${BRL(e.ganho)} por mês. A conta usa 48 semanas no ano, com folga para descanso e feriados.</p>` : ''}<p class="texto">O app usa esse valor para calcular o preço pelo tempo. O cliente não vê.</p><div class="ligs">${link('descobrir', fluxo.calculou ? 'Refazer a conta' : 'Não sei, me ajude a descobrir')}${fItem() ? link('sem-horas', 'Dar o preço sem contar horas') : ''}</div>`; },
    ok() { const v = valor('p-hora'); if (!v) return pedir('p-hora'); mudarEu({ hora: v }); delete fluxo.calculou; if (fItem()) { fItem().hora = v; return 'tempo'; } return 'fim'; } },
  ganho: { passo: 2, t: () => 'Quanto você quer ganhar por mês?', html: () => campo('p-ganho', 'Seu ganho no mês', dinheiro('p-ganho', eu().ganho), 'O que fica para você, depois de pagar os gastos do trabalho.'), ok() { const v = valor('p-ganho'); if (!v) return pedir('p-ganho'); mudarEu({ ganho: v }); return 'custo'; } },
  custo: { passo: 2, t: () => 'Quanto você gasta por mês para trabalhar?', pular: 'Não tenho gastos', html: () => campo('p-custo', 'Gastos do mês', dinheiro('p-custo', eu().custo), 'Transporte, ferramentas, telefone, INSS e impostos. Material de cada serviço fica de fora.'), ok() { const v = valor('p-custo'); if (!v && !fluxo.pulou) return pedir('p-custo'); mudarEu({ custo: fluxo.pulou ? 0 : v }); return 'horas'; } },
  horas: { passo: 2, t: () => 'Quantas horas por semana você cobra?', html: () => { if (!fluxo.h) fluxo.h = eu().horas || 25; return `${contador('p-horas', fluxo.h + ' h', 'Menos horas', 'Mais horas')}${conta1('A sua hora sai por', BRL(calcularHora(eu().ganho, eu().custo, fluxo.h)))}<p class="texto">Conte só as horas de serviço. Visita para orçamento, compra de material e deslocamento tomam tempo, e ninguém paga por eles.</p>`; },
    cont(n) { fluxo.h = clamp(fluxo.h + n, 1, 80); }, vivo() { $('#p-horas').textContent = fluxo.h + ' h'; $('#conta1 b').textContent = BRL(calcularHora(eu().ganho, eu().custo, fluxo.h)); }, ok() { mudarEu({ horas: fluxo.h }); fluxo.calculou = calcularHora(eu().ganho, eu().custo, fluxo.h); delete fluxo.h; return 'hora'; } },

  quando: { passo: 3, t: () => 'Quando você começa?',
    html(d) { const dias = d.dias > 1 || fluxo.diasOk ? d.dias : clamp(Math.ceil(conta(d).minutos / 480), 1, 365); d.dias = dias; fluxo.diasOk = true;
      return `<div class="blocos">${bloco('data-act="quando" data-v="apos"', 'Depois que o cliente aprovar', '', { on: !d.ini })}${bloco('data-act="quando" data-v="dia"', 'Em um dia marcado', '', { on: !!d.ini })}</div>${d.ini ? campo('p-ini', 'Dia de início', `<input type="date" id="p-ini" min="${hojeISO()}" value="${d.ini}">`) : campo('p-apos', 'Começo em até quantos dias', KitFacil.ui.quantidade({ id: 'p-apos', valor: d.apos, min: 1, max: 365, rotulo: 'dias até começar' }))}${campo('p-dias', 'Dias até terminar, contando os de folga', KitFacil.ui.quantidade({ id: 'p-dias', valor: dias, min: 1, max: 365, rotulo: 'dias até terminar' }))}<p class="texto" id="p-prazo">${prazoTxt(d)}</p>`; },
    ligar(el, d) { el.addEventListener('input', () => lerPrazo(d)); el.addEventListener('change', () => lerPrazo(d)); }, ok(d) { lerPrazo(d); return 'pagamento'; } },
  pagamento: { passo: 3, t: () => 'Como você vai receber?', html(d) { return `<div class="blocos">${Object.entries(PAGS).map(([k, [t, p]]) => bloco(`data-act="pag" data-v="${k}"`, t, p && p < 100 ? `Entrada de ${BRL(Math.round(conta(d).total * p / 100))}` : '', { on: d.pag === k })).join('')}</div>${d.pag === 'outro' ? campo('p-pag', 'Combinado', entrada('p-pag', d.pagTxt, { ph: 'Exemplo: 3 parcelas de R$ 500,00', max: 200 })) : ''}`; },
    ok(d) { if (d.pag === 'outro') { const t = txt(val('p-pag'), 200); if (!t) return pedir('p-pag'); d.pagTxt = t; } return 'garantia'; } },
  garantia: { passo: 3, t: () => 'Qual é a garantia?',
    html: d => `<h2 class="mini">A da lei, que vale sempre</h2><div class="blocos">${bloco('data-act="dur" data-v="1"', '90 dias', 'Serviço que dura, como pintura, conserto ou instalação', { on: d.dur })}${bloco('data-act="dur" data-v="0"', '30 dias', 'Serviço que se consome logo, como limpeza ou maquiagem', { on: !d.dur })}</div><h2 class="mini">A sua, somada à da lei</h2><div class="atalhos" role="group" aria-label="Garantia a mais">${[[0, 'Só a da lei'], [3, '3 meses'], [6, '6 meses'], [12, '1 ano'], [24, '2 anos']].map(([v, t]) => `<button type="button" class="pilula" data-act="garad" data-v="${v}" aria-pressed="${d.garAd === v}">${t}</button>`).join('')}</div>`,
    ok: d => { mudarEu({ dur: d.dur }); return 'extras'; } },
  extras: { passo: 3, t: () => 'Falta combinar alguma coisa?', html: d => `${campo('p-desc', 'Desconto', dinheiro('p-desc', d.desc))}${campo('p-obs', 'Observações para o cliente', `<textarea id="p-obs" class="kf-entrada" rows="4" maxlength="1500" placeholder="Exemplo: o cliente deixa a sala vazia">${esc(d.obs)}</textarea>`)}${d.tipo === 'orc' ? campo('p-val', 'Dias de validade do orçamento', KitFacil.ui.quantidade({ id: 'p-val', valor: d.validade, min: 1, max: 365, rotulo: 'dias de validade' })) : ''}`,
    ligar(el, d) { $('#p-desc', el).addEventListener('input', () => { d.desc = valor('p-desc'); vivo(); }); },
    ok(d) { const c = conta({ ...d, desc: 0 }), v = valor('p-desc'); if (v >= c.sub && v) { avisar(`O desconto precisa ser menor que ${BRL(c.sub)}.`); return pedir('p-desc'); } d.desc = v; d.obs = txt($('#p-obs').value, 1500); if ($('#p-val')) { d.validade = int($('#p-val').value, 1, 365, 10); mudarEu({ validade: d.validade }); } return eu().nome ? 'conferir' : 'quem'; } },
  quem: { passo: 4, t: () => 'Que nome sai no documento?', html: () => campo('p-eu', 'Seu nome ou o da empresa', entrada('p-eu', eu().nome, { attrs: 'autocapitalize="words"' })), ok() { const n = txt(val('p-eu'), 80); if (!n) return pedir('p-eu'); mudarEu({ nome: n }); return eu().pix ? 'conferir' : 'pix'; } },
  pix: { passo: 4, t: () => 'Qual é a sua chave Pix?', pular: 'Continuar sem Pix', html: () => campo('p-pix', 'Chave Pix', entrada('p-pix', eu().pix, { max: 90, ph: 'Celular, e-mail, CPF, CNPJ ou aleatória', attrs: 'autocapitalize="none" spellcheck="false"' }), 'O documento sai com o QR code no valor certo.'), ok() { const p = val('p-pix'); if (!p && !fluxo.pulou) return pedir('p-pix'); if (!fluxo.pulou) mudarEu({ pix: txt(p, 90) }); return 'conferir'; } },
  conferir: { passo: 4, t: () => 'Confira antes de enviar', html(d) { darNumero(d); salvar({ quieto: true }); carregarPDF().catch(() => {}); return `<div class="mudar" role="group" aria-label="Mudar o documento">${[['cliente', 'Cliente'], ['lista', 'Serviços'], ...(d.tipo === 'orc' ? [['quando', 'Prazo'], ['pagamento', 'Pagamento']] : [['feito', 'Data']]), ['garantia', 'Garantia'], ['extras', 'Desconto e observações']].map(([q, t]) => `<button type="button" class="pilula" data-act="mudar" data-v="${q}">${t}</button>`).join('')}</div><div class="so-celular">${folha(d)}</div>`; },
    pe: d => `<div class="pg-envio"><a class="cheio" data-act="enviar" href="${esc(linkWhats(d.cliente.fone, mensagem(d)))}" target="_blank" rel="noopener">${I.zap}Enviar pelo WhatsApp</a><button type="button" class="cheio claro" data-act="pdf" data-id="${esc(d.id)}" data-env="1" aria-label="Enviar em PDF">PDF</button></div>` },
};
function lerPrazo(d) { if ($('#p-ini')) d.ini = ehISO($('#p-ini').value) ? $('#p-ini').value : hojeISO(); if ($('#p-apos')) d.apos = int($('#p-apos').value, 1, 365, 3); d.dias = int($('#p-dias').value, 1, 365, 1); $('#p-prazo').textContent = prazoTxt(d); }
const depoisDoCliente = d => d.tipo === 'rel' ? 'feito' : d.itens.length ? 'lista' : 'servico';
function usarCliente(d, c) { d.cli = c.id; d.cliente = limparCliente(c); return c.fone ? depoisDoCliente(d) : 'fone'; }

/* ---------- andar ---------- */
function comecar(tipo, cli) {
  const d = novoDoc(tipo); DB.docs.push(d); fluxo = { id: d.id, q: 'cliente', item: '', hist: [], volta: 'inicio' };
  if (cli) fluxo.q = usarCliente(d, cli); salvar({ quieto: true }); abrirPergunta();
}
function continuar(d) { fluxo = { id: d.id, q: d.num ? 'conferir' : !d.cliente.nome ? 'cliente' : !d.itens.length ? 'servico' : 'lista', item: '', hist: [], volta: tab === 'pergunta' ? 'inicio' : tab, diasOk: !!d.num }; const g = LS.get('ponto-' + d.id, null); if (!d.num && g && Q[g] && !['tempo', 'preco', 'hora', 'ganho', 'custo', 'horas'].includes(g)) fluxo.q = g; abrirPergunta(); }
function perguntarHora() { fluxo = { id: '', q: 'hora', item: '', hist: [], volta: tab === 'pergunta' ? 'servicos' : tab }; abrirPergunta(); }
function abrirPergunta() { guardarFluxo(); fecharJanela(true); tab = 'pergunta'; camada(true); render(); scrollTo({ top: 0 }); }
function irPergunta(q, { hist = true } = {}) { if (hist) fluxo.hist.push([fluxo.q, fluxo.item]); fluxo.q = q; delete fluxo.qtd; delete fluxo.pulou; guardarFluxo(); const d = fDoc(); if (d) { if (d.num || q === 'conferir') LS.del('ponto-' + d.id); else LS.set('ponto-' + d.id, q); } salvar({ quieto: true }); render(); scrollTo({ top: 0 }); const h = $('#p-t'); if (h) h.focus({ preventScroll: true }); }
function avancar(pular = false) {
  const q = Q[fluxo.q], d = fDoc(); if (!q.ok) return; fluxo.pulou = pular; const px = q.ok(d); if (!px) { delete fluxo.pulou; return; }
  if (['tempo', 'preco'].includes(fluxo.q)) { delete fluxo.novo; }
  if (px === 'fim') { sairPergunta(); avisar('Valor da hora salvo.'); return; }
  // veio do "Confira": volta para lá quando termina o assunto que foi mudar
  if (fluxo.ret && (Q[px].passo !== q.passo || q.passo === 3)) { delete fluxo.ret; fluxo.hist = []; irPergunta('conferir', { hist: false }); return; }
  irPergunta(px);
}
function voltarPergunta() {
  const d = fDoc(); if (['tempo', 'preco', 'hora'].includes(fluxo.q) && fluxo.novo && d && fluxo.hist.length && ['servico', 'material'].includes(fluxo.hist[fluxo.hist.length - 1][0])) { d.itens = d.itens.filter(i => i.id !== fluxo.novo); delete fluxo.novo; fluxo.item = ''; }
  const p = fluxo.hist.pop(); if (!p) { if (fluxo.ret) { delete fluxo.ret; irPergunta('conferir', { hist: false }); return; } sairPergunta(); return; }
  fluxo.item = p[1]; irPergunta(p[0], { hist: false });
}
function sairPergunta(destino) {
  const d = fDoc(), v = destino || (fluxo && fluxo.volta) || 'inicio'; fluxo = null; guardarFluxo(); somando.clear();
  // rascunho sem nome e sem serviço não fica na lista
  if (d && !d.cliente.nome && !d.itens.length) DB.docs = DB.docs.filter(x => x !== d);
  tab = v === 'pergunta' ? 'inicio' : v; camada(tab === 'documentos' && !!docAberto); salvar({ quieto: true }); render(); scrollTo({ top: 0 }); if (d && d.cliente.nome && !destino) avisar('Rascunho salvo.');
}
// muda só o que depende do que está sendo digitado: a conta, o total e a folha ao lado
function vivo() { const d = fDoc(); Q[fluxo.q].vivo?.(d); if (d) { const t = $('#p-total'); if (t) t.textContent = BRL(conta(d).total); const f = $('#p-folha'); if (f) f.innerHTML = folha(d, { fazendo: Q[fluxo.q].passo < 3 }); } }
const pintarPe = () => { const b = $('#p-ok'); if (b) b.textContent = (Q[fluxo.q].botao || (() => 'Continuar'))(fDoc()); };

const viewPergunta = {
  html() {
    const q = Q[fluxo.q], d = fDoc(), sobre = q.sobre && q.sobre(d), c = d && conta(d);
    return `<div class="perg${d ? '' : ' so'}"><div class="pg-l">
      <header class="pg-topo"><button type="button" class="volta" data-act="voltar" aria-label="Voltar">${I.volta}</button><button type="button" class="lig calmo" data-act="sair-perg">${d ? 'Sair e salvar' : 'Sair'}</button></header>
      ${d ? `<div class="pg-prog"><div aria-hidden="true">${PASSOS.map((_, i) => `<i${i < q.passo ? ' class="on"' : ''}></i>`).join('')}</div><p>Passo ${q.passo} de 4: ${PASSOS[q.passo - 1]}</p></div>` : ''}
      <div class="pg-c">${sobre ? `<p class="pg-sobre">${esc(sobre)}</p>` : ''}<h1 class="pg-t" id="p-t" tabindex="-1">${q.t(d)}</h1>${q.html(d)}</div>
      <footer class="pg-pe">${q.pe ? q.pe(d) : `${c && c.total && q.passo > 1 ? `<p class="pg-total"><span>Total até aqui</span><b id="p-total">${BRL(c.total)}</b></p>` : ''}<button type="button" class="cheio" id="p-ok" data-act="avancar">${(q.botao || (() => 'Continuar'))(d)}</button>${q.pular ? `<button type="button" class="lig" data-act="pular">${q.pular}</button>` : ''}`}</footer>
    </div>${d ? `<aside class="pg-r" tabindex="0" aria-label="O que o cliente vai receber"><p>O que ${d.cliente.nome ? esc(primeiroNome(d.cliente.nome)) : 'o cliente'} vai receber</p><div id="p-folha">${folha(d, { fazendo: q.passo < 3 })}</div></aside>` : ''}</div>`;
  },
  ligar(v) { const q = Q[fluxo.q]; q.ligar?.($('.pg-c', v), fDoc()); v.querySelector('.pg-c').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input:not([type=number])')) { e.preventDefault(); e.stopPropagation(); e.target.blur(); avancar(); } }); },
};
