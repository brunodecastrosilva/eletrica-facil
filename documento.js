/* App de orçamento · o papel do cliente: a folha na tela, o PDF, a mensagem do WhatsApp, o Pix e o recibo.
   Tudo é feito no aparelho; só sai quando a pessoa envia. O cliente vê preço fechado: tempo e valor da hora nunca saem. */
"use strict";

/* ---------- textos das condições (Código de Defesa do Consumidor, arts. 26 e 40, conferidos em 24/12/2026) ---------- */
const mesesTxt = m => m % 12 ? plural(m, 'mês', 'meses') : plural(m / 12, 'ano', 'anos');
const prazoTxt = d => d.ini ? `Início em ${dataBR(d.ini)} e término em ${dataBR(maisDias(d.ini, d.dias - 1))}.` : `Início em até ${plural(d.apos, 'dia', 'dias')} depois da aprovação e término em até ${plural(d.dias, 'dia', 'dias')}, contando o do início.`;
function pagamentoTxt(d, c = conta(d)) {
  if (d.tipo === 'rel') return c.falta || !c.total ? 'Pagamento na entrega deste relatório.' : 'Pago.';
  if (d.pag === 'outro') return d.pagTxt || 'A combinar.';
  const ent = Math.round(c.total * PAGS[d.pag][1] / 100);
  return d.pag === 'fim' ? 'Tudo no fim do serviço.' : d.pag === 'antes' ? 'Tudo antes do início do serviço.' : `Entrada de ${BRL(ent)} antes do início e ${BRL(c.total - ent)} no fim do serviço.`;
}
const garantiaTxt = d => `Garantia da lei: ${d.dur ? '90 dias, serviço durável (CDC, art. 26, II)' : '30 dias, serviço não durável (CDC, art. 26, I)'}.${d.garAd ? ` Além dela, garantia do prestador de ${mesesTxt(d.garAd)}, somada à da lei (CDC, art. 50).` : ''}`;
const validoAte = d => maisDias(d.enviado || hojeISO(), d.validade);
const validadeTxt = d => `Este orçamento vale até ${dataBR(validoAte(d))}. Depois de aprovado, só muda com o acordo das duas partes (CDC, art. 40).`;
const dataDoc = d => d.enviado || hojeISO();
const qtdTxt = i => i.q === 1 && i.un === 'un' ? '' : `${num(i.q)} ${i.un} × ${BRL(precoUn(i))}`;
const codigoPix = v => eu().pix && v > 0 ? KitFacil.pix.codigo({ chave: chavePix(eu().pix), nome: eu().nome || 'Recebedor', cidade: eu().cidade, valor: v }) : '';

/* ---------- a folha na tela: o que o cliente vai receber ---------- */
function folha(d, { fazendo = false } = {}) {
  const c = conta(d), e = eu(), q = cobrar(d, c), falta = t => `<span class="fo-falta">${t}</span>`;
  const lin = (r, v, cl = '') => `<div class="${cl}"><dt>${r}</dt><dd>${v}</dd></div>`;
  const cond = (t, x) => `<section><h4>${t}</h4><p>${esc(x)}</p></section>`;
  return `<article class="folha" aria-label="${nomeDoc(d)}">
    <header><b class="fo-quem">${e.nome ? esc(e.nome) : falta('Seu nome')}</b><span>${nomeDoc(d)} · ${dataBR(dataDoc(d))}</span></header>
    <div class="fo-para"><span>Para</span><b>${d.cliente.nome ? esc(d.cliente.nome) : falta('Nome do cliente')}</b>${d.cliente.end ? `<span>${esc(d.cliente.end)}</span>` : ''}</div>
    ${d.tipo === 'rel' && d.feito ? `<p class="fo-feito">Serviço feito em ${dataBR(d.feito)}</p>` : ''}
    <ul class="fo-itens">${d.itens.map(i => `<li><span>${esc(i.nome) || falta('Serviço')}${qtdTxt(i) ? `<small>${esc(qtdTxt(i))}</small>` : ''}</span><b>${BRL(totalItem(i))}</b></li>`).join('')}${fazendo ? `<li class="fo-prox">${d.itens.length ? 'Os próximos itens entram aqui' : 'Os serviços entram aqui'}</li>` : ''}</ul>
    <dl class="fo-soma">${lin('Mão de obra', BRL(c.mao))}${c.desl ? lin('Deslocamento', BRL(c.desl)) : ''}${lin('Material', c.mat ? BRL(c.mat) : 'não incluído')}${c.desc ? lin('Desconto', '- ' + BRL(c.desc)) : ''}${lin(fazendo ? 'Total até aqui' : 'Total', BRL(c.total), 'fo-total')}${c.pago ? lin('Já recebido', BRL(c.pago)) + lin('Falta receber', BRL(c.falta)) : ''}</dl>
    ${fazendo ? '' : `<div class="fo-cond">${d.tipo === 'orc' ? cond('Prazo', prazoTxt(d)) : ''}${cond('Pagamento', pagamentoTxt(d, c))}${cond('Garantia', garantiaTxt(d))}${d.tipo === 'orc' ? cond('Validade', validadeTxt(d)) : ''}${d.obs ? cond('Observações', d.obs) : ''}${e.pix && q.v ? cond('Pix', `${e.pix}. O PDF leva o QR code de ${BRL(q.v)}.`) : ''}</div>`}
  </article>`;
}

