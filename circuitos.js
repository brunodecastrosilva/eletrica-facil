/* Elétrica Fácil 5.13 · o quadro de distribuição identificado: as telas e a folha em PDF.
   O eletricista diz quantos módulos tem cada fileira e o que há em cada posição; o app devolve o que vai colado no
   quadro: as etiquetas de cada fileira, em tamanho real, a Advertência e o Perigo da tampa e a tabela de circuitos.
   É só identificação: o app não calcula nem confere disjuntor, condutor ou DR (Regras do app, Arts. 14 e 18).
   Os dados e os nomes (QD_TIPO, acertaQuadro, qdRotulos…) estão em motor.js. */
'use strict';

/* ================= peças ================= */
const qdSub = i => [qdDisj(i), qdCond(i), qdTensao(i), i.tipo === 'circ' ? (i.dr ? 'com DR' : '') : ''].filter(Boolean).join(' · ');
const qdNomeLin = i => qdDesc(i) || (i.tipo === 'circ' ? 'Circuito sem descrição' : QD_TIPO[i.tipo].nome);
const qdCurto = (i, R) => i.tipo === 'reserva' ? 'RES' : R[i.id];
// a fileira desenhada como a etiqueta: cada aparelho com a largura dos seus módulos; o que sobra fica tracejado
function qdFaixa(q, k, R, sel = '') {
  const f = q.fileiras[k], livre = q.mods - qdUsados(f);
  const cel = i => i.tipo === 'reserva' ? `<span class="qi-cel qi-reserva${i.id === sel ? ' qi-sel' : ''}"></span>`.repeat(i.polos) : `<span class="qi-cel qi-${i.tipo}${i.id === sel ? ' qi-sel' : ''}" style="flex-grow:${i.polos};--qi-g:${i.polos}">${i.tipo === 'reserva' ? '' : `<b${R[i.id].length <= 3 * i.polos ? '' : i.polos === 1 ? ' class="qi-vert"' : ` style="font-size:${Math.max(8, Math.floor(13 * 3 * i.polos / R[i.id].length))}px"`}>${esc(R[i.id])}</b>${i.amp ? `<small>${i.amp} A</small>` : ''}`}</span>`;
  return `<div class="qi-faixa${q.mods > 12 ? ' qi-longa' : ''}" aria-hidden="true" style="--qi-m:${q.mods}">${f.map(cel).join('')}${'<span class="qi-cel qi-livre"></span>'.repeat(Math.max(0, livre))}</div>`;
}
function qdFileira(q, k, R) {
  const f = q.fileiras[k], usados = qdUsados(f), livre = q.mods - usados;
  const linha = i => `<button type="button" class="item qi-item" data-qitem="${esc(i.id)}" data-qf="${k}"><span class="it-q qi-rot qi-r-${i.tipo}">${esc(qdCurto(i, R))}</span><span class="it-tx"><b${i.desc || i.tipo !== 'circ' ? '' : ' class="fraco"'}>${esc(qdNomeLin(i))}</b><small>${esc(qdSub(i) || (i.tipo === 'reserva' ? `Espaço livre no trilho · ${plural(i.polos, 'módulo', 'módulos')}` : plural(i.polos, 'módulo', 'módulos')))}</small></span>${IC.seta}</button>`;
  return `<section class="qi-fila" aria-labelledby="qi-f${k}"><h2 class="sec" id="qi-f${k}">Fileira ${k + 1} <span class="sec-n">· ${usados} de ${q.mods} módulos</span></h2>
    ${qdFaixa(q, k, R)}
    ${f.length ? `<div class="cx itens">${f.map(linha).join('')}</div>` : ''}
    ${livre > 0 ? `<button type="button" class="cr-somar" data-qsomar="${k}">${IC.soma}<span>Somar na fileira ${k + 1}</span></button>` : '<p class="kf-ajuda">Fileira completa.</p>'}</section>`;
}
function cartaoQuadro(q) {
  const n = qdItens(q).filter(i => i.tipo === 'circ').length;
  return `<button type="button" class="doc" data-abrir-q="${esc(q.id)}">
    <span class="doc-topo"><span class="doc-tipo">Quadro</span><span class="doc-etapa">${n ? plural(n, 'circuito', 'circuitos') : 'Sem circuitos'}</span></span>
    <b class="doc-nome">${esc(q.cliente.nome || q.nome)}</b>
    <span class="doc-sub">${esc([q.cliente.nome ? q.nome : '', q.cliente.end].filter(Boolean).join(' · ') || 'Sem cliente nem endereço')}</span>
    <span class="doc-prox"><span>${plural(q.fileiras.length, 'fileira', 'fileiras')} de ${q.mods} módulos</span><b>Abrir</b>${IC.seta}</span>
  </button>`;
}

