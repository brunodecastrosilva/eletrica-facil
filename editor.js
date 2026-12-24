/* App de orçamento · a folha: o documento inteiro à vista, montado e mudado em qualquer ordem.
   Cada linha mostra o que vale agora; um toque abre a linha ali mesmo, uma por vez. Tudo é gravado enquanto se digita.
   Partes: cliente, itens (serviço, material, deslocamento), totais, condições e o pé com o total e o envio. */
"use strict";
let ed = LS.get('editor', null); // { id do documento, aberto: linha aberta, criou: cliente que nasceu aqui, volta: tela de origem }
const fDoc = () => ed ? doc(ed.id) : null, itemAberto = () => ed && /^item:/.test(ed.aberto) ? fDoc()?.itens.find(i => 'item:' + i.id === ed.aberto) : null;
const guardarEditor = () => ed ? LS.set('editor', { id: ed.id, aberto: ed.aberto, criou: ed.criou, volta: ed.volta }) : LS.del('editor');

/* ---------- peças ---------- */
const campo = (id, rotulo, html, ajuda = '') => `<div class="kf-campo"><label class="kf-rotulo" for="${id}">${rotulo}</label>${html}${ajuda ? `<p class="kf-ajuda">${ajuda}</p>` : ''}</div>`;
const entrada = (id, valor, o = {}) => `<input id="${id}" class="kf-entrada" value="${esc(valor)}" maxlength="${o.max || 80}" autocomplete="off" placeholder="${esc(o.ph || '')}" ${o.attrs || ''}>`;
const dinheiro = (id, v) => KitFacil.campo.dinheiro.html({ id, valor: v || null, attrs: 'maxlength="16"' });
const escolhas = (act, rotulo, L, atual) => `<div class="atalhos" role="group" aria-label="${rotulo}">${L.map(([v, t]) => `<button type="button" class="pilula" data-act="${act}" data-v="${v}" aria-pressed="${String(v) === String(atual)}">${esc(t)}</button>`).join('')}</div>`;
const val = id => { const x = $('#' + id); return x ? x.value.trim() : ''; };
const valor = id => KitFacil.campo.dinheiro.ler(val(id)) || 0;
const pedir = id => { KitFacil.apontar($('#' + id)); return false; };
const opUn = un => (UNIDADES.some(u => u[0] === un) ? UNIDADES : [...UNIDADES, [un, un]]).map(([v, t]) => `<option value="${esc(v)}"${v === un ? ' selected' : ''}>${esc(t)}</option>`).join('');
const passoTempo = m => m < 120 ? 15 : m < 480 ? 30 : 60;
// aceita 2, 1,5, 1:30, 1h30 e 45 min
function lerTempo(s) {
  s = String(s || '').toLowerCase().replace(/\s/g, ''); let m;
  if ((m = /^(\d+)(?:min|m)$/.exec(s))) return clamp(+m[1], 0, 60000);
  if ((m = /^(\d+)(?:h|:)(\d{1,2})(?:min|m)?$/.exec(s))) return clamp(+m[1] * 60 + +m[2], 0, 60000);
  if ((m = /^(\d+(?:[.,]\d+)?)h?$/.exec(s))) return clamp(Math.round(parseFloat(m[1].replace(',', '.')) * 60), 0, 60000);
  return 0;
}
const TIPOS = { serv: 'Serviço', mat: 'Material', desl: 'Deslocamento' };

