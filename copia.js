/* Elétrica Fácil 6.0.0 · o app saiu, os dados não: mostra o que ficou guardado neste aparelho e deixa baixar.
   A cópia completa tem o formato da 5.18.1 ("copia-facil", esquema 4), sem a chave da sincronização.
   Esta página só lê: nada é gravado nem apagado. */
'use strict';
const VERSAO = '6.0.0';
(() => {
  const ler = (k, d) => { try { return JSON.parse(localStorage.getItem('eletricafacil.' + k)) || d; } catch { return d; } };
  const lista = k => { const v = ler(k, []); return Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []; };
  const docs = lista('docs').filter(d => !d.exemplo), quadros = lista('quadros');
  const dados = { ajustes: ler('ajustes', {}), cats: lista('cats'), precos: lista('precos'), docs, quadros };
  if (!docs.length && !quadros.length && !dados.precos.length) return;

  const el = id => document.getElementById(id);
  const n = v => Number(v) || 0;
  const reais = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const data = t => n(t) ? new Date(n(t)).toLocaleDateString('pt-BR') : '';
  const conta = (q, um, varios) => `${q} ${q === 1 ? um : varios}`;
  const linhas = d => Array.isArray(d.linhas) ? d.linhas : [];
  const pagos = d => Array.isArray(d.pagos) ? d.pagos : [];
  const cliente = d => d.cliente || {};
  // as mesmas contas do app (motor.js da 5.18.1, totalLinha e conta)
  const totalLinha = l => Math.round(l.tipo === 'diag' ? n(l.min) * n(l.pu) / 60 : n(l.q) * n(l.pu));
  const soma = L => L.reduce((a, b) => a + b, 0);
  function total(d) {
    const de = t => soma(linhas(d).filter(l => (l.tipo || '') === t).map(totalLinha));
    const mat = de('mat'), desl = de('desl'), serv = de('') + de('diag');
    const idas = soma(linhas(d).filter(l => l.tipo === 'desl').map(l => n(l.q))) || 1;
    const minimo = n(d.minIda) > 0 && serv > 0 ? Math.max(0, d.minIda * idas - serv) : 0;
    const sub = serv + minimo + desl + mat;
    const desc = n(d.descPct) > 0 ? Math.round((sub - mat) * d.descPct / 100) : Math.min(Math.max(0, n(d.desc)), sub);
    return { minimo, desc, total: sub - desc };
  }
  const ETAPA = { rascunho: 'Rascunho', enviado: 'Enviado', aprovado: 'Aprovado', recebido: 'Recebido', recusado: 'Recusado' };
  const nome = d => `${d.tipo === 'rel' ? 'Relatório' : 'Orçamento'} nº ${String(n(d.num)).padStart(4, '0')}`;
  const situacao = d => [ETAPA[d.etapa], data(d.enviadoEm || d.criado)].filter(Boolean).join(' · ');

  function texto() {
    const T = ['ELÉTRICA FÁCIL · documentos guardados neste aparelho', `Baixado em ${data(Date.now())}`];
    for (const d of docs) {
      const c = cliente(d), t = total(d), p = soma(pagos(d).map(x => n(x.v)));
      T.push('', '----------------------------------------', `${nome(d)} · ${situacao(d)}`);
      if (d.titulo) T.push(d.titulo);
      for (const [r, v] of [['Cliente', c.nome], ['Telefone', c.fone], ['Endereço', c.end], ['CPF ou CNPJ', c.doc]]) if (v) T.push(`${r}: ${v}`);
      T.push('');
      for (const l of linhas(d)) T.push(`- ${l.tipo === 'diag' ? `${l.nome} (${n(l.min)} min)` : `${n(l.q)} ${l.un || 'un'} · ${l.nome}`}${l.com ? ` [${l.com}]` : ''}: ${reais(totalLinha(l))}`);
      if (t.minimo) T.push(`- Atendimento mínimo: ${reais(t.minimo)}`);
      if (t.desc) T.push(`- ${d.descNome || 'Desconto'}: -${reais(t.desc)}`);
      T.push(`Total: ${reais(t.total)}`);
      for (const x of pagos(d)) T.push(`Pago em ${data(x.em)}: ${reais(n(x.v))} (${x.meio || 'Pix'})`);
      if (p && p < t.total) T.push(`Falta receber: ${reais(t.total - p)}`);
      if (d.obs) T.push(`Observações: ${d.obs}`);
    }
    if (quadros.length) T.push('', `${conta(quadros.length, 'quadro identificado está', 'quadros identificados estão')} só na cópia completa.`);
    return T.join('\r\n') + '\r\n';
  }
  function baixar(arquivo, conteudo, tipo) {
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
    a.href = u; a.download = arquivo; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
    el('aviso').textContent = `Arquivo pronto: ${arquivo}. Confira se ele está nos seus downloads.`;
  }
  const h = new Date(), hoje = [h.getFullYear(), h.getMonth() + 1, h.getDate()].map(x => String(x).padStart(2, '0')).join('-');
  el('copia').onclick = () => baixar(`eletrica-facil-copia-${hoje}.json`, JSON.stringify({ formato: 'copia-facil', app: 'eletrica-facil', esquema: 4, versaoApp: '5.18.1', em: new Date().toISOString(), dados }, null, 1), 'application/json');
  el('ler').onclick = () => baixar(`eletrica-facil-documentos-${hoje}.txt`, '\ufeff' + texto(), 'text/plain;charset=utf-8');
  el('ler').hidden = !docs.length;

  el('resumo').textContent = [[docs.length, 'documento', 'documentos'], [quadros.length, 'quadro', 'quadros'], [dados.precos.length, 'preço', 'preços']].filter(x => x[0]).map(x => conta(...x)).join(', ') + '.';
  for (const d of [...docs].sort((a, b) => n(b.criado) - n(a.criado))) {
    const li = document.createElement('li'), e = document.createElement('div'), s = document.createElement('span'), v = document.createElement('b');
    e.textContent = cliente(d).nome || d.titulo || 'Sem cliente'; s.textContent = `${nome(d)} · ${situacao(d)}`; v.textContent = reais(total(d).total);
    e.append(s); li.append(e, v); el('lista').append(li);
  }
  el('guardados').hidden = false;
})();