/* ================= a tela do quadro ================= */
TELAS.quadro = {
  html(r) {
    const q = getQuadro(r.id), R = qdRotulos(q), tem = qdItens(q).length > 0, circ = qdItens(q).filter(i => i.tipo === 'circ'), nCirc = circ.length, nDesc = circ.filter(i => i.desc).length, temLocal = q.cliente.nome || q.cliente.end;
    return `${barraInterna('Quadro', q.nome)}
    <main class="tela doc-tela qi-tela" id="conteudo">
      <section class="pnl qi-pnl" aria-label="Resumo do quadro">
        <button type="button" class="pnl-cli" data-qj="local">${IC.pessoa}<span>${temLocal ? `<b>${esc(q.cliente.nome || q.nome)}</b>${q.cliente.end ? ' · ' + esc(q.cliente.end) : ''}` : '<b class="fraco">Nome do quadro, cliente e endereço</b>'}</span>${IC.seta}</button>
        <button type="button" class="pnl-cond" data-qj="tamanho" aria-label="Tamanho do quadro: ${esc(qdResumo(q))}"><span>${esc(qdResumo(q))}</span>${IC.seta}</button>
      </section>
      ${nCirc > 1 ? `<div class="cx">${lin('data-qj="descr"', IC.lapis, 'Descrições dos circuitos, numa tela só', `${nDesc} de ${nCirc} com descrição`, nDesc < nCirc)}</div>` : ''}
      ${q.fileiras.map((f, k) => qdFileira(q, k, R)).join('')}
      ${q.fileiras.length < QD_FILEIRAS ? KitFacil.ui.adicionar({ rotulo: 'Fileira', attrs: 'data-qfila' }) : ''}
    </main>
    <div class="pe-tela" id="pe-qd">
      <div class="pe-in">
        <button type="button" class="bt-ic contorno" data-menu aria-label="Mais opções">${IC.mais}</button>
        <button type="button" class="kf-btn kf-pri pe-prox" data-qprox="${tem ? 'pdf' : 'somar'}">${tem ? 'Gerar PDF' : 'Somar na fileira 1'}</button>
      </div>
    </div>`;
  },
  ligar(el, r) {
    const q = getQuadro(r.id);
    el.addEventListener('click', e => {
      const t = e.target; let b;
      if (t.closest('[data-voltar]')) return voltar('/docs');
      if ((b = t.closest('[data-qitem]'))) return janelaItemQd(q, +b.dataset.qf, q.fileiras[+b.dataset.qf].find(i => i.id === b.dataset.qitem));
      if ((b = t.closest('[data-qsomar]'))) return janelaItemQd(q, +b.dataset.qsomar);
      if (t.closest('[data-qfila]')) { q.fileiras.push([]); tocarQuadro(q); redesenhar(); return aviso(`Fileira ${q.fileiras.length} criada.`); }
      if ((b = t.closest('[data-qj]'))) return b.dataset.qj === 'local' ? janelaLocalQd(q) : b.dataset.qj === 'descr' ? janelaDescricoesQd(q) : janelaTamanhoQd(q);
      if (t.closest('[data-menu]')) return janelaMenuQd(q);
      if ((b = t.closest('[data-qprox]'))) return b.dataset.qprox === 'pdf' ? janelaFolhaQd(q) : janelaItemQd(q, Math.max(0, q.fileiras.findIndex(f => qdUsados(f) < q.mods)));
    });
  },
};

/* ================= janelas ================= */
const qdTamanhoCampos = (mods, fileiras) => `<div class="kf-campo"><span class="kf-rotulo">Módulos por fileira</span><div class="escolhas">${[...new Set([...QD_MODS, mods])].sort((a, b) => a - b).map(n => KitFacil.ui.escolha({ rotulo: String(n), on: n === mods, attrs: `data-qm="${n}"` })).join('')}</div><span class="kf-ajuda">Um disjuntor de 1 polo ocupa um módulo de 18 mm.</span></div>
  <div class="kf-campo"><span class="kf-rotulo">Fileiras</span>${segmento('Fileiras', 'qfl', Array.from({ length: QD_FILEIRAS }, (_, k) => [k + 1, String(k + 1)]), fileiras)}</div>`;
// o quadro nasce com o tamanho da caixa; o cliente e o endereço vêm do orçamento ou entram depois, na tela
function janelaNovoQuadro({ cliente = null, doc = '' } = {}) {
  let mods = 12, fileiras = 1;
  janela({ titulo: 'Novo quadro', sub: 'O tamanho da caixa. Dá para mudar depois.',
    corpo: `<div id="qn-corpo" class="pilha">${qdTamanhoCampos(mods, fileiras)}</div>`, pe: '<button type="button" class="kf-btn kf-pri" data-salvar>Começar</button>',
    aoMontar: j => j.addEventListener('click', e => {
      const t = e.target; let b;
      if ((b = t.closest('[data-qm]'))) mods = +b.dataset.qm; else if ((b = t.closest('[data-qfl]'))) fileiras = +b.dataset.qfl;
      else if (t.closest('[data-salvar]')) {
        const q = acertaQuadro({ id: uid(), mods, fileiras: Array.from({ length: fileiras }, () => []), cliente: cliente ? { nome: cliente.nome, fone: cliente.fone, end: cliente.end } : {}, doc, criado: Date.now(), mudou: Date.now() });
        quadros.unshift(q); salvarQuadros(); fecharJanela(true); return ir('/q/' + q.id);
      } else return;
      const at = b.dataset.qm ? `[data-qm="${mods}"]` : `[data-qfl="${fileiras}"]`;
      $('#qn-corpo', j).innerHTML = qdTamanhoCampos(mods, fileiras); $(at, j)?.focus({ preventScroll: true });
    }) });
}
function janelaTamanhoQd(q) {
  const maior = Math.max(0, ...q.fileiras.map(qdUsados)), ultima = q.fileiras.reduce((u, f, k) => f.length ? k + 1 : u, 1);
  janela({ titulo: 'Tamanho do quadro', contexto: q.nome, corpo: `<div id="qn-corpo" class="pilha">${qdTamanhoCampos(q.mods, q.fileiras.length)}</div>`,
    aoFechar: () => redesenhar(),
    aoMontar: j => j.addEventListener('click', e => {
      const t = e.target; let b, at;
      if ((b = t.closest('[data-qm]'))) {
        const n = +b.dataset.qm; if (n < maior) return aviso(`Há uma fileira com ${maior} módulos ocupados. Para diminuir, tire aparelhos dela antes.`);
        q.mods = n; at = `[data-qm="${n}"]`;
      } else if ((b = t.closest('[data-qfl]'))) {
        const n = +b.dataset.qfl; if (n < ultima) return aviso(`A fileira ${ultima} tem aparelhos. Para tirar a fileira, esvazie-a antes.`);
        while (q.fileiras.length < n) q.fileiras.push([]); q.fileiras.length = n; at = `[data-qfl="${n}"]`;
      } else return;
      tocarQuadro(q); $('#qn-corpo', j).innerHTML = qdTamanhoCampos(q.mods, q.fileiras.length); $(at, j)?.focus({ preventScroll: true });
    }) });
}
function janelaLocalQd(q) {
  janela({ titulo: 'Quadro e local', sub: 'Saem no alto da tabela de circuitos.',
    corpo: `${campo('ql-nome', 'Nome do quadro', entrada('ql-nome', q.nome === 'Quadro de distribuição' ? '' : q.nome, 'maxlength="40" placeholder="Ex.: Quadro da cozinha"'))}
      ${campo('ql-cli', 'Cliente', entrada('ql-cli', q.cliente.nome, 'autocapitalize="words" placeholder="Ex.: Mariana Souza"'))}
      ${campo('ql-end', 'Endereço', entrada('ql-end', q.cliente.end, 'placeholder="Rua, número, bairro e cidade"'))}`,
    pe: '<button type="button" class="kf-btn kf-pri" data-salvar>Salvar</button>',
    aoMontar: j => { $('[data-salvar]', j).onclick = () => { q.nome = $('#ql-nome', j).value.trim().slice(0, 40) || 'Quadro de distribuição'; q.cliente.nome = $('#ql-cli', j).value.trim(); q.cliente.end = $('#ql-end', j).value.trim(); tocarQuadro(q); fecharJanela(); redesenhar(); }; } });
}
/* Um aparelho numa posição da fileira. Ao somar, o circuito novo começa igual ao último (disjuntor, condutor, tensão e
   DR), e "Quantos" põe vários de uma vez. O app não sugere nem confere valores: os botões só poupam digitação. */