/* ---------- linhas: o resumo fechado e os campos abertos ---------- */
const sugDias = d => clamp(Math.ceil(conta(d).minutos / 480), 1, 365);
const LINHAS = {
  feito: { t: 'Feito em', r: d => d.feito ? dataBR(d.feito) : 'Colocar o dia',
    html: d => campo('p-feito', 'Dia em que o serviço terminou', `<input type="date" id="p-feito" max="${hojeISO()}" value="${d.feito || hojeISO()}">`),
    le(d) { const v = $('#p-feito').value; if (ehISO(v) && v <= hojeISO()) d.feito = v; } },
  quando: { t: 'Prazo', r: d => `${d.ini ? 'Começa em ' + dataBR(d.ini).slice(0, 5) : `Até ${plural(d.apos, 'dia', 'dias')} para começar`}, ${d.dias} para fazer`,
    html: d => `${escolhas('quando', 'Início', [['apos', 'Depois de aprovado'], ['dia', 'Dia marcado']], d.ini ? 'dia' : 'apos')}<div class="qtd">${d.ini ? campo('p-ini', 'Dia de início', `<input type="date" id="p-ini" min="${hojeISO()}" value="${d.ini}">`) : campo('p-apos', 'Dias até começar', KitFacil.ui.quantidade({ id: 'p-apos', valor: d.apos, min: 1, max: 365, rotulo: 'dias até começar' }))}${campo('p-dias', 'Dias até terminar', KitFacil.ui.quantidade({ id: 'p-dias', valor: d.dias, min: 1, max: 365, rotulo: 'dias até terminar' }))}</div>`,
    le(d) { if ($('#p-ini')) d.ini = ehISO($('#p-ini').value) ? $('#p-ini').value : d.ini; if ($('#p-apos')) d.apos = int($('#p-apos').value, 1, 365, d.apos); d.dias = int($('#p-dias').value, 1, 365, d.dias); } },
  pagamento: { t: 'Pagamento', r: d => d.pag === 'outro' ? d.pagTxt || 'Escrever o combinado' : PAGS[d.pag][0],
    html: d => `${escolhas('pag', 'Pagamento', Object.entries(PAGS).map(([k, [t]]) => [k, t]), d.pag)}${d.pag === 'outro' ? campo('p-pag', 'Combinado', entrada('p-pag', d.pagTxt, { ph: 'Exemplo: 3 parcelas de R$ 500,00', max: 200 })) : ''}`,
    le(d) { if ($('#p-pag')) d.pagTxt = txt(val('p-pag'), 200); } },
  garantia: { t: 'Garantia', r: d => `${d.dur ? 90 : 30} dias da lei${d.garAd ? ', mais ' + mesesTxt(d.garAd) : ''}`,
    html: d => `<div class="kf-campo"><span class="kf-rotulo">A da lei, que vale sempre</span>${escolhas('dur', 'Garantia da lei', [[1, '90 dias'], [0, '30 dias']], d.dur ? 1 : 0)}<p class="kf-ajuda">90 dias para serviço que dura, como pintura ou conserto. 30 dias para o que se consome logo, como limpeza ou maquiagem.</p></div><div class="kf-campo"><span class="kf-rotulo">A sua, somada à da lei</span>${escolhas('garad', 'Garantia a mais', [[0, 'Nenhuma'], [3, '3 meses'], [6, '6 meses'], [12, '1 ano'], [24, '2 anos']], d.garAd)}</div>` },
  validade: { t: 'Validade', r: d => plural(d.validade, 'dia', 'dias'),
    html: d => campo('p-val', 'Dias de validade do orçamento', KitFacil.ui.quantidade({ id: 'p-val', valor: d.validade, min: 1, max: 365, rotulo: 'dias de validade' })),
    le(d) { d.validade = int($('#p-val').value, 1, 365, d.validade); mudarEu({ validade: d.validade }); } },
  desconto: { t: 'Desconto', r: d => d.desc ? BRL(d.desc) : 'Sem desconto', html: d => campo('p-desc', 'Valor do desconto', dinheiro('p-desc', d.desc)), le(d) { d.desc = valor('p-desc'); } },
  obs: { t: 'Observações', r: d => d.obs ? d.obs.replace(/\s+/g, ' ') : 'Nenhuma', html: d => campo('p-obs', 'O que o cliente precisa saber', `<textarea id="p-obs" class="kf-entrada" rows="3" maxlength="1500" placeholder="Exemplo: o cliente deixa a sala vazia">${esc(d.obs)}</textarea>`), le(d) { d.obs = txt($('#p-obs').value, 1500); } },
};
const condicoes = d => d.tipo === 'rel' ? ['feito', 'garantia', 'desconto', 'obs'] : ['quando', 'pagamento', 'garantia', 'validade', 'desconto', 'obs'];
const vazia = t => `<span class="falta">${t}</span>`;
// o que aparece na linha, aberta ou fechada; vivo() troca só isto enquanto se digita
function resumo(k, d) {
  if (k === 'cliente') { const c = d.cliente, s = [c.fone && fone(c.fone), c.end].filter(Boolean).join(' · '); return `<span class="bl-tx"><small>Para</small><b>${c.nome ? esc(c.nome) : vazia('Colocar o cliente')}</b>${s ? `<small>${esc(s)}</small>` : ''}</span>`; }
  if (k.startsWith('item:')) { const i = d.itens.find(x => 'item:' + x.id === k); if (!i) return '';
    const s = [qtdTxt(i), i.modo === 'hora' && i.hora ? `${fmtTempo(i.min * i.q)}, só você vê` : i.tipo !== 'serv' && i.nome !== TIPOS[i.tipo] ? TIPOS[i.tipo] : ''].filter(Boolean).join(' · ');
    return `<span class="bl-tx"><b>${i.nome ? esc(i.nome) : vazia(i.tipo === 'mat' ? 'Novo material' : 'Novo serviço')}</b>${s ? `<small>${esc(s)}</small>` : ''}</span><span class="bl-v">${totalItem(i) ? BRL(totalItem(i)) : vazia('Sem preço')}</span>`; }
  return `<span class="ed-k">${LINHAS[k].t}</span><span class="ed-v">${esc(LINHAS[k].r(d))}</span>`;
}
const linhaEd = (k, d, corpo) => { const on = ed.aberto === k; return `<div class="ed-l${on ? ' on' : ''}"><button type="button" class="ed-r" data-act="abrir" data-v="${esc(k)}" aria-expanded="${on}"><span class="ed-rs" data-res="${esc(k)}">${resumo(k, d)}</span><span class="ed-s" aria-hidden="true">${I.seta}</span></button>${on ? `<div class="ed-c">${corpo()}</div>` : ''}</div>`; };