/* ================= valor por extenso (recibo) ================= */
function extenso(centavos) {
  const U = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  const D = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
  const C = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
  const tri = n => {
    if (n === 100) return 'cem';
    const c = Math.floor(n / 100), r = n % 100, p = [];
    if (c) p.push(C[c]);
    if (r) p.push(r < 20 ? U[r] : D[Math.floor(r / 10)] + (r % 10 ? ' e ' + U[r % 10] : ''));
    return p.join(' e ');
  };
  const inteiro = n => {
    const G = [[Math.floor(n / 1e6) % 1000, 'milhão', 'milhões'], [Math.floor(n / 1e3) % 1000, 'mil', 'mil'], [n % 1000, '', '']].filter(g => g[0] > 0);
    return G.map((g, i) => {
      let w = g[1] === 'mil' && g[0] === 1 ? 'mil' : tri(g[0]) + (g[1] ? ' ' + (g[0] === 1 ? g[1] : g[2]) : '');
      if (i > 0) w = (i === G.length - 1 && (g[0] < 100 || g[0] % 100 === 0) ? ' e ' : ' ') + w;
      return w;
    }).join('');
  };
  const r = Math.floor(centavos / 100), cc = centavos % 100;
  let s = '';
  if (r) s = inteiro(r) + (r >= 1e6 && r % 1e6 === 0 ? ' de' : '') + (r === 1 ? ' real' : ' reais');
  if (cc) s += (s ? ' e ' : '') + tri(cc) + (cc === 1 ? ' centavo' : ' centavos');
  return s || 'zero real';
}