const QD_AMP = { circ: [6, 10, 16, 20, 25, 32, 40, 50, 63], geral: [25, 32, 40, 50, 63, 70, 80, 100, 125], dr: [25, 40, 63, 80, 100], outro: [] };
const QD_POLOS = { circ: [1, 2, 3], geral: [1, 2, 3, 4], dr: [2, 4], outro: [1, 2, 3, 4] };
function janelaItemQd(q, k, item) {
  const novo = !item, f = q.fileiras[k];
  // o número que o app dá ao circuito sem rótulo escolhido: o do lugar dele (o novo entra no fim desta fileira)
  const nAuto = (() => { const c = clone(q), alvo = item ? c.fileiras.flat().find(i => i.id === item.id) : { id: '-novo-', tipo: 'circ', rot: '' }; if (!item) c.fileiras[k].push(alvo); alvo.rot = ''; alvo.tipo = 'circ'; return qdRotulos(c)[alvo.id]; })();
  const ult = [...qdItens(q)].reverse().find(i => i.tipo === 'circ');
  let e = item ? { ...item } : acertaItemQd({ tipo: 'circ', polos: ult ? ult.polos : 1, amp: ult ? ult.amp : 0, cond: ult ? ult.cond : '', tensao: ult ? ult.tensao : '', dr: ult ? ult.dr : false });
  let n = 1, outraAmp = !!e.amp && !(QD_AMP[e.tipo] || []).includes(e.amp);
  const cabe = () => q.mods - qdUsados(f) + (item ? item.polos : 0);
  const esc1 = (rot, on, attrs) => KitFacil.ui.escolha({ rotulo: rot, on, attrs });
  const corpo = () => {
    const t = e.tipo, comDisj = t !== 'reserva' && t !== 'dps', R = qdRotulos(q);
    return `${novo ? `<div class="kf-campo"><span class="kf-rotulo">O que vai nesta posição</span><div class="escolhas">${Object.keys(QD_TIPO).map(x => esc1(QD_TIPO[x].nome, x === t, `data-qt="${x}"`)).join('')}</div></div>`
      : `${qdFaixa(q, k, R, item.id)}<div class="qi-mover"><button type="button" class="kf-btn kf-sec kf-p" data-qmv="-1"${f.indexOf(item) === 0 ? ' disabled' : ''}>${IC.voltar}Para a esquerda</button><button type="button" class="kf-btn kf-sec kf-p" data-qmv="1"${f.indexOf(item) === f.length - 1 ? ' disabled' : ''}>Para a direita${IC.seta}</button></div>`}
      ${t === 'outro' ? campo('qi-rot', 'O que vai escrito na etiqueta', entrada('qi-rot', e.rot, 'maxlength="8" autocapitalize="characters" placeholder="Ex.: TIMER"')) : ''}
      ${t === 'circ' && !(novo && n > 1) ? campo('qi-rot', 'Rótulo na etiqueta', entrada('qi-rot', e.rot, `maxlength="8" autocapitalize="characters" placeholder="${nAuto}"`), `Em branco, o app numera sozinho: ${nAuto}.`) : ''}
      ${t !== 'reserva' ? campo('qi-desc', 'Descrição', entrada('qi-desc', e.desc, `maxlength="60" placeholder="${t === 'circ' ? 'Ex.: Tomadas da cozinha' : t === 'dr' ? `DR ${e.ma} mA` : esc(QD_TIPO[t].desc) || 'Ex.: Contator da bomba'}"`), t === 'circ' ? 'É o que o morador lê na tabela para achar o disjuntor.' : '') : '<p class="kf-ajuda">Espaço livre no trilho. Na etiqueta, cada módulo sai tracejado, com a palavra RESERVA.</p>'}
      ${comDisj ? `<div class="kf-campo"><span class="kf-rotulo">${t === 'outro' ? 'Módulos que ocupa' : 'Polos'}</span>${segmento(t === 'outro' ? 'Módulos que ocupa' : 'Polos', 'qp', QD_POLOS[t].map(p => [p, t === 'outro' ? String(p) : p + 'P']), e.polos)}</div>` : ''}
      ${comDisj && t !== 'outro' ? `<div class="kf-campo"><span class="kf-rotulo">Corrente</span><div class="escolhas">${QD_AMP[t].map(a => esc1(a + ' A', !outraAmp && e.amp === a, `data-qa="${a}"`)).join('')}${esc1('Outra', outraAmp, 'data-qa="x"')}</div></div>
        ${outraAmp ? campo('qi-amp', 'Corrente, em ampères', `<input id="qi-amp" class="kf-entrada" type="text" inputmode="numeric" maxlength="3" value="${e.amp || ''}" placeholder="Ex.: 13">`) : ''}` : ''}
      ${t === 'dr' ? `<div class="kf-campo"><span class="kf-rotulo">Sensibilidade</span>${segmento('Sensibilidade', 'qma', QD_MA.map(m => [m, m + ' mA']), e.ma)}</div>` : ''}
      ${t === 'circ' || t === 'geral' ? `<div class="kf-campo"><span class="kf-rotulo">Condutor, em mm²</span><div class="escolhas">${QD_COND.map(c => esc1(c, e.cond === c, `data-qc="${c}"`)).join('')}</div></div>
        <div class="kf-campo"><span class="kf-rotulo">Tensão</span>${segmento('Tensão', 'qv', QD_TENSAO.map(v => [v, v + ' V']), e.tensao)}</div>` : ''}
      ${t === 'circ' ? `<label class="aj-chave"><span class="aj-chave-tx"><b>Protegido por DR</b><small>Sai "Sim" na coluna DR da tabela.</small></span>${KitFacil.ui.chave({ attrs: 'id="qi-dr"', on: e.dr })}</label>` : ''}
      ${t === 'reserva' ? `<div class="kf-campo"><label class="kf-rotulo" for="qi-n">Módulos</label>${KitFacil.ui.quantidade({ id: 'qi-n', valor: e.polos, min: 1, max: Math.max(1, cabe()), rotulo: 'módulos' })}<span class="kf-ajuda">${cabe() === 1 ? 'Sobra 1 módulo nesta fileira.' : `Sobram ${cabe()} módulos nesta fileira.`}</span></div>` : ''}
      ${!novo && q.fileiras.length > 1 ? `<div class="kf-campo"><span class="kf-rotulo">Fileira</span>${segmento('Fileira', 'qfm', q.fileiras.map((_, x) => [x, String(x + 1)]), k)}</div>` : ''}
      ${novo && t === 'reserva' ? '' : novo ? `<div class="kf-campo"><label class="kf-rotulo" for="qi-n">Quantos</label>${KitFacil.ui.quantidade({ id: 'qi-n', valor: n, min: 1, max: Math.max(1, Math.floor(cabe() / e.polos)), rotulo: 'quantos' })}<span class="kf-ajuda">${cabe() === 1 ? 'Sobra 1 módulo nesta fileira.' : `Sobram ${cabe()} módulos nesta fileira.`}</span></div>`
        : `<button type="button" class="kf-btn kf-perigo kf-cheio" data-qexcluir>${IC.lixo}Tirar do quadro</button>`}`;
  };
  const ler = j => {
    const v = id => { const el = $('#' + id, j); return el ? el.value : null; };
    if (v('qi-desc') !== null) e.desc = v('qi-desc').trim(); if (v('qi-rot') !== null) e.rot = v('qi-rot').trim();
    if (v('qi-amp') !== null) e.amp = Math.max(0, Math.min(999, parseInt(v('qi-amp'), 10) || 0));
    if (v('qi-n') !== null) { const x = Math.max(1, parseInt(v('qi-n'), 10) || 1); if (e.tipo === 'reserva') { e.polos = x; n = 1; } else n = x; }
    const dr = $('#qi-dr', j); if (dr) e.dr = dr.checked;
  };
  janela({ titulo: novo ? `Somar na fileira ${k + 1}` : qdRotulos(q)[item.id], contexto: novo ? q.nome : `Fileira ${k + 1}`, alta: true,
    corpo: `<div id="qi-corpo" class="pilha">${corpo()}</div>`, pe: `<button type="button" class="kf-btn kf-pri" data-salvar>${novo ? 'Somar' : 'Salvar'}</button>`,
    aoFechar: () => redesenhar(),
    aoMontar: j => {
      const refaz = sel => { const cx = $('#qi-corpo', j); cx.innerHTML = corpo(); prepararCampos(cx); const a = sel && $(sel, cx); if (a && !a.disabled) a.focus({ preventScroll: true }); else (j.closest('.kf-dlg') || j).focus?.({ preventScroll: true }); };
      j.addEventListener('click', ev => {
        const t = ev.target; let b, sel = '';
        if ((b = t.closest('[data-qt]'))) { ler(j); const d = e.desc; e = acertaItemQd({ ...e, tipo: b.dataset.qt, polos: b.dataset.qt === 'dr' ? 2 : b.dataset.qt === 'geral' ? Math.max(e.polos, 1) : Math.min(e.polos, 3), desc: d }); outraAmp = !!e.amp && !(QD_AMP[e.tipo] || []).includes(e.amp); n = 1; sel = `[data-qt="${e.tipo}"]`; }
        else if ((b = t.closest('[data-qp]'))) { ler(j); e.polos = +b.dataset.qp; sel = `[data-qp="${e.polos}"]`; }
        else if ((b = t.closest('[data-qa]'))) { ler(j); if (b.dataset.qa === 'x') { outraAmp = true; sel = '#qi-amp'; } else { outraAmp = false; e.amp = e.amp === +b.dataset.qa ? 0 : +b.dataset.qa; sel = `[data-qa="${b.dataset.qa}"]`; } }
        else if ((b = t.closest('[data-qma]'))) { ler(j); e.ma = +b.dataset.qma; sel = `[data-qma="${e.ma}"]`; }
        else if ((b = t.closest('[data-qc]'))) { ler(j); e.cond = e.cond === b.dataset.qc ? '' : b.dataset.qc; sel = `[data-qc="${b.dataset.qc}"]`; }
        else if ((b = t.closest('[data-qv]'))) { ler(j); e.tensao = e.tensao === b.dataset.qv ? '' : b.dataset.qv; sel = `[data-qv="${b.dataset.qv}"]`; }
        else if ((b = t.closest('[data-qfm]'))) {
          const z = +b.dataset.qfm, g = q.fileiras[z]; if (z === k) return;
          if (qdUsados(g) + item.polos > q.mods) return aviso(`Não cabe na fileira ${z + 1}: ${q.mods - qdUsados(g) === 1 ? 'sobra 1 módulo' : `sobram ${q.mods - qdUsados(g)} módulos`}.`);
          ler(j); Object.assign(item, acertaItemQd(e)); f.splice(f.indexOf(item), 1); g.push(item); tocarQuadro(q); fecharJanela();
          return aviso(`${qdRotulos(q)[item.id]} foi para o fim da fileira ${z + 1}.`);
        }
        else if ((b = t.closest('[data-qmv]'))) { ler(j); const a = f.indexOf(item), z = a + +b.dataset.qmv; if (z < 0 || z >= f.length) return; f.splice(a, 1); f.splice(z, 0, item); tocarQuadro(q); sel = `[data-qmv="${b.dataset.qmv}"]`; refaz(sel); if (document.activeElement === (j.closest('.kf-dlg') || j)) $('[data-qmv]:not([disabled])', j)?.focus({ preventScroll: true }); return; }
        else if (t.closest('[data-qexcluir]')) {
          const a = f.indexOf(item); f.splice(a, 1); tocarQuadro(q); fecharJanela();
          return aviso('Tirado do quadro.', { label: 'Desfazer', run: () => { if (qdUsados(f) + item.polos <= q.mods) { f.splice(Math.min(a, f.length), 0, item); tocarQuadro(q); redesenhar(); } } });
        } else if (t.closest('[data-salvar]')) {
          ler(j); e = acertaItemQd(e);
          // o rótulo escolhido não pode repetir outro do quadro: duas etiquetas iguais confundem quem vai desligar
          const rotU = (e.tipo === 'circ' || e.tipo === 'outro') && e.rot && !(novo && n > 1) ? e.rot.toUpperCase() : '', R0 = qdRotulos(q), igual = rotU && qdItens(q).find(i => i !== item && R0[i.id] === rotU);
          if (igual) { KitFacil.apontar($('#qi-rot', j)); return aviso(`${rotU} já está no quadro${igual.desc ? `: ${igual.desc}` : ''}. Escolha outro rótulo.`); }
          if (e.polos * n > cabe()) return aviso(cabe() < e.polos ? `Não cabe: ${cabe() === 1 ? 'sobra 1 módulo' : `sobram ${cabe()} módulos`} nesta fileira.` : `Cabem ${Math.floor(cabe() / e.polos)} nesta fileira.`);
          if (item) Object.assign(item, e); else for (let x = 0; x < n; x++) f.push(acertaItemQd({ ...e, id: '', rot: n > 1 && e.tipo === 'circ' ? '' : e.rot }));
          tocarQuadro(q); return fecharJanela();
        } else return;
        refaz(sel);
      });
    } });
}
// as descrições de todos os circuitos numa tela só: uma linha por circuito, na ordem do quadro
const QD_EXEMPLOS = ['Tomadas da cozinha', 'Iluminação dos quartos', 'Chuveiro', 'Tomadas da sala', 'Ar-condicionado', 'Máquina de lavar', 'Iluminação da sala', 'Tomadas dos quartos'];
function janelaDescricoesQd(q) {
  const R = qdRotulos(q), C = qdItens(q).filter(i => i.tipo === 'circ');
  janela({ titulo: 'Descrições dos circuitos', sub: 'O que cada disjuntor liga. É o que o morador lê na tabela.', alta: true,
    corpo: `<div class="qi-descr">${C.map((i, x) => `<div class="qi-d-lin"><label class="it-q qi-rot" for="qd-d${x}">${esc(R[i.id])}</label><input id="qd-d${x}" class="kf-entrada" type="text" maxlength="60" value="${esc(i.desc)}" placeholder="Ex.: ${esc(QD_EXEMPLOS[x % QD_EXEMPLOS.length])}" enterkeyhint="${x < C.length - 1 ? 'next' : 'done'}" aria-label="Descrição do ${esc(R[i.id])}"></div>`).join('')}</div>`,
    pe: '<button type="button" class="kf-btn kf-pri" data-salvar>Salvar</button>',
    aoMontar: j => {
      // Enter passa para o circuito seguinte; no último, salva
      j.addEventListener('keydown', e => { if (e.key !== 'Enter' || !e.target.matches('.qi-descr input')) return; e.preventDefault(); e.stopPropagation(); const I = $$('.qi-descr input', j), z = I[I.indexOf(e.target) + 1]; if (z) z.focus(); else $('[data-salvar]', j).click(); }, true);
      $('[data-salvar]', j).onclick = () => { C.forEach((i, x) => { i.desc = $('#qd-d' + x, j).value.trim().slice(0, 60); }); tocarQuadro(q); fecharJanela(); redesenhar(); aviso('Descrições salvas.'); };
    } });
}
function janelaMenuQd(q) {
  const op = (dado, icone, titulo, texto) => `<button type="button" class="opcao" ${dado}><span class="op-ic">${icone}</span><span class="op-tx"><b>${titulo}</b><small>${texto}</small></span>${IC.seta}</button>`;
  const d = q.doc && getDoc(q.doc);
  janela({ titulo: 'Mais opções', sub: q.nome,
    corpo: `<div class="opcoes">
      ${op('data-m="copia"', IC.copia, 'Duplicar', 'Um quadro novo, igual a este, para outro cliente.')}
      ${d ? op('data-m="doc"', IC.docs, `Abrir ${nomeDoc(d).toLowerCase()}`, 'O documento de onde este quadro nasceu.') : ''}
      </div><button type="button" class="kf-btn kf-perigo kf-cheio" data-m="excluir">${IC.lixo}Excluir quadro</button>`,
    aoMontar: j => j.addEventListener('click', e => {
      const b = e.target.closest('[data-m]'); if (!b) return;
      const m = b.dataset.m;
      seguir(() => {   // a opção seguinte entra no lugar desta janela (troca do Kit) ou troca de tela
        if (m === 'doc') return ir('/d/' + d.id);
        if (m === 'copia') { const n = acertaQuadro({ ...clone(q), id: uid(), doc: '', cliente: {}, criado: Date.now(), mudou: Date.now() }); n.fileiras.forEach(f => f.forEach(i => { i.id = uid(); })); quadros.unshift(n); salvarQuadros(); ir('/q/' + n.id, true); return aviso('Quadro duplicado, sem o cliente.'); }
        confirmar('Excluir o quadro?', `${q.cliente.nome ? `O quadro de ${q.cliente.nome}` : 'Este quadro'} sai deste aparelho${SY.ligada() ? ' e dos outros aparelhos conectados' : ''}.`, 'Excluir quadro', () => {
          const a = quadros.indexOf(q); quadros.splice(a, 1); salvarQuadros(); ir('/docs', true);
          aviso('Quadro excluído.', { label: 'Desfazer', run: () => { quadros.splice(Math.min(a, quadros.length), 0, q); q.mudou = Date.now(); salvarQuadros(); redesenhar(); } });
        }, { desfaz: 'Dá para desfazer logo depois.' });
      });
    }) });
}
// a folha: tudo num arquivo só ou cada parte no seu
const QD_PARTES = { tudo: ['etq', 'tampa', 'tab'], etq: ['etq'], tampa: ['tampa'], tab: ['tab'] };
function janelaFolhaQd(q) {
  // o nome e o telefone do eletricista saem nas etiquetas da tampa e na tabela: quem ainda não informou recebe o pedido agora
  if (!dadosOk()) { aviso('Antes da folha, complete o seu nome e o seu WhatsApp: eles saem na tampa do quadro.'); return janelaDados(() => janelaFolhaQd(q)); }
  const op = (k, icone, titulo, texto) => `<button type="button" class="opcao" data-qpdf="${k}"><span class="op-ic">${icone}</span><span class="op-tx"><b>${titulo}</b><small>${texto}</small></span>${IC.seta}</button>`;
  janela({ titulo: 'Folha do quadro', sub: 'Em PDF, para imprimir em tamanho real (100%).',
    corpo: `<div class="opcoes">
      ${op('tudo', IC.pdf, 'Tudo', 'As etiquetas, a tampa e a tabela, num arquivo só.')}
      ${op('etq', IC.lista, 'Etiquetas das fileiras', 'Uma tira por fileira, em tamanho real, com a régua de conferência.')}
      ${op('tampa', IC.escudo, 'Advertência e Perigo', 'As duas etiquetas da tampa, com o seu nome e telefone.')}
      ${op('tab', IC.docs, 'Tabela de circuitos', 'Para fixar na parte interna da tampa.')}
    </div>
    <div class="kf-campo"><span class="kf-rotulo">Largura de cada módulo na etiqueta</span>${segmento('Largura de cada módulo', 'qmm', [[18, '18 mm'], [17.5, '17,5 mm']], q.mm)}</div>
    <div class="kf-campo"><span class="kf-rotulo">Altura da etiqueta</span>${segmento('Altura da etiqueta', 'qalt', QD_ALTURAS.map(a => [a, a + ' mm']), q.alt)}<span class="kf-ajuda">A folha traz uma régua de 100 mm: se ela medir 100 mm no papel, a impressão saiu em tamanho real.</span></div>`,
    aoMontar: j => j.addEventListener('click', async e => {
      const m = e.target.closest('[data-qmm],[data-qalt]');
      if (m) { if (m.dataset.qmm) q.mm = +m.dataset.qmm; else q.alt = +m.dataset.qalt; tocarQuadro(q); $$(m.dataset.qmm ? '[data-qmm]' : '[data-qalt]', j).forEach(x => x.setAttribute('aria-pressed', String(x === m))); return; }
      const b = e.target.closest('[data-qpdf]'); if (!b) return;
      const k = b.dataset.qpdf, suf = { tudo: '', etq: '-etiquetas', tampa: '-tampa', tab: '-circuitos' }[k];
      if (await gerarPDF(null, () => montarQuadroPDF(q, QD_PARTES[k]), `Quadro${suf}-${slug(q.cliente.nome || q.nome) || 'distribuicao'}.pdf`)) fecharJanela();
    }) });
}