const corpoCliente = d => `${campo('p-nome', 'Nome', entrada('p-nome', d.cliente.nome, { ph: 'Pessoa ou empresa', attrs: 'autocapitalize="words"' }))}<div class="sug" id="p-sug"></div>
  <div class="qtd">${campo('p-fone', 'WhatsApp', entrada('p-fone', d.cliente.fone ? fone(d.cliente.fone) : '', { ph: '(00) 00000-0000', max: 20, attrs: 'type="tel" inputmode="tel"' }))}${campo('p-end', 'Endereço do serviço', entrada('p-end', d.cliente.end, { ph: 'Rua, número e bairro', max: 160 }))}</div>`;
const corpoItem = i => `${campo('p-item', 'Nome', entrada('p-item', i.nome, { max: 120, ph: i.tipo === 'mat' ? 'Exemplo: tinta branca, 18 litros' : i.tipo === 'desl' ? '' : 'Exemplo: pintar a sala', attrs: 'autocapitalize="sentences"' }))}<div class="sug" id="p-sug"></div>
  ${i.tipo === 'serv' ? `<div class="kf-seg" role="group" aria-label="Como calcular o preço">${[['hora', 'Pelo tempo'], ['fixo', 'Preço fechado']].map(([v, t]) => `<button type="button" data-act="modo" data-v="${v}" aria-pressed="${i.modo === v}">${t}</button>`).join('')}</div>` : ''}
  ${i.modo === 'hora' ? !i.hora ? `<button type="button" class="hora-c" data-act="minha-hora">${I.relogio}<span class="bl-tx"><b>Quanto vale a sua hora?</b><small>Diga uma vez. O app calcula o preço, e o cliente não vê.</small></span>${I.seta}</button>`
    : `<div class="tempo"><button type="button" class="redondo" data-act="cont" data-v="-1" aria-label="Menos tempo">${I.menos}</button><input id="p-min" class="kf-entrada" aria-label="Tempo de trabalho" autocomplete="off" maxlength="10" value="${fmtTempo(i.min)}"><button type="button" class="redondo" data-act="cont" data-v="1" aria-label="Mais tempo">${I.mais}</button></div>${escolhas('minutos', 'Tempos comuns', [[30, '30 min'], [60, '1 h'], [120, '2 h'], [240, 'Meio dia'], [480, '1 dia'], [960, '2 dias']], i.min)}`
    : campo('p-preco', i.q !== 1 || i.un !== 'un' ? 'Preço de cada' : 'Preço', dinheiro('p-preco', i.preco))}
  ${i.tipo === 'desl' ? '' : `<div class="qtd">${campo('p-q', 'Quantidade', `<input id="p-q" class="kf-entrada" inputmode="decimal" autocomplete="off" maxlength="8" value="${num(i.q)}">`)}<div class="kf-campo"><label class="kf-rotulo" for="p-un">Medida</label><select id="p-un">${opUn(i.un)}</select></div></div>`}
  ${i.modo === 'hora' && i.hora ? `<p class="hora-l"><span>Sua hora: ${BRL(i.hora)}</span><button type="button" class="lig" data-act="minha-hora">Mudar</button></p>` : ''}
  <div class="ed-pr"><button type="button" class="lig perigo" data-act="item-tirar" data-id="${esc(i.id)}">Tirar</button><button type="button" class="pilula" data-act="abrir" data-v="item:${esc(i.id)}">Pronto</button></div>`;