/* ================= PDF (jsPDF, com versão fixa e impressão digital; só é baixado quando a função é usada) ================= */
let pdfPronto = null;
function carregarPDF() {
  if (window.jspdf && window.jspdf.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
  if (!pdfPronto) pdfPronto = new Promise((ok, falhou) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    s.crossOrigin = 'anonymous'; s.integrity = 'sha384-JcnsjUPPylna1s1fvi1u12X5qjY5OL56iySh75FdtrwhO/SWXgMjoVqcKyIIWOLk'; // impressão digital (SRI)
    s.onload = () => window.jspdf && window.jspdf.jsPDF ? ok(window.jspdf.jsPDF) : falhou(new Error('jspdf'));
    s.onerror = () => { pdfPronto = null; falhou(new Error('jspdf')); };
    document.head.appendChild(s);
  });
  return pdfPronto;
}
// as fontes padrão do PDF só têm o alfabeto latino básico
const pdfLimpo = s => String(s ?? '').replace(/[‒-―−]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/[•●]/g, '-').replace(/[^\u0000-ÿ\n]/g, '');
const PC = { tinta: [28, 26, 25], apoio: [100, 96, 92], linha: [228, 224, 220], suave: [255, 241, 233], marca: [194, 58, 0] };
function pdfKit(JsPDF) {
  const doc = new JsPDF({ unit: 'mm', format: 'a4', compress: true });
  const W = 210, H = 297, M = 16, CW = W - 2 * M;
  const fonte = (tam, forte, ital) => { doc.setFont('helvetica', forte ? (ital ? 'bolditalic' : 'bold') : (ital ? 'italic' : 'normal')); doc.setFontSize(tam); };
  const txt = (s, x, y, o = {}) => { fonte(o.tam || 10, o.forte, o.ital); doc.setTextColor(...(o.cor || PC.tinta));
    // o espaço que não quebra ("R$ 60,00") não tem largura na biblioteca: à direita, o valor parava 1 mm antes da coluna
    doc.text(pdfLimpo(s).replace(/\u00a0/g, ' '), x, y, { align: o.lado || 'left' }); };
  const quebra = (s, w, tam, forte) => { fonte(tam, forte); return doc.splitTextToSize(pdfLimpo(s), w); };
  const lh = tam => tam * 0.3528 * 1.34;
  const rotulo = (t, x, y, lado) => txt(t.toUpperCase(), x, y, { tam: 7.5, forte: true, cor: PC.apoio, lado });
  return { doc, W, H, M, CW, fonte, txt, quebra, lh, rotulo };
}
function pdfCabecalho(K, tipo, num, dia) {
  const { doc, M, CW, txt, quebra } = K, e = eu(), rx = M + CW; let y = M + 5;
  for (const t of quebra(e.nome || 'Prestador de serviço', CW - 62, 16, true).slice(0, 2)) { txt(t, M, y, { tam: 16, forte: true, cor: PC.marca }); y += 6.6; }
  for (const t of [e.doc ? docFiscal(e.doc) : '', e.fone ? fone(e.fone) : '', e.cidade].filter(Boolean)) { txt(t, M, y - .6, { tam: 9.2, cor: PC.apoio }); y += 4.4; }
  txt(tipo, rx, M + 5, { tam: 11, forte: true, lado: 'right' }); let ry = M + 10.4;
  for (const t of [num, dia].filter(Boolean)) { txt(t, rx, ry, { tam: 9.2, cor: PC.apoio, lado: 'right' }); ry += 4.6; }
  y = Math.max(y, ry) + 1; doc.setFillColor(...PC.marca); doc.roundedRect(M, y, CW, 1.2, .6, .6, 'F'); return y + 10;
}
function pdfRodape(K, esquerda) {
  const { doc, H, M, CW, txt } = K, n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    doc.setDrawColor(...PC.linha); doc.setLineWidth(0.2); doc.line(M, H - 14, M + CW, H - 14);
    txt(esquerda, M, H - 9.5, { tam: 7.8, cor: PC.apoio });
    if (n > 1) txt(`Página ${i} de ${n}`, M + CW, H - 9.5, { tam: 7.8, cor: PC.apoio, lado: 'right' });
  }
}
function pdfQR(doc, m, x, y, tam) {
  const cel = tam / (m.n + 4);
  doc.setFillColor(255, 255, 255); doc.rect(x, y, tam, tam, 'F'); doc.setFillColor(0, 0, 0);
  for (let r = 0; r < m.n; r++) for (let c = 0; c < m.n; c++) if (m.dark(r, c)) doc.rect(x + (c + 2) * cel, y + (r + 2) * cel, cel + 0.02, cel + 0.02, 'F');
}
async function montarPDF(d) {
  const JsPDF = await carregarPDF(), c = conta(d), rel = d.tipo === 'rel', cob = cobrar(d, c), pix = d.etapa === 'recusado' ? '' : codigoPix(cob.v);
  let qr = null; if (pix) try { qr = await KitFacil.pix.matriz(pix); } catch {}
  const K = pdfKit(JsPDF), { doc, H, M, CW, txt, quebra, lh, rotulo } = K, fundo = H - 19, xT = M + CW - 2.5;
  let y = pdfCabecalho(K, nomeTipo(d), d.num ? 'Nº ' + numero(d) : '', dataBR(dataDoc(d)));
  const cabe = h => { if (y + h > fundo) { doc.addPage(); y = M + 4; return true; } return false; };
  const traco = () => { doc.setDrawColor(...PC.linha); doc.setLineWidth(.2); doc.line(M, y, M + CW, y); };
  // cliente
  rotulo('Para', M, y); y += 5.6;
  for (const t of quebra(d.cliente.nome || 'Cliente', CW, 12.5, true)) { txt(t, M, y, { tam: 12.5, forte: true }); y += lh(12.5); }
  for (const v of [d.cliente.doc ? docFiscal(d.cliente.doc) : '', d.cliente.fone ? fone(d.cliente.fone) : '', d.cliente.end].filter(Boolean)) for (const t of quebra(v, CW, 9.4)) { txt(t, M, y, { tam: 9.4, cor: PC.apoio }); y += lh(9.4); }
  if (rel && d.feito) { y += 1.6; txt(`Serviço feito em ${dataBR(d.feito)}`, M, y, { tam: 10 }); y += lh(10); }
  y += 6;
  // itens
  const cab = () => { rotulo('Serviços e materiais', M, y); rotulo('Valor', xT, y, 'right'); y += 2.6; traco(); y += 6; };
  cabe(24); cab();
  for (const i of d.itens) {
    const L = quebra(i.nome, CW - 42, 10.8), s = qtdTxt(i), h = L.length * lh(10.8) + (s ? 4.4 : 0) + 4;
    if (cabe(h)) cab();
    L.forEach((t, k) => txt(t, M, y + k * lh(10.8), { tam: 10.8 })); txt(BRL(totalItem(i)), xT, y, { tam: 10.8, forte: true, lado: 'right' });
    if (s) txt(s, M, y + L.length * lh(10.8) - .5, { tam: 9, cor: PC.apoio });
    y += h - 4.4; traco(); y += 6;
  }
  // totais: mão de obra e material discriminados (CDC, art. 40)
  const tx = M + CW - 86, lin = (r, v) => { txt(r, tx, y, { tam: 10, cor: PC.apoio }); txt(v, xT, y, { tam: 10, lado: 'right' }); y += 5.8; };
  cabe(20 + 5.8 * (2 + !!c.desl + !!c.desc + 2 * !!c.pago)); y += 1;
  lin('Mão de obra', BRL(c.mao)); if (c.desl) lin('Deslocamento', BRL(c.desl)); lin('Material', c.mat ? BRL(c.mat) : 'não incluído'); if (c.desc) lin('Desconto', '- ' + BRL(c.desc));
  y += 1.6; doc.setFillColor(...PC.marca); doc.roundedRect(tx - 5, y - 4.6, 91, 13, 3, 3, 'F');
  txt('Total', tx, y + 3.4, { tam: 11, forte: true, cor: [255, 255, 255] }); txt(BRL(c.total), xT - 1.5, y + 3.7, { tam: 15, forte: true, lado: 'right', cor: [255, 255, 255] }); y += 15;
  if (c.pago) { lin('Já recebido', BRL(c.pago)); lin('Falta receber', BRL(c.falta)); }
  y += 3;
  // condições
  const bloco = (t, x) => { const L = quebra(x, CW, 9.8); cabe(8 + Math.min(L.length, 3) * lh(9.8)); rotulo(t, M, y); y += 5; for (const l of L) { cabe(lh(9.8)); txt(l, M, y, { tam: 9.8 }); y += lh(9.8); } y += 3.2; };
  if (!rel) bloco('Prazo', prazoTxt(d));
  bloco('Pagamento', pagamentoTxt(d, c)); bloco('Garantia', garantiaTxt(d)); if (!rel) bloco('Validade', validadeTxt(d)); if (d.obs) bloco('Observações', d.obs);
  if (pix) {
    cabe(44); doc.setFillColor(...PC.suave); doc.roundedRect(M, y, CW, 38, 4, 4, 'F');
    const x = qr ? M + 42 : M + 6; if (qr) pdfQR(doc, qr, M + 4, y + 3, 32);
    txt('Pague com Pix', x, y + 8.5, { tam: 10, forte: true, cor: PC.marca }); txt(BRL(cob.v), x, y + 16.5, { tam: 15, forte: true });
    txt(`${{ entrada: 'Valor da entrada.', restante: 'Valor que falta.', total: 'Valor total.' }[cob.que]} ${qr ? 'Aponte a câmera ou copie o código:' : 'Copie o código:'}`, x, y + 22, { tam: 8.8, cor: PC.apoio });
    doc.setFont('courier', 'normal'); doc.setFontSize(7); doc.setTextColor(...PC.tinta); doc.splitTextToSize(pix, M + CW - 5 - x).slice(0, 5).forEach((t, k) => doc.text(t, x, y + 26.6 + k * 2.9)); y += 41;
  }
  if (!rel) { // de acordo
    cabe(15); y += 13; const w = (CW - 14) / 2; doc.setDrawColor(...PC.tinta); doc.setLineWidth(.3); doc.line(M, y, M + w, y); doc.line(M + w + 14, y, M + CW, y);
    txt(quebra(eu().nome || 'Prestador', w, 9)[0], M, y + 4.6, { tam: 9 }); txt(quebra(`De acordo: ${d.cliente.nome || 'cliente'}`, w, 9)[0], M + w + 14, y + 4.6, { tam: 9 });
  }
  pdfRodape(K, `${nomeDoc(d)}${d.cliente.nome ? ' · ' + d.cliente.nome : ''}`); return doc.output('blob');
}

