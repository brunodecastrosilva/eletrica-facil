/* Elétrica Fácil 5.13 · o quadro de distribuição identificado: as telas e a folha em PDF.
   O eletricista diz quantos módulos tem cada fileira e o que há em cada posição; o app devolve o que vai colado no
   quadro: as etiquetas de cada fileira, em tamanho real, a Advertência, o Perigo e a legenda da tampa.
   É só identificação: o app não calcula nem confere nada (Regras do app, Arts. 14 e 18).
   Os dados e os nomes (QD_TIPO, acertaQuadro, qdRotulos…) estão em motor.js. */
'use strict';

/* ================= peças ================= */
const qdSub = i => [qdPolos(i), i.tipo === 'circ' && i.dr ? 'com DR' : ''].filter(Boolean).join(' · ');
const qdNomeLin = i => qdDesc(i) || (i.tipo === 'circ' ? 'Circuito sem descrição' : QD_TIPO[i.tipo].nome);
const qdCurto = (i, R) => i.tipo === 'reserva' ? 'RES' : R[i.id];
// a fileira desenhada como a etiqueta: cada aparelho com a largura dos seus módulos (--g) e a letra na medida do rótulo
// (--n letras); o que sobra fica riscado
function qdFaixa(q, k, R, sel = '') {
  const f = q.fileiras[k], livre = q.mods - qdUsados(f);
  const cel = i => {
    const cl = i.id === sel ? ' qi-sel' : '', rot = R[i.id];
    if (i.tipo === 'reserva') return `<span class="qi-cel qi-reserva${cl}"></span>`.repeat(i.polos);
    return `<span class="qi-cel qi-${i.tipo}${i.polos === 1 && rot.length > 3 ? ' qi-vert' : ''}${cl}" style="flex-grow:${i.polos};--g:${i.polos};--n:${rot.length}"><b>${esc(rot)}</b></span>`;
  };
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
    <span class="doc-pe"><span class="doc-sub">${esc([q.cliente.nome ? q.nome : '', q.cliente.end].filter(Boolean).join(' · ') || 'Sem cliente nem endereço')}</span></span>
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
      ${nCirc > 1 ? `<div class="cx">${lin('data-qj="descr"', IC.lapis, 'Descrições dos circuitos', `${nDesc} de ${nCirc} com descrição`, nDesc < nCirc)}</div>` : ''}
      ${q.fileiras.map((f, k) => qdFileira(q, k, R)).join('')}
      ${q.fileiras.length < QD_FILEIRAS ? KitFacil.ui.adicionar({ rotulo: 'Fileira', attrs: 'data-qfila' }) : ''}
      ${acoesQd(q)}
    </main>
    <div class="pe-tela" id="pe-qd">
      <div class="pe-in">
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
      if ((b = t.closest('[data-m]'))) return acaoQd(q, b.dataset.m);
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
  janela({ titulo: 'Quadro e local', sub: 'O nome do quadro sai na legenda; o do cliente, no alto da folha.',
    corpo: `${campo('ql-nome', 'Nome do quadro', entrada('ql-nome', q.nome === 'Quadro de distribuição' ? '' : q.nome, 'maxlength="40" placeholder="Ex.: Quadro da cozinha"'))}
      ${campo('ql-cli', 'Cliente', entrada('ql-cli', q.cliente.nome, 'autocapitalize="words" placeholder="Ex.: Mariana Souza"'))}
      ${campo('ql-end', 'Endereço', entrada('ql-end', q.cliente.end, 'placeholder="Rua, número, bairro e cidade"'))}`,
    pe: '<button type="button" class="kf-btn kf-pri" data-salvar>Salvar</button>',
    aoMontar: j => { $('[data-salvar]', j).onclick = () => { q.nome = $('#ql-nome', j).value.trim().slice(0, 40) || 'Quadro de distribuição'; q.cliente.nome = $('#ql-cli', j).value.trim(); q.cliente.end = $('#ql-end', j).value.trim(); tocarQuadro(q); fecharJanela(); redesenhar(); }; } });
}
/* Um aparelho numa posição da fileira. Ao somar, o circuito novo começa igual ao último (polos e DR), e "Quantos"
   põe vários de uma vez. A corrente, o condutor e a tensão não são pedidos: a corrente já vem escrita no aparelho (8.6.0). */