const usados = d => servicosPorUso().filter(s => !d.itens.some(i => norm(i.nome) === norm(s.nome)));
const pilulaServico = s => `<button type="button" class="pilula" data-act="somar" data-id="${esc(s.id)}">${I.mais}<span>${esc(s.nome)}</span><b>${BRL(precoServico(s))}</b></button>`;
const somas = d => { const c = conta(d), lin = (r, v, cl = '') => `<div class="${cl}"><dt>${r}</dt><dd>${v}</dd></div>`; return `${c.mat || c.desl || c.desc ? lin('Mão de obra', BRL(c.mao)) : ''}${c.mat ? lin('Material', BRL(c.mat)) : ''}${c.desl ? lin('Deslocamento', BRL(c.desl)) : ''}${c.desc ? lin('Desconto', '- ' + BRL(c.desc)) : ''}${lin('Total', BRL(c.total), 'fo-total')}${c.minutos ? lin('Seu tempo, só você vê', fmtTempo(c.minutos)) : ''}`; };

const viewEditor = {
  html() {
    const d = fDoc(), us = itemAberto() ? [] : usados(d).slice(0, 5);
    return `<div class="ed"><header class="ed-topo"><button type="button" class="volta" data-act="sair-editor" aria-label="Voltar e salvar">${I.volta}</button><h1 id="ed-t" tabindex="-1">${d.num ? nomeDoc(d) : d.tipo === 'rel' ? 'Relatório de serviço' : 'Orçamento'}</h1><button type="button" class="pilula" data-act="previa">Ver como fica</button></header>
      <section class="ed-a" aria-label="Cliente e serviços">${linhaEd('cliente', d, () => corpoCliente(d))}
        <h2 class="ed-h">Serviços e materiais</h2>${d.itens.map(i => linhaEd('item:' + i.id, d, () => corpoItem(i))).join('')}
        <div class="somar">${Object.entries(TIPOS).filter(([k]) => k !== 'desl' || !d.itens.some(i => i.tipo === 'desl')).map(([k, t]) => `<button type="button" class="pilula" data-act="novo-item" data-v="${k}">${I.mais}${t}</button>`).join('')}</div>
        ${us.length ? `<h2 class="mini">Já usados, com um toque</h2><div class="somar us">${us.map(pilulaServico).join('')}</div>` : ''}</section>
      <aside class="ed-b"><dl class="fo-soma" id="ed-somas">${somas(d)}</dl>
        <section class="ed-cond"><h2 class="ed-h">Condições</h2>${condicoes(d).map(k => linhaEd(k, d, () => LINHAS[k].html(d))).join('')}<div class="ed-l"><button type="button" class="ed-r" data-act="eu"><span class="ed-rs"><span class="ed-k">Seus dados</span><span class="ed-v">${eu().nome ? esc(eu().nome) + (eu().pix ? '' : ', sem Pix') : vazia('Colocar seu nome')}</span></span><span class="ed-s" aria-hidden="true">${I.seta}</span></button></div>
        <button type="button" class="lig perigo" data-act="excluir-doc" data-id="${esc(d.id)}">Excluir ${d.tipo === 'rel' ? 'relatório' : 'orçamento'}</button></section>
        <footer class="ed-pe"><p><span>Total</span><b id="p-total">${BRL(conta(d).total)}</b></p><button type="button" class="cheio claro" data-act="pdf" data-id="${esc(d.id)}" data-env="1" aria-label="Enviar em PDF">PDF</button><a class="cheio" data-act="enviar" href="https://wa.me/" target="_blank" rel="noopener" aria-label="Enviar pelo WhatsApp">${I.zap}Enviar</a></footer></aside></div>`;
  },
  ligar(v) {
    const d = fDoc(); ed.sug ??= sugDias(d); pintarSugestoes();
    if (d.cliente.nome && conta(d).total) carregarPDF().catch(() => {}); // já fica pronto para o toque em PDF
    v.addEventListener('input', aoDigitar); v.addEventListener('change', aoMudar);
    v.querySelector('.ed').addEventListener('keydown', e => { if (e.key !== 'Enter' || !e.target.matches('input')) return; e.preventDefault(); e.stopPropagation();
      // Enter segue para o próximo campo; no último, fecha a linha
      const L = $$('.ed-c input, .ed-c select', v), px = L[L.indexOf(e.target) + 1]; e.target.blur(); if (itemAberto() || !px) abrirLinha(ed.aberto); else px.focus(); });
  },
};