/* ---------- recibo ---------- */
const reciboNum = (d, p) => `${numero(d) || '0000'}-${d.pagos.indexOf(p) + 1}`;
const referente = d => { const L = d.itens.filter(i => i.tipo === 'serv').map(i => i.nome); return L.length ? L.length > 4 ? L.slice(0, 4).join(', ') + ' e outros serviços' : L.join(', ') : 'serviços prestados'; };
// fala do total de quando o pagamento entrou (p.tot), para não mudar se o documento mudar depois
function reciboSituacao(d, p) {
  const k = d.pagos.indexOf(p), total = p.tot || conta(d).total, falta = Math.max(0, total - soma(d.pagos.slice(0, k + 1), x => x.v));
  return falta ? `Pagamento parcial de um total de ${BRL(total)}. Falta receber ${BRL(falta)}.` : k ? `Com este pagamento, o total de ${BRL(total)} está quitado.` : `Valor total quitado: ${BRL(total)}.`;
}
async function montarRecibo(d, p) {
  const JsPDF = await carregarPDF(), K = pdfKit(JsPDF), { doc, M, CW, txt, quebra } = K, e = eu();
  let y = pdfCabecalho(K, 'Recibo', 'Nº ' + reciboNum(d, p), dataBR(p.em));
  txt(BRL(p.v), M, y + 6, { tam: 26, forte: true }); y += 20;
  const par = t => { for (const l of quebra(t, CW, 12)) { txt(l, M, y, { tam: 12 }); y += 6.6; } y += 3; };
  par(`Recebi de ${d.cliente.nome || 'cliente'}${d.cliente.doc ? ', ' + docFiscal(d.cliente.doc) + ',' : ''} a importância de ${extenso(p.v)}, referente a: ${referente(d)} (${nomeDoc(d).toLowerCase()}).`);
  par(`Forma de pagamento: ${p.meio}. ${reciboSituacao(d, p)}`);
  y += 4; txt(`${e.cidade ? e.cidade + ', ' : ''}${dataLonga(p.em)}.`, M, y, { tam: 12 }); y += 34;
  const cx = M + CW / 2; doc.setDrawColor(...PC.tinta); doc.setLineWidth(.3); doc.line(cx - 48, y, cx + 48, y);
  txt(e.nome || 'Assinatura', cx, y + 5.5, { tam: 10.5, forte: true, lado: 'center' }); if (e.doc) txt(docFiscal(e.doc), cx, y + 10.5, { tam: 9, cor: PC.apoio, lado: 'center' });
  pdfRodape(K, `Recibo ${reciboNum(d, p)}${d.cliente.nome ? ' · ' + d.cliente.nome : ''}`); return doc.output('blob');
}