/* ================= a folha em PDF =================
   Modelo de etiquetas do Bruno (PDF de 26/11/2026): módulo de 18 mm, tira de 15 mm de altura, Advertência de 176 × 91 mm
   e Perigo de 141 × 63,5 mm no corte. O texto da Advertência é o do item 6.5.4.10 da ABNT NBR 5410:2004, que pede essa
   advertência nos quadros de instalações residenciais e análogas, de um jeito que não saia com facilidade (6.5.4.11). */
const QD_ADV = [
  'Quando um disjuntor ou fusível atua, desligando algum circuito ou a instalação inteira, a causa pode ser uma sobrecarga ou um curto-circuito. Desligamentos frequentes são sinal de sobrecarga. Por isso, NUNCA troque seus disjuntores ou fusíveis por outros de maior corrente (maior amperagem) simplesmente. Como regra, a troca de um disjuntor ou fusível por outro de maior corrente requer, antes, a troca dos fios e cabos elétricos, por outros de maior seção (bitola).',
  'Da mesma forma, NUNCA desative ou remova a chave automática de proteção contra choques elétricos (dispositivo DR), mesmo em caso de desligamentos sem causa aparente. Se os desligamentos forem frequentes e, principalmente, se as tentativas de religar a chave não tiverem êxito, isso significa, muito provavelmente, que a instalação elétrica apresenta anomalias internas, que só podem ser identificadas e corrigidas por profissionais qualificados. A DESATIVAÇÃO OU REMOÇÃO DA CHAVE SIGNIFICA A ELIMINAÇÃO DE MEDIDA PROTETORA CONTRA CHOQUES ELÉTRICOS E RISCO DE VIDA PARA OS USUÁRIOS DA INSTALAÇÃO.',
];
const QD_PERIGO = ['Risco de choque elétrico', 'Apenas pessoas qualificadas podem abrir o quadro energizado.'];
const qdResponsavel = () => [ajustes.nome || ajustes.empresa, ajustes.fone ? fone(ajustes.fone) : ''].filter(Boolean);
// as linhas da tabela: reservas vizinhas viram uma linha só, e o que sobra no fim da fileira conta como reserva
function qdLinhasTabela(q) {
  const R = qdRotulos(q), L = [];
  q.fileiras.forEach((f, k) => {
    const itens = [...f]; const livre = q.mods - qdUsados(f); for (let x = 0; x < livre; x++) itens.push({ tipo: 'reserva', polos: 1, livre: true });
    let res = null;
    itens.forEach(i => {
      if (i.tipo === 'reserva') { if (res) res.n += i.polos; else L.push(res = { fileira: k, tipo: 'reserva', rot: 'RESERVA', n: i.polos }); return; }
      res = null; L.push({ fileira: k, tipo: i.tipo, rot: R[i.id], desc: qdDesc(i), disj: qdDisj(i), cond: qdCond(i), tensao: qdTensao(i), dr: i.tipo === 'circ' ? (i.dr ? 'Sim' : 'Não') : '' });
    });
  });
  L.forEach(l => { if (l.tipo === 'reserva') l.desc = l.n === 1 ? 'Reserva · 1 módulo' : `Reserva · ${l.n} módulos`; });
  return L;
}
async function montarQuadroPDF(q, partes = QD_PARTES.tudo) {
  const JsPDF = await carregarPDF();
  const deitada = p => p === 'etq';
  const doc = new JsPDF({ unit: 'mm', format: 'a4', orientation: deitada(partes[0]) ? 'landscape' : 'portrait', compress: true });
  const fonte = (tam, forte) => { doc.setFont('helvetica', forte ? 'bold' : 'normal'); doc.setFontSize(tam); };
  const txt = (s, x, y, o = {}) => { fonte(o.tam || 10, o.forte); doc.setTextColor(...(o.cor || PC.tinta)); doc.text(pdfLimpo(s), x, y, { align: o.lado || 'left' }); };
  const larg = (s, tam, forte) => { fonte(tam, forte); return doc.getTextWidth(pdfLimpo(s)); };
  const quebra = (s, w, tam, forte) => { fonte(tam, forte); return doc.splitTextToSize(pdfLimpo(s), w); };
  const lh = tam => tam * 0.3528 * 1.32;
  const traco = sim => doc.setLineDashPattern(sim ? [1.2, 1.2] : [], 0);
  const marca = (x, y, t) => { doc.setFillColor(...PC.volt); doc.roundedRect(x, y, t, t, t * 0.24, t * 0.24, 'F'); doc.setFillColor(...PC.tinta); pdfRaio(doc, x + t * 0.15, y + t * 0.15, t * 0.7); };
  const legenda = (s, x, y) => txt(s, x, y, { tam: 8.2, forte: true, cor: PC.apoio });
  const resp = qdResponsavel(), R = qdRotulos(q), hoje = dataBR(Date.now());
  const BEGE = [238, 235, 227], CINZA = [140, 140, 140];

  const QD_MOD_MM = q.mm, QD_ALT_MM = q.alt, mmTx = v => String(Math.round(v * 10) / 10).replace('.', ',');
  const etiquetas = () => {
    const W = 297, H = 210, M = 8; let y = M;
    marca(M, y, 7); txt(['Etiquetas', q.nome, q.cliente.nome, hoje].filter(Boolean).join(' · '), M + 10, y + 4.8, { tam: 9, cor: PC.apoio });
    y += 12; txt(`Imprima em tamanho real (100%), sem ajustar à página. Cada módulo tem ${mmTx(QD_MOD_MM)} mm; a tira, ${QD_ALT_MM} mm de altura.`, M, y, { tam: 8.2, cor: PC.apoio });
    // régua de conferência: 100 mm, com um traço a cada 10
    const rx = W - M - 100; doc.setDrawColor(...PC.tinta); doc.setLineWidth(0.25); doc.line(rx, y - 1, rx + 100, y - 1); for (let k = 0; k <= 10; k++) doc.line(rx + k * 10, y - 1, rx + k * 10, y - (k % 5 ? 2.6 : 4));
    txt('Confira com a régua: esta linha tem 100 mm', rx + 100, y - 5.4, { tam: 7.4, cor: PC.apoio, lado: 'right' }); y += 9;
    const porTira = Math.floor((W - 2 * M) / QD_MOD_MM); // 15 módulos por tira, no máximo, na folha deitada
    q.fileiras.forEach((f, k) => {
      const itens = f.flatMap(i => i.tipo === 'reserva' ? Array.from({ length: i.polos }, () => ({ tipo: 'reserva', polos: 1 })) : [i]); for (let x = q.mods - qdUsados(f); x > 0; x--) itens.push({ tipo: 'reserva', polos: 1 });
      // fileira mais larga que a folha: a tira sai em partes, cortadas entre dois aparelhos
      const tiras = [[]]; let u = 0;
      itens.forEach(i => { if (u + i.polos > porTira) { tiras.push([]); u = 0; } tiras[tiras.length - 1].push(i); u += i.polos; });
      tiras.forEach((T, n) => {
        if (y + QD_ALT_MM + 8 > H - M) { doc.addPage('a4', 'landscape'); y = M + 4; }
        const mm = soma(T.map(i => i.polos)) * QD_MOD_MM;
        legenda(`Fileira ${k + 1}${tiras.length > 1 ? `, parte ${n + 1} de ${tiras.length}` : ''} · ${mmTx(mm)} × ${QD_ALT_MM} mm`, M, y); y += 3;
        let x = M;
        T.forEach(i => {
          const w = i.polos * QD_MOD_MM, a1 = QD_ALT_MM - 4;
          doc.setLineWidth(0.3);
          if (i.tipo === 'reserva') {
            traco(true); doc.setDrawColor(...PC.tinta); doc.rect(x, y, w, QD_ALT_MM, 'S'); traco(false);
            txt('RESERVA', x + w / 2, y + a1 / 2 + 1.1, { tam: 7.6, forte: true, cor: CINZA, lado: 'center' });
          } else {
            const fundo = i.tipo === 'geral' ? PC.tinta : i.tipo === 'dr' ? PC.volt : BEGE, cor = i.tipo === 'geral' ? [255, 255, 255] : PC.tinta, rot = R[i.id];
            doc.setDrawColor(...PC.tinta); doc.setFillColor(...fundo); doc.rect(x, y, w, a1, 'FD'); doc.setFillColor(255, 255, 255); doc.rect(x, y + a1, w, QD_ALT_MM - a1, 'FD');
            let tam = Math.min(17, a1 * 1.9); while (tam > 5 && larg(rot, tam, true) > w - 2) tam -= 0.5;
            txt(rot, x + w / 2, y + a1 / 2 + tam * 0.3528 * 0.36, { tam, forte: true, cor, lado: 'center' });
            if (i.amp) txt(`${i.amp} A`, x + w / 2, y + a1 + 2.9, { tam: 6.6, forte: true, lado: 'center' });
          }
          x += w;
        });
        y += QD_ALT_MM + 8;
      });
    });
  };

  const zebra = (x, y, w, h) => {
    doc.setFillColor(...PC.volt); doc.rect(x, y, w, h, 'F'); doc.setFillColor(...PC.tinta);
    for (let a = x + h * 0.4; a + 2 * h <= x + w; a += h * 1.7) doc.lines([[h * 0.85, 0], [h, -h], [-h * 0.85, 0]], a, y + h, [1, 1], 'F', true);
  };
  const rodapeEtq = (x, y, w) => {
    doc.setDrawColor(...PC.tinta); doc.setLineWidth(0.3); doc.line(x, y, x + w, y);
    if (!resp.length) return;
    const nome = resp[0], resto = resp[1] ? ' · ' + resp[1] : '', wR = larg(resto, 9), wN = larg(nome, 9, true);
    txt(resto, x + w, y + 5, { tam: 9, lado: 'right' }); txt(nome, x + w - wR, y + 5, { tam: 9, forte: true, lado: 'right' });
    txt('Eletricista responsável · ', x + w - wR - wN, y + 5, { tam: 9, cor: PC.apoio, lado: 'right' });
  };
  const tampa = () => {
    const M = 14; let y = 16;
    // Advertência: 176 × 91 mm no corte
    const AW = 176, AH = 91, f = 3;
    legenda(`Advertência · tampa do quadro · ${AW} × ${AH} mm no corte · texto da ABNT NBR 5410:2004, item 6.5.4.10`, M, y); y += 3;
    doc.setLineWidth(0.2); doc.setDrawColor(...CINZA); traco(true); doc.rect(M, y, AW, AH, 'S'); traco(false);
    const ix = M + f, iy = y + f, iw = AW - 2 * f, ih = AH - 2 * f;
    zebra(ix, iy, iw, 3.6); doc.setDrawColor(...PC.tinta); doc.setLineWidth(0.4); doc.rect(ix, iy, iw, ih, 'S');
    marca(ix + 7, iy + 8, 9); txt('ADVERTÊNCIA', ix + 19, iy + 15.6, { tam: 23, forte: true });
    const cw = (iw - 14 - 8) / 2, topo = iy + 24, pe = iy + ih - 9, alto = pe - topo - 3;
    let tam = 10.4, cols;
    do { cols = QD_ADV.map((t, k) => quebra(`${k + 1}. ${t}`, cw, tam)); tam -= 0.2; } while (tam > 5.5 && Math.max(...cols.map(c => c.length)) * lh(tam + 0.2) > alto);
    tam += 0.2;
    cols.forEach((c, k) => c.forEach((l, n) => txt(l, ix + 7 + k * (cw + 8), topo + tam * 0.3528 + n * lh(tam), { tam })));
    rodapeEtq(ix + 7, pe, iw - 14);
    y += AH + 14;
    // Perigo: 141 × 63,5 mm no corte
    const PW = 141, PH = 63.5;
    legenda(`Perigo · tampa do quadro · ${PW} × ${String(PH).replace('.', ',')} mm no corte`, M, y); y += 3;
    doc.setLineWidth(0.2); doc.setDrawColor(...CINZA); traco(true); doc.rect(M, y, PW, PH, 'S'); traco(false);
    const px = M + f, py = y + f, pw = PW - 2 * f, ph = PH - 2 * f;
    zebra(px, py, pw, 3.6); doc.setDrawColor(...PC.tinta); doc.setLineWidth(0.4); doc.rect(px, py, pw, ph, 'S');
    // o triângulo com o raio
    const tx = px + 8, ty = py + 10, tl = 34, ta = tl * 0.86;
    doc.setFillColor(...PC.volt); doc.setDrawColor(...PC.tinta); doc.setLineWidth(0.9); doc.setLineJoin('round'); doc.triangle(tx + tl / 2, ty, tx + tl, ty + ta, tx, ty + ta, 'FD'); doc.setLineJoin('miter');
    doc.setFillColor(...PC.tinta); pdfRaio(doc, tx + tl / 2 - 6.5, ty + ta * 0.36, 13);
    const cx = px + 50;
    txt('PERIGO', cx, py + 21, { tam: 32, forte: true });
    txt(QD_PERIGO[0], cx, py + 29.5, { tam: 14, forte: true });
    quebra(QD_PERIGO[1], pw - 50 - 7, 10.5).forEach((l, n) => txt(l, cx, py + 36 + n * lh(10.5), { tam: 10.5 }));
    rodapeEtq(px + 7, py + ph - 9, pw - 14);
  };

  const tabela = () => {
    const H = 297, M = 16, CW = 210 - 2 * M, L = qdLinhasTabela(q), comFileira = q.fileiras.length > 1;
    const X = [0, 24, 100, 127, 151, 168].map(v => M + 2.5 + v), CAB = ['Circuito', 'Descrição', 'Disjuntor', 'Condutor', 'Tensão', 'DR'];
    let y = M;
    const cabecalho = () => { doc.setFillColor(...PC.tinta); doc.roundedRect(M, y, CW, 8, 1.6, 1.6, 'F'); CAB.forEach((c, k) => txt(c, X[k], y + 5.4, { tam: 8.4, forte: true, cor: [255, 255, 255] })); y += 8; };
    legenda('Identificação dos circuitos · fixar na parte interna da tampa', M, y); y += 4.5;
    marca(M, y, 8); txt(q.nome, M + 11, y + 6.2, { tam: 15, forte: true }); y += 12;
    const local = [q.cliente.nome, q.cliente.end].filter(Boolean).join(' · ');
    if (local) { quebra(local, CW, 9.2).forEach(l => { txt(l, M, y, { tam: 9.2, cor: PC.apoio }); y += lh(9.2); }); y += 1.5; }
    cabecalho();
    let fAtual = -1, par = false;
    L.forEach(l => {
      const D = quebra(l.desc || '', X[2] - X[1] - 3, 9.2), h = Math.max(7.2, D.length * lh(9.2) + 3.2);
      const novaF = comFileira && l.fileira !== fAtual;
      if (y + h + (novaF ? 6 : 0) > H - 24) { doc.addPage('a4', 'portrait'); y = M; cabecalho(); }
      if (novaF) { fAtual = l.fileira; txt(`FILEIRA ${l.fileira + 1}`, X[0], y + 4.6, { tam: 7.2, forte: true, cor: PC.apoio }); y += 6; par = false; }
      if (l.tipo === 'dr') { doc.setFillColor(255, 244, 204); doc.rect(M, y, CW, h, 'F'); } else if (par) { doc.setFillColor(...PC.suave); doc.rect(M, y, CW, h, 'F'); }
      par = !par;
      const base = y + 4.9, fraco = l.tipo === 'reserva' ? { cor: PC.apoio } : {};
      txt(l.rot, X[0], base, { tam: 9.2, forte: true, ...fraco });
      D.forEach((t, n) => txt(t, X[1], base + n * lh(9.2), { tam: 9.2, ...fraco }));
      [l.disj, l.cond, l.tensao, l.dr].forEach((v, n) => { if (v) txt(v, X[n + 2], base, { tam: 9.2 }); });
      y += h; doc.setDrawColor(...PC.linha); doc.setLineWidth(0.2); doc.line(M, y, M + CW, y);
    });
    y += 6;
    const nota = `Manter esta tabela atualizada a cada alteração no quadro.${resp.length ? ` Eletricista responsável: ${resp.join(' · ')}.` : ''} ${hoje}.`;
    quebra(nota, CW, 8.2).forEach(l => { if (y > H - 14) { doc.addPage('a4', 'portrait'); y = M; } txt(l, M, y, { tam: 8.2, cor: PC.apoio }); y += lh(8.2); });
  };

  const fazer = { etq: etiquetas, tampa, tab: tabela };
  partes.forEach((p, n) => { if (n) doc.addPage('a4', deitada(p) ? 'landscape' : 'portrait'); fazer[p](); });
  return doc.output('blob');
}