/* ---------- digitar: grava e muda só o que depende do valor ---------- */
function aoDigitar(e) {
  const d = fDoc(), id = e.target.id, i = itemAberto(); if (!d || tab !== 'editor' || !e.target.closest('.ed-c')) return;
  if (id === 'p-nome') { d.cliente.nome = txt(val(id), 80); pintarSugestoes(); }
  else if (id === 'p-fone') d.cliente.fone = val(id) ? foneGuardar(val(id)) : '';
  else if (id === 'p-end') d.cliente.end = txt(val(id), 160);
  else if (i) {
    if (id === 'p-item') { i.nome = txt(val(id), 120); pintarSugestoes(); } else if (id === 'p-preco') i.preco = valor(id);
    else if (id === 'p-min') { const m = lerTempo(val(id)); if (m) i.min = m; marcarTempo(i); } else if (id === 'p-q') i.q = lerNum(val(id)) || i.q; else if (id === 'p-un') i.un = $('#p-un').value;
  } else if (LINHAS[ed.aberto]) LINHAS[ed.aberto].le?.(d);
  vivo(); salvar({ quieto: true });
}
function aoMudar(e) {
  if (tab !== 'editor' || !e.target.closest('.ed-c')) return; aoDigitar(e); const i = itemAberto();
  if (e.target.id === 'p-nome') { ligarCliente(fDoc()); vivo(); salvar({ quieto: true }); }
  if (i && e.target.id === 'p-min') e.target.value = fmtTempo(i.min); if (i && e.target.id === 'p-q') e.target.value = num(i.q);
}
const marcarTempo = i => $$('[data-act="minutos"]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === i.min));
function vivo() {
  const d = fDoc(); if (!d) return; acertarDias(d); $$('[data-res]').forEach(x => { const h = resumo(x.dataset.res, d); if (x.dataset.h !== h) { x.innerHTML = h; x.dataset.h = h; } });
  $('#ed-somas').innerHTML = somas(d); $('#p-total').textContent = BRL(conta(d).total);
}
// os dias acompanham o tempo dos serviços até a pessoa dizer outro número
function acertarDias(d) { const s = sugDias(d); if (ed.sug != null && s !== ed.sug && d.dias === ed.sug) d.dias = s; ed.sug = s; }
function pintarSugestoes() {
  const el = $('#p-sug'), d = fDoc(); if (!el) return; const i = itemAberto(); let h = '';
  if (ed.aberto === 'cliente') { const b = norm(d.cliente.nome), L = clientesEmOrdem().filter(c => c.id !== d.cli && (!b || norm(c.nome).includes(b))).slice(0, 5); if (!d.cli || b !== norm(DB.clientes.find(c => c.id === d.cli)?.nome)) h = L.map(c => `<button type="button" class="pilula" data-act="usar-cliente" data-id="${esc(c.id)}">${esc(c.nome)}</button>`).join(''); }
  else if (i && i.tipo === 'serv' && ed.novo === i.id) { const b = norm(i.nome); h = usados(d).filter(s => !b || norm(s.nome).includes(b)).slice(0, 5).map(pilulaServico).join(''); }
  el.innerHTML = h;
}

/* ---------- cliente ---------- */
function ligarCliente(d) {
  const n = norm(d.cliente.nome), atual = DB.clientes.find(c => c.id === d.cli); if (!n || (atual && norm(atual.nome) === n)) return;
  const igual = DB.clientes.find(c => norm(c.nome) === n); if (igual) { usarCliente(d, igual); return; }
  // só muda o nome do cadastro que nasceu nesta folha; fora disso, outro nome é outro cliente, sem o telefone do anterior
  if (atual && ed.criou !== atual.id) { d.cli = ''; for (const k of ['fone', 'end', 'doc']) if (d.cliente[k] === atual[k]) d.cliente[k] = ''; }
  if ($('#p-fone')) { $('#p-fone').value = d.cliente.fone ? fone(d.cliente.fone) : ''; $('#p-end').value = d.cliente.end; }
}
function usarCliente(d, c) { const antes = d.cliente; d.cli = c.id; d.cliente = limparCliente({ ...c, fone: c.fone || antes.fone, end: c.end || antes.end }); if ($('#p-nome')) { $('#p-nome').value = d.cliente.nome; $('#p-fone').value = d.cliente.fone ? fone(d.cliente.fone) : ''; $('#p-end').value = d.cliente.end; } }

/* ---------- abrir e fechar linhas ---------- */
// ao fechar: item sem nada some, serviço pronto fica salvo para o próximo documento e o cliente vai para o cadastro
function fecharLinha() {
  const d = fDoc(), i = itemAberto(); if (!d) return;
  if (i) { if (!totalItem(i) && (!i.nome || i.tipo === 'desl')) d.itens = d.itens.filter(x => x !== i); else if (i.nome && precoUn(i)) guardarServico(i); delete ed.novo; }
  if (ed.aberto === 'cliente' && d.cliente.nome) { ligarCliente(d); const novo = !d.cli; guardarCliente(d); if (novo) ed.criou = d.cli; }
  ed.aberto = ''; acertarDias(d);
}
function abrirLinha(k, { foco = '' } = {}) {
  const era = ed.aberto; fecharLinha(); if (k !== era) ed.aberto = k; guardarEditor(); salvar({ quieto: true }); render();
  const b = $(`[data-act="abrir"][data-v="${CSS.escape(k)}"]`); if (foco) $(foco)?.focus({ preventScroll: true }); else b?.focus({ preventScroll: true });
  const l = b?.closest('.ed-l'); if (l && ed.aberto === k) { const r = l.getBoundingClientRect(), pe = $('.ed-pe').getBoundingClientRect().height; if (r.top < 8 || r.bottom > innerHeight - pe) l.scrollIntoView({ block: r.height > innerHeight - pe - 80 ? 'start' : 'nearest' }); }
}
function novoItem(tipo) {
  const d = fDoc(); fecharLinha(); const h = eu().hora, i = limparItem({ id: novoId(), tipo, nome: tipo === 'desl' ? TIPOS.desl : '', modo: tipo === 'serv' ? 'hora' : 'fixo', min: tipo === 'serv' ? 60 : 0, hora: tipo === 'serv' ? h : 0 });
  d.itens.push(i); ed.novo = i.id; abrirLinha('item:' + i.id, { foco: tipo === 'desl' ? '#p-preco' : '#p-item' });
}
function somarServico(s) { const d = fDoc(), i = itemAberto(); if (!s) return; s.uso++; const n = itemDe(s); if (i && ed.novo === i.id) d.itens[d.itens.indexOf(i)] = n; else d.itens.push(n); ed.aberto = ''; delete ed.novo; acertarDias(d); guardarEditor(); salvar({ quieto: true }); render(); avisar(`${s.nome} entrou.`, { label: 'Desfazer', run: () => { const x = doc(d.id); if (x) { x.itens = x.itens.filter(y => y.id !== n.id); salvar(); } } }); }

/* ---------- entrar e sair ---------- */
function comecar(tipo, cli) { const d = novoDoc(tipo); DB.docs.push(d); if (cli) usarCliente(d, cli); abrirEditor(d); if (!cli && largo()) abrirLinha('cliente', { foco: '#p-nome' }); }
function abrirEditor(d) { ed = { id: d.id, aberto: '', volta: tab === 'editor' ? 'inicio' : tab }; guardarEditor(); fecharJanela(true); tab = 'editor'; camada(true); salvar({ quieto: true }); render(); scrollTo({ top: 0 }); }
function sairEditor(destino) {
  fecharLinha(); const d = fDoc(), v = destino || ed.volta || 'inicio'; ed = null; guardarEditor();
  const vazio = d && !d.cliente.nome && !d.itens.length; if (vazio) DB.docs = DB.docs.filter(x => x !== d); // folha em branco não fica na lista
  tab = v === 'editor' ? 'inicio' : v; if (tab === 'documentos' && !largo()) docAberto = ''; camada(false); salvar({ quieto: true }); render(); scrollTo({ top: 0 }); if (d && !vazio && !destino) avisar('Rascunho salvo.');
}
// antes de enviar: aponta o que falta, no lugar em que falta
function pronto(d) {
  fecharLinha(); render(); const falta = (m, k, foco) => { avisar(m); abrirLinha(k, { foco }); return false; };
  if (!d.cliente.nome) return falta('Falta o nome do cliente.', 'cliente', '#p-nome');
  if (d.cliente.fone && !foneOk(d.cliente.fone)) return falta('Confira o WhatsApp: são o DDD e mais 8 ou 9 números.', 'cliente', '#p-fone');
  if (!d.itens.length) { avisar('Falta colocar um serviço.'); $('[data-act="novo-item"]').focus(); return false; }
  const i = d.itens.find(x => !x.nome || !totalItem(x)); if (i) return falta(i.nome ? `Falta o preço de ${i.nome}.` : 'Falta o nome do serviço.', 'item:' + i.id, i.nome ? '' : '#p-item');
  if (d.desc >= conta({ ...d, desc: 0 }).sub) return falta('O desconto precisa ser menor que o total.', 'desconto', '#p-desc');
  if (d.pag === 'outro' && !d.pagTxt && d.tipo === 'orc') return falta('Escreva como ficou o pagamento.', 'pagamento', '#p-pag');
  if (!eu().nome) { avisar('Falta o seu nome no documento.'); janelaEu(); return false; }
  darNumero(d); mudarEu({ dur: d.dur }); salvar({ quieto: true }); return true;
}
const janelaPrevia = () => { fecharLinha(); salvar({ quieto: true }); render(); abrirJanela({ titulo: 'O que o cliente recebe', alto: true, corpo: `<div class="previa">${folha(fDoc())}</div>` }); };

/* ---------- a hora de trabalho: o valor e a ajuda para descobrir, na mesma janela ---------- */
function janelaHora() {
  const e = eu(), noDoc = tab === 'editor', antes = e.hora; let horas = e.horas || 25;
  const conta = () => calcularHora(valor('h-g'), valor('h-c'), int($('#h-h').value, 1, 80, horas));
  abrirJanela({ titulo: 'Quanto vale a sua hora?', corpo: `<form id="f-h" class="form">${campo('h-v', 'Valor da hora de trabalho', dinheiro('h-v', e.hora), noDoc ? 'Vale para este documento e para os próximos. O cliente não vê.' : 'Vale para os próximos documentos. O cliente não vê.')}
      <fieldset class="desc"><legend>Não sabe? Descubra aqui</legend>${campo('h-g', 'Quanto quer ganhar por mês', dinheiro('h-g', e.ganho))}${campo('h-c', 'Quanto gasta por mês para trabalhar', dinheiro('h-c', e.custo), 'Transporte, ferramentas, telefone, INSS e impostos. Sem o material de cada serviço.')}${campo('h-h', 'Horas de serviço por semana', KitFacil.ui.quantidade({ id: 'h-h', valor: horas, min: 1, max: 80, rotulo: 'horas por semana' }), 'Só as que o cliente paga: visita e compra de material ficam de fora. A conta usa 48 semanas no ano.')}<div class="hora-r" aria-live="polite"><p>A sua hora sai por <b id="h-r"></b></p><button type="button" class="kf-btn kf-sec" id="h-u">Usar este valor</button></div></fieldset></form>`,
    pe: '<button type="submit" form="f-h" class="kf-btn kf-pri">Salvar o valor</button>',
    aoMontar: el => {
      const pinta = () => { const v = valor('h-g') ? conta() : 0; $('#h-r', el).textContent = v ? BRL(v) : '...'; $('#h-u', el).disabled = !v; }; pinta(); el.addEventListener('input', pinta); el.addEventListener('change', pinta);
      $('#h-u', el).addEventListener('click', () => { const x = $('#h-v'); x.value = BRL(conta()); x.dispatchEvent(new Event('input', { bubbles: true })); x.focus(); });
      $('#f-h', el).addEventListener('submit', x => { x.preventDefault(); const v = valor('h-v'); if (!v) return pedir('h-v'); mudarEu({ hora: v, ganho: valor('h-g'), custo: valor('h-c'), horas: int($('#h-h').value, 1, 80, horas) });
        const d = noDoc && fDoc(); if (d) d.itens.forEach(i => { if (i.modo === 'hora' && (!i.hora || i.hora === antes || i === itemAberto())) i.hora = v; }); fecharJanela(); salvar(); avisar('Valor da hora salvo.'); });
    } });
}