const QD_POLOS = { circ: [1, 2, 3], geral: [1, 2, 3, 4], dr: [2, 4], outro: [1, 2, 3, 4] };
function janelaItemQd(q, k, item) {
  const novo = !item, f = q.fileiras[k];
  // o número que o app dá ao circuito sem rótulo escolhido: o do lugar dele (o novo entra no fim desta fileira)
  const nAuto = (() => { const c = clone(q), alvo = item ? c.fileiras.flat().find(i => i.id === item.id) : { id: '-novo-', tipo: 'circ', rot: '' }; if (!item) c.fileiras[k].push(alvo); alvo.rot = ''; alvo.tipo = 'circ'; return qdRotulos(c)[alvo.id]; })();
  const ult = [...qdItens(q)].reverse().find(i => i.tipo === 'circ');
  let e = item ? { ...item } : acertaItemQd({ tipo: 'circ', polos: ult ? ult.polos : 1, dr: ult ? ult.dr : false });
  let n = 1;
  const cabe = () => q.mods - qdUsados(f) + (item ? item.polos : 0);
  const esc1 = (rot, on, attrs) => KitFacil.ui.escolha({ rotulo: rot, on, attrs });
  const corpo = () => {
    const t = e.tipo, comDisj = t !== 'reserva' && t !== 'dps', R = qdRotulos(q);
    return `${novo ? `<div class="kf-campo"><span class="kf-rotulo">O que vai nesta posição</span><div class="escolhas">${Object.keys(QD_TIPO).map(x => esc1(QD_TIPO[x].nome, x === t, `data-qt="${x}"`)).join('')}</div></div>`
      : `${qdFaixa(q, k, R, item.id)}<div class="qi-mover"><button type="button" class="kf-btn kf-sec kf-p" data-qmv="-1"${f.indexOf(item) === 0 ? ' disabled' : ''}>${IC.voltar}Para a esquerda</button><button type="button" class="kf-btn kf-sec kf-p" data-qmv="1"${f.indexOf(item) === f.length - 1 ? ' disabled' : ''}>Para a direita${IC.seta}</button></div>`}
      ${t === 'outro' ? campo('qi-rot', 'O que vai escrito na etiqueta', entrada('qi-rot', e.rot, 'maxlength="8" autocapitalize="characters" placeholder="Ex.: TIMER"')) : ''}
      ${t === 'circ' && !(novo && n > 1) ? campo('qi-rot', 'Rótulo na etiqueta', entrada('qi-rot', e.rot, `maxlength="8" autocapitalize="characters" placeholder="${nAuto}"`), `Em branco, o app numera sozinho: ${nAuto}.`) : ''}
      ${t !== 'reserva' ? campo('qi-desc', 'Descrição', entrada('qi-desc', e.desc, `maxlength="60" placeholder="${t === 'circ' ? 'Ex.: Tomadas da cozinha' : esc(QD_TIPO[t].desc) || 'Ex.: Contator da bomba'}"`), t === 'circ' ? 'É o que o morador lê na legenda para achar o disjuntor.' : '') : '<p class="kf-ajuda">Espaço livre no trilho. Na etiqueta, cada módulo sai tracejado, com a palavra RESERVA.</p>'}
      ${comDisj ? `<div class="kf-campo"><span class="kf-rotulo">${t === 'outro' ? 'Módulos que ocupa' : 'Polos'}</span>${segmento(t === 'outro' ? 'Módulos que ocupa' : 'Polos', 'qp', QD_POLOS[t].map(p => [p, t === 'outro' ? String(p) : p + 'P']), e.polos)}</div>` : ''}
      ${t === 'circ' ? `<label class="aj-chave"><span class="aj-chave-tx"><b>Protegido por DR</b><small>Se só alguns forem, a legenda diz quais não são.</small></span>${KitFacil.ui.chave({ attrs: 'id="qi-dr"', on: e.dr })}</label>` : ''}
      ${t === 'reserva' ? `<div class="kf-campo"><label class="kf-rotulo" for="qi-n">Módulos</label>${KitFacil.ui.quantidade({ id: 'qi-n', valor: e.polos, min: 1, max: Math.max(1, cabe()), rotulo: 'módulos' })}<span class="kf-ajuda">${cabe() === 1 ? 'Sobra 1 módulo nesta fileira.' : `Sobram ${cabe()} módulos nesta fileira.`}</span></div>` : ''}
      ${!novo && q.fileiras.length > 1 ? `<div class="kf-campo"><span class="kf-rotulo">Fileira</span>${segmento('Fileira', 'qfm', q.fileiras.map((_, x) => [x, String(x + 1)]), k)}</div>` : ''}
      ${novo && t === 'reserva' ? '' : novo ? `<div class="kf-campo"><label class="kf-rotulo" for="qi-n">Quantos</label>${KitFacil.ui.quantidade({ id: 'qi-n', valor: n, min: 1, max: Math.max(1, Math.floor(cabe() / e.polos)), rotulo: 'quantos' })}<span class="kf-ajuda">${cabe() === 1 ? 'Sobra 1 módulo nesta fileira.' : `Sobram ${cabe()} módulos nesta fileira.`}</span></div>`
        : `<button type="button" class="kf-btn kf-perigo kf-cheio" data-qexcluir>${IC.lixo}Tirar do quadro</button>`}`;
  };
  const ler = j => {
    const v = id => { const el = $('#' + id, j); return el ? el.value : null; };
    if (v('qi-desc') !== null) e.desc = v('qi-desc').trim(); if (v('qi-rot') !== null) e.rot = v('qi-rot').trim();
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
        if ((b = t.closest('[data-qt]'))) { ler(j); const d = e.desc; e = acertaItemQd({ ...e, tipo: b.dataset.qt, polos: b.dataset.qt === 'dr' ? 2 : b.dataset.qt === 'geral' ? Math.max(e.polos, 1) : Math.min(e.polos, 3), desc: d }); n = 1; sel = `[data-qt="${e.tipo}"]`; }
        else if ((b = t.closest('[data-qp]'))) { ler(j); e.polos = +b.dataset.qp; sel = `[data-qp="${e.polos}"]`; }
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
  janela({ titulo: 'Descrições dos circuitos', sub: 'O que cada disjuntor liga. É o que o morador lê na legenda.', alta: true,
    corpo: `<div class="qi-descr">${C.map((i, x) => `<div class="qi-d-lin"><label class="it-q qi-rot" for="qd-d${x}">${esc(R[i.id])}</label><input id="qd-d${x}" class="kf-entrada" type="text" maxlength="60" value="${esc(i.desc)}" placeholder="Ex.: ${esc(QD_EXEMPLOS[x % QD_EXEMPLOS.length])}" enterkeyhint="${x < C.length - 1 ? 'next' : 'done'}" aria-label="Descrição do ${esc(R[i.id])}"></div>`).join('')}</div>`,
    pe: '<button type="button" class="kf-btn kf-pri" data-salvar>Salvar</button>',
    aoMontar: j => {
      // Enter passa para o circuito seguinte; no último, salva
      j.addEventListener('keydown', e => { if (e.key !== 'Enter' || !e.target.matches('.qi-descr input')) return; e.preventDefault(); e.stopPropagation(); const I = $$('.qi-descr input', j), z = I[I.indexOf(e.target) + 1]; if (z) z.focus(); else $('[data-salvar]', j).click(); }, true);
      $('[data-salvar]', j).onclick = () => { C.forEach((i, x) => { i.desc = $('#qd-d' + x, j).value.trim().slice(0, 60); }); tocarQuadro(q); fecharJanela(); redesenhar(); aviso('Descrições salvas.'); };
    } });
}
// o que se faz com o quadro inteiro fica à vista, no fim da tela (8.6.0; antes, atrás de um botão "…" no pé)
function acoesQd(q) {
  const d = q.doc && getDoc(q.doc);
  return blocoAcoes('Este quadro', [d ? ['doc', IC.docs, `Abrir ${nomeDoc(d).toLowerCase()}`] : null, ['copia', IC.copia, 'Duplicar para outro cliente'], ['excluir', IC.lixo, 'Excluir quadro']]);
}
function acaoQd(q, m) {
  if (m === 'doc') return ir('/d/' + q.doc);
  if (m === 'copia') { const n = acertaQuadro({ ...clone(q), id: uid(), doc: '', cliente: {}, criado: Date.now(), mudou: Date.now() }); n.fileiras.forEach(f => f.forEach(i => { i.id = uid(); })); quadros.unshift(n); salvarQuadros(); ir('/q/' + n.id, true); return aviso('Quadro duplicado, sem o cliente.'); }
  confirmar('Excluir o quadro?', `${q.cliente.nome ? `O quadro de ${q.cliente.nome}` : 'Este quadro'} sai deste aparelho${SY.ligada() ? ' e dos outros aparelhos conectados' : ''}.`, 'Excluir quadro', () => {
    const a = quadros.indexOf(q); quadros.splice(a, 1); salvarQuadros(); ir('/docs', true);
    aviso('Quadro excluído.', { label: 'Desfazer', run: () => { quadros.splice(Math.min(a, quadros.length), 0, q); q.mudou = Date.now(); salvarQuadros(); redesenhar(); } });
  }, { desfaz: 'Dá para desfazer logo depois.' });
}
// a folha: tudo num arquivo só ou cada parte no seu
const QD_PARTES = { tudo: ['etq', 'tampa', 'leg'], etq: ['etq'], tampa: ['tampa'], leg: ['leg'] };
function janelaFolhaQd(q) {
  // o nome e o telefone do eletricista saem nas etiquetas da tampa: quem ainda não informou recebe o pedido agora
  if (!dadosOk()) { aviso('Antes da folha, complete o seu nome e o seu WhatsApp: eles saem na tampa do quadro.'); return janelaDados(() => janelaFolhaQd(q)); }
  const op = (k, icone, titulo, texto) => `<button type="button" class="opcao" data-qpdf="${k}"><span class="op-ic">${icone}</span><span class="op-tx"><b>${titulo}</b><small>${texto}</small></span>${IC.seta}</button>`;
  janela({ titulo: 'Folha do quadro', sub: 'Em PDF, para imprimir em tamanho real (100%).',
    corpo: `<div class="opcoes">
      ${op('tudo', IC.pdf, 'Tudo', 'Etiquetas, avisos e legenda, num arquivo só.')}
      ${op('etq', IC.lista, 'Etiquetas das fileiras', 'Uma tira por fileira, em tamanho real, com a régua de conferência.')}
      ${op('tampa', IC.escudo, 'Advertência e Perigo', 'As duas etiquetas da tampa, com o seu nome e telefone.')}
      ${qdLegenda(q).length ? op('leg', IC.docs, 'Legenda', 'O que é C1, C2, C3… Para colar na parte interna da tampa.') : ''}
    </div>
    <div class="kf-campo"><span class="kf-rotulo">Folhas, em Tudo</span>${segmento('Folhas, em Tudo', 'qfo', [['uma', 'Uma só'], ['sep', 'Separadas']], q.folha)}<span class="kf-ajuda">Uma só economiza adesivo, sem mudar os tamanhos: o corte é na moldura. Se não couber, saem mais folhas.</span></div>
    <div class="kf-campo"><span class="kf-rotulo">Etiqueta RESERVA nas pontas</span>${segmento('Etiqueta RESERVA nas pontas', 'qre', [['sem', 'Sem'], ['com', 'Com']], q.res)}<span class="kf-ajuda">Sem ela, a tira começa no primeiro aparelho da fileira.</span></div>
    <div class="kf-campo"><span class="kf-rotulo">Texto da Advertência</span>${segmento('Texto da Advertência', 'qadv', [['modelo', 'Resumido'], ['norma', 'Da NBR 5410']], q.adv)}<span class="kf-ajuda">A NBR 5410 (6.5.4.10) pede o texto dela, na íntegra, nos quadros de casas e apartamentos.</span></div>
    ${campo('qf-larg', 'Largura dos avisos e da legenda, em mm', `<input id="qf-larg" class="kf-entrada" type="text" inputmode="numeric" maxlength="3" value="${q.larg}">`, 'De 120 a 200, que é o que cabe numa folha A4. Os três saem com a mesma largura, e a letra nunca fica menor que 11 pontos: se faltar espaço, saem mais folhas.')}
    <div class="kf-campo"><span class="kf-rotulo">Largura de cada módulo na etiqueta</span>${segmento('Largura de cada módulo', 'qmm', [[18, '18 mm'], [17.5, '17,5 mm']], q.mm)}</div>
    <div class="kf-campo"><span class="kf-rotulo">Altura da etiqueta</span>${segmento('Altura da etiqueta', 'qalt', QD_ALTURAS.map(a => [a, a + ' mm']), q.alt)}<span class="kf-ajuda">A folha traz uma régua: se ela tiver no papel a medida que está escrita, a impressão saiu em tamanho real. Vale testar em papel comum antes do adesivo.</span></div>`,
    aoMontar: j => { $('#qf-larg', j).addEventListener('change', e => { q.larg = qdLarg(e.target.value); e.target.value = q.larg; tocarQuadro(q); }); j.addEventListener('click', async e => {
      const m = e.target.closest('[data-qmm],[data-qalt],[data-qadv],[data-qfo],[data-qre]');
      if (m) { const k = ['qmm', 'qalt', 'qadv', 'qfo', 'qre'].find(x => m.dataset[x]); if (k === 'qmm') q.mm = +m.dataset.qmm; else if (k === 'qalt') q.alt = +m.dataset.qalt; else if (k === 'qfo') q.folha = m.dataset.qfo; else if (k === 'qre') q.res = m.dataset.qre; else q.adv = m.dataset.qadv; tocarQuadro(q); $$(`[data-${k}]`, j).forEach(x => x.setAttribute('aria-pressed', String(x === m))); return; }
      const b = e.target.closest('[data-qpdf]'); if (!b) return;
      const k = b.dataset.qpdf, suf = { tudo: '', etq: '-etiquetas', tampa: '-tampa', leg: '-legenda' }[k];
      if (await gerarPDF(b, () => montarQuadroPDF(q, QD_PARTES[k]), `Quadro${suf}-${slug(q.cliente.nome || q.nome).replace(/^quadro-(de-)?/, '') || 'distribuicao'}.pdf`)) fecharJanela();
    }); } });
}

/* ================= a folha em PDF =================
   Igual ao modelo de etiquetas do Bruno (PDFs de 26/11/2026; 8.4.0), com as medidas tiradas dele: módulo de 18 mm, tira de
   15 mm; Advertência, Perigo e legenda com a mesma largura, e as fontes do app dentro do arquivo.
   A Advertência sai com o texto do modelo ou, à escolha, com o do item 6.5.4.10 da ABNT NBR 5410:2004, que pede esse texto
   nos quadros de instalações residenciais e análogas, de um jeito que não saia com facilidade (6.5.4.11). */
const QD_ADV = [
  ['1. Desarme de disjuntor', 'O desarme de um disjuntor indica sobrecarga ou curto-circuito no circuito. Desarmes frequentes caracterizam sobrecarga. Nunca substitua o disjuntor por outro de corrente nominal maior sem antes substituir os condutores por outros de seção nominal adequada.'],
  ['2. Dispositivo DR (diferencial-residual)', 'Nunca desative nem remova o dispositivo DR, mesmo em caso de desarme sem causa aparente. Desarmes frequentes, ou a impossibilidade de rearme, indicam falha de isolamento ou corrente de fuga, a ser localizada e corrigida por profissional qualificado. Sem o DR, a instalação perde a proteção contra choques elétricos, com risco de morte.'],
];
const QD_ADV_NORMA = [
  'Quando um disjuntor ou fusível atua, desligando algum circuito ou a instalação inteira, a causa pode ser uma sobrecarga ou um curto-circuito. Desligamentos frequentes são sinal de sobrecarga. Por isso, NUNCA troque seus disjuntores ou fusíveis por outros de maior corrente (maior amperagem) simplesmente. Como regra, a troca de um disjuntor ou fusível por outro de maior corrente requer, antes, a troca dos fios e cabos elétricos, por outros de maior seção (bitola).',
  'Da mesma forma, NUNCA desative ou remova a chave automática de proteção contra choques elétricos (dispositivo DR), mesmo em caso de desligamentos sem causa aparente. Se os desligamentos forem frequentes e, principalmente, se as tentativas de religar a chave não tiverem êxito, isso significa, muito provavelmente, que a instalação elétrica apresenta anomalias internas, que só podem ser identificadas e corrigidas por profissionais qualificados. A DESATIVAÇÃO OU REMOÇÃO DA CHAVE SIGNIFICA A ELIMINAÇÃO DE MEDIDA PROTETORA CONTRA CHOQUES ELÉTRICOS E RISCO DE VIDA PARA OS USUÁRIOS DA INSTALAÇÃO.',
];
const QD_PERIGO = ['Risco de choque elétrico', 'Apenas profissionais qualificados podem abrir o quadro energizado.'];
const qdResponsavel = () => [ajustes.nome || ajustes.empresa, ajustes.fone ? fone(ajustes.fone) : ''].filter(Boolean);
// as posições da fileira como saem na folha: a reserva é uma por módulo, e o que sobra no fim da fileira conta como reserva
function qdPosicoes(q, f) {
  const L = f.flatMap(i => i.tipo === 'reserva' ? Array.from({ length: i.polos }, () => ({ tipo: 'reserva', polos: 1 })) : [i]);
  for (let x = q.mods - qdUsados(f); x > 0; x--) L.push({ tipo: 'reserva', polos: 1 });
  return L;
}
// a tira de cada fileira; "sem" tira a reserva das pontas, e a fileira vazia não sai (a menos que o quadro todo esteja vazio)
function qdTiras(q) {
  const P = q.fileiras.map((f, k) => ({ k, L: qdPosicoes(q, f) }));
  if (q.res === 'com' || !qdItens(q).some(i => i.tipo !== 'reserva')) return P;
  P.forEach(({ L }) => { while (L.length && L[0].tipo === 'reserva') L.shift(); while (L.length && L[L.length - 1].tipo === 'reserva') L.pop(); });
  return P.filter(t => t.L.length);
}
/* a legenda: o que cada etiqueta quer dizer, na língua de quem mora. A reserva não entra, os DPS são um item só, e circuitos
   seguidos com a mesma descrição se juntam ("C13 a C15"). O circuito sem descrição sai com uma linha para escrever à caneta. */
const QD_LEGENDA = { geral: 'Desliga todos os circuitos', dr: 'Proteção contra choques', dps: 'Proteção contra surtos' };
function qdLegenda(q) {
  const R = qdRotulos(q), L = []; let dps = false;
  qdItens(q).forEach(i => {
    if (i.tipo === 'reserva' || (i.tipo === 'dps' && dps && !i.desc)) return;
    if (i.tipo === 'dps') dps = true;
    const desc = i.desc || QD_LEGENDA[i.tipo] || '', u = L[L.length - 1];
    if (u && desc && i.tipo === 'circ' && u.tipo === 'circ' && u.desc === desc) { u.ate = R[i.id]; u.n++; return; }
    L.push({ tipo: i.tipo, de: R[i.id], ate: '', n: 1, desc });
  });
  return L.map(l => ({ tipo: l.tipo, rot: l.ate ? `${l.de} ${l.n > 2 ? 'a' : 'e'} ${l.ate}` : l.de, desc: l.desc }));
}
// só quando uns têm DR e outros não: quem abre o quadro precisa saber quais ficam de fora
function qdSemDR(q) { const R = qdRotulos(q), C = qdItens(q).filter(i => i.tipo === 'circ'), sem = C.filter(i => !i.dr); return sem.length && sem.length < C.length ? sem.map(i => R[i.id]) : []; }
/* as fontes do app em TTF (o PDF não aceita WOFF2 nem fonte variável) e as duas imagens; ficam na memória depois da primeira folha */
const QD_FONTES = [['pdf-titulo.ttf', 'Titulo', 'normal'], ['pdf-texto.ttf', 'Texto', 'normal'], ['pdf-texto-forte.ttf', 'Texto', 'bold']];
let qdPecas = null;
function carregarPecasQd() {
  const b64 = async u => {
    const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`);
    const b = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let k = 0; k < b.length; k += 8192) s += String.fromCharCode(...b.subarray(k, k + 8192));
    return btoa(s);
  };
  if (!qdPecas) qdPecas = Promise.all([...QD_FONTES.map(f => b64('fonts/' + f[0])), b64('icons/icon-192.png'), b64('icons/pdf-perigo.jpg')])
    .then(L => ({ fontes: L.slice(0, 3), icone: 'data:image/png;base64,' + L[3], perigo: 'data:image/jpeg;base64,' + L[4] })).catch(e => { qdPecas = null; throw e; });
  return qdPecas;
}
// "Tudo" tenta primeiro uma folha só (8.8.0): quem imprime em papel adesivo gasta uma folha, não duas
async function montarQuadroPDF(q, partes = QD_PARTES.tudo, uma = partes.length === 3 && q.folha !== 'sep') {
  const [JsPDF, P] = await Promise.all([carregarPDF(), carregarPecasQd()]);
  const mm = q.mm, alt = q.alt, M = 10, R = qdRotulos(q), hoje = dataBR(Date.now()), resp = qdResponsavel();
  const num1 = v => String(Math.round(v * 10) / 10).replace('.', ',');
  // cada fileira é uma tira; a mais larga que a folha deitada sai em partes, cortadas entre dois aparelhos
  const porTira = Math.floor(281 / mm), tiras = [];
  qdTiras(q).forEach(({ k, L }) => {
    const T = [[]]; let u = 0;
    L.forEach(i => { if (u + i.polos > porTira) { T.push([]); u = 0; } T[T.length - 1].push(i); u += i.polos; });
    T.forEach((itens, n) => { const w = soma(itens.map(i => i.polos)) * mm; tiras.push({ itens, w, nome: `Fileira ${k + 1}${T.length > 1 ? `, parte ${n + 1} de ${T.length}` : ''} · ${num1(w)} × ${alt} mm` }); });
  });
  // em pé quando as tiras cabem na largura (a tampa entra na mesma folha, se houver altura); deitada quando não cabem
  const deitada = Math.max(...tiras.map(t => t.w)) > 190, giro = p => p === 'etq' && deitada && !uma ? 'landscape' : 'portrait';
  const doc = new JsPDF({ unit: 'mm', format: 'a4', orientation: giro(partes[0]), compress: true });
  doc.viewerPreferences({ PrintScaling: 'None' }); // pede ao leitor de PDF para imprimir sem "ajustar à página" (8.10.0)
  QD_FONTES.forEach(([arq, nome, estilo], k) => { doc.addFileToVFS(arq, P.fontes[k]); doc.addFont(arq, nome, estilo); });

  const TINTA = [23, 23, 26], APOIO = [93, 96, 104], CORPO = [43, 45, 51], AMARELO = [255, 209, 31], BEGE = [237, 235, 227], CINZA = [140, 140, 140], CORTE = [140, 143, 150], BRANCO = [255, 255, 255];
  const fonte = (tam, f) => { doc.setFont(f === 'titulo' ? 'Titulo' : 'Texto', f === 'forte' ? 'bold' : 'normal'); doc.setFontSize(tam); };
  const limpo = s => pdfLimpo(s).replace(/\u00a0/g, ' ');
  const txt = (s, x, y, tam, f = '', cor = TINTA, lado = 'left') => { fonte(tam, f); doc.setTextColor(...cor); doc.text(limpo(s), x, y, { align: lado }); };
  const larg = (s, tam, f) => { fonte(tam, f); return doc.getTextWidth(limpo(s)); };
  const cabe = (s, w, tam, f, min = 5) => { while (tam > min && larg(s, tam, f) > w) tam = Math.max(min, tam - 0.2); return tam; };
  const quebra = (s, w, tam, f) => { fonte(tam, f); return doc.splitTextToSize(limpo(s), w); };
  const legenda = (s, y, x = M) => txt(s, x, y, 9.5, 'forte', APOIO);
  const caixa = (x, y, w, h, cor) => { doc.setFillColor(...cor); doc.rect(x, y, w, h, 'F'); };
  const linha = (x, y, w, esp = 0.3, cor = TINTA) => { doc.setDrawColor(...cor); doc.setLineWidth(esp); doc.line(x, y, x + w, y); };
  const recorte = (desenho, dentro) => { doc.saveGraphicsState(); desenho(); doc.clip(); doc.discardPath(); dentro(); doc.restoreGraphicsState(); };
  const icone = (x, y, t) => {
    const r = t * 0.24;
    [[0.04, 0.1, 0.12], [0, 0.04, 0.14]].forEach(([a, b, o]) => { doc.saveGraphicsState(); doc.setGState(new doc.GState({ opacity: o })); doc.setFillColor(...TINTA); doc.roundedRect(x + t * a, y + t * b, t, t, r, r, 'F'); doc.restoreGraphicsState(); });
    recorte(() => doc.roundedRect(x, y, t, t, r, r, null), () => doc.addImage(P.icone, 'PNG', x, y, t, t, 'icone'));
  };

  /* ---------- as tiras ---------- */
  function etiquetas() {
    const W = deitada ? 297 : 210, H = deitada ? 210 : 297, passo = alt + 3 + (tiras.length > 5 ? 7 : 11);
    // o pé: o aviso de imprimir em tamanho real e a régua de conferência, de 100 mm, com um traço a cada 10
    const pe = () => {
      const x = W - M - 100, y = H - 9; doc.setDrawColor(...APOIO); doc.setLineWidth(0.2); doc.line(x, y, x + 100, y);
      for (let k = 0; k <= 10; k++) doc.line(x + k * 10, y, x + k * 10, y - (k % 5 ? 1.4 : 2.6));
      txt('Esta linha mede 100 mm', x + 100, y - 4, 7.4, '', APOIO, 'right');
      txt('Imprima em tamanho real (100%),', M, y - 3.4, 7.4, '', APOIO); txt('sem ajustar à página.', M, y, 7.4, '', APOIO);
    };
    icone(M, M, 9);
    const cab = ['Etiquetas', q.nome, q.cliente.nome || resp[0], hoje].filter(Boolean).join(' · ');
    txt(cab, 22, 15.8, cabe(cab, W - M - 22, 9, ''), '', APOIO); pe();
    let y = 29;
    tiras.forEach(t => {
      if (y + 3 + alt > H - 18) { doc.addPage('a4', giro('etq')); y = 14; pe(); }
      legenda(t.nome, y);
      const ty = y + 3, e = alt / 15; let x = t.w > W - 2 * M ? (W - t.w) / 2 : M;
      const desenha = i => {
        const w = i.polos * mm, meio = x + w / 2;
        doc.setDrawColor(...TINTA); doc.setLineWidth(0.3);
        if (i.tipo === 'reserva') {
          doc.setLineDashPattern([1, 0.8], 0); doc.rect(x, ty, w, alt, 'S'); doc.setLineDashPattern([], 0);
          const tam = cabe('RESERVA', w - 1.6, 9.2 * Math.min(1, alt / 12), 'titulo'); txt('RESERVA', meio, ty + alt / 2 + tam * 0.1235, tam, 'titulo', CINZA, 'center');
        } else {
          const rot = R[i.id];
          caixa(x, ty, w, alt, i.tipo === 'geral' ? TINTA : i.tipo === 'dr' ? AMARELO : BEGE);
          doc.rect(x, ty, w, alt, 'S');
          const tam = cabe(rot, w - 2, 19.2 * e, 'titulo'); txt(rot, meio, ty + alt / 2 + tam * 0.1235, tam, 'titulo', i.tipo === 'geral' ? BRANCO : TINTA, 'center');
        }
        x += w;
      };
      t.itens.forEach(desenha); y += passo;
    });
    return y;
  }

  /* ---------- a tampa: Advertência, Perigo e legenda, os três com a mesma largura ----------
     A largura é do quadro (q.larg): 200 mm de fábrica, de 120 a 200 (8.11.0, decisão do Bruno). O corte é na moldura, e a
     altura de cada um acompanha o texto. Nenhuma letra dos três tem menos de LETRA_MIN: o que não cabe quebra a linha ou vai
     para outra folha, e não encolhe. */
  const LETRA_MIN = 11;
  const W = q.larg, MIOLO = W - 13; let PX = (210 - W) / 2;
  const TOPO_ADV = 19.5;
  // o pé: numa linha só, se couber; senão, o nome e o telefone descem
  const PE_L = (() => {
    if (!resp.length) return [];
    const cargo = ['Eletricista responsável', '', APOIO], fone = resp[1] ? [[` · ${resp[1]}`, '', TINTA]] : [], uma1 = [cargo, [' · ', '', TINTA], [resp[0], 'forte', TINTA], ...fone];
    const mede = L => soma(L.map(p => larg(p[0], LETRA_MIN, p[1])));
    if (mede(uma1) <= MIOLO) return [uma1];
    if (mede([[resp[0], 'forte'], ...fone]) <= MIOLO) return [[cargo], [[resp[0], 'forte', TINTA], ...fone]];
    return [[cargo], ...quebra(resp[0], MIOLO, LETRA_MIN, 'forte').map(l => [[l, 'forte', TINTA]]), ...(resp[1] ? [[[resp[1], '', TINTA]]] : [])];
  })();
  const PE_H = 9.8 + Math.max(0, PE_L.length - 1) * 4.8, PE = PE_H + 2.2;
  // a Advertência fica em duas colunas; a divisão é a que dá a menor altura, porque o segundo texto é bem mais longo
  function medeAdv(tam) {
    const B = q.adv === 'norma' ? QD_ADV_NORMA.map((s, k) => ['', `${k + 1}. ${s}`]) : QD_ADV, lh = tam * 0.425, vao = 8; let m = null;
    for (let f = 0.5; f >= 0.36; f -= 0.02) {
      const cw = [(MIOLO - vao) * f, (MIOLO - vao) * (1 - f)], cols = B.map(([titulo, s], k) => ({ titulo: titulo ? quebra(titulo, cw[k], tam, 'forte') : [], linhas: quebra(s, cw[k], tam) }));
      const corpo = Math.max(...cols.map(b => (b.titulo.length ? b.titulo.length * lh + 0.8 : 0) + b.linhas.length * lh));
      if (!m || corpo < m.corpo - 0.1) m = { tam, lh, cols, corpo, x2: cw[0] + vao };
    }
    return { ...m, h: Math.ceil(TOPO_ADV + m.corpo + 2 + PE) };
  }
  const PER = (() => { // o Perigo: a frase numa linha só quando a letra ainda fica grande
    const pw = MIOLO - 41; let tam = 12.5; while (tam > LETRA_MIN && larg(QD_PERIGO[1], tam) > pw) tam = Math.max(LETRA_MIN, tam - 0.1);
    const linhas = quebra(QD_PERIGO[1], pw, tam); return { tam, linhas, pw, h: Math.ceil(33.5 + (linhas.length - 1) * tam * 0.45 + 3.5 + PE) };
  })();
  const ADV_MAX = 12.5, ADV_MIN = LETRA_MIN; let adv = medeAdv(ADV_MAX);
  while (adv.tam > ADV_MIN && adv.h + PER.h + 16 > 270) adv = medeAdv(adv.tam - 0.25);
  const TAMPA_ALT = adv.h + PER.h + 16; // da legenda da Advertência ao corte do Perigo, na folha separada
  const moldura = (y, h) => { doc.setDrawColor(...TINTA); doc.setLineWidth(0.4); doc.rect(PX, y, W, h, 'S'); };
  function placa(y, h) { // a borda, a faixa listrada e o pé, com o eletricista responsável à direita
    const x = PX; caixa(x, y, W, 4, AMARELO);
    recorte(() => doc.rect(x, y, W, 4, null), () => { doc.setFillColor(...TINTA); for (let a = x - 4; a < x + W; a += 5) doc.lines([[2.5, 0], [4, -4], [-2.5, 0]], a, y + 4, [1, 1], 'F', true); });
    moldura(y, h);
    const py = y + h - PE_H, px = x + 6.5; linha(px, py, MIOLO);
    PE_L.forEach((L, n) => { let a = px + MIOLO - soma(L.map(p => larg(p[0], LETRA_MIN, p[1]))); L.forEach(p => { txt(p[0], a, py + 6 + n * 4.8, LETRA_MIN, p[1], p[2]); a += larg(p[0], LETRA_MIN, p[1]); }); });
  }
  function advertencia(y) {
    const x = PX + 6.5; placa(y, adv.h); icone(x, y + 7, 9); txt('ADVERTÊNCIA', x + 12, y + 14.7, 25, 'titulo');
    adv.cols.forEach((b, k) => {
      const cx = x + (k ? adv.x2 : 0); let ay = y + TOPO_ADV + adv.lh * 0.75;
      b.titulo.forEach(l => { txt(l, cx, ay, adv.tam, 'forte'); ay += adv.lh; }); if (b.titulo.length) ay += 0.8;
      b.linhas.forEach(l => { txt(l, cx, ay, adv.tam, '', CORPO); ay += adv.lh; });
    });
  }
  function perigo(y) {
    const x = PX + 6.5, ih = PER.h - 4 - PE_H, ph = 29.5, pw = ph * 37.5 / 34.5, tx = x + 41; placa(y, PER.h);
    doc.addImage(P.perigo, 'JPEG', x + 1, y + 4 + (ih - ph) / 2, pw, ph, 'perigo');
    txt('PERIGO', tx, y + 17.6, 32.6, 'titulo'); txt(QD_PERIGO[0], tx, y + 25.6, cabe(QD_PERIGO[0], PER.pw, 16, 'forte', LETRA_MIN), 'forte');
    PER.linhas.forEach((l, n) => txt(l, tx, y + 33.2 + n * PER.tam * 0.45, PER.tam, '', CORPO));
  }
  function tampa(y) {
    legenda(`Advertência · ${W} × ${adv.h} mm no corte${q.adv === 'norma' ? ' · texto da ABNT NBR 5410:2004, 6.5.4.10' : ''}`, y, PX); advertencia(y + 3);
    y += adv.h + 13; legenda(`Perigo · ${W} × ${PER.h} mm no corte`, y, PX); perigo(y + 3);
  }

  const LEG_LIN = 7.2, LEG_TAM = 12, NOME = q.nome === 'Quadro de distribuição' ? '' : q.nome;
  // o nome comprido desce para baixo do título, e o rótulo comprido alarga a coluna dos rótulos
  const NOME_L = NOME && larg(NOME, LETRA_MIN, 'forte') > W - 65 ? quebra(NOME, W - 10, LETRA_MIN, 'forte') : [], LEG_TOPO = 16 + NOME_L.length * 4.8;
  const LEG_ROT = Math.max(20.5, ...qdLegenda(q).map(l => larg(l.rot, LETRA_MIN, 'titulo') + 2.4));
  function legendas() { // mede antes de desenhar: devolve os adesivos, um só ou mais de um se o quadro for muito grande
    const LG = qdLegenda(q), duas = LG.length > 5 && W >= 150, cw = duas ? (W - 16) / 2 : W - 10, itens = LG.map(l => { const T = l.desc ? quebra(l.desc, cw - LEG_ROT - 3, LEG_TAM) : ['']; return { ...l, T, h: Math.max(LEG_LIN, T.length * 4.9 + 2.3) }; });
    const alto = L => soma(L.map(l => l.h)), sem = qdSemDR(q), nota = sem.length ? quebra(`Sem a proteção do DR: ${sem.join(', ')}.`, W - 10, 11, 'forte') : [];
    const adesivo = L => { // duas colunas, lidas de cima para baixo, com a divisão que dá a menor altura
      let m = L.length, h = alto(L);
      if (duas) for (let n = 1; n < L.length; n++) { const x = Math.max(alto(L.slice(0, n)), alto(L.slice(n))); if (x < h) { h = x; m = n; } }
      return { cols: [L.slice(0, m), L.slice(m)], corpo: h, passo: cw + 6, cw, nota: [] };
    };
    const A = []; let resto = itens;
    while (resto.length) { let n = resto.length; while (n > 1 && adesivo(resto.slice(0, n)).corpo > 220) n--; A.push(adesivo(resto.slice(0, n))); resto = resto.slice(n); }
    if (A.length) A[A.length - 1].nota = nota;
    A.forEach(a => { a.h = Math.ceil(LEG_TOPO + a.corpo + (a.nota.length ? a.nota.length * 4.7 + 3 : 0) + 2.8); });
    return A;
  }
  function legendaCircuitos(a, y) {
    const x = PX; moldura(y, a.h); txt('LEGENDA', x + 5, y + 11.2, 23, 'titulo');
    NOME_L.forEach((l, n) => txt(l, x + 5, y + 16.6 + n * 4.8, LETRA_MIN, 'forte', APOIO));
    if (NOME && !NOME_L.length) txt(NOME, x + W - 5, y + 10.8, cabe(NOME, W - 65, 12.5, 'forte', LETRA_MIN), 'forte', APOIO, 'right');
    a.cols.forEach((L, k) => {
      const cx = x + 5 + k * a.passo; let ly = y + LEG_TOPO;
      L.forEach(l => {
        // o rótulo com a cor da etiqueta: preto no geral, amarelo no DR
        doc.setFillColor(...(l.tipo === 'geral' ? TINTA : l.tipo === 'dr' ? AMARELO : BEGE)); doc.roundedRect(cx, ly, LEG_ROT, 6, 1, 1, 'F');
        const tam = cabe(l.rot, LEG_ROT - 2, 12.5, 'titulo', LETRA_MIN); txt(l.rot, cx + LEG_ROT / 2, ly + 3 + tam * 0.1235, tam, 'titulo', l.tipo === 'geral' ? BRANCO : TINTA, 'center');
        if (l.desc) l.T.forEach((s, n) => txt(s, cx + LEG_ROT + 3, ly + 4.5 + n * 4.9, LEG_TAM)); else linha(cx + LEG_ROT + 3, ly + 5.3, Math.min(65, a.cw - LEG_ROT - 3), 0.2, CINZA);
        ly += l.h;
      });
    });
    a.nota.forEach((s, n) => txt(s, x + 5, y + LEG_TOPO + a.corpo + 5 + n * 4.7, 11, 'forte'));
  }

  /* ---------- tudo numa folha A4 em pé, em tamanho real ----------
     As tiras vão deitadas no alto (a mais larga que os avisos é cortada entre dois aparelhos, e pedaços curtos dividem a
     linha) ou de pé na faixa da direita, quando os avisos são estreitos. Se não couber, a folha sai em mais de uma. */
  if (uma) {
    const T = qdTiras(q).map(({ L }) => ({ L, w: soma(L.map(i => i.polos)) * mm }));
    const A = legendas(), V = 2.5, ALTO = 285, fixo = PER.h + V + (A.length ? V + A[0].h : 0); let melhor = null;
    const emLinhas = D => { // [[tira, tira], [tira]]: cada linha com até 200 mm
      const F = []; D.forEach(t => { let p = { L: [], w: 0 }; t.L.forEach(i => { const w = i.polos * mm; if (p.w + w > 200) { F.push(p); p = { L: [], w: 0 }; } p.L.push(i); p.w += w; }); F.push(p); });
      const N = []; F.forEach(p => { const n = N.find(x => soma(x.map(t => t.w + V)) + p.w <= 200); if (n) n.push(p); else N.push([p]); }); return N;
    };
    // a maior letra que deixa tudo numa folha
    if (A.length < 2) for (let tam = ADV_MAX; tam >= ADV_MIN && !melhor; tam -= 0.25) { adv = medeAdv(tam); for (let b = 0; b < 1 << T.length; b++) {
      const pe = T.filter((_, k) => b >> k & 1), dt = emLinhas(T.filter((_, k) => !(b >> k & 1))), larga = Math.max(W, ...dt.map(n => soma(n.map(t => t.w + V)) - V));
      if (pe.length && 5 + larga + V + alt > 205) continue;
      const hE = adv.h + fixo + dt.length * (alt + V), hD = soma(pe.map(t => t.w + V)) - V, h = Math.max(hE, hD);
      if (h <= ALTO && (!melhor || h < melhor.h)) melhor = { h, pe, dt, xv: 5 + larga + V };
    } }
    if (!melhor) return montarQuadroPDF(q, partes, false);
    if (melhor.pe.length) PX = 5;
    const e = alt / 15, topo = (297 - melhor.h) / 2; let ye = topo, yd = topo;
    const tira = (t, x, y0, emPe) => { let a = 0; t.L.forEach(i => {
      const w = i.polos * mm, res = i.tipo === 'reserva', rot = res ? 'RESERVA' : R[i.id], cor = res ? CINZA : i.tipo === 'geral' ? BRANCO : TINTA;
      const [rx, ry, rw, rh] = emPe ? [x, y0 + t.w - a - w, alt, w] : [x + a, y0, w, alt];
      if (!res) caixa(rx, ry, rw, rh, i.tipo === 'geral' ? TINTA : i.tipo === 'dr' ? AMARELO : BEGE);
      doc.setDrawColor(...TINTA); doc.setLineWidth(0.3); doc.rect(rx, ry, rw, rh, 'S');
      const tam = cabe(rot, w - 2, (res ? 9.2 : 19.2) * e, 'titulo'), lt = larg(rot, tam, 'titulo'); doc.setTextColor(...cor);
      if (emPe) doc.text(rot, rx + alt / 2 + tam * 0.1235, ry + w / 2 + lt / 2, { angle: 90 }); else doc.text(rot, rx + w / 2 - lt / 2, ry + alt / 2 + tam * 0.1235);
      a += w; }); };
    const x0 = melhor.pe.length || W >= 190 ? PX : 5; let regua = null;
    melhor.dt.forEach(n => { let x = x0; n.forEach(t => { tira(t, x, ye, false); x += t.w + V; }); if (!regua && 205 - x >= 58 && !melhor.pe.length) regua = [205 - 52, ye + alt / 2 + 2]; ye += alt + V; });
    melhor.pe.forEach(t => { tira(t, melhor.xv, yd, true); yd += t.w + V; });
    advertencia(ye); ye += adv.h + V; perigo(ye); ye += PER.h + V;
    if (A.length) { legendaCircuitos(A[0], ye); ye += A[0].h + V; }
    // a régua de conferência, de 50 mm, no vão de uma linha de tiras ou no pé; sem vão, vale a largura dos avisos
    if (!regua && ye + 7 <= 292) regua = [PX, ye + 6];
    if (regua) {
      const [x, y] = regua; doc.setDrawColor(...APOIO); doc.setLineWidth(0.2); doc.line(x, y, x + 50, y);
      for (let k = 0; k <= 5; k++) doc.line(x + k * 10, y, x + k * 10, y - (k % 5 ? 1.4 : 2.6));
      txt('Em tamanho real, mede 50 mm', x + 25, y - 3.4, 7.4, '', APOIO, 'center');
    }
    return doc.output('blob');
  }

  // cada parte começa onde a anterior parou, se couber na folha; senão, numa folha nova
  let y = 0;
  const lugar = (alt2, p) => { if (!y || y + alt2 > 287) { if (y || p !== partes[0]) doc.addPage('a4', 'portrait'); y = 14; } return y; };
  partes.forEach(p => {
    if (p === 'etq') { const fim = etiquetas(); y = q.folha === 'sep' || deitada || fim + TAMPA_ALT > 279 ? 999 : fim; }
    else if (p === 'tampa') { tampa(lugar(TAMPA_ALT, p)); y += TAMPA_ALT + 10; }
    else legendas().forEach(a => { const t = lugar(a.h + 3, p); legenda(`Legenda · ${W} × ${a.h} mm no corte`, t, PX); legendaCircuitos(a, t + 3); y = t + a.h + 13; });
  });
  return doc.output('blob');
}