/* ---------- entregar ---------- */
const nomeArquivo = (t, d, n) => `${t}-${n}${d.cliente.nome ? '-' + norm(d.cliente.nome).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) : ''}.pdf`;
async function entregarArquivo(nome, blob) {
  const f = new File([blob], nome, { type: 'application/pdf' });
  // no celular, abre o menu de compartilhar; no computador, baixa
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f] }); return true; }
    catch (e) { if (e && e.name === 'AbortError') return false;
      // no iPhone o menu só abre logo depois de um toque: se o PDF demorou, oferece um toque novo
      if (e && e.name === 'NotAllowedError') { avisar('PDF pronto.', { label: 'Compartilhar', run: () => navigator.share({ files: [f] }).catch(() => {}) }); return true; } }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); avisar('PDF baixado.'); return true;
}
async function gerarPDF(botao, fazer, nome) {
  const antes = botao.innerHTML; botao.disabled = true; botao.textContent = 'Gerando…'; let ok = false;
  try { ok = await entregarArquivo(nome, await fazer()); } catch (e) { console.warn('pdf', e); avisar('Não foi possível gerar o PDF. Na primeira vez, o app precisa de internet.'); }
  if (botao.isConnected) { botao.disabled = false; botao.innerHTML = antes; } return ok;
}
function linkWhats(tel, texto) { const t = foneGuardar(tel); return `https://wa.me/${/^\d{10,11}$/.test(t) ? '55' + t : ''}?text=${encodeURIComponent(texto)}`; }
const ola = d => `Olá${d.cliente.nome ? ', ' + primeiroNome(d.cliente.nome) : ''}!`, assina = () => [eu().nome, eu().fone ? fone(eu().fone) : ''].filter(Boolean).join(' · ');
const juntar = L => L.filter(x => x != null).join('\n').trim();
function mensagem(d) {
  const c = conta(d), q = cobrar(d, c), rel = d.tipo === 'rel';
  return juntar([ola(d), rel ? `Segue o relatório do serviço feito em ${dataBR(d.feito || hojeISO())}.` : 'Segue o orçamento.', '', ...d.itens.map(i => `• ${i.nome}${qtdTxt(i) ? ` (${qtdTxt(i)})` : ''}: ${BRL(totalItem(i))}`), '',
    `Mão de obra: ${BRL(c.mao)}${c.desl ? ` · Deslocamento: ${BRL(c.desl)}` : ''} · Material: ${c.mat ? BRL(c.mat) : 'não incluído'}`, c.desc ? `Desconto: ${BRL(c.desc)}` : null, `*Total: ${BRL(c.total)}*`, c.pago ? `Falta: ${BRL(c.falta)}` : null, '',
    rel ? null : `Prazo: ${prazoTxt(d)}`, `Pagamento: ${pagamentoTxt(d, c)}`, garantiaTxt(d), rel ? null : validadeTxt(d), d.obs ? '\n' + d.obs : null, rel && eu().pix && q.v ? `\nPix: ${eu().pix}` : null, '', assina()]);
}
function mensagemCobranca(d) { const q = cobrar(d); return juntar([ola(d), `${{ entrada: 'O valor da entrada', restante: 'O valor que falta', total: 'O valor' }[q.que]} do serviço (${nomeDoc(d).toLowerCase()}) é *${BRL(q.v)}*.`, eu().pix ? `\nPix: ${eu().pix}` : null, '', assina()]); }
const mensagemRecibo = (d, p) => juntar([ola(d), `Recebi ${BRL(p.v)} (${p.meio}) em ${dataBR(p.em)}, referente a: ${referente(d)}.`, reciboSituacao(d, p), `Recibo ${reciboNum(d, p)}.`, '', assina()]);
