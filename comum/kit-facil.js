/* Kit Fácil · padrão comum do Projeto Integrador (Conta Fácil, Elétrica Fácil, Estudo Fácil).
   A mesma cópia fica na pasta comum/ dos três repositórios. Para mudar: altere uma cópia, copie para as
   outras duas e rode `npm run verificar` em cada repositório (o MANIFESTO.json acusa cópias diferentes).
   Sem dependências e sem etapa de build: script clássico que cria window.KitFacil.

   O que tem aqui (veja comum/CODIGO.md, o Código do Projeto Fácil):
   - área superior direita padronizada: nuvem (estado real da sincronização), presente (apoio ao criador, só nas telas
     principais) e balão (avaliação e feedback); Ajustes fica na navegação (barra de baixo e trilho)
   - apoio ao criador: "Mande um presente para o criador!", com o presente 3D do Kit, QR code e código Pix copia e cola
   - novidades de cada versão (uma vez, na primeira abertura depois de atualizar) e boas-vindas no primeiro uso
   - avaliação e feedback: escolha entre "Avaliar o app" e "Relatar um problema", com os mesmos componentes
   - tela de Ajustes em guias: as guias comuns, sempre na mesma ordem, e as guias próprias de cada app
   - tema claro, escuro ou automático; instalar; cópia de segurança; armazenamento; restaurar os padrões de fábrica
   - sincronização entre aparelhos por um gist secreto e criptografado na conta GitHub do usuário
   - janelas (diálogos) acessíveis e avisos
   - lista de escolha do Kit no lugar da lista do sistema (toda <select>) e seções que abrem e fecham com movimento suave
   - componentes comuns de tela (Kit 2.10): guias, faixa de aviso, cartão e as medidas de botão, cartão e segmento */
(function (global) {
  'use strict';
  const VERSAO = '0.9.5';

  /* ================= família de apps (mesmo endereço no GitHub Pages) ================= */
  const FAMILIA = [
    { app: 'conta-facil', nome: 'Conta Fácil', prefixo: 'contafacil.', resumo: 'Divide a comanda do bar sem calculadora.' },
    { app: 'eletrica-facil', nome: 'Elétrica Fácil', prefixo: 'eletricafacil.', resumo: 'Orçamentos de elétrica prontos em minutos.' },
    { app: 'estudo-facil', nome: 'Estudo Fácil', prefixo: 'estudofacil.', resumo: 'Plano de estudos para concursos, dia a dia.', fechado: true }, // app pessoal do Bruno: fica na lista pelos prefixos e pela chave da sincronização, mas não aparece para os outros apps (Código 0.14.0)
    { app: 'guitarra-facil', nome: 'Guitarra Fácil', prefixo: 'guitarrafacil.', resumo: 'Suas playlists, todas as escalas e a técnica em dia.' },
  ];

  /* Destino das avaliações: banco Firestore do projeto no Firebase (plano gratuito).
     A configuração web do Firebase é pública por natureza (não é senha): quem protege o banco são as regras
     do Firestore (veja comum/regras-firestore-feedback.txt), que só deixam criar avaliações no formato abaixo. */
  /* appCheck (Código, Título IV, Cap. III): com a chave do site do reCAPTCHA (Fraud Defense, antes reCAPTCHA Enterprise) preenchida, cada envio leva o "crachá" do
     App Check, que prova que veio do app de verdade. Sem a chave, o envio segue sem crachá (o Firebase só exige depois que a
     exigência for ligada no console). */
  const DESTINO_PADRAO = { tipo: 'firestore', projeto: 'conta-facil-2c1f9', chaveApi: 'AIzaSyDKdtdRernEqoaC0BQdMW8P7KiZ-UNcEN0', colecao: 'feedback',
    appCheck: { appId: '1:862201011516:web:ce36fbe3494eabff045239', siteKey: '6LfLExcuAAAAAFzn0nPzTgN8K7aJoALdTKvVDDqM' } };
  const FIREBASE_V = '10.12.2';
  /* limite de envios neste aparelho (Código, limite de quantidade): sozinho não basta, por isso o App Check no servidor */
  const LIMITE_ENVIO = { intervaloMs: 60e3, porDia: 10 };
  /* endereço oficial: Sobre o aplicativo mostra, para quem usa reconhecer cópias falsas */
  const ENDERECO_OFICIAL = 'https://brunodecastrosilva.github.io/';

  /* Apoio ao criador (lei 13): Pix do criador, igual em todos os apps. A chave é ALEATÓRIA, de propósito: o repositório é
     público e uma chave de CPF, telefone ou e-mail exporia dado pessoal. Nome (até 25 letras) e cidade (até 15) entram no
     código Pix copia e cola, como manda o padrão do Banco Central. Sem chave, o presente não aparece. */
  // nome não pessoal de propósito (decisão do criador): o banco de quem paga mostra o nome real, vindo do cadastro da chave
  const APOIO_PADRAO = { chave: '35b9f895-679e-478f-8bc0-4cc62745a031', nome: 'Projeto Facil', cidade: 'Gama' };
  const QR_LIB = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
  const QR_SRI = 'sha384-mZT2gIty7ZDdOGkxfP6joZcYdMW1Jvj9dRlfpTmaJAKKXTqzygtB22k7FLe+KZC1'; // impressão digital do arquivo (SRI)

  /* ================= utilidades ================= */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ler = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const canon = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, key) => (o[key] = x[key], o), {}) : x);
  const pad = n => String(n).padStart(2, '0');
  const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;
  const maiuscula = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  function novoId() {
    try { if (crypto.randomUUID) return crypto.randomUUID(); } catch {}
    const b = crypto.getRandomValues(new Uint8Array(16));
    return [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  const instalado = () => { try { return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; } catch { return false; } };
  const ehIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function haQuanto(ts) {
    const m = Math.round((Date.now() - ts) / 6e4);
    if (m < 1) return 'agora mesmo';
    if (m < 60) return `há ${m} min`;
    const d = new Date(ts), hm = `${pad(d.getHours())}h${pad(d.getMinutes())}`;
    return d.toDateString() === new Date().toDateString() ? `hoje às ${hm}` : `em ${pad(d.getDate())}/${pad(d.getMonth() + 1)} às ${hm}`;
  }

  /* ================= ícones comuns (mesmo traço, 24 × 24) ================= */
  const svg = p => `<svg class="kf-i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const P = {
    nuvem: '<path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.1 4.75 4.75 0 0 0 7 18.5z"/>',
    balao: '<path d="M20 15.5a2 2 0 0 1-2 2H8.5L4 21V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"/><path d="M8.5 9h7M8.5 12.5h4.5"/>',
    ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    pessoa: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.8-3.6 3.9-5.8 7.5-5.8s6.7 2.2 7.5 5.8"/>',
    aparencia: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none"/>',
    preferencias: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5s1.2-6.1 3.6-8.5z"/>',
    sino: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
    escudo: '<path d="M12 3 5 6v5.5c0 4.3 3 7.6 7 9.5 4-1.9 7-5.2 7-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.1"/>',
    mais: '<circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/>',
    presente: '<rect x="4.5" y="10.5" width="15" height="9.5" rx="1.5"/><path d="M3.5 7h17v3.5h-17zM12 7v13"/><path d="M12 7c-1.2-3.2-5-3-4.5-.8.3 1.3 2.5 1 4.5.8zm0 0c1.2-3.2 5-3 4.5-.8-.3 1.3-2.5 1-4.5.8z"/>',
    estrelaNova: '<path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18"/><circle cx="12" cy="12" r="2.2"/>',
  };
  const IC = {
    x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    estrela: '<svg class="kf-i kf-estrela" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.2 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg>',
    check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    seta: svg('<path d="m9.5 6 6 6-6 6"/>'),
    play: svg('<path d="M8 5.5v13l10.5-6.5z"/>'),
    nuvem: svg(P.nuvem),
    balao: svg(P.balao),
    presente: svg(P.presente),
    mais: svg(P.mais),
    menos: svg('<path d="M5 12h14"/>'),
    soma: svg('<path d="M12 5v14M5 12h14"/>'),
    msg: svg(P.balao),
    ajustes: svg(P.ajustes),
    novidades: svg(P.estrelaNova),
    pessoa: svg(P.pessoa),
    aparencia: svg(P.aparencia),
    preferencias: svg(P.preferencias),
    sino: svg(P.sino),
    escudo: svg(P.escudo),
    info: svg(P.info),
    celular: svg('<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/>'),
    copiar: svg('<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>'),
    link: svg('<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>'),
    externo: svg('<path d="M14 4.5h5.5V10M19.5 4.5 11 13M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>'),
    alerta: svg('<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.2v.1"/>'),
    email: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>'),
    chev: svg('<path d="m9.5 6 6 6-6 6"/>'),
    voltar: svg('<path d="m14.5 6-6 6 6 6"/>'),
    baixar: svg('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>'),
    subir: svg('<path d="M12 15.5V4.5M7.5 9 12 4.5 16.5 9M5 19.5h14"/>'),
    fabrica: svg('<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v3.7h3.7"/><path d="M12 8.5V12l2.5 1.6"/>'),
    lixo: svg('<path d="M4.5 7h15M10 11v6M14 11v6"/><path d="M6.5 7l.8 12.2A1.5 1.5 0 0 0 8.8 20.5h6.4a1.5 1.5 0 0 0 1.5-1.3L17.5 7M9.5 7V4.5h5V7"/>'),
    atualizar: svg('<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4.5v4.2h-4.2"/>'),
  };

  /* ================= configuração do app ================= */
  const C = {
    app: '', nome: '', versao: '', resumo: '', icone: 'icons/icon-192.png', prefixo: '',
    tela: () => '', toast: null, privacidade: [], suporteEmail: '', feedback: { ...DESTINO_PADRAO },
    exemploDados: '', abrirAjustes: null, emAjustes: null, copia: null, textos: {},
    apoio: { ...APOIO_PADRAO }, novidades: [], boasVindas: null, ocupado: null, apresentacao: null, guia: null,
  };
  let iniciado = false;
  function iniciar(o) {
    Object.assign(C, o || {});
    C.feedback = { ...DESTINO_PADRAO, ...((o && o.feedback) || {}) };
    C.textos = { ...((o && o.textos) || {}) };
    C.apoio = { ...APOIO_PADRAO, ...((o && o.apoio) || {}) };
    C.novidades = Array.isArray(o && o.novidades) ? o.novidades : [];
    if (!C.prefixo) C.prefixo = (FAMILIA.find(f => f.app === C.app) || {}).prefixo || (C.app + '.');
    if (!C.app || !C.nome || !C.versao) console.warn('KitFacil.iniciar: informe app, nome e versao');
    raiz();
    if (!iniciado) {
      iniciado = true;
      capturarErros();
      window.addEventListener('online', () => { fila.tentar(); atualizarTopo(); });
      window.addEventListener('offline', () => atualizarTopo());
      setTimeout(() => fila.tentar(), 4000);
      setTimeout(primeiraAbertura, 700);
    }
  }

  /* ================= avisos (toast) ================= */
  let toastT;
  /* avisar(msg, acao): aviso rápido, igual em todos os apps, acima da barra de baixo.
     acao = { label: 'Desfazer', run() {...} } mostra um botão e deixa o aviso mais tempo na tela (6 s).
     Enquanto o aviso estiver com o foco ou com o ponteiro em cima, ele não some; ao sair, a contagem recomeça. */
  function avisar(msg, acao) {
    if (typeof C.toast === 'function') { try { C.toast(msg, acao); return; } catch {} }
    let el = $('.kf-toast');
    if (!el) {
      el = document.createElement('div'); el.className = 'kf-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el);
      const pausar = () => { el.dataset.kfPausado = '1'; clearTimeout(toastT); };
      const seguir = () => {
        if (el.matches(':hover') || el.contains(document.activeElement)) return;
        delete el.dataset.kfPausado; if (!el.hidden) contarAviso(el);
      };
      el.addEventListener('pointerenter', pausar); el.addEventListener('focusin', pausar);
      el.addEventListener('pointerleave', seguir); el.addEventListener('focusout', () => setTimeout(seguir, 0));
    }
    el.textContent = msg; el.hidden = false; clearTimeout(toastT); delete el.dataset.kfPausado;
    el.dataset.kfMs = acao && acao.label ? 6000 : 3200;
    posicionarAviso(el);
    if (acao && acao.label) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'kf-toast-acao'; b.textContent = acao.label;
      b.onclick = () => { el.hidden = true; clearTimeout(toastT); delete el.dataset.kfPausado; try { acao.run(); } catch (e) { console.error(e); } };
      el.appendChild(b);
    }
    contarAviso(el);
  }
  function contarAviso(el) {
    clearTimeout(toastT);
    toastT = setTimeout(() => { if (!el.dataset.kfPausado) el.hidden = true; }, +el.dataset.kfMs || 3200);
  }

  /* Kit 0.4.0: com uma janela aberta, o aviso sobe e fica acima dos botões do pé dela (ou acima da janela, sem pé),
     para não cobrir um botão (Código, Art. 16, IV) */
  function posicionarAviso(el) {
    el.style.bottom = '';
    if (!atual || !atual.dlg || !atual.dlg.isConnected) return;
    const pe = $('.kf-dlg-pe', atual.dlg), r = (pe || atual.dlg).getBoundingClientRect();
    const alvo = r.top;
    const vh = (global.visualViewport && global.visualViewport.height) || innerHeight;
    if (alvo > 0 && alvo < vh) el.style.bottom = Math.round(innerHeight - alvo + 12) + 'px';
    // a janela ainda está subindo ou deslizando: mede de novo quando o movimento termina
    const anims = atual.dlg.getAnimations ? atual.dlg.getAnimations() : [];
    if (anims.length && !el._kfEspera) { el._kfEspera = 1; Promise.all(anims.map(a => a.finished.catch(() => {}))).then(() => { el._kfEspera = 0; if (!el.hidden) posicionarAviso(el); }); }
  }

  /* ================= janelas (diálogos) ================= */
  function raiz() {
    let r = document.getElementById('kf-raiz');
    if (!r) { r = document.createElement('div'); r.id = 'kf-raiz'; r.className = 'kf-raiz'; document.body.appendChild(r); }
    return r;
  }
  let atual = null, travaY = null;
  function travar() {
    if (travaY !== null) return;
    const b = document.body;
    // o app já travou a rolagem (janela dele aberta): não mexe
    if (b.style.position === 'fixed') { travaY = -1; return; }
    travaY = window.scrollY;
    Object.assign(b.style, { position: 'fixed', top: -travaY + 'px', left: '0', right: '0', width: '100%' });
  }
  function destravar() {
    if (travaY === null) return;
    const y = travaY; travaY = null;
    if (y < 0) return;
    Object.assign(document.body.style, { position: '', top: '', left: '', right: '', width: '' });
    window.scrollTo(0, y);
  }
  const FOCAVEIS = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';
  function prender(e, dlg) {
    const els = $$(FOCAVEIS, dlg).filter(x => x.offsetParent !== null || x === document.activeElement);
    if (!els.length) { e.preventDefault(); dlg.focus(); return; }
    const a = els[0], z = els[els.length - 1];
    if (e.shiftKey && (document.activeElement === a || document.activeElement === dlg)) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }
  /* abre uma janela: no celular sobe do pé da tela; em telas largas fica no centro */
  /* sub: linha de apoio abaixo do título (Kit 0.4.0); contexto: rótulo curto acima do título, quando houver;
     classe 'kf-alto' (altura quase toda da tela) e 'kf-largo' (até 780 px).
     Kit 0.7.0: o movimento é o do mecanismo único das janelas (abaixo, "janelas: um mecanismo só"); nenhuma janela
     abre com a caixa de texto selecionada (Código, Arts. 16, IX, e 68, § 5º): o foco vai para a janela ou para um
     botão marcado com autofocus, e o teclado só sobe quando a pessoa toca no campo. */
  /* Kit 0.8.0 (Código, Arts. 16, IX, e 68, § 5º): nenhuma caixa de texto é selecionada sozinha. Campo que falta
     preencher é apontado (contorno e aria-invalid), sem receber o foco; o contorno sai quando a pessoa digita. */
  function apontar(el) { if (!el || !el.setAttribute) return; el.setAttribute('aria-invalid', 'true'); el.addEventListener('input', () => el.removeAttribute('aria-invalid'), { once: true }); }
  const campoDeTexto = el => !!(el && el.matches && el.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=range]):not([type=file]):not([type=hidden]), textarea, select'));
  function abrirDialogo({ titulo, sub = '', contexto = '', corpo, pe = '', aoMontar, aoFechar, classe = '', nome = '' }) {
    const troca = !!atual;
    const origem = atual ? atual.origem : document.activeElement;
    fecharDialogo(true, { trocando: true });
    const idT = 'kf-t-' + Math.random().toString(36).slice(2, 8);
    const wrap = document.createElement('div');
    wrap.className = 'kf-ov';
    wrap.innerHTML = `<div class="kf-dlg ${esc(classe)}" role="dialog" aria-modal="true" aria-labelledby="${idT}" tabindex="-1"${nome ? ` data-kf-dialogo="${esc(nome)}"` : ''}>
      <div class="kf-dlg-cab">${sub || contexto ? `<div class="kf-dlg-tt">${contexto ? `<p class="kf-dlg-ctx">${esc(contexto)}</p>` : ''}<h2 id="${idT}">${esc(titulo)}</h2>${sub ? `<p class="kf-dlg-sub">${esc(sub)}</p>` : ''}</div>` : `<h2 id="${idT}">${esc(titulo)}</h2>`}<button type="button" class="kf-fechar" data-kf-fechar aria-label="Fechar">${IC.x}</button></div>
      <div class="kf-dlg-corpo">${corpo}</div>${pe ? `<div class="kf-dlg-pe">${pe}</div>` : ''}</div>`;
    raiz().appendChild(wrap);
    travar();
    const dlg = wrap.firstElementChild;
    let fora = false;
    wrap.addEventListener('pointerdown', e => { fora = e.target === wrap; });
    wrap.addEventListener('click', e => { if (fora && e.target === wrap) fecharDialogo(); fora = false; });
    wrap.addEventListener('touchmove', e => { if (!e.target.closest('.kf-dlg')) e.preventDefault(); }, { passive: false });
    dlg.addEventListener('click', e => { if (e.target.closest('[data-kf-fechar]')) { e.preventDefault(); fecharDialogo(); } });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); fecharDialogo(); }
      else if (e.key === 'Tab') prender(e, dlg);
    });
    atual = { el: wrap, dlg, origem, aoFechar, nome };
    if (aoMontar) aoMontar(dlg);
    // campo de texto não abre selecionado, nem com autofocus, nem pelo aoMontar do app
    $$('[autofocus]', dlg).forEach(x => { if (campoDeTexto(x)) x.removeAttribute('autofocus'); });
    const f = document.activeElement; if (f && f !== dlg && dlg.contains(f) && campoDeTexto(f)) f.blur();
    if (!dlg.contains(document.activeElement) || document.activeElement === document.body) {
      const alvo = $('[autofocus]', dlg) || dlg;
      try { alvo.focus({ preventScroll: true }); } catch { alvo.focus(); }
    }
    janelas.nascer(wrap, troca);
    return dlg;
  }
  function fecharDialogo(silencioso, { trocando = false } = {}) {
    if (!atual) return;
    const { el, origem, aoFechar } = atual;
    atual = null;
    // a janela sai descendo pelo pé, no relógio do Kit; quando outra janela entra no lugar, a nova assume (Art. 68, § 3º)
    if (!trocando) janelas.sair(el);
    el.remove();
    if (!trocando) janelas.fechou();
    destravar();
    if (origem && origem.focus && document.contains(origem)) { try { origem.focus({ preventScroll: true }); } catch {} }
    if (!silencioso && typeof aoFechar === 'function') aoFechar();
  }
  const dialogoAberto = () => !!atual;
  /* Kit 0.9.4: o voltar do aparelho (Android, gesto do navegador) com uma janela aberta fecha só a janela; a tela fica
     onde estava (Anexo IX, Art. 68, § 6º). O voltar já aconteceu quando o navegador avisa: o Kit desfaz o passo
     (history.go(1)) antes que o app redesenhe, e engole o aviso do avanço. O voltar pedido pelo próprio app
     (history.back ou go) passa direto. */
  let voltaAvanco = 0, voltaDoApp = 0;
  ['back', 'go', 'forward'].forEach(k => { const f = history[k].bind(history); history[k] = (...a) => { voltaDoApp = Date.now(); return f(...a); }; });
  global.addEventListener('popstate', e => {
    if (voltaAvanco && Date.now() - voltaAvanco < 1500) { voltaAvanco = 0; e.stopImmediatePropagation(); return; }
    voltaAvanco = 0;
    if (!atual || Date.now() - voltaDoApp < 1500) return;
    e.stopImmediatePropagation(); history.go(1); voltaAvanco = Date.now(); fecharDialogo();
  });
  /* confirmação (Código, Art. 65, VIII): diz o que será apagado e se dá para desfazer; o botão nomeia a ação.
     desfaz: texto curto sobre desfazer ("Dá para desfazer logo depois." ou "Não dá para desfazer."), em linha própria. */
  // Kit 0.8.0 (Código, Art. 66, § 1º): a confirmação que exclui, remove ou apaga é vermelha, mesmo sem perigo: true
  const EXCLUI = /^(Excluir|Remover|Apagar)/i;
  function confirmar({ titulo, texto, ok = 'Confirmar', perigo = false, desfaz = '', aoConfirmar, aoCancelar }) {
    perigo = perigo || EXCLUI.test(String(ok).trim());
    abrirDialogo({ titulo, classe: 'kf-curto kf-confirmar', nome: 'confirmar', aoFechar: aoCancelar,
      corpo: `<p class="kf-texto">${esc(texto)}</p>${desfaz ? `<p class="kf-ajuda">${esc(desfaz)}</p>` : ''}`,
      pe: `<button type="button" class="kf-btn kf-sec" data-kf-cancelar>Cancelar</button><button type="button" class="kf-btn ${perigo ? 'kf-perigo' : 'kf-pri'}" data-kf-ok autofocus>${esc(ok)}</button>`,
      aoMontar: d => {
        $('[data-kf-cancelar]', d).onclick = () => fecharDialogo();
        $('[data-kf-ok]', d).onclick = () => { fecharDialogo(true); aoConfirmar && aoConfirmar(); };
      } });
  }
  async function copiar(texto, msg = 'Copiado.') {
    try { await navigator.clipboard.writeText(texto); avisar(msg); return true; } catch {}
    try {
      const t = document.createElement('textarea'); t.value = texto; t.setAttribute('readonly', '');
      Object.assign(t.style, { position: 'fixed', top: '0', left: '0', opacity: '0' });
      document.body.appendChild(t); t.select();
      const ok = document.execCommand('copy'); t.remove();
      if (ok) { avisar(msg); return true; }
    } catch {}
    avisar('Não deu para copiar. Toque e segure no texto para copiar.');
    return false;
  }

  /* ================= erros recentes (vão no relato de problema, se a pessoa permitir) ================= */
  const erros = [];
  function capturarErros() {
    const guarda = m => { m = String(m || '').replace(/\s+/g, ' ').trim().slice(0, 160); if (!m) return; erros.push(m); if (erros.length > 3) erros.shift(); };
    window.addEventListener('error', e => guarda(e.message || (e.error && e.error.message)));
    window.addEventListener('unhandledrejection', e => guarda(e.reason && (e.reason.message || e.reason)));
  }

  /* ================= avaliação e feedback ================= */
  /* Padrão do registro (esquema 1), igual em todos os apps:
     { esquema: 1, app, versao, nota: 0..5 (0 = sem nota), tipo: avaliacao|elogio|sugestao|critica|problema,
       mensagem (até 2000), contato? (até 120), tela? (até 60),
       categoria? (só em problema: funcionamento|erro|dados|tela|outro), gravidade? (só em problema: baixa|media|alta),
       tecnico? { plataforma, navegador, tela, janela, instalado, idioma, erros }, enviadoEm (data e hora do aparelho) } */
  const COMENTARIOS = [['elogio', 'Elogio'], ['sugestao', 'Sugestão'], ['critica', 'Crítica']];
  const CATEGORIAS = [['funcionamento', 'Algo não funciona'], ['erro', 'Erro ou travamento'], ['dados', 'Dados ou sincronização'], ['tela', 'Tela ou texto'], ['outro', 'Outro']];
  const GRAVIDADES = [['baixa', 'Incomoda, mas dá para usar'], ['media', 'Atrapalha o uso'], ['alta', 'Impede o uso']];
  const TIPO_TXT = { avaliacao: 'Avaliação', elogio: 'Elogio', sugestao: 'Sugestão', critica: 'Crítica', problema: 'Problema' };
  const NOTAS = ['Muito ruim', 'Ruim', 'Regular', 'Bom', 'Ótimo'];
  const LIM = { mensagem: 2000, contato: 120, tela: 60 };
  const DICAS = {
    '': 'Conte o que achou, o que falta ou o que pode melhorar.',
    elogio: 'O que você mais gosta no app?',
    sugestao: 'Que função ou mudança ajudaria você?',
    critica: 'O que está atrapalhando ou incomodando?',
    problema: 'Conte o que você estava fazendo, o que esperava e o que aconteceu.',
  };
  function infoTecnica() {
    const ua = navigator.userAgent || '';
    const plataforma = ehIOS() ? 'iOS' : /android/i.test(ua) ? 'Android' : /windows/i.test(ua) ? 'Windows' : /mac os|macintosh/i.test(ua) ? 'macOS' : /cros/i.test(ua) ? 'ChromeOS' : /linux/i.test(ua) ? 'Linux' : 'Outro';
    const navegador = /edg\//i.test(ua) ? 'Edge' : /opr\//i.test(ua) ? 'Opera' : /samsungbrowser/i.test(ua) ? 'Samsung Internet' : /firefox|fxios/i.test(ua) ? 'Firefox' : /crios|chrome|chromium/i.test(ua) ? 'Chrome' : /safari/i.test(ua) ? 'Safari' : 'Outro';
    const t = { plataforma, navegador, tela: `${screen.width}x${screen.height}`.slice(0, 20), janela: `${window.innerWidth}x${window.innerHeight}`.slice(0, 20), instalado: !!instalado(), idioma: String(navigator.language || '').slice(0, 12) };
    if (erros.length) t.erros = erros.join(' | ').slice(0, 500);
    return t;
  }
  /* converte para o formato da API REST do Firestore */
  function valorFS(v, chave) {
    if (chave === 'enviadoEm') return { timestampValue: v };
    if (typeof v === 'boolean') return { booleanValue: v };
    if (typeof v === 'number' && Number.isInteger(v)) return { integerValue: String(v) };
    if (typeof v === 'number') return { doubleValue: v };
    if (v && typeof v === 'object') return { mapValue: { fields: camposFS(v) } };
    return { stringValue: String(v ?? '') };
  }
  function camposFS(o) { const f = {}; for (const k of Object.keys(o)) if (o[k] !== undefined) f[k] = valorFS(o[k], k); return f; }
  /* crachá do App Check (reCAPTCHA Enterprise), só quando a chave do site estiver configurada; sem ela, devolve '' */
  let appCheck = null;
  async function tokenAppCheck() {
    const d = C.feedback || {}, a = d.appCheck || {};
    if (!a.siteKey || !a.appId) return '';
    try {
      if (!appCheck) appCheck = (async () => {
        const base = `https://www.gstatic.com/firebasejs/${FIREBASE_V}`;
        const [fa, ac] = await Promise.all([import(`${base}/firebase-app.js`), import(`${base}/firebase-app-check.js`)]);
        const app = fa.getApps().find(x => x.name === 'kit-facil') || fa.initializeApp({ apiKey: d.chaveApi, projectId: d.projeto, appId: a.appId }, 'kit-facil');
        return { ac, inst: ac.initializeAppCheck(app, { provider: new ac.ReCaptchaEnterpriseProvider(a.siteKey), isTokenAutoRefreshEnabled: false }) };
      })();
      const { ac, inst } = await appCheck;
      return (await ac.getToken(inst, false)).token || '';
    } catch { appCheck = null; return ''; }
  }
  /* limite de envios neste aparelho: no máximo um por minuto e 10 por dia, por app */
  const envios = {
    chave: () => `kitfacil.${C.app || 'app'}.envios`,
    lista() { const l = ler(this.chave(), []); const dia = Date.now() - 864e5; return (Array.isArray(l) ? l : []).filter(t => typeof t === 'number' && t > dia); },
    bloqueio() {
      const l = this.lista();
      if (l.length >= LIMITE_ENVIO.porDia) return 'Você já mandou muitas mensagens hoje. Tente de novo amanhã.';
      if (l.length && Date.now() - Math.max(...l) < LIMITE_ENVIO.intervaloMs) return 'Espere um minuto antes de mandar outra mensagem.';
      return '';
    },
    marcar() { const l = this.lista(); l.push(Date.now()); gravar(this.chave(), l.slice(-LIMITE_ENVIO.porDia)); },
  };
  /* envia um registro. Resposta: 'ok' (recebido), 'offline' (sem internet), 'recusado' (o banco não aceitou) ou 'falha' (tentar depois) */
  async function enviarUma(id, dados) {
    const d = C.feedback || {};
    if (d.tipo !== 'firestore' || !d.projeto || !d.chaveApi) return 'recusado';
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(d.projeto)}/databases/(default)/documents/${encodeURIComponent(d.colecao || 'feedback')}?documentId=${encodeURIComponent(id)}&key=${encodeURIComponent(d.chaveApi)}`;
    const headers = { 'Content-Type': 'application/json' };
    const cracha = await tokenAppCheck(); if (cracha) headers['X-Firebase-AppCheck'] = cracha;
    let r;
    try { r = await fetch(url, { method: 'POST', headers, body: JSON.stringify({ fields: camposFS(dados) }), cache: 'no-store' }); }
    catch { return navigator.onLine === false ? 'offline' : 'falha'; }
    if (r.ok || r.status === 409) return 'ok'; // 409: já tinha chegado numa tentativa anterior
    if (r.status === 400 || r.status === 401 || r.status === 403 || r.status === 404) return 'recusado';
    return 'falha';
  }
  /* registro no formato da regra anterior (sem categoria e gravidade): os dois vão no começo da mensagem */
  function semCamposNovos(dados) {
    const { categoria, gravidade, ...resto } = dados;
    const partes = [categoria && `Categoria: ${(CATEGORIAS.find(c => c[0] === categoria) || [, categoria])[1]}`, gravidade && `Gravidade: ${(GRAVIDADES.find(g => g[0] === gravidade) || [, gravidade])[1]}`].filter(Boolean);
    resto.mensagem = (`[${partes.join(' · ')}] ` + (resto.mensagem || '')).slice(0, LIM.mensagem);
    return resto;
  }
  async function enviarRegistro(reg) {
    const r = await enviarUma(reg.id, reg.dados);
    // banco com a regra anterior (ainda sem categoria e gravidade): manda de novo no formato antigo, sem perder nada
    if (r === 'recusado' && (reg.dados.categoria || reg.dados.gravidade)) return enviarUma(reg.id, semCamposNovos(reg.dados));
    return r;
  }
  /* fila neste aparelho: o que não saiu é reenviado sozinho quando a conexão volta */
  const fila = {
    chave: () => `kitfacil.${C.app || 'app'}.feedback`,
    ler() { const l = ler(this.chave(), []); return Array.isArray(l) ? l : []; },
    gravar(l) { gravar(this.chave(), l.slice(-20)); pintarPendentes(); },
    adicionar(reg) { const l = this.ler().filter(x => x.id !== reg.id); l.push({ ...reg, tentativas: (reg.tentativas || 0) }); this.gravar(l); },
    remover(id) { this.gravar(this.ler().filter(x => x.id !== id)); },
    quantos() { return this.ler().length; },
    ocupada: false,
    async tentar() {
      if (this.ocupada || !C.app) return;
      const l = this.ler(); if (!l.length) return;
      this.ocupada = true;
      try {
        const limite = Date.now() - 60 * 864e5;
        for (const reg of l) {
          if ((reg.criado || 0) < limite || (reg.tentativas || 0) >= 30) { this.remover(reg.id); continue; }
          const r = await enviarRegistro(reg);
          if (r === 'ok') this.remover(reg.id);
          else if (r === 'offline') break;
          else { const atual = this.ler(); const x = atual.find(y => y.id === reg.id); if (x) { x.tentativas = (x.tentativas || 0) + 1; this.gravar(atual); } }
        }
      } finally { this.ocupada = false; }
    },
  };
  const textoPendentes = n => n ? `${plural(n, 'mensagem guardada', 'mensagens guardadas')} neste aparelho, à espera de envio. O app envia sozinho quando conseguir.` : '';
  function pintarPendentes() {
    const n = fila.quantos();
    $$('[data-kf-pendentes]').forEach(el => { el.textContent = textoPendentes(n); el.hidden = !n; });
    $$('[data-kf="feedback"]').forEach(b => b.classList.toggle('kf-com-pendente', !!n));
    resumoAjustes('feedback', resumoFeedback());
  }
  const resumoFeedback = () => fila.quantos() ? plural(fila.quantos(), 'mensagem à espera de envio', 'mensagens à espera de envio') : 'Avaliar o app ou relatar um problema';
  function textoDoRegistro(dados) {
    const linhas = [`${C.nome} ${C.versao}`, `Tipo: ${TIPO_TXT[dados.tipo] || 'Avaliação'}`];
    if (dados.nota) linhas.push(`Nota: ${dados.nota} de 5 (${NOTAS[dados.nota - 1]})`);
    if (dados.categoria) linhas.push(`Categoria: ${(CATEGORIAS.find(c => c[0] === dados.categoria) || [, ''])[1]}`);
    if (dados.gravidade) linhas.push(`Gravidade: ${(GRAVIDADES.find(g => g[0] === dados.gravidade) || [, ''])[1]}`);
    if (dados.mensagem) linhas.push('', dados.mensagem);
    if (dados.contato) linhas.push('', `Contato: ${dados.contato}`);
    if (dados.tecnico) linhas.push('', `Aparelho: ${dados.tecnico.plataforma}, ${dados.tecnico.navegador}, tela ${dados.tecnico.tela}${dados.tecnico.instalado ? ', app instalado' : ''}`);
    return linhas.join('\n');
  }
  /* as duas opções do balão: os mesmos botões aparecem na guia "Avaliação e feedback" dos Ajustes */
  function escolhasHTML() {
    return `<div class="kf-fb-ops">
        <button type="button" class="kf-fb-op" data-kf="avaliar"><span class="kf-fb-op-ic">${IC.estrela}</span><span class="kf-fb-op-tx"><b>Avaliar o app</b><small>Dê uma nota de 1 a 5 e conte o que achou.</small></span>${IC.chev}</button>
        <button type="button" class="kf-fb-op" data-kf="problema"><span class="kf-fb-op-ic">${IC.alerta}</span><span class="kf-fb-op-tx"><b>Relatar um problema</b><small>Conte o que deu errado para a gente corrigir.</small></span>${IC.chev}</button>
      </div>
      <p class="kf-ajuda" data-kf-pendentes aria-live="polite"${fila.quantos() ? '' : ' hidden'}>${textoPendentes(fila.quantos())}</p>`;
  }
  function abrirEscolhaFeedback() {
    abrirDialogo({ titulo: 'Avaliação e feedback', classe: 'kf-curto', nome: 'feedback',
      corpo: `<p class="kf-texto">Sua mensagem vai direto para quem faz o ${esc(C.nome)}.</p>${escolhasHTML()}` });
  }
  const opcoesHTML = (nome, lista, marcado = '') => `<div class="kf-opcoes">${lista.map(([k, l]) => `<label class="kf-opcao"><input type="radio" name="${nome}" value="${k}"${k === marcado ? ' checked' : ''}><span>${esc(l)}</span></label>`).join('')}</div>`;
  /* Os dois formulários usam os mesmos componentes e a mesma ordem: classificação, texto, contato, informações técnicas.
     Muda só o objetivo: a avaliação pede a nota; o relato pede a descrição e, se a pessoa quiser, categoria e gravidade. */
  function abrirFeedback(opcoes = {}) {
    const modo = opcoes.tipo === 'problema' ? 'problema' : opcoes.tipo === 'avaliar' || opcoes.tipo === 'avaliacao' ? 'avaliar' : '';
    if (!modo) return abrirEscolhaFeedback();
    const problema = modo === 'problema';
    const titulo = problema ? 'Relatar um problema' : `Avaliar o ${C.nome}`;
    const classificacao = problema
      ? `<fieldset class="kf-campo"><legend class="kf-rotulo">Que tipo de problema?</legend>${opcoesHTML('kf-categoria', CATEGORIAS)}</fieldset>
         <fieldset class="kf-campo"><legend class="kf-rotulo">Quanto atrapalha?</legend>${opcoesHTML('kf-gravidade', GRAVIDADES)}</fieldset>`
      : `<fieldset class="kf-campo"><legend class="kf-rotulo">Sua nota para o app</legend>
          <div class="kf-estrelas">${NOTAS.map((n, i) => `<input type="radio" name="kf-nota" id="kf-n${i + 1}" value="${i + 1}" class="kf-so-leitor"><label for="kf-n${i + 1}" title="${n}"><span class="kf-so-leitor">${i + 1} de 5, ${n}</span>${IC.estrela}</label>`).join('')}</div>
          <span class="kf-ajuda" data-kf-nota-txt aria-live="polite">Toque numa estrela para dar sua nota.</span></fieldset>
         <fieldset class="kf-campo"><legend class="kf-rotulo">Seu comentário é…</legend>${opcoesHTML('kf-tipo', COMENTARIOS)}</fieldset>`;
    const corpo = `<form class="kf-form" id="kf-form" data-kf-modo="${modo}" novalidate>
      <p class="kf-texto">${problema ? `Conte o que deu errado no ${esc(C.nome)}. Quanto mais detalhes, mais rápido dá para corrigir.` : `Sua opinião ajuda a melhorar o ${esc(C.nome)}. Leva menos de um minuto.`}</p>
      ${classificacao}
      <div class="kf-campo">
        <label class="kf-rotulo" for="kf-msg">${problema ? 'O que aconteceu?' : 'Comentário'}</label>
        <textarea id="kf-msg" class="kf-entrada" rows="4" maxlength="${LIM.mensagem}" placeholder="${esc(DICAS[problema ? 'problema' : ''])}"${problema ? ' aria-required="true"' : ''}></textarea>
        <span class="kf-ajuda kf-contador" data-kf-cont aria-live="polite">0 de ${LIM.mensagem} caracteres</span>
      </div>
      <div class="kf-campo">
        <label class="kf-rotulo" for="kf-contato">Contato para resposta</label>
        <input id="kf-contato" class="kf-entrada" type="text" maxlength="${LIM.contato}" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="E-mail ou WhatsApp">
        <span class="kf-ajuda">Deixe um e-mail ou telefone para receber a resposta.</span>
      </div>
      <label class="kf-check"><input type="checkbox" id="kf-tec"${problema ? ' checked' : ''}><span>Enviar informações técnicas: versão do app, tipo de aparelho, navegador e tamanho da tela${problema ? ', e os últimos erros do app' : ''}. Ajudam a resolver problemas.</span></label>
      <details class="kf-det"><summary>O que é enviado e para onde</summary>
        <p class="kf-ajuda">${problema ? 'A categoria e a gravidade que você escolher, a descrição' : 'A nota, o tipo de comentário que você escolher, o comentário'}, o contato que você deixar, o app, a versão e a tela em que você está, com as informações técnicas se a opção acima estiver marcada. Tudo vai para o banco de dados do projeto no Firebase (Google), usado só para melhorar os apps e apagado depois de 2 anos. Não enviamos seus dados do app, como ${esc(C.exemploDados || 'os registros que você guarda nele')}.${((C.feedback || {}).appCheck || {}).siteKey ? ' O envio é protegido pelo reCAPTCHA do Google; valem a <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Política de Privacidade</a> e os <a href="https://policies.google.com/terms" target="_blank" rel="noopener">Termos de Serviço</a> do Google.' : ''}</p></details>
      <p class="kf-erro-form" data-kf-erro role="alert" hidden></p>
    </form>`;
    abrirDialogo({ titulo, corpo, classe: 'kf-feedback', nome: modo,
      pe: `<button type="button" class="kf-btn kf-sec" data-kf-voltar-fb>Voltar</button><button type="submit" form="kf-form" class="kf-btn kf-pri" data-kf-enviar>Enviar</button>`,
      aoMontar: d => {
        const form = $('#kf-form', d), msg = $('#kf-msg', d), cont = $('[data-kf-cont]', d), notaTxt = $('[data-kf-nota-txt]', d), erro = $('[data-kf-erro]', d);
        const valor = n => (($(`input[name="${n}"]:checked`, d) || {}).value) || '';
        const nota = () => +(valor('kf-nota') || 0);
        const pintar = () => {
          if (!problema) {
            const n = nota();
            $$('.kf-estrelas label', d).forEach((l, i) => l.classList.toggle('kf-on', i < n));
            notaTxt.textContent = n ? `${n} de 5: ${NOTAS[n - 1]}` : 'Toque numa estrela para dar sua nota.';
            msg.placeholder = DICAS[valor('kf-tipo')] || DICAS[''];
          }
          erro.hidden = true;
        };
        $('[data-kf-voltar-fb]', d).onclick = () => abrirEscolhaFeedback();
        d.addEventListener('change', e => { if (/^kf-(nota|tipo|categoria|gravidade)$/.test(e.target.name)) pintar(); });
        msg.addEventListener('input', () => { cont.textContent = `${msg.value.length} de ${LIM.mensagem} caracteres`; erro.hidden = true; });
        form.addEventListener('submit', async e => {
          e.preventDefault();
          const n = nota(), texto = msg.value.trim(), contato = $('#kf-contato', d).value.trim();
          const falta = problema ? (!texto ? 'Conte o que aconteceu.' : '') : (!n ? 'Toque numa estrela para dar sua nota.' : '');
          if (falta) { erro.textContent = falta; erro.hidden = false; if (problema) apontar(msg); else $('input[name="kf-nota"]', d).focus(); return; }
          const limite = envios.bloqueio();
          if (limite) { erro.textContent = limite; erro.hidden = false; return; }
          envios.marcar();
          const dados = { esquema: 1, app: C.app, versao: String(C.versao).slice(0, 20), nota: problema ? 0 : n, tipo: problema ? 'problema' : (valor('kf-tipo') || 'avaliacao'), mensagem: texto.slice(0, LIM.mensagem), enviadoEm: new Date().toISOString() };
          if (problema && valor('kf-categoria')) dados.categoria = valor('kf-categoria');
          if (problema && valor('kf-gravidade')) dados.gravidade = valor('kf-gravidade');
          if (contato) dados.contato = contato.slice(0, LIM.contato);
          let tela = ''; try { tela = String(C.tela() || ''); } catch {}
          if (tela) dados.tela = tela.slice(0, LIM.tela);
          if ($('#kf-tec', d).checked) dados.tecnico = infoTecnica();
          const reg = { id: novoId(), criado: Date.now(), dados };
          const bt = $('[data-kf-enviar]', d); bt.disabled = true; bt.textContent = 'Enviando…';
          const r = await enviarRegistro(reg);
          if (r !== 'ok') fila.adicionar(reg);
          resultadoFeedback(r, dados);
        });
        pintar();
      } });
  }
  function resultadoFeedback(r, dados) {
    const ok = r === 'ok';
    const corpo = ok
      ? `<div class="kf-fim"><span class="kf-fim-ic kf-ok">${IC.check}</span><p class="kf-texto"><b>Obrigado! Recebemos sua mensagem.</b></p><p class="kf-texto">${dados.contato ? 'Se precisar, respondemos no contato que você deixou.' : dados.tipo === 'problema' ? 'Ela vai ajudar a corrigir o problema.' : 'Ela vai ajudar a decidir as próximas melhorias.'}</p></div>`
      : `<div class="kf-fim"><span class="kf-fim-ic kf-alerta">${r === 'offline' ? IC.nuvem : IC.alerta}</span>
          <p class="kf-texto"><b>${r === 'offline' ? 'Você está sem internet.' : 'Não foi possível enviar agora.'}</b></p>
          <p class="kf-texto">A mensagem ficou guardada neste aparelho e o app envia sozinho ${r === 'offline' ? 'quando a conexão voltar' : 'numa próxima tentativa'}.${C.suporteEmail ? ' Se preferir, mande por e-mail.' : ' Se preferir, copie o texto e mande por outro meio.'}</p></div>`;
    const pe = ok ? '' // janela que só precisa ser fechada não tem "Fechar" no pé: o X fecha (Código, Art. 68, § 1º)
      : `<button type="button" class="kf-btn kf-sec" data-kf-copiar>${IC.copiar}Copiar mensagem</button>${C.suporteEmail ? `<a class="kf-btn kf-sec" href="mailto:${esc(C.suporteEmail)}?subject=${encodeURIComponent(C.nome + ' ' + C.versao)}&body=${encodeURIComponent(textoDoRegistro(dados))}">${IC.email}Enviar por e-mail</a>` : ''}<button type="button" class="kf-btn kf-pri" data-kf-fechar autofocus>Fechar</button>`;
    abrirDialogo({ titulo: ok ? 'Mensagem enviada' : 'Mensagem guardada', corpo, pe, classe: 'kf-curto', nome: 'feedback-resultado',
      aoMontar: d => { const c = $('[data-kf-copiar]', d); if (c) c.onclick = () => copiar(textoDoRegistro(dados), 'Mensagem copiada.'); } });
  }

  /* ================= Sobre o aplicativo e privacidade ================= */
  function irmaos() {
    // os apps ficam lado a lado no mesmo endereço: …github.io/conta-facil/, …/eletrica-facil/, …/estudo-facil/
    const partes = location.pathname.split('/');
    const i = partes.indexOf(C.app);
    if (i < 0) return [];
    const base = partes.slice(0, i).join('/') + '/';
    return FAMILIA.filter(f => f.app !== C.app && !f.fechado).map(f => ({ ...f, url: base + f.app + '/' }));
  }
  function itensPrivacidade() {
    const l = [...(C.privacidade || [])];
    l.push('Sincronização entre aparelhos: só quando você liga, os dados vão para um gist secreto da sua conta GitHub, criptografados neste aparelho (AES-256) com uma chave que sai do seu código de acesso. Só os seus aparelhos conseguem ler.');
    l.push('Avaliações e relatos de problema: só o que você escreve no formulário, com o app, a versão e, quando você deixa marcado, informações técnicas do aparelho, vai para o banco de dados do projeto no Firebase (Google) e é apagado depois de 2 anos. O contato só vai quando você o escreve.');
    if (((C.feedback || {}).appCheck || {}).siteKey) l.push('Proteção contra robôs: ao enviar uma avaliação, o app usa o reCAPTCHA do Google para provar que a mensagem saiu do app de verdade. Aplicam-se a Política de Privacidade e os Termos de Serviço do Google.');
    l.push('Sem anúncios, sem rastreamento de uso e sem venda de dados.');
    return l;
  }
  function sobreHTML() {
    const outros = irmaos();
    return `<div class="kf-sobre-cab"><img src="${esc(C.icone)}" alt="" width="56" height="56"><div><b>${esc(C.nome)}</b><span>Versão ${esc(C.versao)}</span></div></div>
      ${C.resumo ? `<p class="kf-texto">${esc(C.resumo)}</p>` : ''}
      <div class="kf-aviso kf-alerta">${IC.info}<p><b>Versão em testes.</b> O app ainda está em desenvolvimento, sem cobrança: telas e funções podem mudar. Guarde uma cópia dos dados importantes.</p></div>
      <h3 class="kf-sub">Termos e políticas</h3>
      <dl class="kf-dados"><div><dt>Termos de uso</dt><dd>Ainda não publicados: o app está em fase de testes.</dd></div>
        <div><dt>Privacidade</dt><dd>O resumo de como o app trata os seus dados está em <b>Privacidade e segurança</b>.</dd></div></dl>
      ${novidadesDaVersao() ? `<h3 class="kf-sub">Novidades desta versão</h3>${listaNovidades(novidadesDaVersao())}` : ''}
      ${apoioAtivo() ? `<h3 class="kf-sub">Apoie o criador</h3><div class="kf-apoio-sobre">${presenteMini()}<p class="kf-ajuda">O ${esc(C.nome)} é gratuito. Gostando do app? Mande um presente para o criador!</p></div><button type="button" class="kf-btn kf-sec" data-kf="apoio">Mandar um presente</button>` : ''}
      <h3 class="kf-sub">Como reconhecer o app oficial</h3>
      <dl class="kf-dados"><div><dt>Endereço oficial</dt><dd>${esc(ENDERECO_OFICIAL + (C.app || '') + '/')}</dd></div>
        ${apoioAtivo() ? `<div><dt>Chave Pix do apoio</dt><dd>termina em ${esc(String(C.apoio.chave).slice(-4))}</dd></div>` : ''}</dl>
      <p class="kf-ajuda">O app é gratuito e nunca cobra para funcionar. Desconfie de cópias em outro endereço${apoioAtivo() ? ' ou com outra chave Pix' : ''}.</p>
      ${outros.length ? `<h3 class="kf-sub">Outros apps da família</h3><ul class="kf-apps">${outros.map(f => `<li><a href="${esc(f.url)}" target="_blank" rel="noopener"><b>${esc(f.nome)}</b><span>${esc(f.resumo)}</span>${IC.externo}</a></li>`).join('')}</ul>` : ''}
      <p class="kf-rodape">${esc(C.nome)} ${esc(C.versao)} · Kit Fácil ${VERSAO}</p>`;
  }
  function abrirSobre() {
    abrirDialogo({ titulo: 'Sobre o aplicativo', nome: 'sobre',
      corpo: `${sobreHTML()}<h3 class="kf-sub">Seus dados e sua privacidade</h3><ul class="kf-lista">${itensPrivacidade().map(t => `<li>${esc(t)}</li>`).join('')}</ul>` });
  }

  /* ================= tema: automático, claro ou escuro (vale só neste aparelho) =================
     Kit 2.8: o app escolhe o tema de fábrica (padrao), usado enquanto a pessoa não escolher outro em Aparência. */
  const TEMAS = [['auto', 'Automático'], ['claro', 'Claro'], ['escuro', 'Escuro']];
  const tema = {
    chave: '', cores: { claro: '#FFFFFF', escuro: '#000000' }, valor: 'auto', padrao: 'auto', ouvindo: false,
    iniciar({ chave, cores, padrao }) {
      this.chave = chave; if (cores) this.cores = cores;
      this.padrao = ['auto', 'claro', 'escuro'].includes(padrao) ? padrao : 'auto';
      const p = ler(chave, {}) || {};
      this.valor = ['auto', 'claro', 'escuro'].includes(p.tema) ? p.tema : this.padrao;
      this.aplicar();
      if (!this.ouvindo) {
        this.ouvindo = true;
        try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (this.valor === 'auto') this.aplicar(); }); } catch {}
      }
    },
    escuro() { return this.valor === 'escuro' || (this.valor === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); },
    aplicar() {
      const r = document.documentElement;
      if (this.valor === 'claro') r.setAttribute('data-theme', 'light'); else if (this.valor === 'escuro') r.setAttribute('data-theme', 'dark'); else r.removeAttribute('data-theme');
      $$('meta[name="theme-color"]').forEach(m => m.remove());
      const m = document.createElement('meta'); m.name = 'theme-color'; m.content = this.escuro() ? this.cores.escuro : this.cores.claro; document.head.appendChild(m);
    },
    definir(v) {
      if (!['auto', 'claro', 'escuro'].includes(v)) return;
      this.valor = v;
      const p = ler(this.chave, {}) || {}; p.tema = v; gravar(this.chave, p);
      this.aplicar();
      $$('[data-kf="tema"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
      resumoAjustes('aparencia', this.nome());
    },
    nome() { return { auto: 'Automático, segue o aparelho', claro: 'Claro', escuro: 'Escuro' }[this.valor]; },
    seletorHTML() {
      return `<div class="kf-seg" role="group" aria-label="Tema">${TEMAS.map(([k, l]) => `<button type="button" data-kf="tema" data-v="${k}" aria-pressed="${this.valor === k}">${l}</button>`).join('')}</div>
        <p class="kf-ajuda">${this.padrao === 'auto' ? '' : `O ${esc(C.nome || 'app')} abre no tema ${this.padrao === 'escuro' ? 'escuro' : 'claro'}. `}No automático, o app segue o tema do aparelho. Vale só para este aparelho.</p>`;
    },
  };

  /* ================= instalar na tela de início ================= */
  let pedidoInstalar = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedidoInstalar = e; $$('[data-kf-instalar-bloco]').forEach(el => { el.outerHTML = instalarHTML(); }); });
  function instalarHTML() {
    if (instalado()) return '';
    return `<div data-kf-instalar-bloco class="kf-pilha">${pedidoInstalar ? `<p class="kf-ajuda">Abre como aplicativo, em tela cheia, e funciona sem internet.</p><button type="button" class="kf-btn kf-pri" data-kf="instalar">${IC.celular}Instalar o ${esc(C.nome)}</button>`
      : ehIOS() ? `<p class="kf-ajuda">No iPhone, abra este endereço no Safari, toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>.</p>`
      : `<p class="kf-ajuda">Abre como aplicativo e funciona sem internet. No Android, use <b>Instalar app</b> no menu do Chrome. No computador, use o ícone de instalar na barra de endereço.</p>`}</div>`;
  }
  async function instalar() {
    const e = pedidoInstalar; if (!e) return;
    pedidoInstalar = null;
    try { e.prompt(); await e.userChoice; } catch {}
    $$('[data-kf-instalar-bloco]').forEach(el => { el.outerHTML = instalarHTML(); });
  }

  /* ================= cópia de segurança, armazenamento e padrões de fábrica ================= */
  /* formato padrão: { formato: 'copia-facil', app, esquema, versaoApp, em, dados } */
  function copiaEnvelope(dados, esquema = 1) {
    return { formato: 'copia-facil', app: C.app, esquema, versaoApp: C.versao, em: new Date().toISOString(), dados };
  }
  function baixar(nome, blob) {
    try {
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      return true;
    } catch { avisar('Não foi possível baixar o arquivo neste navegador.'); return false; }
  }
  function baixarCopia(dados, esquema) {
    const d = new Date(), dia = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const ok = baixar(`${C.app}-copia-${dia}.json`, new Blob([JSON.stringify(copiaEnvelope(dados, esquema), null, 1)], { type: 'application/json' }));
    if (ok) avisar('Cópia baixada.');
    return ok;
  }
  /* lê um arquivo de cópia: devolve o envelope padrão, { antigo: json } para formatos antigos, ou null */
  async function lerCopia(arquivo, { antigos = false } = {}) {
    let j; try { j = JSON.parse(await arquivo.text()); } catch { return null; }
    if (j && j.formato === 'copia-facil' && j.app === C.app && j.dados) return j;
    return antigos && j && typeof j === 'object' ? { antigo: j } : null;
  }
  const prefixosApp = () => [C.prefixo, `kitfacil.${C.app}.`];
  const prefixosFamilia = () => [...FAMILIA.map(f => f.prefixo), 'kitfacil.', C.prefixo];
  function bytesDe(prefixos) {
    let n = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (prefixos.some(p => k.startsWith(p))) n += (k.length + (localStorage.getItem(k) || '').length) * 2;
      }
    } catch {}
    return n;
  }
  const tamanho = n => n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1).replace('.', ',')} MB`;
  function armazenamentoHTML() {
    const meu = bytesDe(prefixosApp()), todos = bytesDe(prefixosFamilia());
    return `<p class="kf-ajuda">O ${esc(C.nome)} ocupa <b>${tamanho(meu)}</b> neste navegador. Os apps do projeto dividem o mesmo espaço, de cerca de 5 MB, e juntos usam ${tamanho(todos)}.</p>`;
  }
  let apagando = false;
  function apagarDadosDoAparelho() {
    const S = syncAtual, nuvem = S && S.ligada();
    /* Restaurar os padrões de fábrica (lei 6, Kit 2.9): o app volta como novo neste aparelho, sem dados nem ajustes. */
    confirmar({ titulo: 'Restaurar os padrões de fábrica?', ok: 'Restaurar de fábrica', perigo: true,
      texto: `O ${C.nome} volta como novo neste aparelho: sai tudo o que ele guardou${C.exemploDados ? ` (${C.exemploDados})` : ''}, além do tema, das preferências e dos ajustes. ${nuvem ? 'A cópia na nuvem e os outros aparelhos continuam como estão. Para trazer os dados de volta, conecte a sincronização de novo.' : 'Sem a sincronização ligada, isso não tem volta: para guardar os dados, baixe antes uma cópia de segurança.'}`,
      aoConfirmar: () => {
        apagando = true;
        if (S) S._parar();
        const pre = prefixosApp(), chaves = [];
        try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (pre.some(p => k.startsWith(p))) chaves.push(k); } } catch {}
        chaves.forEach(k => { try { localStorage.removeItem(k); } catch {} });
        try { sessionStorage.clear(); } catch {}
        location.replace(location.pathname + location.search);
      } });
  }

  /* ================= área superior direita: Ajustes, nuvem e balão ================= */
  /* Estado da nuvem, igual em todos os apps: nunca mostra "sincronizado" com alterações pendentes ou com falha. */
  const ESTADOS = {
    sincronizado: { rotulo: 'Sincronizado', selo: '<path d="M3.2 6.3 5.2 8.3 8.9 4.3"/>' },
    sincronizando: { rotulo: 'Sincronizando', selo: '<path d="M9 6a3 3 0 1 1-.9-2.1"/><path d="M8.6 1.6v2.6H6"/>' },
    pendente: { rotulo: 'Alterações a enviar', selo: '<path d="M6 9.2V3.4M3.7 5.6 6 3.3l2.3 2.3"/>' },
    erro: { rotulo: 'Erro na sincronização', selo: '<path d="M6 2.8v4"/><path d="M6 9.1v.2"/>' },
    offline: { rotulo: 'Sem internet', selo: '' },
    desligada: { rotulo: 'Sincronização desligada', selo: '<path d="M3.3 6h5.4"/>' },
  };
  function estadoNuvem() {
    const S = syncAtual;
    if (!S || !S.ligada()) return 'desligada';
    const s = S.situacao();
    if (s === 'busy') return 'sincronizando';
    if (s === 'offline' || navigator.onLine === false) return 'offline';
    if (s === 'error') return 'erro';
    if (S.estado.sujo || !S.estado.lastSync) return 'pendente';
    return 'sincronizado';
  }
  function detalheNuvem(e = estadoNuvem()) {
    const S = syncAtual;
    return {
      sincronizado: `Tudo sincronizado ${S && S.estado.lastSync ? haQuanto(S.estado.lastSync) : ''}. Os seus aparelhos têm os mesmos dados.`,
      sincronizando: 'Enviando e recebendo as alterações dos seus aparelhos.',
      pendente: 'Há alterações deste aparelho esperando para ir para a nuvem. Elas sobem em instantes.',
      erro: S ? S.textoErro() : 'Não foi possível sincronizar.',
      offline: 'Sem conexão com a internet. As alterações ficam guardadas neste aparelho e sobem quando a conexão voltar.',
      desligada: `Os dados ficam só neste aparelho. Ligue a sincronização para usar o ${C.nome} no celular, no tablet e no computador.`,
    }[e];
  }
  function iconeNuvem(e) {
    const sel = ESTADOS[e].selo;
    return `<svg class="kf-i" viewBox="0 0 24 24" aria-hidden="true">${P.nuvem}${e === 'offline' ? '<path d="M3.5 3.5l17 17"/>' : ''}</svg>${sel ? `<span class="kf-selo" aria-hidden="true"><svg viewBox="0 0 12 12">${sel}</svg></span>` : ''}`;
  }
  function botaoNuvem() {
    const e = estadoNuvem(), r = ESTADOS[e].rotulo;
    return `<button type="button" class="kf-topo-btn kf-nuvem" data-kf="nuvem" data-kf-nuvem data-estado="${e}" aria-label="${esc(`Sincronização: ${r}. Ver detalhes`)}" title="${esc(`Sincronização: ${r}`)}">${iconeNuvem(e)}</button>`;
  }
  /* Área superior, igual em todos os apps: nuvem · presente · balão.
     o = { principal: true } nas telas principais (mostra o presente); { principal: false } nas telas internas (só nuvem e balão).
     Sem a opção, vale como tela principal. Ajustes fica na navegação (KitFacil.nav.ajustes). */
  function topoHTML(o = {}) {
    const principal = o.principal !== false;
    return `<div class="kf-topo" data-kf-topo><span class="kf-topo-par">${botaoNuvem()}${principal && apoioAtivo() ? botaoApoio() : ''}<button type="button" class="kf-topo-btn${fila.quantos() ? ' kf-com-pendente' : ''}" data-kf="feedback" aria-label="Avaliação e feedback" title="Avaliação e feedback">${IC.balao}<span class="kf-ponto" aria-hidden="true"></span></button></span></div>`;
  }
  function atualizarTopo() {
    const e = estadoNuvem(), r = ESTADOS[e].rotulo, det = detalheNuvem(e);
    $$('[data-kf-nuvem]').forEach(b => {
      if (b.dataset.estado !== e) { b.dataset.estado = e; b.innerHTML = iconeNuvem(e); }
      b.setAttribute('aria-label', `Sincronização: ${r}. Ver detalhes`); b.title = `Sincronização: ${r}`;
    });
    $$('[data-kf-sync-status]').forEach(el => { el.textContent = det; el.classList.toggle('kf-ruim', e === 'erro'); });
    const ult = syncAtual && syncAtual.estado.lastSync ? maiuscula(haQuanto(syncAtual.estado.lastSync)) : 'Nunca';
    $$('[data-kf-ultima]').forEach(el => { el.textContent = ult; });
    $$('[data-kf-estado-nuvem]').forEach(el => { if (el.dataset.estado !== e || el.dataset.det !== det) el.outerHTML = estadoNuvemHTML(); });
    const em = !!(C.emAjustes && C.emAjustes());
    $$('[data-kf="ajustes"]').forEach(b => { b.setAttribute('aria-current', em ? 'page' : 'false'); if (b.getAttribute('role') === 'tab') b.setAttribute('aria-selected', String(em)); });
    $$('[data-kf="feedback"]').forEach(b => b.classList.toggle('kf-com-pendente', !!fila.quantos()));
    resumoAjustes('sincronizacao', resumoSincronizacao());
    resumoAjustes('conta', resumoConta());
    if (atual && atual.nome === 'nuvem' && document.contains(atual.dlg)) pintarDialogoNuvem(atual.dlg);
  }
  function estadoNuvemHTML() {
    const e = estadoNuvem(), det = detalheNuvem(e);
    return `<div class="kf-estado" data-kf-estado-nuvem data-estado="${e}" data-det="${esc(det)}" role="status"><span class="kf-nuvem kf-estado-ic" data-estado="${e}">${iconeNuvem(e)}</span><div><b>${ESTADOS[e].rotulo}</b><p>${esc(det)}</p></div></div>`;
  }
  function pintarDialogoNuvem(d) {
    const S = syncAtual, e = estadoNuvem(), est = S ? S.estado : {};
    const linhas = [
      ['Conta', S && S.ligada() ? `GitHub @${est.login}` : 'Não conectada'],
      ['Última sincronização', est.lastSync ? maiuscula(haQuanto(est.lastSync)) : 'Nunca'],
      ['Este aparelho', !S || !S.ligada() ? 'Os dados ficam só aqui' : est.sujo || !est.lastSync ? 'Tem alterações esperando envio' : 'Nada pendente'],
    ];
    $('.kf-dlg-corpo', d).innerHTML = `${estadoNuvemHTML()}<dl class="kf-dados">${linhas.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
    const principal = e === 'desligada' ? `<button type="button" class="kf-btn kf-pri" data-kf="sync-ativar">Ativar sincronização</button>`
      : est.err === 'auth' ? `<button type="button" class="kf-btn kf-pri" data-kf="sync-ativar">Colar chave nova</button>`
      : e === 'sincronizando' ? `<button type="button" class="kf-btn kf-pri" data-kf-fechar>Fechar</button>`
      : `<button type="button" class="kf-btn kf-pri" data-kf="sync-agora">${e === 'erro' || e === 'offline' ? 'Tentar de novo' : 'Sincronizar agora'}</button>`;
    const pe = $('.kf-dlg-pe', d), foco = pe.contains(document.activeElement);
    pe.innerHTML = `<button type="button" class="kf-btn kf-sec" data-kf="ajustes-sincronizacao">Ver nos Ajustes</button>${principal}`;
    if (foco) { const b = $('.kf-btn.kf-pri', pe); if (b) b.focus({ preventScroll: true }); }
  }
  function abrirDialogoNuvem() {
    abrirDialogo({ titulo: 'Sincronização', classe: 'kf-curto', nome: 'nuvem', corpo: '', pe: '<span></span>', aoMontar: d => pintarDialogoNuvem(d) });
  }
  function irAjustes(secao) {
    if (typeof C.abrirAjustes === 'function') C.abrirAjustes(secao);
    if (secao) requestAnimationFrame(() => abrirSecao(secao));
  }

  /* ================= navegação: item Ajustes ================= */
  /* Ajustes fica na navegação: último item da barra de baixo (celular e tablet) e do trilho lateral (computador).
     tipo 'nav' ou 'trilho'; o = { role: 'tab' } quando a navegação do app é uma lista de abas (tablist). */
  function navAjustesHTML(tipo = 'nav', o = {}) {
    const em = !!(C.emAjustes && C.emAjustes());
    const role = o.role ? ` role="${esc(o.role)}"${o.role === 'tab' ? ` aria-selected="${em}"` : ''}` : '';
    const id = o.id ? ` id="${esc(o.id)}"` : '';
    return tipo === 'trilho'
      ? `<button type="button" class="kf-trilho-it kf-trilho-ajustes" data-kf="ajustes"${id}${role} aria-current="${em ? 'page' : 'false'}">${IC.ajustes}<span>Ajustes</span></button>`
      : `<button type="button" class="kf-nav-it" data-kf="ajustes"${id}${role} aria-current="${em ? 'page' : 'false'}"><span class="kf-nav-ic">${IC.ajustes}</span><span class="kf-nav-l">Ajustes</span></button>`;
  }

  /* ================= componentes de tela: cabeçalho, botão de criar e estado vazio ================= */
  /* Iguais em todos os apps (lei 6). Devolvem HTML; o app põe onde quiser e liga os cliques como sempre (pelos atributos).
     cabecalho({ titulo, sub, acoes, criar }): título grande de tela principal (a tela inicial não tem); sub é HTML.
     criar({ rotulo, attrs }): botão de criar. No celular e no tablet flutua acima da barra de baixo (o Kit reserva
       espaço no pé da página para ele não cobrir a lista); no computador fica no cabeçalho, ao lado do título.
     vazio({ titulo, texto, acao }): estado vazio com explicação curta e, se houver, um botão de ação (HTML). */
  function criarHTML({ rotulo, attrs = '' } = {}) {
    return `<button type="button" class="kf-btn kf-pri kf-criar" ${attrs}>${svg('<path d="M12 5v14M5 12h14"/>')}<span>${esc(rotulo)}</span></button>`;
  }
  function cabecalhoHTML({ titulo, sub = '', acoes = '', criar = null, classe = '' } = {}) {
    const lado = `${acoes || ''}${criar ? criarHTML(criar) : ''}`;
    return `<header class="kf-cab ${esc(classe)}"><div class="kf-cab-tx"><h1 class="kf-titulo">${esc(titulo)}</h1>${sub ? `<p class="kf-cab-sub">${sub}</p>` : ''}</div>${lado ? `<div class="kf-cab-acoes">${lado}</div>` : ''}</header>`;
  }
  /* Kit 2.10 · guias (partes de uma mesma tela) e faixa de aviso.
     abas({ itens: [[id, nome, n?]], atual, rotulo, dado = 'aba' }): botões role="tab" com data-<dado>="<id>"; o app
       liga o clique pelo atributo. As setas do teclado andam entre as guias. n aparece como "Nome · n".
     faixa({ tipo: 'dica'|'info'|'alerta'|'erro'|'ok', html, acao }): aviso dentro da tela; acao é um botão (HTML) e sai
       sempre contornado (kf-btn kf-sec). */
  const contagem = n => n == null || n === '' ? '' : ` <span class="kf-n">· ${esc(String(n))}</span>`;
  function abasHTML({ itens = [], atual, rotulo = '', dado = 'aba', classe = '' } = {}) {
    return `<div class="kf-abas ${esc(classe)}" role="tablist"${rotulo ? ` aria-label="${esc(rotulo)}"` : ''}>${itens.map(([id, nome, n]) =>
      `<button type="button" role="tab" data-${esc(dado)}="${esc(id)}" aria-selected="${String(id) === String(atual)}" tabindex="${String(id) === String(atual) ? 0 : -1}">${esc(nome)}${contagem(n)}</button>`).join('')}</div>`;
  }
  function faixaHTML({ tipo = 'info', html = '', acao = '', classe = '' } = {}) {
    return `<div class="kf-faixa kf-${esc(tipo)} ${esc(classe)}"><p>${html}</p>${acao ? `<div class="kf-faixa-acao">${acao}</div>` : ''}</div>`;
  }
  document.addEventListener('keydown', e => {
    const t = e.target; if (!t || !t.closest || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const lista = t.closest('.kf-abas'); if (!lista || t.getAttribute('role') !== 'tab') return;
    const abas = [...lista.querySelectorAll(':scope > [role="tab"]')], i = abas.indexOf(t);
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? abas.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + abas.length) % abas.length;
    e.preventDefault(); abas[j].focus(); abas[j].click();
  });
  /* 0.9.5: a barra de guias que rola esmaece a borda por onde continua (classes kf-rola-esq e kf-rola-dir), e a guia
     escolhida entra na área visível; vale para toda .kf-abas que entra na página, sem o app chamar nada */
  function abasBordas(el) {
    const max = el.scrollWidth - el.clientWidth;
    el.classList.toggle('kf-rola-esq', max > 1 && el.scrollLeft > 1);
    el.classList.toggle('kf-rola-dir', max > 1 && el.scrollLeft < max - 1);
  }
  function abasLigar(raiz) {
    $$('.kf-abas', raiz || document).forEach(el => {
      if (!el._kfBordas) { el._kfBordas = true; el.addEventListener('scroll', () => abasBordas(el), { passive: true });
        const sel = el.querySelector('[aria-selected="true"]');
        if (sel && el.scrollWidth > el.clientWidth) { const d = sel.offsetLeft + sel.offsetWidth - el.clientWidth + 36; if (d > 0) el.scrollLeft = d; } }
      abasBordas(el);
    });
  }
  const vigiarAbas = () => {
    abasLigar(document);
    new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && (n.classList.contains('kf-abas') || (n.querySelector && n.querySelector('.kf-abas')))))) abasLigar(document); })
      .observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', () => abasLigar(document), { passive: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vigiarAbas); else vigiarAbas();
  function vazioHTML({ titulo, texto = '', acao = '', icone = '' } = {}) {
    return `<div class="kf-vazio" role="status">${icone ? `<span class="kf-vazio-ic">${icone}</span>` : ''}<b>${esc(titulo)}</b>${texto ? `<p>${texto}</p>` : ''}${acao ? `<div class="kf-vazio-acao">${acao}</div>` : ''}</div>`;
  }

  /* ================= barra de baixo: no máximo 5 posições, com "Mais" ================= */
  /* Regra do Kit (lei 6): a barra de baixo nunca encolhe os nomes. Com até 5 itens, mostra todos. Com mais, mostra as
     4 seções principais e um 5º item, "Mais", que abre a lista do resto, com Ajustes por último.
     O app só marca as seções secundárias com o atributo data-kf-mais; Ajustes vai para o "Mais" sozinho.
     Os itens escondidos continuam no lugar (com a classe kf-nav-oculto): tocar no "Mais" e escolher um deles
     dispara o clique do próprio item, então a navegação do app não muda. No computador o trilho mostra tudo. */
  const NAV_MAX = 5;
  const itensNav = nav => [...nav.children].filter(el => el.classList.contains('kf-nav-it') && !el.hasAttribute('data-kf-nav-mais'));
  const ativoNav = el => el.getAttribute('aria-current') === 'page' || el.getAttribute('aria-selected') === 'true';
  const rotuloNav = el => ((el.querySelector('.kf-nav-l') || el).textContent || '').trim();
  function ocultosNav(nav) {
    const itens = itensNav(nav);
    if (itens.length <= NAV_MAX) return [];
    const ajustes = itens.filter(el => el.dataset.kf === 'ajustes');
    const marcados = itens.filter(el => el.hasAttribute('data-kf-mais') && !ajustes.includes(el));
    const principais = itens.filter(el => !marcados.includes(el) && !ajustes.includes(el)).slice(0, NAV_MAX - 1);
    return [...itens.filter(el => !principais.includes(el) && !ajustes.includes(el)), ...ajustes];
  }
  const mudar = (el, attr, v) => { if (el.getAttribute(attr) !== v) el.setAttribute(attr, v); };
  function organizarNav(nav) {
    const ocultos = ocultosNav(nav);
    itensNav(nav).forEach(el => el.classList.toggle('kf-nav-oculto', ocultos.includes(el)));
    let mais = nav.querySelector(':scope > [data-kf-nav-mais]');
    if (!ocultos.length) { if (mais) mais.remove(); return; }
    if (!mais) {
      mais = document.createElement('button');
      mais.type = 'button'; mais.className = 'kf-nav-it'; mais.setAttribute('data-kf-nav-mais', ''); mais.setAttribute('aria-haspopup', 'dialog');
      mais.innerHTML = `<span class="kf-nav-ic">${svg(P.mais)}</span><span class="kf-nav-l">Mais</span>`;
      if (nav.getAttribute('role') === 'tablist') mais.setAttribute('role', 'tab');
    }
    if (nav.lastElementChild !== mais) nav.appendChild(mais);
    const ativo = ocultos.find(ativoNav);
    mudar(mais, 'aria-current', ativo ? 'page' : 'false');
    if (mais.getAttribute('role') === 'tab') mudar(mais, 'aria-selected', String(!!ativo));
    mudar(mais, 'aria-label', ativo ? `Mais seções. Você está em ${rotuloNav(ativo)}` : 'Mais seções');
  }
  function abrirMaisNav(nav) {
    const ocultos = ocultosNav(nav);
    abrirDialogo({ titulo: 'Mais', classe: 'kf-curto kf-mais', nome: 'mais',
      corpo: `<ul class="kf-mais-lista">${ocultos.map((el, i) => `<li><button type="button" class="kf-aj-item" data-kf-mais-i="${i}"${ativoNav(el) ? ' aria-current="true"' : ''}${el.getAttribute('aria-disabled') === 'true' ? ' aria-disabled="true"' : ''}>
          <span class="kf-aj-ic">${(el.querySelector('.kf-nav-ic') || {}).innerHTML || ''}</span><span class="kf-aj-tx"><b>${esc(rotuloNav(el))}</b></span>${IC.chev}</button></li>`).join('')}</ul>`,
      aoMontar: d => d.addEventListener('click', e => {
        const b = e.target.closest('[data-kf-mais-i]'); if (!b) return;
        const alvo = ocultos[+b.dataset.kfMaisI];
        fecharDialogo(true);
        if (alvo && document.contains(alvo)) alvo.click();
      }) });
  }
  /* liga o "Mais" em todas as barras de baixo da página, inclusive as que o app redesenha depois */
  function vigiarNav() {
    const ligar = nav => {
      if (nav._kfNav) return; nav._kfNav = true;
      const obs = new MutationObserver(() => { obs.disconnect(); try { organizarNav(nav); } finally { obs.observe(nav, opc); } });
      const opc = { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-current', 'aria-selected', 'data-kf-mais'] };
      organizarNav(nav); obs.observe(nav, opc);
      nav.addEventListener('click', e => { if (e.target.closest('[data-kf-nav-mais]')) { e.preventDefault(); abrirMaisNav(nav); } });
    };
    $$('.kf-nav-in').forEach(ligar);
    new MutationObserver(() => $$('.kf-nav-in').forEach(ligar)).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vigiarNav); else vigiarNav();

  /* ================= apoio ao criador: "Mande um presente para o criador!" (Código, Art. 13) ================= */
  const apoioAtivo = () => !!(C.apoio && String(C.apoio.chave || '').trim());
  // Kit 0.7.0: na barra, o presente é um ícone de traço, da cor da nuvem e do balão (Código, Arts. 13, § 1º, e 58, II)
  const botaoApoio = () => `<button type="button" class="kf-topo-btn kf-apoio-btn" data-kf="apoio" data-kf-presente aria-label="Mande um presente para o criador" title="Mande um presente para o criador">${IC.presente}</button>`;
  /* código Pix copia e cola (BR Code, padrão EMV do Banco Central), sem valor: quem paga escolhe quanto */
  const semAcento = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 .\-]/g, '').trim();
  const campo = (id, v) => id + String(v.length).padStart(2, '0') + v;
  function crc16(t) {
    let c = 0xFFFF;
    for (let i = 0; i < t.length; i++) { c ^= t.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; }
    return c.toString(16).toUpperCase().padStart(4, '0');
  }
  /* valor (Kit 0.7.0): em centavos, para o Pix de cobrança; sem valor, quem paga escolhe quanto (o do apoio) */
  function codigoPix({ chave, nome, cidade, valor = 0, txid = '***' } = C.apoio) {
    const conta = campo('00', 'br.gov.bcb.pix') + campo('01', String(chave).trim());
    const corpo = campo('00', '01') + campo('26', conta) + campo('52', '0000') + campo('53', '986') + (valor > 0 ? campo('54', (valor / 100).toFixed(2)) : '') + campo('58', 'BR')
      + campo('59', (semAcento(nome).toUpperCase() || 'CRIADOR').slice(0, 25)) + campo('60', (semAcento(cidade).toUpperCase() || 'BRASIL').slice(0, 15))
      + campo('62', campo('05', txid)) + '6304';
    return corpo + crc16(corpo);
  }
  let qrPromessa = null;
  function carregarQR() {
    if (global.qrcode) return Promise.resolve(global.qrcode);
    if (!qrPromessa) qrPromessa = new Promise((ok, falhou) => {
      const s = document.createElement('script'); s.src = QR_LIB; s.async = true; s.crossOrigin = 'anonymous'; s.integrity = QR_SRI;
      s.onload = () => global.qrcode ? ok(global.qrcode) : falhou(new Error('qr')); s.onerror = () => { qrPromessa = null; falhou(new Error('qr')); };
      document.head.appendChild(s);
    });
    return qrPromessa;
  }
  /* janela do apoio (Código, Art. 13, § 2º): o presente em 3D que gira com o dedo, o convite, o QR code e um só botão */
  function abrirApoio() {
    if (!apoioAtivo()) return;
    const codigo = codigoPix();
    abrirDialogo({ titulo: 'Mande um presente para o criador!', classe: 'kf-curto kf-apoio', nome: 'apoio',
      corpo: `<div class="kf-ap">${presente3dHTML()}<p class="kf-ap-dica" aria-hidden="true">Deslize o dedo para girar</p>
        <p class="kf-texto">Gostando do ${esc(C.nome)}? O app é gratuito e feito por uma pessoa só. Se ele ajuda você, mande um presente pelo Pix. Qualquer valor ajuda.</p>
        <div class="kf-qr" data-kf-qr role="img" aria-label="QR code do Pix do criador"><span class="kf-carregando">Preparando o QR code…</span></div>
        <p class="kf-ajuda">Abra o app do seu banco, escolha <b>Pix</b> e leia o QR code, ou copie o código e cole em <b>Pix copia e cola</b>. O presente não muda nada no app: o ${esc(C.nome)} continua igual para todos, com presente ou sem.</p></div>`,
      pe: `<button type="button" class="kf-btn kf-pri" data-kf-pix-codigo autofocus>${IC.copiar}Copiar código Pix</button>`,
      aoMontar: d => {
        $('[data-kf-pix-codigo]', d).onclick = () => copiar(codigo, 'Código Pix copiado. Cole no app do seu banco.');
        qrNaCaixa($('[data-kf-qr]', d), codigo, { semInternet: 'Sem internet para mostrar o QR code agora. Use o botão Copiar código Pix.' });
        // o presente em 3D vem de comum/kit-jogo.js; sem ele (sem internet na primeira visita), fica o desenho parado
        jogo.carregar().then(J => { const o = $('.kf-o3d', d); if (o && o.isConnected) J.girar(o); }).catch(() => {});
      } });
  }

  /* ================= novidades da versão e boas-vindas no primeiro uso ================= */
  /* novidades: [{ versao: '1.3.0', itens: ['…', '…'] }] em KitFacil.iniciar. A janela aparece uma vez, na primeira
     abertura depois de atualizar; em Sobre o aplicativo a lista fica sempre à mão.
     boasVindas: { novo: () => true se a pessoa nunca usou o app, passos: [[titulo, texto], …], exemplo: () => {…},
     rotuloExemplo: 'Ver exemplo' }: aparece uma vez, só para quem nunca usou o app (quando o app não tem apresentação).
     Kit 2.13 (Código do Projeto Fácil): nenhum app tem tela própria de primeiro uso; quem chega vê a janela do Kit. */
  const chaveVisto = () => `kitfacil.${C.app}.visto`;
  const novidadesDaVersao = () => { const n = (C.novidades || []).find(x => x && x.versao === C.versao); return n && Array.isArray(n.itens) && n.itens.length ? n : null; };
  const listaNovidades = n => `<ul class="kf-lista kf-novidades">${n.itens.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  function abrirNovidades() {
    const n = novidadesDaVersao(); if (!n) return false;
    abrirDialogo({ titulo: `Novidades do ${C.nome}`, classe: 'kf-curto', nome: 'novidades',
      corpo: `<p class="kf-texto">O app foi atualizado para a versão ${esc(C.versao)}. O que mudou:</p>${listaNovidades(n)}`,
      pe: `<button type="button" class="kf-btn kf-pri" data-kf-fechar autofocus>Entendi</button>` });
    return true;
  }
  function abrirBoasVindas() {
    const b = C.boasVindas; if (!b) return false;
    const passos = (b.passos || []).filter(x => x && x[0]);
    if (!passos.length) return false;
    abrirDialogo({ titulo: `Boas-vindas ao ${C.nome}`, classe: 'kf-curto kf-boas-vindas', nome: 'boas-vindas',
      corpo: `${C.resumo ? `<p class="kf-texto">${esc(C.resumo)}</p>` : ''}${passos.length ? `<ol class="kf-passos">${passos.map(([t, d]) => `<li><b>${esc(t)}</b>${d ? `<span>${esc(d)}</span>` : ''}</li>`).join('')}</ol>` : ''}
        <p class="kf-ajuda">Os dados ficam neste aparelho. Para usar no celular, no tablet e no computador, ligue a sincronização no ícone da nuvem.</p>`,
      pe: `${b.exemplo ? `<button type="button" class="kf-btn kf-sec" data-kf-exemplo>${esc(b.rotuloExemplo || 'Ver exemplo')}</button>` : ''}<button type="button" class="kf-btn kf-pri" data-kf-fechar autofocus>Começar</button>`,
      aoMontar: d => { const e = $('[data-kf-exemplo]', d); if (e) e.onclick = () => { fecharDialogo(true); try { b.exemplo(); } catch (x) { console.warn(x); } }; } });
    return true;
  }
  let novoAoAbrir = null;
  function primeiraAbertura(tentativa = 0) {
    if (!C.app) return;
    // nos testes automáticos (navegador controlado) as janelas automáticas só abrem quando o teste pede
    if (navigator.webdriver && !global.KF_TESTE_ABERTURA) return;
    // Kit 2.11.1: "pessoa nova" é decidido ao abrir, antes da tela de primeiro uso do app cadastrar algo;
    // assim quem acabou de começar não recebe Novidades logo depois do cadastro
    if (novoAoAbrir === null) { try { novoAoAbrir = !!(C.boasVindas && C.boasVindas.novo && C.boasVindas.novo()); } catch { novoAoAbrir = false; } }
    // espera o app terminar de abrir as janelas dele (link de conexão, guia, primeiro uso próprio)
    if ((dialogoAberto() || (C.ocupado && C.ocupado())) && tentativa < 20) { setTimeout(() => primeiraAbertura(tentativa + 1), 1500); return; }
    const visto = ler(chaveVisto(), null);
    gravar(chaveVisto(), C.versao);
    if (dialogoAberto() || guia.ativo() || (C.guia && C.guia.ocupado && C.guia.ocupado())) return;
    if (visto === C.versao) { if (C.apresentacao && apresLigada()) abrirApresentacao(); return; }
    const novo = novoAoAbrir;
    // primeira vez: a apresentação faz o papel das boas-vindas, em todos os apps (Kit 2.13: não existe tela própria de primeiro uso)
    if (visto === null && novo) { if (C.apresentacao) abrirApresentacao({ primeiroUso: true }); else abrirBoasVindas(); return; }
    if ((visto !== null || !novo) && abrirNovidades()) return;
    if (C.apresentacao && apresLigada() && !guia.ativo()) abrirApresentacao();
  }

  /* ================= Kit 2.11: apresentação ao abrir e guia em 3 níveis =================
     apresentacao: { frase: 'o que o app faz, numa linha', pontos: [[titulo, texto], …] }
       Abre toda vez que o app é aberto (uma vez por carregamento da página), depois das janelas do próprio app.
       A pessoa desliga em Ajustes → Preferências gerais → Ao abrir o app, ou na própria janela.
       Na primeira vez (boasVindas.novo()), ela faz o papel das boas-vindas (título "Boas-vindas ao <app>" e, se o app
       tiver, o botão do exemplo). Kit 2.13: nenhum app tem tela própria de primeiro uso.
     guia: { passos: [{ nivel: 1|2|3, niveis?: [n], t, d, sel, alt, ir: () => {}, se: () => bool, acao?: async maos => {}, fim?: seletor | () => elemento }],
             niveis?: [{ nome }], explicacao?, preparar(nivel), fim(), ocupado() }
       niveis: níveis próprios do app (Kit 2.12), mostrados em lista; sem eles, os 3 níveis comuns.
       acao: guia ao vivo. A pessoa lê o passo e toca em Mostrar; então o passo recebe as "mãos" (apontar,
       tocar, digitar, escolher, arrastar, esperar, destacar, voltar) e é feito na tela, com um dedo que se move
       e toca, devagar. Depois, o destaque vai para `fim` e o botão vira Próximo.
       nivel 1 = Essencial, 2 = Exploração, 3 = Completo; cada nível inclui os passos dos níveis anteriores.
       ir() leva à tela do passo (o app decide como); se() tira o passo da lista antes de começar (sem internet…). */
  const NIVEIS = [
    { n: 1, nome: 'Essencial', sub: 'O mínimo para usar hoje.' },
    { n: 2, nome: 'Exploração', sub: 'As funções que mais ajudam no dia a dia.' },
    { n: 3, nome: 'Completo', sub: 'Tudo o que o app faz, tela por tela.' },
  ];
  const chaveApres = () => `kitfacil.${C.app}.apresentacao`;
  const apresLigada = () => ler(chaveApres(), true) !== false;
  function apresDefinir(sim) { gravar(chaveApres(), !!sim); $$('[data-kf-apres]').forEach(i => { i.checked = !!sim; }); }
  // Kit 2.12: o app pode definir os próprios níveis (C.guia.niveis); o passo com `niveis: [..]` aparece só nesses níveis,
  // e o sem `niveis` aparece do seu `nivel` em diante (os níveis se somam, como antes)
  const niveisDoApp = () => (C.guia && Array.isArray(C.guia.niveis) && C.guia.niveis.length) ? C.guia.niveis.map((v, i) => ({ n: i + 1, ...v })) : NIVEIS;
  const passosDoNivel = n => ((C.guia && C.guia.passos) || []).filter(p => p && (emVideo() || (Array.isArray(p.niveis) ? p.niveis.includes(n) : (p.nivel || 3) <= n)) && (typeof p.se !== 'function' || (() => { try { return p.se(); } catch { return false; } })()));
  const minutos = q => Math.max(1, Math.round(q * 15 / 60));
  const emVideo = () => !!(C.guia && C.guia.modo === 'video');
  function niveisHTML() {
    if (!C.guia) return '';
    // Kit 0.3.0: guia em vídeo, um só, sem níveis
    if (emVideo()) return `<div class="kf-guia-lista"><button type="button" class="kf-guia-linha" data-kf="guia-1"><b>${esc(C.guia.nome || 'Ver o guia')}</b>${IC.seta || '<span aria-hidden="true">›</span>'}</button></div>`;
    // níveis do app: lista vertical, um nível por linha, só com o nome (lei 6, nada lado a lado; Kit 2.12)
    if (Array.isArray(C.guia.niveis) && C.guia.niveis.length) {
      const ns = niveisDoApp();
      return `${C.guia.explicacao ? `<p class="kf-ajuda">${esc(C.guia.explicacao)}</p>` : ''}<div class="kf-guia-lista">${ns.map(v => `<button type="button" class="kf-guia-linha" data-kf="guia-${v.n}"><b>${esc(v.nome)}</b>${IC.seta || '<span aria-hidden="true">›</span>'}</button>`).join('')}</div>`;
    }
    return `<div class="kf-guia-niveis">${NIVEIS.map(v => { const q = passosDoNivel(v.n).length; return `<button type="button" class="kf-guia-nivel" data-kf="guia-${v.n}"><span class="kf-guia-barras" aria-hidden="true">${[1, 2, 3].map(i => `<i class="${i <= v.n ? 'on' : ''}"></i>`).join('')}</span><b>${v.nome}</b><span>${v.sub}</span><small>${q} ${q === 1 ? 'passo' : 'passos'} · cerca de ${minutos(q)} min</small></button>`; }).join('')}</div>`;
  }
  function abrirApresentacao({ primeiroUso = false } = {}) {
    const a = C.apresentacao; if (!a) return false;
    const pontos = (a.pontos || []).filter(x => x && x[0]);
    const b = C.boasVindas || {};
    abrirDialogo({ titulo: primeiroUso ? `Boas-vindas ao ${C.nome}` : C.nome, classe: 'kf-curto kf-apres', nome: 'apresentacao',
      corpo: `${a.frase ? `<p class="kf-apres-frase">${esc(a.frase)}</p>` : ''}
        ${pontos.length ? `<ol class="kf-passos kf-apres-pontos">${pontos.map(([t, d]) => `<li><b>${esc(t)}</b>${d ? `<span>${esc(d)}</span>` : ''}</li>`).join('')}</ol>` : ''}
        ${primeiroUso ? '<p class="kf-ajuda">Os dados ficam neste aparelho. Para usar no celular, no tablet e no computador, ligue a sincronização no ícone da nuvem.</p>' : ''}
        <label class="kf-check kf-apres-mostrar"><input type="checkbox" data-kf-apres ${apresLigada() ? 'checked' : ''}><span>Mostrar esta apresentação ao abrir o app</span></label>`,
      pe: `${C.guia ? '<button type="button" class="kf-btn kf-sec" data-kf-apres-guia>Fazer o guia</button>' : ''}${primeiroUso && b.exemplo ? `<button type="button" class="kf-btn kf-sec" data-kf-exemplo>${esc(b.rotuloExemplo || 'Ver exemplo')}</button>` : ''}<button type="button" class="kf-btn kf-pri" data-kf-fechar autofocus>Começar</button>`,
      aoMontar: d => {
        const e = $('[data-kf-exemplo]', d); if (e) e.onclick = () => { fecharDialogo(true); try { b.exemplo(); } catch (x) { console.warn(x); } };
        const g = $('[data-kf-apres-guia]', d); if (g) g.onclick = () => { fecharDialogo(true); setTimeout(escolherGuia, 60); };
      } });
    return true;
  }
  function escolherGuia() {
    if (!C.guia) return false;
    if (emVideo()) { guiaVideo.iniciar(); return true; }
    abrirDialogo({ titulo: 'Guia do app', classe: 'kf-curto', nome: 'guia',
      corpo: `${C.guia.niveis ? '' : '<p class="kf-ajuda">Escolha até onde quer ir. Dá para parar a qualquer momento.</p>'}${niveisHTML()}`, pe: '<button type="button" class="kf-btn kf-sec" data-kf-fechar>Agora não</button>' });
    return true;
  }
  const PARADO = Symbol('guia parado');
  const movimentoReduzido = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
  const guia = {
    lista: [], i: -1, nivel: 0, el: null, ligado: false, raf: 0, vigia: 0, chave: '',
    ativo() { return (this.i >= 0 && !!this.el) || guiaVideo.ativo(); },
    async iniciar(nivel = 1) {
      if (!C.guia) return false;
      if (emVideo()) return guiaVideo.iniciar();
      if (dialogoAberto()) fecharDialogo(true);
      this.parar(true);
      try { if (C.guia.preparar) await C.guia.preparar(nivel); } catch (x) { console.warn(x); }
      this.lista = passosDoNivel(nivel); this.nivel = nivel;
      if (!this.lista.length) { avisar(C.guia.semPassos || 'O guia ainda não tem o que mostrar aqui.'); return false; }
      this.montar(); await this.mostrar(0); this.vigiar();
      return true;
    },
    parar(semFim) {
      if (guiaVideo.ativo()) return guiaVideo.parar(semFim);
      const estava = this.ativo();
      // parado no meio de uma ação ao vivo: fecha a janela que a ação abriu
      if (this.el && this.el.classList.contains('kf-guia-vivo') && dialogoAberto()) fecharDialogo(true);
      this.vez++; this.alvoVivo = null;
      this.i = -1; cancelAnimationFrame(this.vigia); this.vigia = 0;
      if (this.el) { this.el.remove(); this.el = null; }
      if (estava && !semFim && C.guia && C.guia.fim) { try { C.guia.fim(); } catch (x) { console.warn(x); } }
    },
    montar() {
      if (this.el) return;
      const el = document.createElement('div'); el.className = 'kf-guia';
      el.innerHTML = '<div class="kf-guia-furo" hidden></div><div class="kf-guia-cartao" role="dialog" aria-modal="false" aria-live="polite" aria-label="Guia do app"></div>';
      document.body.appendChild(el); this.el = el;
      if (!this.ligado) {
        this.ligado = true;
        const de = () => { if (this.ativo()) { cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(() => this.posicionar()); } };
        global.addEventListener('scroll', de, { passive: true });
        global.addEventListener('resize', de);
        document.addEventListener('keydown', e => { if (this.ativo() && e.key === 'Escape' && !dialogoAberto()) { e.preventDefault(); this.parar(); } });
      }
    },
    alvoVivo: null,
    alvo(p) {
      if (this.alvoVivo && this.alvoVivo.isConnected && this.alvoVivo.getClientRects().length) return this.alvoVivo;
      const vis = q => { try { if (typeof q === 'function') { const el = q(); return el && el.getClientRects().length ? el : null; } return q && $$(q).find(el => el.getClientRects().length); } catch { return null; } };
      return (p && (vis(p.sel) || vis(p.alt))) || null;
    },
    vigiar() {
      cancelAnimationFrame(this.vigia); this.chave = '';
      const tique = () => {
        if (!this.ativo()) return;
        const t = this.alvo(this.lista[this.i]), r = t && t.getBoundingClientRect();
        const dl = atual && atual.dlg ? atual.dlg.getBoundingClientRect() : null;
        const k = (r ? [r.left, r.top, r.width, r.height].map(Math.round).join() : '-') + '|' + innerHeight + '|' + innerWidth + '|' + ($('.kf-guia-cartao', this.el)?.offsetHeight || 0) + '|' + (dl ? Math.round(dl.top) : 'x');
        if (k !== this.chave) { this.chave = k; this.posicionar(); }
        this.vigia = requestAnimationFrame(tique);
      };
      this.vigia = requestAnimationFrame(tique);
    },
    async mostrar(n) {
      if (!this.el) return;
      n = Math.max(0, Math.min(n, this.lista.length - 1));
      const vez = ++this.vez; this.i = n; this.alvoVivo = null;
      const ns = niveisDoApp();
      const p = this.lista[n], total = this.lista.length, ultimo = n === total - 1, nv = ns[this.nivel - 1], prox = ns[this.nivel];
      try { if (p.ir) await p.ir(); } catch (x) { console.warn(x); }
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      if (!this.el || vez !== this.vez) return;
      const c = $('.kf-guia-cartao', this.el), acao = typeof p.acao === 'function';
      c.classList.remove('kf-guia-compacto');
      // Kit 2.12.1: no passo ao vivo a pessoa lê primeiro; a ação só começa quando ela toca em Mostrar.
      // estado: 'ler' (antes), 'rodando' (o app faz o passo) ou 'feito' (depois, com o resultado destacado)
      const pinta = estado => {
        const rodando = estado === 'rodando', ler = acao && estado === 'ler';
        c.innerHTML = `<div class="kf-guia-topo"><span class="kf-guia-rot">Guia ${esc(nv ? nv.nome.toLowerCase() : '')} · ${n + 1} de ${total}</span><button type="button" class="kf-guia-x" aria-label="Fechar guia">${IC.x || '×'}</button></div>
          <div class="kf-guia-barra"><i style="width:${Math.round((n + 1) / total * 100)}%"></i></div>
          <h3>${esc(p.t)}</h3><p>${esc(p.d)}</p>
          ${rodando ? '<p class="kf-guia-ao-vivo" role="status"><span aria-hidden="true"></span>Acompanhe na tela</p>' : ''}
          <div class="kf-guia-acoes">${n && !acao ? `<button type="button" class="kf-btn kf-sec kf-p" data-kf-guia="-1">Voltar</button>` : '<span></span>'}${ler
            ? `<button type="button" class="kf-btn kf-pri kf-p" data-kf-guia-mostrar>${IC.play || ''}Mostrar</button>`
            : `<button type="button" class="kf-btn kf-pri kf-p" data-kf-guia="1" ${rodando ? 'disabled' : ''}>${ultimo ? 'Concluir' : 'Próximo'}</button>`}</div>
          ${estado !== 'rodando' && !ler && ultimo && prox ? `<button type="button" class="kf-btn kf-link" data-kf="guia-${this.nivel + 1}">Continuar no guia ${esc(prox.nome.toLowerCase())}</button>` : ''}`;
        $('.kf-guia-x', c).onclick = () => this.parar();
        $$('[data-kf-guia]', c).forEach(b => { b.onclick = () => { const d = +b.dataset.kfGuia; if (d > 0 && ultimo) { this.parar(); avisar('Guia concluído. Para rever, vá em Ajustes → Preferências gerais.'); return; } this.mostrar(this.i + d); }; });
        const mb = $('[data-kf-guia-mostrar]', c); if (mb) mb.onclick = () => rodar();
      };
      const rodar = async () => {
        if (!this.el || vez !== this.vez) return;
        pinta('rodando'); c.classList.add('kf-guia-compacto'); this.posicionar();
        this.el.classList.add('kf-guia-vivo');
        try { await this.esperar(500, vez); await p.acao(this.maos(vez)); } catch (x) { if (x !== PARADO) console.warn(x); }
        if (!this.el || vez !== this.vez) return;
        this.dedo(null); this.el.classList.remove('kf-guia-vivo'); c.classList.remove('kf-guia-compacto');
        // depois da ação, o destaque vai para o resultado (p.fim: seletor ou função), ou volta ao alvo do passo
        let fim = null; try { fim = typeof p.fim === 'function' ? p.fim() : p.fim ? $$(p.fim).find(el => el.getClientRects().length) : null; } catch {}
        this.alvoVivo = fim || null;
        pinta('feito'); this.deslizar(); this.rolarAte(this.alvo(p)); this.posicionar();
        const f = $('[data-kf-guia="1"]', c); if (f) f.focus({ preventScroll: true });
      };
      pinta('ler');
      this.deslizar();
      this.rolarAte(this.alvo(p));
      this.posicionar();
      setTimeout(() => this.posicionar(), 400);
      const foco = $('[data-kf-guia-mostrar], [data-kf-guia="1"]', c); if (foco) foco.focus({ preventScroll: true });
    },
    vez: 0,
    deslizar() { if (!this.el) return; this.el.classList.add('kf-guia-passo'); clearTimeout(this.tDesl); this.tDesl = setTimeout(() => this.el && this.el.classList.remove('kf-guia-passo'), 620); },
    rolarAte(t) {
      if (!t) return;
      const r = t.getBoundingClientRect(), vh = innerHeight;
      const barra = $$('.kf-barra').find(b => b.getClientRects().length), topo = barra ? barra.getBoundingClientRect().bottom : 0;
      const quer = Math.max(topo + 16, Math.min(vh * .18, vh - r.height - 240));
      if (r.top < topo + 8 || r.bottom > vh - 120 || Math.abs(r.top - quer) > vh * .5) global.scrollTo({ top: Math.max(0, global.scrollY + r.top - quer), behavior: 'auto' });
    },
    esperar(ms, vez) { return new Promise((ok, nao) => setTimeout(() => (this.el && vez === this.vez ? ok() : nao(PARADO)), movimentoReduzido() ? Math.min(ms, 120) : ms)); },
    dedo(alvo) {
      let d = this.el && $('.kf-guia-dedo', this.el);
      if (!this.el) return;
      if (!alvo) { if (d) d.hidden = true; return; }
      if (!d) { d = document.createElement('div'); d.className = 'kf-guia-dedo'; d.setAttribute('aria-hidden', 'true'); this.el.appendChild(d); }
      d.hidden = false; this.porDedo(d, alvo);
    },
    // Kit 0.2.0: num campo de texto o dedo fica na ponta direita, para não cobrir o que está sendo digitado
    porDedo(d, alvo) {
      const r = alvo.getBoundingClientRect();
      const texto = alvo.matches && alvo.matches('textarea, input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="range"])');
      const x = texto && r.width > 120 ? r.right - 30 : r.left + Math.min(r.width / 2, 60);
      d.style.left = Math.round(x) + 'px'; d.style.top = Math.round(r.top + r.height / 2) + 'px';
    },
    // as "mãos" do guia ao vivo: o app usa estas funções para mostrar cada ação como se alguém tocasse na tela
    maos(vez) {
      const g = this;
      const achar = alvo => typeof alvo === 'string' ? $$(alvo).find(el => el.getClientRects().length) : alvo;
      const vivo = () => { if (!g.el || vez !== g.vez) throw PARADO; };
      const destacar = el => { g.alvoVivo = el; g.posicionar(); };
      return {
        esperar: ms => g.esperar(ms, vez),
        achar,
        async apontar(alvo) {
          vivo(); const el = achar(alvo); if (!el) return null;
          // caixa de marcar escondida (interruptor): aponta o rótulo que a pessoa vê
          const ver = (el.offsetWidth < 8 || el.offsetHeight < 8) && el.closest('label') || el;
          if (ver.closest('.kf-ov')) ver.scrollIntoView({ block: 'nearest' }); else g.rolarAte(ver);
          g.deslizar(); destacar(ver); await g.esperar(250, vez); g.dedo(ver); await g.esperar(1150, vez); return el;
        },
        // semClique: só mostra o toque; o app faz o efeito (para não sair do exemplo, por exemplo)
        async tocar(alvo, { semClique = false } = {}) {
          const el = await this.apontar(alvo); if (!el) return null;
          const d = $('.kf-guia-dedo', g.el); if (d) { d.classList.remove('kf-toque'); void d.offsetWidth; d.classList.add('kf-toque'); }
          await g.esperar(450, vez); vivo(); if (!semClique) el.click(); await g.esperar(1100, vez); return el;
        },
        async digitar(alvo, texto, { lento = 150 } = {}) {
          const el = await this.apontar(alvo); if (!el) return null;
          const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set;
          set.call(el, ''); el.dispatchEvent(new InputEvent('input', { bubbles: true }));
          for (const ch of String(texto)) { await g.esperar(lento, vez); set.call(el, el.value + ch); el.dispatchEvent(new InputEvent('input', { bubbles: true, data: ch, inputType: 'insertText' })); }
          el.dispatchEvent(new Event('change', { bubbles: true }));
          await g.esperar(700, vez); return el;
        },
        async escolher(alvo, valor) {
          const el = await this.apontar(alvo); if (!el) return null;
          el.value = valor; el.dispatchEvent(new Event('change', { bubbles: true }));
          await g.esperar(1000, vez); return el;
        },
        async arrastar(de, para, efeito) {
          const a = await this.apontar(de); if (!a) return null;
          const d = $('.kf-guia-dedo', g.el); if (d) d.classList.add('kf-segura');
          await g.esperar(900, vez); vivo();
          const b = achar(para); if (!b) { if (d) d.classList.remove('kf-segura'); return null; }
          destacar(b); g.dedo(b); await g.esperar(1300, vez); vivo();
          if (d) { d.classList.remove('kf-segura'); d.classList.remove('kf-toque'); void d.offsetWidth; d.classList.add('kf-toque'); }
          await g.esperar(300, vez); if (efeito) efeito(); await g.esperar(1100, vez); return b;
        },
        destacar: alvo => { vivo(); const el = achar(alvo); destacar(el || null); return el; },
        // devolve o destaque ao alvo do passo
        voltar() { vivo(); g.alvoVivo = null; g.dedo(null); g.posicionar(); },
      };
    },
    posicionar() {
      if (!this.el || this.i < 0) return;
      const p = this.lista[this.i], furo = $('.kf-guia-furo', this.el), c = $('.kf-guia-cartao', this.el);
      const t = this.alvo(p), vh = innerHeight, ch = c.offsetHeight, gap = 12, pad = 6;
      const barra = $$('.kf-barra').find(b => b.getClientRects().length), baixo = $$('.kf-nav').find(b => b.getClientRects().length);
      const topoLivre = barra ? Math.max(4, barra.getBoundingClientRect().bottom + 2) : 4;
      let top, lado = 'baixo';
      // Kit 0.2.0: área que o cartão não pode cobrir. Com janela aberta, a janela inteira; sem janela, o ponto destacado
      // somado à área do passo (ex.: o formulário inteiro enquanto o app digita num campo dele)
      const dlgR = dialogoAberto() && atual.dlg ? atual.dlg.getBoundingClientRect() : null;
      let zona = null;
      if (t) {
        const rt = t.getBoundingClientRect(); zona = { top: rt.top, bottom: rt.bottom, left: rt.left, right: rt.right };
        const base = !dlgR && this.alvoVivo ? (() => { const v = this.alvoVivo; this.alvoVivo = null; const b = this.alvo(p); this.alvoVivo = v; return b; })() : null;
        if (base && base !== t && !(base.closest && base.closest('.kf-ov'))) {
          const rb = base.getBoundingClientRect();
          const u = { top: Math.min(rt.top, rb.top), bottom: Math.max(rt.bottom, rb.bottom), left: Math.min(rt.left, rb.left), right: Math.max(rt.right, rb.right) };
          if (u.bottom - u.top <= vh * .55) zona = u;
        }
      }
      if (dlgR) zona = { top: dlgR.top, bottom: dlgR.bottom, left: dlgR.left, right: dlgR.right };
      if (t) {
        const r = t.getBoundingClientRect(), naNav = !!(baixo && baixo.contains(t)), naBarra = !!(barra && barra.contains(t));
        const fundo = baixo && !naNav ? baixo.getBoundingClientRect().top - 2 : vh - 4;
        let y1 = Math.max(r.top - pad, naBarra || naNav ? 2 : topoLivre), y2 = Math.min(r.bottom + pad, fundo);
        const MIN = 44; // o destaque nunca fica menor que um alvo de toque
        const z1 = zona ? Math.min(y1, zona.top - pad) : y1, z2 = zona ? Math.max(y2, zona.bottom + pad) : y2;
        if (y2 - y1 >= 8) {
          if (z2 + gap + ch <= fundo - gap) top = z2 + gap;
          else if (z1 - gap - ch >= topoLivre) top = z1 - gap - ch;
          else if (y2 + gap + ch <= fundo - gap) top = y2 + gap;
          else if (y1 - gap - ch >= topoLivre) top = y1 - gap - ch;
          else {
            // Kit 2.11.1: destaque alto demais para caber com o cartão. O cartão fica na ponta com mais destaque
            // visível e o destaque mostra só a parte que sobra: o cartão nunca cobre o que está destacado.
            const emBaixo = fundo - gap - ch, emCima = topoLivre + gap;
            const sobraBaixo = Math.min(y2, emBaixo - gap) - y1, sobraCima = y2 - Math.max(y1, emCima + ch + gap);
            if (sobraBaixo >= MIN && sobraBaixo >= sobraCima) { top = emBaixo; y2 = Math.min(y2, emBaixo - gap); }
            else if (sobraCima >= MIN) { top = emCima; y1 = Math.max(y1, emCima + ch + gap); }
            else { top = emBaixo; y2 = y1; } // não sobra nada: escurece a tela e mostra só o cartão
          }
        }
        furo.hidden = y2 - y1 < 8;
        Object.assign(furo.style, { left: (r.left - pad) + 'px', top: y1 + 'px', width: (r.width + pad * 2) + 'px', height: Math.max(0, y2 - y1) + 'px' });
      } else furo.hidden = true;
      // janela aberta (guia ao vivo): o cartão fica acima da janela, sem cobrir o que ela mostra
      // janela aberta: o cartão fica acima, abaixo ou ao lado da janela (tela larga); sem espaço, no alto ou no pé da
      // tela, onde cobre menos da janela, e nunca sobre o ponto destacado
      let lateral = null;
      if (dlgR) {
        const fundoTela = vh - 4, livreEsq = dlgR.left - gap * 2, livreDir = innerWidth - dlgR.right - gap * 2;
        if (dlgR.top - gap - ch >= topoLivre) top = dlgR.top - gap - ch;
        else if (dlgR.bottom + gap + ch <= fundoTela - gap) top = dlgR.bottom + gap;
        else if (Math.max(livreEsq, livreDir) >= 260) {
          const esq = livreEsq >= livreDir, w = Math.min(440, esq ? livreEsq : livreDir);
          lateral = { left: esq ? gap : dlgR.right + gap, width: w };
          top = Math.max(topoLivre + gap, Math.min(dlgR.top, fundoTela - gap - ch));
        } else {
          const r = t ? t.getBoundingClientRect() : null;
          const opcoes = [topoLivre + gap, fundoTela - gap - ch].filter(y => !r || y + ch <= r.top - pad || y >= r.bottom + pad);
          const cobre = y => Math.max(0, Math.min(y + ch, dlgR.bottom) - Math.max(y, dlgR.top));
          if (opcoes.length) top = opcoes.sort((x, y) => cobre(x) - cobre(y))[0];
        }
      }
      Object.assign(c.style, lateral ? { left: lateral.left + 'px', right: 'auto', width: lateral.width + 'px', marginInline: '0' } : { left: '', right: '', width: '', marginInline: '' });
      c.classList.toggle('kf-guia-solto', top === undefined && lado === 'baixo');
      c.classList.toggle('kf-guia-alto', false);
      c.style.top = top === undefined ? '' : top + 'px';
      this.el.classList.toggle('kf-guia-escuro', !t || furo.hidden);
      // com uma janela aberta (o guia ao vivo abre janelas), o guia fica por cima dela e não escurece de novo
      this.el.classList.toggle('kf-guia-sobre', dialogoAberto());
      const dd = $('.kf-guia-dedo', this.el); if (dd && !dd.hidden && this.alvoVivo && this.alvoVivo.isConnected) this.porDedo(dd, this.alvoVivo);
    },
  };


  /* ================= Kit 0.3.0: guia em vídeo =================
     Ligado com C.guia.modo = 'video'. Um guia só, como um vídeo: cada etapa mostra só o título (que já diz o que fazer)
     e o app faz a ação na tela, com um ponteiro que passeia até cada alvo e toca. Sem destaque e sem escurecer a tela.
     Ao fim de cada etapa, uma pausa curta e a próxima começa sozinha. No player: voltar, pausar ou continuar, avançar e
     fechar; tocar na tela também pausa. Teclado: Espaço pausa, setas voltam e avançam, Esc fecha.
     Para voltar e avançar livremente, o app informa o estado da demonstração:
       C.guia.foto(): devolve o estado (texto) no começo de uma etapa; C.guia.restaurar(foto): volta a esse estado.
     Avançar para uma etapa ainda não vista faz as etapas do meio na hora, sem ponteiro e sem espera. */
  const guiaVideo = {
    lista: [], i: -1, el: null, vez: 0, pausado: false, fotos: [], instantaneo: false, fim: false, raf: 0,
    pt: { x: -60, y: -60, de: null, t0: 0, dur: 0, el: null },
    ativo() { return !!this.el; },
    async iniciar() {
      if (!C.guia) return false;
      if (dialogoAberto()) fecharDialogo(true);
      this.parar(true);
      try { if (C.guia.preparar) await C.guia.preparar(1); } catch (x) { console.warn(x); }
      this.lista = ((C.guia && C.guia.passos) || []).filter(p => p && (typeof p.se !== 'function' || (() => { try { return p.se(); } catch { return false; } })()));
      if (!this.lista.length) { avisar(C.guia.semPassos || 'O guia ainda não tem o que mostrar aqui.'); return false; }
      this.fotos = []; this.pausado = false; this.fim = false;
      this.montar(); this.tocar(0);
      return true;
    },
    parar(semFim) {
      if (!this.el) return;
      this.vez++; this.yPlayer = null;
      if (dialogoAberto()) fecharDialogo(true);
      cancelAnimationFrame(this.raf); this.raf = 0;
      this.el.remove(); this.el = null; this.i = -1;
      document.documentElement.classList.remove('kf-gv-ligado');
      if (!semFim && C.guia && C.guia.fim) { try { C.guia.fim(); } catch (x) { console.warn(x); } }
    },
    montar() {
      const el = document.createElement('div'); el.className = 'kf-gv';
      el.innerHTML = `<div class="kf-gv-tela" aria-hidden="true"></div>
        <svg class="kf-gv-ponteiro" viewBox="0 0 28 28" aria-hidden="true"><path d="M5 3l17 10.5-7.6 1.6 4.4 8.3-3.4 1.8-4.4-8.4L5 22z"/></svg>
        <section class="kf-gv-player" role="region" aria-label="Guia do app">
          <div class="kf-gv-linha"><h3 class="kf-gv-titulo" aria-live="polite"></h3><span class="kf-gv-n"></span></div>
          <div class="kf-gv-barra" aria-hidden="true"><i></i></div>
          <div class="kf-gv-ctl">
            <button type="button" data-gv="voltar" aria-label="Voltar uma etapa">${svg('<path d="M19 20 9 12l10-8v16zM5 19V5"/>')}</button>
            <button type="button" data-gv="pausa" class="kf-gv-pp" aria-label="Pausar">${svg('<path d="M8 5v14M16 5v14"/>')}</button>
            <button type="button" data-gv="avancar" aria-label="Avançar uma etapa">${svg('<path d="m5 4 10 8-10 8V4zM19 5v14"/>')}</button>
            <button type="button" data-gv="fechar" class="kf-gv-x" aria-label="Fechar guia">${IC.x || '×'}</button>
          </div>
        </section>`;
      document.body.appendChild(el); this.el = el;
      document.documentElement.classList.add('kf-gv-ligado');
      $('.kf-gv-tela', el).addEventListener('click', () => this.alternar());
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-gv]'); if (!b) return;
        ({ voltar: () => this.tocar(this.i - 1), avancar: () => this.tocar(this.i + 1), pausa: () => this.alternar(), fechar: () => this.parar(), rever: () => this.tocar(0) })[b.dataset.gv]();
      });
      if (!this.teclado) {
        this.teclado = e => {
          if (!this.el) return;
          const k = e.key, mapa = { ' ': () => this.alternar(), Escape: () => this.parar(), ArrowLeft: () => this.tocar(this.i - 1), ArrowRight: () => this.tocar(this.i + 1) };
          if (k === 'Tab' || k === 'Enter') { if (!e.target.closest || !e.target.closest('.kf-gv-player')) { e.preventDefault(); e.stopPropagation(); $('.kf-gv-pp', this.el).focus(); } return; }
          if (!mapa[k]) return;
          if (k === ' ' && e.target.closest && e.target.closest('.kf-gv-player button')) return; // Espaço no botão já é o clique
          e.preventDefault(); e.stopPropagation(); mapa[k]();
        };
        document.addEventListener('keydown', this.teclado, true);
      }
      const quadro = () => { if (!this.el) return; this.desenhar(); this.raf = requestAnimationFrame(quadro); };
      this.raf = requestAnimationFrame(quadro);
      setTimeout(() => this.el && $('.kf-gv-pp', this.el).focus({ preventScroll: true }), 50);
    },
    alternar() {
      if (this.fim) return this.tocar(0);
      this.pausado = !this.pausado; this.pintarPP();
    },
    pintarPP() {
      const b = this.el && $('.kf-gv-pp', this.el); if (!b) return;
      b.dataset.gv = this.fim ? 'rever' : 'pausa';
      b.setAttribute('aria-label', this.fim ? 'Ver de novo' : this.pausado ? 'Continuar' : 'Pausar');
      b.innerHTML = this.fim ? svg('<path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/>') : this.pausado ? svg('<path d="M7 4v16l13-8z"/>') : svg('<path d="M8 5v14M16 5v14"/>');
      this.el.classList.toggle('kf-gv-pausado', this.pausado);
    },
    pintar() {
      const p = this.lista[this.i], n = this.lista.length;
      $('.kf-gv-titulo', this.el).textContent = this.fim ? (C.guia.concluido || 'Pronto. Agora é com você.') : p.t;
      $('.kf-gv-n', this.el).textContent = this.fim ? '' : `${this.i + 1}/${n}`;
      $('.kf-gv-barra i', this.el).style.width = (this.fim ? 100 : Math.round(this.i / n * 100)) + '%';
      $('[data-gv="voltar"]', this.el).disabled = this.i <= 0 && !this.fim;
      $('[data-gv="avancar"]', this.el).disabled = this.fim;
      this.pintarPP();
    },
    // espera que conta só o tempo fora da pausa; no modo instantâneo, um quadro
    esperar(ms, vez) {
      if (this.instantaneo) return new Promise((ok, nao) => requestAnimationFrame(() => (this.el && vez === this.vez ? ok() : nao(PARADO))));
      if (movimentoReduzido()) ms = Math.min(ms, 400);
      return new Promise((ok, nao) => {
        let falta = ms, antes = performance.now();
        const t = () => {
          if (!this.el || vez !== this.vez) return nao(PARADO);
          const agora = performance.now(); if (!this.pausado) falta -= agora - antes; antes = agora;
          if (falta <= 0) ok(); else setTimeout(t, Math.min(50, falta));
        };
        setTimeout(t, Math.min(50, ms));
      });
    },
    async tocar(n) {
      if (!this.el) return;
      n = Math.max(0, Math.min(n, this.lista.length - 1));
      const vez = ++this.vez; this.fim = false; this.i = n;
      if (dialogoAberto()) fecharDialogo(true);
      this.pintar();
      try {
        // volta ao estado do começo da etapa; etapa ainda não vista: faz as do meio na hora
        let k = n; while (k > 0 && !this.fotos[k]) k--;
        if (this.fotos[k] && C.guia.restaurar) { C.guia.restaurar(this.fotos[k]); await this.quadro(); }
        if (k < n) {
          this.instantaneo = true; this.el.classList.add('kf-gv-pulando');
          try { for (let j = k; j < n; j++) { await this.rodar(this.lista[j], vez); if (dialogoAberto()) fecharDialogo(true); this.fotos[j + 1] = C.guia.foto ? C.guia.foto() : null; } }
          finally { this.instantaneo = false; if (this.el) this.el.classList.remove('kf-gv-pulando'); }
        }
        if (!this.fotos[n] && C.guia.foto) this.fotos[n] = C.guia.foto();
        await this.esperar(700, vez); // tempo de ler o título
        await this.rodar(this.lista[n], vez);
        // o estado do fim desta etapa é o começo da próxima
        if (n + 1 < this.lista.length && C.guia.foto) { if (dialogoAberto()) fecharDialogo(true); this.fotos[n + 1] = C.guia.foto(); }
        await this.esperar(1300, vez); // pausa leve entre uma etapa e outra
      } catch (x) { if (x !== PARADO) console.warn(x); return; }
      if (!this.el || vez !== this.vez) return;
      if (n + 1 < this.lista.length) return this.tocar(n + 1);
      this.fim = true; this.pausado = false; this.pintar();
      this.mover(null);
    },
    quadro() { return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); },
    async rodar(p, vez) {
      try { if (p.ir) await p.ir(); } catch (x) { console.warn(x); }
      await this.quadro();
      const m = this.maos(vez);
      if (typeof p.acao === 'function') await p.acao(m);
      else if (p.sel) await m.apontar(typeof p.sel === 'function' ? p.sel() : p.sel);
    },
    // ponteiro: vai até o alvo com movimento suave e acompanha a rolagem sem atraso
    ponto(el) {
      const r = el.getBoundingClientRect();
      const texto = el.matches && el.matches('textarea, input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="range"])');
      return { x: texto && r.width > 120 ? r.right - 26 : r.left + Math.min(r.width / 2, 70), y: r.top + Math.min(r.height / 2, 28) };
    },
    mover(el) {
      const pt = this.pt;
      pt.de = { x: pt.x, y: pt.y }; pt.t0 = performance.now(); pt.el = el;
      pt.dur = this.instantaneo || movimentoReduzido() ? 0 : 750;
    },
    desenhar() {
      const pt = this.pt, svgEl = $('.kf-gv-ponteiro', this.el); if (!svgEl) return;
      if (pt.el && pt.el.isConnected && pt.el.getClientRects().length) {
        const alvo = this.ponto(pt.el), t = pt.dur ? Math.min(1, (performance.now() - pt.t0) / pt.dur) : 1;
        const e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        pt.x = pt.de.x + (alvo.x - pt.de.x) * e; pt.y = pt.de.y + (alvo.y - pt.de.y) * e;
      }
      svgEl.style.transform = `translate(${Math.round(pt.x)}px,${Math.round(pt.y)}px)`;
      svgEl.classList.toggle('kf-gv-oculto', !pt.el);
      this.posPlayer();
    },
    // player embaixo; com uma janela aberta embaixo, sobe para o alto da tela
    posPlayer() {
      const pl = $('.kf-gv-player', this.el); if (!pl) return;
      const h = pl.offsetHeight, vh = innerHeight;
      const barra = $$('.kf-barra').find(b => b.getClientRects().length), nav = $$('.kf-nav').find(b => b.getClientRects().length);
      const topo = (barra ? barra.getBoundingClientRect().bottom : 0) + 10, pe = (nav ? nav.getBoundingClientRect().top : vh) - 12 - h;
      let y = pe;
      const d = dialogoAberto() && atual.dlg ? atual.dlg.getBoundingClientRect() : null;
      if (d && d.bottom > pe && d.top < pe + h) {
        const cobre = yy => Math.max(0, Math.min(yy + h, d.bottom) - Math.max(yy, d.top));
        const alvo = this.pt.el && this.pt.el.isConnected ? this.pt.el.getBoundingClientRect() : null;
        const tapa = yy => alvo && yy < alvo.bottom && yy + h > alvo.top ? 1e6 : 0;
        y = [pe, topo].sort((a, b) => (cobre(a) + tapa(a)) - (cobre(b) + tapa(b)))[0];
      }
      if (this.yPlayer !== y) {
        this.yPlayer = y; pl.style.top = Math.round(y) + 'px';
        // os avisos rápidos ficam encostados no player, do lado de dentro da tela, sem cobri-lo
        document.documentElement.style.setProperty('--kf-gv-aviso', Math.round(y > vh / 2 ? y - 58 : y + h + 10) + 'px');
      }
    },
    // área livre para o alvo: entre a barra de cima e o player
    async rolarAte(el, vez) {
      if (el.closest('.kf-ov')) { el.scrollIntoView({ block: 'nearest', behavior: this.instantaneo || movimentoReduzido() ? 'auto' : 'smooth' }); }
      else {
        const r = el.getBoundingClientRect(), vh = innerHeight, pl = $('.kf-gv-player', this.el);
        if (el.closest('.kf-nav, .kf-trilho, .kf-barra')) return;
        const barra = $$('.kf-barra').find(b => b.getClientRects().length), topo = (barra ? barra.getBoundingClientRect().bottom : 0) + 16;
        const fundo = (pl ? Math.min(pl.getBoundingClientRect().top, vh) : vh) - 16;
        if (r.top >= topo && r.bottom <= fundo) return;
        const quer = r.height > fundo - topo ? topo : topo + (fundo - topo - r.height) * .35;
        global.scrollTo({ top: Math.max(0, global.scrollY + r.top - quer), behavior: this.instantaneo || movimentoReduzido() ? 'auto' : 'smooth' });
      }
      if (this.instantaneo) return;
      // espera a rolagem parar
      let y = -1, iguais = 0;
      for (let k = 0; k < 30 && iguais < 3; k++) { await this.esperar(40, vez); const ny = global.scrollY + (el.closest('.kf-ov') ? el.getBoundingClientRect().top : 0); iguais = ny === y ? iguais + 1 : 0; y = ny; }
    },
    clique() {
      const p = $('.kf-gv-ponteiro', this.el); if (!p || this.instantaneo) return;
      const o = document.createElement('i'); o.className = 'kf-gv-onda';
      o.style.left = Math.round(this.pt.x) + 'px'; o.style.top = Math.round(this.pt.y) + 'px';
      this.el.appendChild(o); setTimeout(() => o.remove(), 700);
    },
    maos(vez) {
      const g = this;
      const achar = alvo => { if (typeof alvo === 'function') alvo = alvo(); return typeof alvo === 'string' ? $$(alvo).find(el => el.getClientRects().length) : alvo; };
      const vivo = () => { if (!g.el || vez !== g.vez) throw PARADO; };
      return {
        esperar: ms => g.esperar(ms, vez),
        achar,
        async apontar(alvo) {
          vivo(); const el = achar(alvo); if (!el) return null;
          const ver = (el.offsetWidth < 8 || el.offsetHeight < 8) && el.closest('label') || el;
          await g.rolarAte(ver, vez); vivo();
          g.mover(ver); await g.esperar(900, vez); return el;
        },
        async tocar(alvo, { semClique = false } = {}) {
          const el = await this.apontar(alvo); if (!el) return null;
          g.clique(); await g.esperar(260, vez); vivo();
          if (!semClique) el.click();
          await g.esperar(650, vez); return el;
        },
        async digitar(alvo, texto, { lento = 110 } = {}) {
          const el = await this.apontar(alvo); if (!el) return null;
          g.clique();
          const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set;
          set.call(el, ''); el.dispatchEvent(new InputEvent('input', { bubbles: true }));
          if (g.instantaneo) { set.call(el, String(texto)); el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' })); }
          else for (const ch of String(texto)) { await g.esperar(lento, vez); set.call(el, el.value + ch); el.dispatchEvent(new InputEvent('input', { bubbles: true, data: ch, inputType: 'insertText' })); }
          el.dispatchEvent(new Event('change', { bubbles: true }));
          await g.esperar(450, vez); return el;
        },
        async escolher(alvo, valor) {
          const el = await this.apontar(alvo); if (!el) return null;
          g.clique(); el.value = valor; el.dispatchEvent(new Event('change', { bubbles: true }));
          await g.esperar(700, vez); return el;
        },
        async arrastar(de, para, efeito) {
          const a = await this.apontar(de); if (!a) return null;
          g.el.classList.add('kf-gv-segura'); await g.esperar(600, vez); vivo();
          const b = achar(para); if (!b) { g.el.classList.remove('kf-gv-segura'); return null; }
          g.mover(b); await g.esperar(1000, vez); vivo();
          g.el.classList.remove('kf-gv-segura'); g.clique();
          await g.esperar(200, vez); if (efeito) efeito(); await g.esperar(800, vez); return b;
        },
        destacar: alvo => { vivo(); const el = achar(alvo); if (el) g.mover(el); return el; },
        voltar() { vivo(); },
      };
    },
  };

  /* ================= tela de Ajustes em guias ================= */
  /* As guias comuns ficam sempre nesta ordem, com estes nomes e ícones, em todos os apps.
     As guias próprias de cada app vêm depois, num grupo com o nome do app. */
  const SECOES = [
    { id: 'conta', titulo: 'Conta e perfil', icone: P.pessoa },
    { id: 'sincronizacao', titulo: 'Sincronização e armazenamento', icone: P.nuvem },
    { id: 'aparencia', titulo: 'Aparência', icone: P.aparencia },
    { id: 'preferencias', titulo: 'Preferências gerais', icone: P.preferencias },
    { id: 'notificacoes', titulo: 'Notificações', icone: P.sino },
    { id: 'privacidade', titulo: 'Privacidade e segurança', icone: P.escudo },
    { id: 'feedback', titulo: 'Avaliação e feedback', icone: P.balao },
    { id: 'sobre', titulo: 'Sobre o aplicativo', icone: P.info },
  ];
  const resumoConta = () => syncAtual && syncAtual.ligada() ? `Sem cadastro · GitHub @${syncAtual.estado.login}` : 'Sem cadastro · dados neste aparelho';
  const resumoSincronizacao = () => syncAtual && syncAtual.ligada() ? ESTADOS[estadoNuvem()].rotulo : 'Desligada · dados só neste aparelho';
  function resumoAjustes(id, texto) { if (texto == null) return; $$(`[data-kf-aj-resumo="${id}"]`).forEach(el => { el.textContent = texto; }); }
  const bloco = (titulo, corpo, classe = '') => corpo ? `<div class="kf-bloco ${classe}">${titulo ? `<h3>${esc(titulo)}</h3>` : ''}${corpo}</div>` : '';
  function conteudoComum(id, o) {
    const S = syncAtual, ligada = S && S.ligada(), extra = (o.extras || {})[id] || '';
    if (id === 'conta') return bloco('Sua conta', ligada
      ? `<p class="kf-texto">Você usa o ${esc(C.nome)} sem criar cadastro. Para sincronizar os seus aparelhos, o app usa a sua conta GitHub <b>@${esc(S.estado.login)}</b>.</p><button type="button" class="kf-btn kf-sec" data-kf-aj-ir="sincronizacao">${IC.nuvem}Gerenciar a sincronização</button>`
      : `<p class="kf-texto">Você usa o ${esc(C.nome)} sem criar cadastro: os dados ficam neste aparelho.</p><p class="kf-ajuda">Para usar o app em vários aparelhos, ligue a sincronização com a sua conta GitHub (gratuita).</p><button type="button" class="kf-btn kf-sec" data-kf="sync-ativar">${IC.nuvem}Ligar a sincronização</button>`) + extra;
    if (id === 'sincronizacao') return bloco('Sincronização entre aparelhos', `${estadoNuvemHTML()}${S ? S.cartaoHTML() : ''}`)
      + bloco('Armazenamento neste aparelho', armazenamentoHTML())
      + (C.copia ? bloco('Cópia de segurança', `<p class="kf-ajuda">${esc(C.copia.descricao || 'Baixe um arquivo com os seus dados e guarde onde quiser.')} ${ligada ? 'Com a sincronização ligada, os dados já ficam na nuvem: a cópia é uma garantia extra.' : 'Sem a sincronização, os dados ficam só neste aparelho: guarde uma cópia de vez em quando.'}</p>
          <div class="kf-acoes"><button type="button" class="kf-btn kf-sec" data-kf="copia-baixar">${IC.baixar}Baixar cópia</button><button type="button" class="kf-btn kf-sec" data-kf="copia-restaurar">${IC.subir}Restaurar cópia</button></div>
          <input type="file" accept=".json,application/json" data-kf-copia-arquivo hidden aria-label="Arquivo da cópia de segurança">`) : '') + extra;
    if (id === 'aparencia') return bloco('Tema', tema.seletorHTML()) + extra;
    if (id === 'preferencias') {
      let zona = ''; try { zona = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch {}
      return bloco('Idioma e região', `<dl class="kf-dados"><div><dt>Idioma</dt><dd>Português (Brasil)</dd></div><div><dt>Moeda</dt><dd>Real (R$)</dd></div><div><dt>Data e hora</dt><dd>As do aparelho${zona ? ` (${esc(zona.replace(/_/g, ' '))})` : ''}</dd></div></dl><p class="kf-ajuda">Outros idiomas ainda não estão disponíveis.</p>`)
        + (C.apresentacao ? bloco('Ao abrir o app', `<label class="kf-check"><input type="checkbox" data-kf-apres ${apresLigada() ? 'checked' : ''}><span>Mostrar a apresentação do ${esc(C.nome)} toda vez que o app abrir</span></label><button type="button" class="kf-btn kf-link" data-kf="apresentacao">Ver a apresentação agora</button>`) : '')
        + (C.guia ? bloco('Guia do app', `${C.guia.niveis || emVideo() ? '' : '<p class="kf-ajuda">Um passeio pelas telas, com o app destacando onde tocar. Escolha o tamanho.</p>'}${niveisHTML()}`) : '')
        + bloco('Usar como aplicativo', instalarHTML() || `<p class="kf-ajuda">O ${esc(C.nome)} já está instalado neste aparelho e funciona sem internet.</p>`) + extra;
    }
    if (id === 'notificacoes') return bloco('Notificações', `<p class="kf-texto">${esc(C.textos.notificacoes || `O ${C.nome} não envia notificações para o aparelho. Os avisos aparecem na tela enquanto o app está aberto.`)}</p>`) + extra;
    if (id === 'privacidade') return bloco('Seus dados', `<ul class="kf-lista">${itensPrivacidade().map(t => `<li>${esc(t)}</li>`).join('')}</ul>`)
      + bloco('Segurança', ligada
        ? `<p class="kf-ajuda">A chave da sincronização fica guardada só neste aparelho e dá acesso apenas aos gists da sua conta. Não envie a chave nem o link de outro aparelho para outras pessoas.</p><button type="button" class="kf-btn kf-sec" data-kf="sync-sair">Desconectar este aparelho</button>`
        : `<p class="kf-ajuda">Nenhuma conta está conectada neste aparelho. Os dados não saem daqui, a não ser quando você compartilha um arquivo ou envia uma avaliação.</p>`)
      + extra
      + bloco('Restaurar os padrões de fábrica', `<p class="kf-ajuda">O ${esc(C.nome)} volta como novo neste aparelho: saem os dados, o tema, as preferências e os ajustes. Útil para recomeçar do zero ou antes de devolver ou emprestar o aparelho.</p><button type="button" class="kf-btn kf-perigo-sec" data-kf="restaurar-fabrica">${IC.fabrica}Restaurar padrões de fábrica</button>`);
    if (id === 'feedback') return bloco('', `<p class="kf-texto">Sua mensagem vai direto para quem faz o ${esc(C.nome)}. O balão no alto da tela abre as mesmas opções.</p>${escolhasHTML()}`) + extra;
    if (id === 'sobre') return bloco('', sobreHTML()) + extra;
    return extra;
  }
  function secaoAtiva() { const s = history.state; return s && typeof s.kfAj === 'string' ? s.kfAj : ''; }
  /* o = { extras: { idDaGuia: html }, resumos: { idDaGuia: texto }, produto: [{ id, titulo, icone, resumo, html }] } */
  function ajustesHTML(o = {}) {
    const produto = (o.produto || []).filter(p => p && p.id && p.titulo);
    const todas = [...SECOES, ...produto];
    let ativa = secaoAtiva();
    if (ativa && !todas.some(s => s.id === ativa)) ativa = '';
    const resumos = { conta: resumoConta(), sincronizacao: resumoSincronizacao(), aparencia: tema.nome(), preferencias: C.apresentacao || C.guia ? 'Idioma, apresentação ao abrir e guia do app' : 'Idioma, região e instalação',
      notificacoes: 'Sem notificações no aparelho', privacidade: 'Seus dados, segurança e padrões de fábrica', feedback: resumoFeedback(), sobre: `Versão ${C.versao}`, ...(o.resumos || {}) };
    const item = s => `<li><button type="button" class="kf-aj-item" data-kf-aj-ir="${esc(s.id)}" aria-controls="kf-aj-${esc(s.id)}"${s.id === ativa ? ' aria-current="true"' : ''}>
        <span class="kf-aj-ic"><svg class="kf-i" viewBox="0 0 24 24" aria-hidden="true">${s.icone || P.ajustes}</svg></span>
        <span class="kf-aj-tx"><b>${esc(s.titulo)}</b><small data-kf-aj-resumo="${esc(s.id)}">${esc(s.resumo != null ? s.resumo : resumos[s.id] || '')}</small></span>${IC.chev}</button></li>`;
    const secao = (s, corpo) => `<section class="kf-aj-sec${s.id === ativa ? ' kf-aberta' : ''}" id="kf-aj-${esc(s.id)}" data-kf-aj-sec="${esc(s.id)}" aria-labelledby="kf-aj-t-${esc(s.id)}">
        <div class="kf-aj-sec-h"><button type="button" class="kf-aj-voltar" data-kf-aj-voltar>${IC.voltar}Ajustes</button><h2 id="kf-aj-t-${esc(s.id)}" tabindex="-1">${esc(s.titulo)}</h2></div>
        <div class="kf-aj-corpo">${corpo}</div></section>`;
    return `<div class="kf-aj" data-kf-aj data-ativa="${esc(ativa)}">
      <div class="kf-aj-grade">
        <nav class="kf-aj-lista" aria-label="Guias dos Ajustes">
          ${o.antes || ''}<h1 class="kf-aj-h">Ajustes</h1>
          <p class="kf-aj-grupo" id="kf-aj-g1">Geral</p>
          <ul aria-labelledby="kf-aj-g1">${SECOES.map(item).join('')}</ul>
          ${produto.length ? `<p class="kf-aj-grupo" id="kf-aj-g2">${esc(C.nome)}</p><ul aria-labelledby="kf-aj-g2">${produto.map(item).join('')}</ul>` : ''}
          <p class="kf-aj-versao">${esc(C.nome)} ${esc(C.versao)}</p>
        </nav>
        <div class="kf-aj-paineis">${SECOES.map(s => secao(s, conteudoComum(s.id, o))).join('')}${produto.map(p => secao(p, p.html || '')).join('')}</div>
      </div></div>`;
  }
  const largo = root => root.getBoundingClientRect().width >= 720;
  function marcarAjustes(root) {
    const ativa = root.dataset.ativa || '';
    const vis = ativa || (largo(root) ? (($('.kf-aj-sec', root) || {}).dataset || {}).kfAjSec : '');
    $$('[data-kf-aj-ir]', root).forEach(b => { if (b.closest('.kf-aj-lista')) { if (b.dataset.kfAjIr === vis) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); } });
    $$('.kf-aj-sec', root).forEach(s => s.classList.toggle('kf-aberta', s.dataset.kfAjSec === ativa));
  }
  function abrirSecao(id, { foco = true } = {}) {
    const root = $('[data-kf-aj]');
    if (!root || !$(`[data-kf-aj-sec="${CSS.escape(id)}"]`, root)) return false;
    const muda = root.dataset.ativa !== id;
    root.dataset.ativa = id;
    marcarAjustes(root);
    if (muda) {
      const st = { ...(history.state || {}), kfAj: id };
      if (largo(root)) { delete st.kfAjPush; history.replaceState(st, ''); }
      else { st.kfAjPush = true; history.pushState(st, ''); }
    }
    const sec = $(`[data-kf-aj-sec="${CSS.escape(id)}"]`, root);
    if (muda) entrar(sec, { de: 'lado' });
    if (!largo(root)) window.scrollTo(0, 0);
    else { const r = sec.getBoundingClientRect(); if (r.top < 0 || r.top > window.innerHeight * .6) sec.scrollIntoView({ block: 'start' }); }
    if (foco) { const h = $('h2', sec); try { h.focus({ preventScroll: true }); } catch {} }
    return true;
  }
  function voltarLista(root) {
    const id = root.dataset.ativa;
    if (history.state && history.state.kfAjPush) { history.back(); return; }
    const st = { ...(history.state || {}) }; delete st.kfAj; delete st.kfAjPush;
    history.replaceState(st, '');
    root.dataset.ativa = ''; marcarAjustes(root); window.scrollTo(0, 0);
    if (!largo(root)) entrar($('.kf-aj-lista', root), { de: 'lado' });
    const b = $(`.kf-aj-lista [data-kf-aj-ir="${CSS.escape(id || '')}"]`, root); if (b) b.focus({ preventScroll: true });
  }
  window.addEventListener('popstate', () => {
    const root = $('[data-kf-aj]'); if (!root) return;
    const antes = root.dataset.ativa;
    root.dataset.ativa = secaoAtiva(); marcarAjustes(root);
    if (antes && !root.dataset.ativa) { const b = $(`.kf-aj-lista [data-kf-aj-ir="${CSS.escape(antes)}"]`, root); if (b) b.focus({ preventScroll: true }); if (!largo(root)) entrar($('.kf-aj-lista', root), { de: 'lado' }); }
    else if (root.dataset.ativa && root.dataset.ativa !== antes) entrar($(`[data-kf-aj-sec="${CSS.escape(root.dataset.ativa)}"]`, root), { de: 'lado' });
  });
  window.addEventListener('resize', () => { const root = $('[data-kf-aj]'); if (root) marcarAjustes(root); });
  /* depois de desenhar a tela de Ajustes, o app chama ajustes.ligar(raiz) */
  function ligarAjustes(root = document) {
    const r = root.matches && root.matches('[data-kf-aj]') ? root : $('[data-kf-aj]', root);
    if (r) marcarAjustes(r);
  }

  /* ================= sincronização entre aparelhos ================= */
  /* Os dados vão para um gist secreto da conta GitHub do usuário, criptografados no aparelho (AES-GCM 256,
     chave derivada do código de acesso com PBKDF2). Cada app decide como junta os dados (função aplicar);
     o kit cuida da conexão, da criptografia, do envio, do estado da nuvem e dos textos. O formato do arquivo é o mesmo
     das versões anteriores do Elétrica Fácil e do Estudo Fácil, então aparelhos com versões diferentes continuam se entendendo. */
  let syncAtual = null;
  function criarSync(cfg) {
    const ARQ = cfg.app + '.json';
    const TOKEN_URL = 'https://github.com/settings/tokens/new?scopes=gist&description=' + encodeURIComponent(cfg.nome);
    const est = Object.assign({ token: '', gistId: '', login: '', lastSync: 0, err: '', st: {}, del: {}, tipOff: false, sujo: 0 }, ler(cfg.chave, {}) || {});
    if (!est.st || typeof est.st !== 'object') est.st = {};
    if (!est.del || typeof est.del !== 'object') est.del = {};
    let timer = null, ocupado = null, deNovo = false, chaveC = null, pendente = false;
    let situacao = est.err ? (est.err === 'offline' ? 'offline' : 'error') : 'ok';
    const ligada = () => !!est.token && !apagando;
    const salvar = () => { if (!apagando) gravar(cfg.chave, est); };
    const avisa = m => (cfg.toast || avisar)(m);
    /* o app chama agendar() a cada alteração: a nuvem passa a "pendente" até a próxima sincronização dar certo */
    function agendar(ms = 2500) {
      if (!ligada()) return;
      est.sujo = Date.now(); salvar();
      clearTimeout(timer); timer = setTimeout(() => agora(), ms);
      atualizarTopo();
    }

    const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
    const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    async function chaveCripto() {
      if (chaveC && chaveC.t === est.token && chaveC.l === est.login) return chaveC.k;
      const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(est.token), 'PBKDF2', false, ['deriveKey']);
      const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: new TextEncoder().encode(cfg.app + ':' + (est.login || '').toLowerCase()), iterations: 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      chaveC = { t: est.token, l: est.login, k };
      return k;
    }
    async function selar(obj) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await chaveCripto(), new TextEncoder().encode(JSON.stringify(obj)));
      return JSON.stringify({ app: cfg.app, v: 1, enc: 'AES-GCM', iv: b64(iv), data: b64(new Uint8Array(data)) });
    }
    async function abrir(texto) {
      let j; try { j = JSON.parse(texto); } catch { throw Object.assign(new Error('formato'), { code: 'format' }); }
      if (!j || j.app !== cfg.app || !j.data) throw Object.assign(new Error('formato'), { code: 'format' });
      try {
        const claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(j.iv) }, await chaveCripto(), unb64(j.data));
        return JSON.parse(new TextDecoder().decode(claro));
      } catch { throw Object.assign(new Error('chave'), { code: 'key' }); }
    }
    async function gh(caminho, opt = {}, token = est.token) {
      let r;
      try {
        r = await fetch('https://api.github.com' + caminho, { cache: 'no-store', ...opt,
          headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token, ...(opt.body ? { 'Content-Type': 'application/json' } : {}) } });
      } catch { throw Object.assign(new Error('offline'), { code: 'offline' }); }
      if (r.status === 401) throw Object.assign(new Error('auth'), { code: 'auth' });
      if (r.status === 404) throw Object.assign(new Error('404'), { code: '404' });
      if (!r.ok) throw Object.assign(new Error('http ' + r.status), { code: r.status === 403 ? 'scope' : 'http' });
      return { json: await r.json(), headers: r.headers };
    }
    async function acharGist() {
      for (let pg = 1; pg <= 10; pg++) {
        const { json } = await gh(`/gists?per_page=100&page=${pg}`);
        const g = json.find(x => x.files && x.files[ARQ]);
        if (g) return g.id;
        if (json.length < 100) return '';
      }
      return '';
    }
    async function lerRemoto() {
      const { json } = await gh('/gists/' + est.gistId);
      const f = json.files && json.files[ARQ];
      if (!f) throw Object.assign(new Error('404'), { code: '404' });
      let texto = f.content;
      if (f.truncated) { try { texto = await (await fetch(f.raw_url, { cache: 'no-store' })).text(); } catch { throw Object.assign(new Error('offline'), { code: 'offline' }); } }
      return abrir(texto);
    }
    async function gravarRemoto(obj) {
      const files = { [ARQ]: { content: await selar(obj) } };
      if (est.gistId) {
        try { await gh('/gists/' + est.gistId, { method: 'PATCH', body: JSON.stringify({ files }) }); return; }
        catch (e) { if (e.code !== '404') throw e; }
      }
      const { json } = await gh('/gists', { method: 'POST', body: JSON.stringify({ description: `${cfg.nome} · dados do app, criptografados (não apague)`, public: false, files }) });
      est.gistId = json.id;
    }
    function agora(opts = {}) {
      if (!ligada()) return Promise.resolve(false);
      if (ocupado) { deNovo = true; return ocupado; }
      clearTimeout(timer);
      if (cfg.carimbar) cfg.carimbar();
      const inicio = Date.now();
      ocupado = (async () => {
        definirSituacao('busy');
        let mudou = false, ok = false;
        try {
          if (!est.gistId) est.gistId = await acharGist();
          let remoto = null;
          if (est.gistId) {
            try { remoto = await lerRemoto(); }
            catch (e) {
              if (e.code === '404') est.gistId = '';
              // chave nova (a antiga venceu): a nuvem é regravada com os dados deste aparelho
              else if (e.code === 'key' || e.code === 'format') remoto = null;
              else throw e;
            }
          }
          if (remoto) mudou = !!cfg.aplicar(remoto, { primeira: !est.lastSync });
          const saida = cfg.pacote();
          if (!remoto || !cfg.mesmo(saida, remoto)) await gravarRemoto(saida);
          est.lastSync = Date.now(); est.err = ''; ok = true;
          // o que mudou durante a sincronização continua pendente para a próxima
          if (est.sujo && est.sujo <= inicio) est.sujo = 0;
          salvar();
          definirSituacao('ok');
        } catch (e) {
          est.err = e.code || 'http';
          salvar();
          definirSituacao(est.err === 'offline' ? 'offline' : 'error');
          if (opts.manual) avisa(textoErro());
        }
        salvar();
        if (mudou) aposRemoto(opts.quiet);
        return ok;
      })();
      return ocupado.finally(() => { ocupado = null; if (deNovo) { deNovo = false; agendar(400); } });
    }
    const estaOcupado = () => dialogoAberto() || (cfg.ocupado ? !!cfg.ocupado() : false);
    function aposRemoto(quiet) {
      if (estaOcupado()) { pendente = true; return; }
      pendente = false;
      if (cfg.redesenhar) cfg.redesenhar();
      if (!quiet) avisa('Atualizado com seus outros aparelhos.');
    }
    setInterval(() => { if (pendente && !estaOcupado()) aposRemoto(true); }, 1500);
    function textoErro() {
      return { offline: 'Sem internet agora. Sincroniza quando a conexão voltar.',
        auth: 'A chave do GitHub não vale mais. Crie uma nova e cole em Ajustes, Sincronização e armazenamento.',
        scope: 'A chave do GitHub não tem a permissão gist. Crie outra marcando gist.' }[est.err] || 'Não foi possível sincronizar agora. Tente de novo em instantes.';
    }
    function texto() { return detalheNuvem(); }
    const rotuloCurto = () => ESTADOS[estadoNuvem()].rotulo;
    function definirSituacao(s) {
      situacao = s;
      if (cfg.aoEstado) { try { cfg.aoEstado(estadoNuvem()); } catch (e) { console.warn(e); } }
      atualizarTopo();
    }
    /* chave já usada por outro app da família neste aparelho (os apps dividem o mesmo endereço) */
    function chaveIrma() {
      for (const f of FAMILIA) {
        if (f.app === cfg.app) continue;
        const s = ler(f.prefixo + 'sync', null);
        if (s && s.token && s.login) return { token: s.token, login: s.login, nome: f.nome };
      }
      return null;
    }
    async function conectar(token) {
      token = String(token || '').trim().replace(/\s/g, '');
      if (!/^(ghp_|github_pat_|gho_)\w{20,}$/.test(token)) { avisa('Essa não parece uma chave do GitHub. Ela começa com ghp_.'); return false; }
      let login = '';
      try {
        const { json, headers } = await gh('/user', {}, token);
        const escopos = headers.get('x-oauth-scopes');
        if (escopos !== null && !/\bgist\b/.test(escopos)) { avisa('Essa chave não tem a permissão gist. Crie outra marcando gist.'); return false; }
        login = json.login || '';
      } catch (e) {
        avisa(e.code === 'offline' ? 'Sem internet. Conecte quando estiver on-line.' : 'O GitHub não aceitou essa chave. Confira se copiou inteira.');
        return false;
      }
      const mesma = est.login && est.login.toLowerCase() === login.toLowerCase();
      // trocar a chave na mesma conta mantém o histórico; outra conta começa do zero
      Object.assign(est, { token, login, err: '' }, mesma ? {} : { gistId: '', lastSync: 0 });
      chaveC = null; salvar();
      atualizarTopo();
      const tinha = est.lastSync;
      const ok = await agora({ quiet: true });
      if (ok) avisa(tinha ? 'Chave atualizada.' : (cfg.textoLigada ? cfg.textoLigada() : 'Sincronização ligada. Seus aparelhos agora têm os mesmos dados.'));
      else avisa(textoErro());
      if (cfg.redesenhar) cfg.redesenhar();
      atualizarTopo();
      return true;
    }
    function dialogoConectar() {
      const irma = !ligada() ? chaveIrma() : null;
      abrirDialogo({ titulo: 'Usar em vários aparelhos', classe: 'kf-sync', nome: 'conectar',
        corpo: `${irma ? `<div class="kf-aviso kf-ok">${IC.check}<div><p><b>Você já sincroniza o ${esc(irma.nome)} neste aparelho.</b> Dá para usar a mesma chave, da conta @${esc(irma.login)}. Os dados do ${esc(cfg.nome)} ficam num arquivo separado.</p><button type="button" class="kf-btn kf-pri kf-p" data-kf-irma>Usar a mesma chave</button></div></div>` : ''}
          <ol class="kf-passos">
            <li><b>Crie uma chave de acesso no GitHub</b><span>Na página que vai abrir, em <b>Expiration</b> escolha <b>No expiration</b>. Deixe marcada só a opção <b>gist</b> e toque em <b>Generate token</b>, no fim da página. Se ainda não tem conta no GitHub, crie uma (é gratuita).</span>
              <a class="kf-btn kf-sec kf-p" href="${TOKEN_URL}" target="_blank" rel="noopener">${IC.externo}Abrir o GitHub</a></li>
            <li><b>Copie a chave e cole aqui</b><span>Ela começa com <b>ghp_</b>. A mesma chave serve para todos os apps da família Fácil.</span>
              <input id="kf-token" class="kf-entrada" type="text" placeholder="ghp_…" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Chave do GitHub"></li>
            <li><b>Nos outros aparelhos</b><span>Depois de conectar, toque em <b>Outro aparelho</b> para mandar um link para você mesmo, ou cole a mesma chave.</span></li>
          </ol>
          <p class="kf-ajuda">${esc(cfg.dados ? maiuscula(cfg.dados) : 'Os dados')} ficam num gist secreto da sua conta, criptografados com a sua chave. O gist não aparece no seu perfil e só os seus aparelhos conseguem ler.</p>`,
        pe: `<button type="button" class="kf-btn kf-sec" data-kf-fechar>Cancelar</button><button type="button" class="kf-btn kf-pri" data-kf-conectar>Conectar</button>`,
        aoMontar: d => {
          const bt = $('[data-kf-conectar]', d), inp = $('#kf-token', d);
          const ir = async v => {
            bt.disabled = true; bt.textContent = 'Conectando…';
            if (await conectar(v ?? inp.value)) fecharDialogo(true);
            else if (document.contains(bt)) { bt.disabled = false; bt.textContent = 'Conectar'; }
          };
          bt.onclick = () => ir();
          inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ir(); } });
          const bi = $('[data-kf-irma]', d); if (bi) bi.onclick = () => ir(irma.token);
        } });
    }
    function dialogoLink() {
      const link = `${location.origin}${location.pathname}#/conectar/${encodeURIComponent(est.token)}`;
      abrirDialogo({ titulo: 'Conectar outro aparelho', classe: 'kf-curto', nome: 'link',
        corpo: `<p class="kf-texto">Mande este link para você mesmo e abra no outro aparelho. Ele entra com os mesmos dados.</p>
          <div class="kf-aviso kf-ruim">${IC.alerta}<p><b>O link dá acesso aos seus dados.</b> Não envie para outras pessoas.</p></div>
          <p class="kf-ajuda">Se no outro aparelho o app estiver instalado na tela de início, abra o app, vá em Ajustes, Sincronização e armazenamento, e cole a chave.</p>`,
        pe: `<button type="button" class="kf-btn kf-sec" data-kf-chave>${IC.copiar}Copiar chave</button><button type="button" class="kf-btn kf-pri" data-kf-link>${IC.link}Enviar link</button>`,
        aoMontar: d => {
          $('[data-kf-chave]', d).onclick = () => copiar(est.token, 'Chave copiada.');
          $('[data-kf-link]', d).onclick = async () => {
            const t = `Link para conectar o ${cfg.nome} neste aparelho: ${link}`;
            if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
            copiar(link, 'Link copiado. Cole numa conversa com você mesmo.');
          };
        } });
    }
    function desconectar() {
      confirmar({ titulo: 'Desconectar este aparelho?', texto: 'Os dados continuam neste aparelho e na nuvem, mas as mudanças deixam de passar de um para o outro.', ok: 'Desconectar', perigo: true,
        aoConfirmar: () => {
          Object.assign(est, { token: '', gistId: '', lastSync: 0, err: '', sujo: 0 }); chaveC = null; salvar();
          situacao = 'ok';
          if (cfg.redesenhar) cfg.redesenhar();
          atualizarTopo();
          avisa('Aparelho desconectado.');
        } });
    }
    function resumo() { return ligada() ? `Ligada · @${est.login}` : 'Desligada · use o app em vários aparelhos'; }
    /* conteúdo do cartão de sincronização da tela de Ajustes (o kit põe o estado da nuvem antes dele) */
    function cartaoHTML() {
      if (!ligada()) return `<p class="kf-ajuda">Conecte sua conta GitHub e tenha ${esc(cfg.dados || 'os mesmos dados')} no celular, no tablet e no computador. O que você muda num aparelho aparece nos outros.</p>
        ${cfg.observacao ? `<p class="kf-ajuda">${esc(cfg.observacao)}</p>` : ''}
        <button type="button" class="kf-btn kf-pri" data-kf="sync-ativar">${IC.nuvem}Ativar sincronização</button>`;
      return `<dl class="kf-dados"><div><dt>Conta</dt><dd>GitHub <b>@${esc(est.login)}</b>${est.err === 'auth' ? ' · <b class="kf-ruim">parada</b>' : ''}</dd></div>
          <div><dt>Última sincronização</dt><dd data-kf-ultima>${est.lastSync ? esc(maiuscula(haQuanto(est.lastSync))) : 'Nunca'}</dd></div></dl>
        <p class="kf-so-leitor" data-kf-sync-status aria-live="polite">${esc(texto())}</p>
        ${cfg.observacao ? `<p class="kf-ajuda">${esc(cfg.observacao)}</p>` : ''}
        ${est.err === 'auth' ? `<button type="button" class="kf-btn kf-pri" data-kf="sync-ativar">Colar chave nova</button>` : ''}
        <div class="kf-acoes"><button type="button" class="kf-btn kf-sec" data-kf="sync-agora">${IC.atualizar}Sincronizar agora</button><button type="button" class="kf-btn kf-sec" data-kf="sync-link">${IC.celular}Outro aparelho</button></div>
        <button type="button" class="kf-btn kf-link" data-kf="sync-sair">Desconectar este aparelho</button>`;
    }
    /* link "Conectar outro aparelho": a chave vem depois do #, que não sai do aparelho */
    function tokenDoLink() {
      const m = location.hash.match(/^#\/conectar\/(.+)$/);
      if (!m) return '';
      try { return decodeURIComponent(m[1]); } catch { return ''; }
    }
    function iniciarSync({ token = '', silencioso = true, textoConfirmar } = {}) {
      if (token && token !== est.token) confirmar({ titulo: 'Conectar este aparelho?', texto: textoConfirmar || 'Os dados deste aparelho se juntam aos da nuvem.', ok: 'Conectar', aoConfirmar: () => conectar(token) });
      else if (token) avisa('Este aparelho já está conectado.');
      else if (ligada()) agora({ quiet: silencioso });
    }
    function parar() { clearTimeout(timer); timer = null; }
    document.addEventListener('visibilitychange', () => {
      if (!ligada()) return;
      if (document.visibilityState === 'visible') { if (Date.now() - (est.lastSync || 0) > 10000) agora({ quiet: false }); }
      else if (timer) agora();
    });
    window.addEventListener('online', () => { if (ligada()) agora(); });
    window.addEventListener('storage', e => { if (e.key === cfg.chave) { const n = ler(cfg.chave, {}) || {}; Object.assign(est, n); chaveC = null; atualizarTopo(); } });
    setInterval(() => { if (ligada() && document.visibilityState === 'visible' && !ocupado) agora(); }, 60000);
    setInterval(() => { if ($('[data-kf-estado-nuvem]') || (atual && atual.nome === 'nuvem')) atualizarTopo(); }, 30000);
    const api = { estado: est, ligada, salvar, agendar, agora, situacao: () => situacao, texto, rotuloCurto, resumo, cartaoHTML,
      dialogoConectar, dialogoLink, desconectar, conectar, tokenDoLink, iniciar: iniciarSync, textoErro, _parar: parar };
    syncAtual = api;
    return api;
  }

  document.addEventListener('change', e => { const i = e.target && e.target.closest && e.target.closest('[data-kf-apres]'); if (i) apresDefinir(i.checked); });
  /* ================= ações dos botões do kit (data-kf="…") ================= */
  document.addEventListener('click', e => {
    if (!e.target.closest) return;
    const ir = e.target.closest('[data-kf-aj-ir]');
    if (ir) { e.preventDefault(); abrirSecao(ir.dataset.kfAjIr); return; }
    const vo = e.target.closest('[data-kf-aj-voltar]');
    if (vo) { e.preventDefault(); const root = vo.closest('[data-kf-aj]'); if (root) voltarLista(root); return; }
    const b = e.target.closest('[data-kf]');
    if (!b) return;
    const a = b.dataset.kf;
    const S = syncAtual;
    const acoes = {
      avaliar: () => abrirFeedback({ tipo: 'avaliar' }),
      problema: () => abrirFeedback({ tipo: 'problema' }),
      feedback: () => abrirEscolhaFeedback(),
      nuvem: () => abrirDialogoNuvem(),
      ajustes: () => {
        // na navegação, tocar em Ajustes já aberto volta para a lista de guias (como qualquer item da barra)
        if (b.closest('.kf-nav,.kf-trilho') && C.emAjustes && C.emAjustes()) { const root = $('[data-kf-aj]'); if (root && root.dataset.ativa && !largo(root)) voltarLista(root); return; }
        if (typeof C.abrirAjustes === 'function') C.abrirAjustes();
      },
      apoio: () => abrirApoio(),
      novidades: () => abrirNovidades(),
      apresentacao: () => abrirApresentacao(),
      guia: () => escolherGuia(),
      'guia-1': () => guia.iniciar(1), 'guia-2': () => guia.iniciar(2), 'guia-3': () => guia.iniciar(3),
      'ajustes-sincronizacao': () => { fecharDialogo(true); irAjustes('sincronizacao'); },
      sobre: () => abrirSobre(),
      tema: () => tema.definir(b.dataset.v),
      instalar: () => instalar(),
      'sync-ativar': () => S && S.dialogoConectar(),
      'sync-agora': async () => { if (S && await S.agora({ manual: true, quiet: true })) avisar('Tudo sincronizado.'); },
      'sync-link': () => S && S.dialogoLink(),
      'sync-sair': () => S && S.desconectar(),
      'copia-baixar': () => { if (C.copia && C.copia.baixar) C.copia.baixar(); },
      // o ouvinte vai direto no campo: se o app redesenhar a tela enquanto o seletor de arquivos está aberto
      // (no celular a página fica escondida), o campo antigo sai da página e o aviso não chegaria ao documento
      'copia-restaurar': () => { const i = b.closest('.kf-bloco') && $('[data-kf-copia-arquivo]', b.closest('.kf-bloco')); if (i) { i.addEventListener('change', aoEscolherCopia); i.click(); } },
      'restaurar-fabrica': () => apagarDadosDoAparelho(),
      'apagar-aparelho': () => apagarDadosDoAparelho(),
    };
    if (!acoes[a]) return;
    e.preventDefault();
    acoes[a]();
  });
  function aoEscolherCopia(e) {
    if (e.kfCopia) return; // o mesmo aviso pode passar pelo campo e pelo documento
    e.kfCopia = true;
    const i = e.target, f = i.files && i.files[0]; i.value = '';
    if (f && C.copia && C.copia.restaurar) C.copia.restaurar(f);
  }
  document.addEventListener('change', e => { const i = e.target; if (i && i.matches && i.matches('[data-kf-copia-arquivo]')) aoEscolherCopia(e); });

  /* ================= Kit 2.5: movimento comum ================= */
  const semMovimento = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
  // uma curva só para tudo o que abre, fecha e rola: começa macio, desliza e pousa devagar (a mesma no CSS e no código)
  const MOV = { ms: 600, bz: [.45, 0, .2, 1] };  // Kit 0.7.0: um relógio só (Código, Art. 72, § 1º)
  MOV.css = `cubic-bezier(${MOV.bz.join(',')})`;
  MOV.curva = (() => {
    const [x1, y1, x2, y2] = MOV.bz, B = (u, a, b) => 3 * (1 - u) * (1 - u) * u * a + 3 * (1 - u) * u * u * b + u * u * u;
    return t => {
      if (t <= 0) return 0; if (t >= 1) return 1;
      let lo = 0, hi = 1, u = t;
      for (let i = 0; i < 24; i++) { const x = B(u, x1, x2); if (Math.abs(x - t) < 1e-5) break; if (x < t) lo = u; else hi = u; u = (lo + hi) / 2; }
      return B(u, y1, y2);
    };
  })();

  /* ================= Kit 2.6: movimento em tudo =================
     Kit 0.7.0: um relógio só. MOV.ms e MOV.curto valem 600 ms para tudo o que abre ou fecha; MOV.toque (280 ms) fica
     para o que não abre nem fecha (carrossel, arrastar e soltar). Antes eram MOV.ms (560 ms) para o que cresce ou rola e MOV.curto (280 ms)
     para o que aparece ou some (telas, guias, menus, listas, calendário, janelas, avisos).
     entrar(el): o conteúdo chega subindo de leve e aparecendo; o app chama a cada troca de tela ou guia.
     Para o que some, o Kit desenha um "fantasma" (cópia sem ids, papéis nem dados) que sai sozinho: o elemento de
     verdade já saiu do lugar, então o código e os testes nunca esperam a animação. */
  MOV.curto = 600;
  const MOV_SAIDA = 600;
  // o que não abre nem fecha (carrossel, arrastar e soltar) fica fora do relógio de 600 ms (Art. 72, § 2º)
  MOV.toque = 280;
  function entrar(el, { de = 'baixo' } = {}) {
    if (!el || !el.animate || semMovimento()) return;
    // 'tela': só a opacidade (deslocar a tela inteira levaria junto os botões fixos, como o de criar)
    if (de === 'tela') { el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: MOV.curto, easing: MOV.css }); return; }
    const t = de === 'lado' ? 'translateX(14px)' : de === 'cima' ? 'translateY(-6px)' : 'translateY(10px)';
    el.animate([{ opacity: 0, transform: t }, { opacity: 1, transform: 'none' }], { duration: MOV.curto, easing: MOV.css });
  }
  function caixaSaidas() {
    let c = document.getElementById('kf-saidas');
    if (!c) { c = document.createElement('div'); c.id = 'kf-saidas'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); }
    else if (c.nextElementSibling) document.body.appendChild(c);
    return c;
  }
  /* cópia que só serve para ser vista saindo: sem ids, papéis, dados nem foco.
     Kit 0.8.0 (Proposta 3 do Conta Fácil, item 1): ficam as marcas de campo já ligado (data-kf-esc, data-kf-data,
     data-kf-hora e data-kf-nativa). Sem elas, a lista de escolha, a data e a hora tomavam o campo da cópia por um campo
     novo e montavam outra lista; a cópia ganhava uma linha e a janela pulava para cima ao fechar. */
  const MARCAS_FANTASMA = new Set(['data-kf-esc', 'data-kf-data', 'data-kf-hora', 'data-kf-nativa']);
  /* Kit 0.9.2 (fila do Kit, 12; auditoria CF-1 do Conta Fácil): ficam também os estados que o desenho usa (marcado,
     escolhido, aberto, atual, inválido). Sem eles, a cópia mudava de cara no primeiro quadro da saída: no Conta, ao
     lançar um item, as caixas marcadas ficavam vazias e o segmento escolhido perdia o realce. A cópia está dentro de
     #kf-saidas (aria-hidden) e inert: os estados não chegam ao leitor de tela. */
  const ESTADOS_FANTASMA = new Set(['aria-pressed', 'aria-checked', 'aria-selected', 'aria-expanded', 'aria-current', 'aria-invalid', 'aria-disabled']);
  function fantasma(el, trocaClasse = {}) {
    const f = el.cloneNode(true);
    [f, ...f.querySelectorAll('*')].forEach(n => {
      [...n.attributes].forEach(a => { if (MARCAS_FANTASMA.has(a.name) || ESTADOS_FANTASMA.has(a.name)) return; if (a.name === 'id' || a.name === 'for' || a.name === 'role' || a.name === 'name' || a.name.startsWith('data-') || a.name.startsWith('aria-')) n.removeAttribute(a.name); });
      Object.entries(trocaClasse).forEach(([de, para]) => { if (n.classList.contains(de)) { n.classList.remove(de); n.classList.add(para); } });
    });
    f.setAttribute('inert', ''); f.style.pointerEvents = 'none';
    return f;
  }
  // listas e calendários que fecham: o fantasma some subindo de leve, no mesmo lugar
  function sairLista(el, trocaClasse) {
    if (semMovimento() || !el.animate || el.hidden) return;
    const r = el.getBoundingClientRect(); if (!r.width) return;
    const f = fantasma(el, trocaClasse);
    Object.assign(f.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: '0', zIndex: 84, overflow: 'hidden' });
    f.hidden = false;
    caixaSaidas().appendChild(f);
    f.scrollTop = el.scrollTop;
    const a = f.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: MOV_SAIDA, easing: MOV.css, fill: 'forwards' });
    a.onfinish = a.oncancel = () => f.remove();
    setTimeout(() => f.remove(), MOV_SAIDA + 200);
  }

  /* ================= Kit 2.5: lista de escolha =================
     Toda <select> dos apps vira a lista do Kit, igual em iPhone, Android e computador (a do sistema muda de um
     aparelho para outro). A <select> continua no lugar, escondida, guardando o valor: o app lê e muda .value, troca as
     opções e ouve "change" como antes, e a lista acompanha. Ela abre dentro da tela (não por cima), então nunca fica
     cortada numa janela. Teclado: Enter, espaço ou seta abre; setas, Home, End e a primeira letra andam; Enter escolhe;
     Esc fecha. Grupos (<optgroup>) aparecem como títulos. Para manter a do sistema: data-kf-nativa na <select>.
     Opção com hidden (<option value="" hidden>Escolha…</option>) é só o texto do botão: não aparece na lista. */
  const VALOR_SELECT = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  const INDICE_SELECT = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');
  const SETA = '<svg class="kf-i" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  function escolhaLigar(raiz) {
    $$('select:not([data-kf-esc]):not([data-kf-nativa]):not([multiple])', raiz || document).forEach(sel => {
      if (sel.closest('#kf-saidas')) return;  // cópia de saída: nunca é ligada
      sel.setAttribute('data-kf-esc', ''); sel.hidden = true; sel.tabIndex = -1;
      const w = document.createElement('div'); w.className = 'kf-esc';
      const id = (sel.id || 'kf-esc-' + novoId()) + '-esc';
      w.innerHTML = `<button type="button" class="kf-esc-btn" id="${id}" aria-haspopup="listbox" aria-expanded="false"><span class="kf-esc-v"></span>${SETA}</button><div class="kf-esc-lista" role="listbox" hidden></div>`;
      sel.after(w);
      const btn = $('.kf-esc-btn', w), lista = $('.kf-esc-lista', w);
      // nome acessível: o rótulo do campo passa a apontar para o botão
      const lb = sel.id && document.querySelector(`label[for="${CSS.escape(sel.id)}"]`);
      if (lb) { lb.htmlFor = id; lb.id = lb.id || id + '-l'; lista.setAttribute('aria-labelledby', lb.id); }
      else {
        const pai = sel.closest('label'), cp = pai && pai.cloneNode(true);
        if (cp) $$('select, .kf-esc', cp).forEach(x => x.remove());
        const nome = sel.getAttribute('aria-label') || (cp && cp.textContent.trim().replace(/\s+/g, ' ')) || '';
        if (nome) { btn.setAttribute('aria-label', nome); lista.setAttribute('aria-label', nome); }
      }
      const opcoes = () => [...sel.options];
      const pinta = () => {
        const o = sel.options[INDICE_SELECT.get.call(sel)];
        $('.kf-esc-v', btn).textContent = o ? o.textContent : '';
        btn.classList.toggle('kf-esc-vazio', !o || o.hidden);
        btn.disabled = sel.disabled;
        if (!lista.hidden) monta();
      };
      const monta = () => {
        let grupo = null;
        lista.innerHTML = opcoes().map((o, k) => {
          let h = '';
          const g = o.parentElement && o.parentElement.tagName === 'OPTGROUP' ? o.parentElement : null;
          if (g !== grupo) { grupo = g; if (g) h += `<div class="kf-esc-grupo" role="presentation">${esc(g.label)}</div>`; }
          if (o.hidden || !o.textContent.trim()) return h;
          return h + `<button type="button" role="option" class="kf-esc-op" data-k="${k}" aria-selected="${o.selected}" ${o.disabled || (g && g.disabled) ? 'aria-disabled="true"' : ''} tabindex="-1"><span>${esc(o.textContent)}</span>${o.selected ? IC.check : ''}</button>`;
        }).join('');
      };
      const abre = () => {
        if (sel.disabled) return;
        $$('.kf-esc.kf-aberta').forEach(x => { if (x !== w && x._fecha) x._fecha(false); });
        monta(); lista.hidden = false; btn.setAttribute('aria-expanded', 'true'); w.classList.add('kf-aberta');
        entrar(lista, { de: 'cima' });
        const at = $('[aria-selected="true"]:not([aria-disabled])', lista) || $('.kf-esc-op:not([aria-disabled])', lista);
        if (at) { at.focus({ preventScroll: true }); lista.scrollTop = at.offsetTop - lista.clientHeight / 2 + at.offsetHeight / 2; }
        requestAnimationFrame(() => { const r = lista.getBoundingClientRect(); if (r.bottom > innerHeight - 8) lista.scrollIntoView({ block: 'nearest', behavior: semMovimento() ? 'auto' : 'smooth' }); });
      };
      const fecha = foco => { if (lista.hidden) return; sairLista(lista, { 'kf-esc-lista': 'kf-esc-lista-x', 'kf-esc-op': 'kf-esc-op-x' }); lista.hidden = true; btn.setAttribute('aria-expanded', 'false'); w.classList.remove('kf-aberta'); if (foco) btn.focus(); };
      w._fecha = fecha;
      const escolhe = k => {
        const o = sel.options[k]; if (!o || o.disabled) return;
        fecha(true);
        if (INDICE_SELECT.get.call(sel) !== k) { INDICE_SELECT.set.call(sel, k); pinta(); sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); }
      };
      btn.addEventListener('click', e => { e.preventDefault(); lista.hidden ? abre() : fecha(true); });
      btn.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); abre(); } });
      lista.addEventListener('click', e => { e.preventDefault(); const b = e.target.closest('.kf-esc-op'); if (b) escolhe(+b.dataset.k); });
      lista.addEventListener('keydown', e => {
        const ops = $$('.kf-esc-op:not([aria-disabled])', lista), i = ops.indexOf(document.activeElement);
        const ir = b => { if (b) b.focus(); };
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); ir(ops[Math.max(0, Math.min(ops.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))]); }
        else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); ir(e.key === 'Home' ? ops[0] : ops[ops.length - 1]); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fecha(true); }
        else if (e.key === 'Tab') fecha(false);
        else if (e.key.length === 1 && /\S/.test(e.key)) {
          const tira = x => x.textContent.trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[̀-ͯ]/g, '');
          const L = tira({ textContent: e.key });
          ir(ops.find((b, k) => k > i && tira(b).startsWith(L)) || ops.find(b => tira(b).startsWith(L)));
        }
      });
      w.addEventListener('focusout', e => { if (e.relatedTarget && !w.contains(e.relatedTarget)) fecha(false); });
      // mudanças feitas pelo app (valor, opções, desligar) aparecem na lista
      Object.defineProperty(sel, 'value', { configurable: true, get() { return VALOR_SELECT.get.call(this); }, set(v) { VALOR_SELECT.set.call(this, v); pinta(); } });
      Object.defineProperty(sel, 'selectedIndex', { configurable: true, get() { return INDICE_SELECT.get.call(this); }, set(v) { INDICE_SELECT.set.call(this, v); pinta(); } });
      new MutationObserver(pinta).observe(sel, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'selected'] });
      sel.addEventListener('change', pinta);
      pinta();
    });
  }
  // tocar fora fecha a lista aberta
  document.addEventListener('pointerdown', e => { $$('.kf-esc.kf-aberta').forEach(w => { if (!w.contains(e.target) && w._fecha) w._fecha(false); }); }, true);
  // toda <select> que entra na página vira a lista do Kit, sem o app precisar chamar nada
  const vigiarEscolhas = () => {
    escolhaLigar(document);
    new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && (n.tagName === 'SELECT' || n.querySelector && n.querySelector('select'))))) escolhaLigar(document); })
      .observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vigiarEscolhas); else vigiarEscolhas();

  /* ================= Kit 2.6: campo de data com o calendário do Kit =================
     Todo <input type="date"> vira o campo do Kit: um botão com a data por extenso curto ("30/10/2026 (hoje)") que abre,
     dentro da tela, o calendário do app (igual em todo aparelho). O <input> continua no lugar, escondido, guardando o
     valor no formato de sempre (AAAA-MM-DD): o app lê e muda .value e ouve "change" como antes. min e max valem.
     Para manter o do sistema: data-kf-nativa no <input>. */
  const VALOR_INPUT = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  const CAL_IC = '<svg class="kf-i" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>';
  const SETA_E = '<svg class="kf-i" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>';
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const deIso = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null; };
  function dataLigar(raiz) {
    $$('input[type="date"]:not([data-kf-data]):not([data-kf-nativa])', raiz || document).forEach(inp => {
      if (inp.closest('#kf-saidas')) return;
      inp.setAttribute('data-kf-data', ''); inp.hidden = true; inp.tabIndex = -1;
      const w = document.createElement('div'); w.className = 'kf-esc kf-data';
      const id = (inp.id || 'kf-data-' + novoId()) + '-data';
      w.innerHTML = `<button type="button" class="kf-esc-btn kf-data-btn" id="${id}" aria-expanded="false" aria-controls="${id}-cal"><span class="kf-esc-v"></span>${CAL_IC}</button><div class="kf-cal" id="${id}-cal" role="group" hidden></div>`;
      inp.after(w);
      const btn = $('.kf-data-btn', w), cal = $('.kf-cal', w);
      const lb = inp.id && document.querySelector(`label[for="${CSS.escape(inp.id)}"]`);
      if (lb) { lb.htmlFor = id; lb.id = lb.id || id + '-l'; cal.setAttribute('aria-labelledby', lb.id); }
      else {
        const pai = inp.closest('label'), cp = pai && pai.cloneNode(true);
        if (cp) $$('input, .kf-esc', cp).forEach(x => x.remove());
        const nome = inp.getAttribute('aria-label') || (cp && cp.textContent.trim().replace(/\s+/g, ' ')) || 'Data';
        btn.setAttribute('aria-label', nome); cal.setAttribute('aria-label', nome);
        // o rótulo que envolve o campo não deve abrir nada ao ser tocado fora do botão
        if (pai) pai.addEventListener('click', e => { if (!w.contains(e.target)) e.preventDefault(); });
      }
      let mes = null;
      const valor = () => deIso(VALOR_INPUT.get.call(inp));
      const lim = k => deIso(inp.getAttribute(k));
      const pinta = () => {
        const v = valor(), hoje = iso(new Date());
        $('.kf-esc-v', btn).textContent = v ? `${v.toLocaleDateString('pt-BR')}${iso(v) === hoje ? ' (hoje)' : ''}` : (inp.getAttribute('placeholder') || 'Escolha a data');
        btn.classList.toggle('kf-esc-vazio', !v); btn.disabled = inp.disabled;
        if (!cal.hidden) grade();
      };
      const grade = () => {
        const b = new Date(mes); b.setDate(1);
        const y = b.getFullYear(), m = b.getMonth(), n = new Date(y, m + 1, 0).getDate(), hoje = iso(new Date()), v = valor(), vi = v && iso(v);
        const mn = lim('min'), mx = lim('max'), mni = mn && iso(mn), mxi = mx && iso(mx);
        const nome = b.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase());
        let c = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(d => `<span class="kf-cal-s" aria-hidden="true">${d}</span>`).join('') + '<span></span>'.repeat(b.getDay());
        for (let d = 1; d <= n; d++) {
          const di = iso(new Date(y, m, d, 12)), off = (mni && di < mni) || (mxi && di > mxi);
          c += `<button type="button" class="kf-cal-d${di === hoje ? ' kf-hoje' : ''}" data-kf-dia="${di}" aria-pressed="${di === vi}" aria-label="${esc(new Date(y, m, d, 12).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}" ${off ? 'disabled' : ''} tabindex="-1"><span>${d}</span></button>`;
        }
        const ant = mni && iso(new Date(y, m, 0, 12)) < mni, prox = mxi && iso(new Date(y, m + 1, 1, 12)) > mxi;
        const hojeOk = !((mni && hoje < mni) || (mxi && hoje > mxi));
        cal.innerHTML = `<div class="kf-cal-cab"><button type="button" class="kf-cal-mes" data-kf-mes="-1" aria-label="Mês anterior" ${ant ? 'disabled' : ''}>${SETA_E}</button><b aria-live="polite">${esc(nome)}</b><button type="button" class="kf-cal-mes" data-kf-mes="1" aria-label="Próximo mês" ${prox ? 'disabled' : ''}>${SETA}</button></div>`
          + `<div class="kf-cal-g">${c}</div>`
          + `<div class="kf-cal-pe">${hojeOk ? '<button type="button" class="kf-btn kf-link" data-kf-hoje>Hoje</button>' : '<span></span>'}${inp.required ? '' : '<button type="button" class="kf-btn kf-link" data-kf-limpar>Limpar</button>'}</div>`;
        const foco = $('[aria-pressed="true"]:not([disabled])', cal) || $('.kf-cal-d.kf-hoje:not([disabled])', cal) || $('.kf-cal-d:not([disabled])', cal);
        if (foco) foco.tabIndex = 0;
      };
      const define = v => {
        if (VALOR_INPUT.get.call(inp) === v) return;
        VALOR_INPUT.set.call(inp, v); pinta();
        inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true }));
      };
      const abre = () => {
        if (inp.disabled) return;
        $$('.kf-esc.kf-aberta').forEach(x => { if (x !== w && x._fecha) x._fecha(false); });
        const v = valor(); mes = (v || new Date()).getTime();
        grade(); cal.hidden = false; btn.setAttribute('aria-expanded', 'true'); w.classList.add('kf-aberta');
        entrar(cal, { de: 'cima' });
        const f = $('.kf-cal-d[tabindex="0"]', cal); if (f) f.focus({ preventScroll: true });
        requestAnimationFrame(() => { const r = cal.getBoundingClientRect(); if (r.bottom > innerHeight - 8) cal.scrollIntoView({ block: 'nearest', behavior: semMovimento() ? 'auto' : 'smooth' }); });
      };
      const fecha = foco => { if (cal.hidden) return; sairLista(cal, { 'kf-cal': 'kf-cal-x' }); cal.hidden = true; btn.setAttribute('aria-expanded', 'false'); w.classList.remove('kf-aberta'); if (foco) btn.focus(); };
      w._fecha = fecha;
      const muda = k => { const b = new Date(mes); b.setDate(1); b.setMonth(b.getMonth() + k); mes = b.getTime(); grade(); const g = $('.kf-cal-g', cal); if (g) entrar(g, { de: 'lado' }); };
      btn.addEventListener('click', e => { e.preventDefault(); cal.hidden ? abre() : fecha(true); });
      cal.addEventListener('click', e => {
        e.preventDefault();
        const d = e.target.closest('[data-kf-dia]'); if (d && !d.disabled) { define(d.dataset.kfDia); fecha(true); return; }
        const mo = e.target.closest('[data-kf-mes]'); if (mo && !mo.disabled) { muda(+mo.dataset.kfMes); $(`[data-kf-mes="${mo.dataset.kfMes}"]:not([disabled])`, cal)?.focus(); return; }
        if (e.target.closest('[data-kf-hoje]')) { define(iso(new Date())); fecha(true); return; }
        if (e.target.closest('[data-kf-limpar]')) { define(''); fecha(true); }
      });
      cal.addEventListener('keydown', e => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fecha(true); return; }
        const d = e.target.closest && e.target.closest('[data-kf-dia]'); if (!d) return;
        const passo = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!passo) return;
        e.preventDefault();
        const alvo = deIso(d.dataset.kfDia); alvo.setDate(alvo.getDate() + passo);
        if (alvo.getMonth() !== new Date(mes).getMonth()) { mes = alvo.getTime(); grade(); }
        const b = $(`[data-kf-dia="${iso(alvo)}"]`, cal); if (b) { $$('.kf-cal-d', cal).forEach(x => x.tabIndex = -1); b.tabIndex = 0; b.focus(); }
      });
      w.addEventListener('focusout', e => { if (e.relatedTarget && !w.contains(e.relatedTarget)) fecha(false); });
      Object.defineProperty(inp, 'value', { configurable: true, get() { return VALOR_INPUT.get.call(this); }, set(v) { VALOR_INPUT.set.call(this, v); pinta(); } });
      new MutationObserver(pinta).observe(inp, { attributes: true, attributeFilter: ['disabled', 'min', 'max', 'required', 'value'] });
      inp.addEventListener('change', pinta);
      pinta();
    });
  }
  const vigiarDatas = () => {
    dataLigar(document);
    new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && (n.matches && n.matches('input[type="date"]') || n.querySelector && n.querySelector('input[type="date"]'))))) dataLigar(document); })
      .observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vigiarDatas); else vigiarDatas();

  /* ================= Kit 2.7: campo de hora do Kit =================
     Todo <input type="time"> vira o campo do Kit: um botão com a hora ("14:30") que abre, dentro da tela, duas colunas
     (hora e minuto) iguais em todo aparelho. O <input> continua escondido guardando o valor (HH:MM): o app lê e muda
     .value e ouve "change" como antes. step (em segundos) define o passo dos minutos (padrão: 5 em 5); min e max valem.
     Para manter o do sistema: data-kf-nativa no <input>. */
  const RELOGIO_IC = '<svg class="kf-i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  const p2 = n => String(n).padStart(2, '0');
  function horaLigar(raiz) {
    $$('input[type="time"]:not([data-kf-hora]):not([data-kf-nativa])', raiz || document).forEach(inp => {
      if (inp.closest('#kf-saidas')) return;
      inp.setAttribute('data-kf-hora', ''); inp.hidden = true; inp.tabIndex = -1;
      const w = document.createElement('div'); w.className = 'kf-esc kf-data kf-hora';
      const id = (inp.id || 'kf-hora-' + novoId()) + '-hora';
      w.innerHTML = `<button type="button" class="kf-esc-btn kf-data-btn" id="${id}" aria-expanded="false" aria-controls="${id}-cal"><span class="kf-esc-v"></span>${RELOGIO_IC}</button><div class="kf-cal kf-relogio" id="${id}-cal" role="group" hidden></div>`;
      inp.after(w);
      const btn = $('.kf-data-btn', w), cx = $('.kf-relogio', w);
      const lb = inp.id && document.querySelector(`label[for="${CSS.escape(inp.id)}"]`);
      if (lb) { lb.htmlFor = id; lb.id = lb.id || id + '-l'; cx.setAttribute('aria-labelledby', lb.id); }
      else {
        const pai = inp.closest('label'), cp = pai && pai.cloneNode(true);
        if (cp) $$('input, .kf-esc', cp).forEach(x => x.remove());
        const nome = inp.getAttribute('aria-label') || (cp && cp.textContent.trim().replace(/\s+/g, ' ')) || 'Hora';
        btn.setAttribute('aria-label', nome); cx.setAttribute('aria-label', nome);
        if (pai) pai.addEventListener('click', e => { if (!w.contains(e.target)) e.preventDefault(); });
      }
      const valor = () => { const m = /^(\d{2}):(\d{2})/.exec(VALOR_INPUT.get.call(inp) || ''); return m ? [+m[1], +m[2]] : null; };
      const passo = () => { const s = +inp.getAttribute('step'); return s >= 60 ? Math.max(1, Math.round(s / 60)) : 5; };
      const fora = (h, m) => { const t = `${p2(h)}:${p2(m)}`, mn = inp.getAttribute('min'), mx = inp.getAttribute('max'); return (mn && t < mn) || (mx && t > mx); };
      const pinta = () => { const v = valor(); $('.kf-esc-v', btn).textContent = v ? `${p2(v[0])}:${p2(v[1])}` : (inp.getAttribute('placeholder') || 'Escolha a hora'); btn.classList.toggle('kf-esc-vazio', !v); btn.disabled = inp.disabled; if (!cx.hidden) monta(); };
      const define = v => { if (VALOR_INPUT.get.call(inp) === v) return; VALOR_INPUT.set.call(inp, v); pinta(); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); };
      let hEsc = null;
      const monta = () => {
        const v = valor(), h = hEsc != null ? hEsc : v ? v[0] : null, st = passo();
        const mins = []; for (let m = 0; m < 60; m += st) mins.push(m);
        if (v && !mins.includes(v[1])) { mins.push(v[1]); mins.sort((a, b) => a - b); }
        cx.innerHTML = `<div class="kf-rel-cols"><div class="kf-rel-col" role="listbox" aria-label="Hora">${Array.from({ length: 24 }, (_, k) => `<button type="button" role="option" class="kf-rel-op" data-kf-h="${k}" aria-selected="${h === k}" ${fora(k, 59) && fora(k, 0) ? 'disabled' : ''}>${p2(k)}</button>`).join('')}</div>`
          + `<div class="kf-rel-col" role="listbox" aria-label="Minuto">${mins.map(m => `<button type="button" role="option" class="kf-rel-op" data-kf-m="${m}" aria-selected="${!!v && hEsc == null && v[1] === m}" ${h != null && fora(h, m) ? 'disabled' : ''}>${p2(m)}</button>`).join('')}</div></div>`
          + `<div class="kf-cal-pe"><button type="button" class="kf-btn kf-link" data-kf-agora>Agora</button>${inp.required ? '' : '<button type="button" class="kf-btn kf-link" data-kf-limpar>Limpar</button>'}</div>`;
        $$('.kf-rel-col', cx).forEach(col => { const s = $('[aria-selected="true"]', col); if (s) col.scrollTop = s.offsetTop - col.clientHeight / 2 + s.offsetHeight / 2; });
      };
      const abre = () => {
        if (inp.disabled) return;
        $$('.kf-esc.kf-aberta').forEach(x => { if (x !== w && x._fecha) x._fecha(false); });
        hEsc = null; monta(); cx.hidden = false; btn.setAttribute('aria-expanded', 'true'); w.classList.add('kf-aberta');
        $$('.kf-rel-col', cx).forEach(col => { const s = $('[aria-selected="true"]', col); if (s) col.scrollTop = s.offsetTop - col.clientHeight / 2 + s.offsetHeight / 2; });
        entrar(cx, { de: 'cima' });
        const f = $('[data-kf-h][aria-selected="true"]', cx) || $('[data-kf-h="' + new Date().getHours() + '"]', cx); if (f) f.focus({ preventScroll: true });
        requestAnimationFrame(() => { const r = cx.getBoundingClientRect(); if (r.bottom > innerHeight - 8) cx.scrollIntoView({ block: 'nearest', behavior: semMovimento() ? 'auto' : 'smooth' }); });
      };
      const fecha = foco => { if (cx.hidden) return; sairLista(cx, { 'kf-cal': 'kf-cal-x' }); cx.hidden = true; btn.setAttribute('aria-expanded', 'false'); w.classList.remove('kf-aberta'); if (foco) btn.focus(); };
      w._fecha = fecha;
      btn.addEventListener('click', e => { e.preventDefault(); cx.hidden ? abre() : fecha(true); });
      cx.addEventListener('click', e => {
        e.preventDefault();
        const hb = e.target.closest('[data-kf-h]'); if (hb && !hb.disabled) { hEsc = +hb.dataset.kfH; const v = valor(); define(`${p2(hEsc)}:${p2(v ? v[1] : 0)}`); hEsc = +hb.dataset.kfH; monta(); $('[data-kf-m][aria-selected="true"], [data-kf-m]:not([disabled])', cx)?.focus({ preventScroll: true }); return; }
        const mb = e.target.closest('[data-kf-m]'); if (mb && !mb.disabled) { const v = valor(), h = hEsc != null ? hEsc : v ? v[0] : new Date().getHours(); define(`${p2(h)}:${p2(+mb.dataset.kfM)}`); fecha(true); return; }
        if (e.target.closest('[data-kf-agora]')) { const d = new Date(), st = passo(); define(`${p2(d.getHours())}:${p2(Math.floor(d.getMinutes() / st) * st)}`); fecha(true); return; }
        if (e.target.closest('[data-kf-limpar]')) { define(''); fecha(true); }
      });
      cx.addEventListener('keydown', e => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fecha(true); return; }
        const b = e.target.closest && e.target.closest('.kf-rel-op'); if (!b || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
        e.preventDefault(); const ops = $$('.kf-rel-op:not([disabled])', b.parentNode), i = ops.indexOf(b);
        const n = ops[Math.max(0, Math.min(ops.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))]; if (n) n.focus();
      });
      w.addEventListener('focusout', e => { if (e.relatedTarget && !w.contains(e.relatedTarget)) fecha(false); });
      Object.defineProperty(inp, 'value', { configurable: true, get() { return VALOR_INPUT.get.call(this); }, set(v) { VALOR_INPUT.set.call(this, v); pinta(); } });
      new MutationObserver(pinta).observe(inp, { attributes: true, attributeFilter: ['disabled', 'min', 'max', 'required', 'step', 'value'] });
      inp.addEventListener('change', pinta);
      pinta();
    });
  }
  const vigiarHoras = () => {
    horaLigar(document);
    new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && (n.matches && n.matches('input[type="time"]') || n.querySelector && n.querySelector('input[type="time"]'))))) horaLigar(document); })
      .observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vigiarHoras); else vigiarHoras();

  /* ================= Kit 2.5: seções que abrem e fecham =================
     <details data-kf-secao> abre e fecha com movimento suave: a altura cresce ou encolhe na mesma curva de toda a
     família, o conteúdo aparece um pouco depois e some antes. Opções:
       data-kf-secao="grupo"  abrir uma fecha as outras irmãs do grupo, e a tela rola, na mesma curva, até o título
                              ficar logo abaixo da barra de cima — sem passar do fim da página (no tablet, quando tudo
                              cabe na tela, ela não sobe além do possível e não dá tranco no fim);
       data-kf-secao-resumo   (num elemento dentro do <summary>) a linha de resumo que aparece fechada e some aberta.
     Botões e links dentro do <summary> não abrem nem fecham a seção. Quem pede movimento reduzido vê a troca direta.
     Evento "kf-secao" (detail.aberta) avisa o app no começo de cada abrir ou fechar. */
  const secaoAnim = new WeakMap();
  function secaoSet(d, abrir) {
    if (!d) return 0;
    d._kfQuer = abrir;
    const ant = secaoAnim.get(d); if (ant) { ant.cancel(); secaoAnim.delete(d); }
    if (d.open === abrir && !d.classList.contains('kf-secao-anim')) return 0;
    d.dispatchEvent(new CustomEvent('kf-secao', { bubbles: true, detail: { aberta: abrir } }));
    const sm = $(':scope > summary', d), corpo = [...d.children].filter(x => x !== sm);
    const de = d.offsetHeight, borda = d.offsetHeight - d.clientHeight;
    if (semMovimento() || !d.isConnected || !d.animate || !sm) { d.classList.remove('kf-secao-anim', 'kf-secao-fechando'); d.style.overflow = ''; d.open = abrir; return d.offsetHeight - de; }
    d.classList.add('kf-secao-anim'); d.classList.toggle('kf-secao-fechando', !abrir); d.style.overflow = 'hidden';
    d.open = true;
    // altura final, já com a linha de resumo no estado de chegada (escondida ao abrir, visível ao fechar)
    const para = abrir ? d.offsetHeight : sm.offsetHeight + borda;
    const o = { duration: MOV.ms, easing: MOV.css };
    const anim = d.animate([{ height: de + 'px' }, { height: para + 'px' }], o);
    const resumo = $('[data-kf-secao-resumo]', sm);
    if (resumo) { const h = resumo.scrollHeight + 'px'; resumo.animate(abrir ? [{ maxHeight: h, opacity: 1 }, { maxHeight: '0px', opacity: 0, offset: .45 }, { maxHeight: '0px', opacity: 0 }] : [{ maxHeight: '0px', opacity: 0 }, { maxHeight: h, opacity: 0, offset: .5 }, { maxHeight: h, opacity: 1 }], o); }
    corpo.forEach(x => x.animate && x.animate(abrir ? [{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 0, transform: 'translateY(-10px)', offset: .15 }, { opacity: 1, transform: 'none' }] : [{ opacity: 1 }, { opacity: 0, offset: .6 }, { opacity: 0 }], o));
    secaoAnim.set(d, anim);
    const fim = () => { d.style.overflow = ''; d.classList.remove('kf-secao-anim', 'kf-secao-fechando'); };
    anim.onfinish = () => { secaoAnim.delete(d); if (!abrir) d.open = false; fim(); };
    anim.oncancel = fim;
    return para - de;
  }
  // rola a tela na mesma curva e no mesmo relógio da seção; a posição final é calculada antes, com a altura que a página terá
  function secaoRolar(d, fimTopo, fimAltura) {
    const barra = $$('.kf-barra').find(b => b.getClientRects().length && b.getBoundingClientRect().bottom > 0);
    // Kit 0.4.0: o app com cabeçalho fixo próprio marca a altura dele em scroll-margin-top da seção (ou de um pai)
    let margem = 0;
    for (let e = d; e && e !== document.body && !margem; e = e.parentElement) margem = parseFloat(getComputedStyle(e).scrollMarginTop) || 0;
    const lim = Math.max((barra ? barra.getBoundingClientRect().bottom : 0) + 8, margem);
    const s0 = global.scrollY, alvo = Math.min(Math.max(0, fimAltura - innerHeight), Math.max(0, fimTopo - lim));
    if (Math.abs(alvo - s0) < 2) return;
    if (semMovimento()) { global.scrollTo({ top: alvo }); return; }
    const t0 = performance.now(), id = (secaoRolar.id = (secaoRolar.id || 0) + 1);
    // enquanto a seção cresce a página ainda não tem altura para rolar até o fim: reserva só o que falta, durante o movimento
    $$('.kf-secao-folga').forEach(x => x.remove());
    const falta = alvo + innerHeight - document.documentElement.scrollHeight;
    let folga = null;
    if (falta > 0) { folga = document.createElement('div'); folga.className = 'kf-secao-folga'; folga.setAttribute('aria-hidden', 'true'); folga.style.height = falta + 'px'; (d.closest('main') || document.body).appendChild(folga); }
    const acaba = () => { global.scrollTo({ top: alvo }); if (folga) folga.remove(); };
    const passo = agora => {
      if (!d.isConnected || id !== secaoRolar.id) { if (folga) folga.remove(); return; }
      const a = secaoAnim.get(d), ct = a && a.currentTime;
      const t = Math.min(1, typeof ct === 'number' ? ct / MOV.ms : (agora - t0) / MOV.ms);
      global.scrollTo({ top: s0 + (alvo - s0) * MOV.curva(t) });
      if (t >= 1 || (!a && agora - t0 >= MOV.ms)) return acaba();
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
  function secaoAbrir(d) {
    if (!d) return;
    const grupo = d.getAttribute('data-kf-secao') === 'grupo';
    const topo = el => el.getBoundingClientRect().top + global.scrollY;
    const dTopo = topo(d), altura = document.documentElement.scrollHeight;
    let acima = 0, total = 0;
    if (grupo) [...d.parentNode.children].filter(x => x !== d && x.matches('details[data-kf-secao="grupo"]') && (x.open || x._kfQuer)).forEach(x => {
      const antes = topo(x) < dTopo, dh = secaoSet(x, false);
      total += dh; if (antes) acima += dh;
    });
    total += secaoSet(d, true);
    if (grupo) secaoRolar(d, dTopo + acima, altura + total);
  }
  const secaoFechar = d => { secaoSet(d, false); };
  const secaoAberta = d => d._kfQuer ?? d.open;
  const secaoAlternar = d => secaoAberta(d) ? secaoFechar(d) : secaoAbrir(d);
  document.addEventListener('click', e => {
    const sm = e.target.closest && e.target.closest('details[data-kf-secao] > summary');
    if (!sm || e.target.closest('summary button, summary a, summary input, summary select')) return;
    e.preventDefault();
    secaoAlternar(sm.parentNode);
  });

  /* ================= Kit 0.4.0: teclado, janela que muda de lugar, item novo, linha de adicionar, fato,
     carrossel e arrastar e soltar (propostas do Laboratório do Conta Fácil, Código 0.3) ================= */

  /* (Kit 0.7.0: o teclado e a janela que muda de lugar ficam no mecanismo único das janelas, mais abaixo) */

  /* destacar(el): item recém-criado. Se estiver fora da tela, a tela rola até ele no movimento comum; depois ele
     pisca uma vez na cor clara de destaque do app */
  function destacar(el) {
    if (!el || !el.getBoundingClientRect) return;
    const r = el.getBoundingClientRect(), vh = innerHeight;
    const barra = $$('.kf-barra').find(b => b.getClientRects().length), topoLivre = barra ? barra.getBoundingClientRect().bottom : 0;
    const nav = $$('.kf-nav').find(b => b.getClientRects().length), pe = nav ? nav.getBoundingClientRect().top : vh;
    const fora = r.top < topoLivre || r.bottom > pe;
    const piscar = () => { el.classList.remove('kf-novo'); void el.offsetWidth; el.classList.add('kf-novo'); setTimeout(() => el.classList.remove('kf-novo'), 1300); };
    if (!fora || el.closest('.kf-ov')) { if (fora) el.scrollIntoView({ block: 'nearest' }); return piscar(); }
    const s0 = global.scrollY, alvo = Math.max(0, s0 + r.top - Math.max(topoLivre + 16, (pe - r.height) / 2));
    if (semMovimento()) { global.scrollTo({ top: alvo }); return piscar(); }
    const t0 = performance.now();
    const passo = agora => { const k = Math.min(1, (agora - t0) / MOV.ms); global.scrollTo({ top: s0 + (alvo - s0) * MOV.curva(k) }); if (k < 1) requestAnimationFrame(passo); else piscar(); };
    requestAnimationFrame(passo);
  }

  /* adicionar({ rotulo, attrs }): linha de adicionar no fim de uma lista ("+ Pessoa"). Telas com duas ou mais listas
     usam uma linha por lista no lugar do botão flutuante de criar (Código, Art. 64, II) */
  function adicionarHTML({ rotulo, attrs = '' } = {}) {
    return `<button type="button" class="kf-adicionar" ${attrs}>${svg('<path d="M12 5v14M5 12h14"/>')}<span>${esc(rotulo)}</span></button>`;
  }

  /* fato({ marcado, marcar, desmarcar, attrs }): registrar um fato (pago, feito, estudado) é um botão contornado que
     troca de texto, nunca uma chave (Código, Art. 65, X). O app mostra o aviso com "Desfazer" ao trocar */
  function fatoHTML({ marcado = false, marcar, desmarcar, attrs = '' } = {}) {
    return `<button type="button" class="kf-btn kf-sec kf-fato${marcado ? ' kf-fato-on' : ''}" aria-pressed="${marcado}" ${attrs}>${marcado ? IC.check || '' : ''}<span>${esc(marcado ? desmarcar : marcar)}</span></button>`;
  }

  /* carrossel(el, { rotulos, aoMudar, inicio }): percorre cartões inteiros, um por vez (Código, Art. 65, IX).
     Os filhos de el são os cartões. O cartão acompanha o dedo e, ao soltar, vai ao vizinho se andou um quarto da
     largura ou foi um gesto rápido; setas de 44 px, contador "2 de 5 · Nome", pontos de posição, altura do cartão da
     vez e setas do teclado. Devolve { ir(i), atual() }. */
  function carrossel(el, { rotulos = [], aoMudar, inicio = 0, rotulo = 'Cartões' } = {}) {
    const cartoes = [...el.children]; const n = cartoes.length;
    el.classList.add('kf-car'); el.setAttribute('role', 'region'); el.setAttribute('aria-roledescription', 'carrossel'); el.setAttribute('aria-label', rotulo);
    el.innerHTML = `<div class="kf-car-nav"><button type="button" class="kf-btn kf-sec kf-car-seta" data-kf-car="-1" aria-label="Anterior">${svg('<path d="M15 6l-6 6 6 6"/>')}</button><p class="kf-car-cont" aria-live="polite"></p><button type="button" class="kf-btn kf-sec kf-car-seta" data-kf-car="1" aria-label="Próximo">${svg('<path d="M9 6l6 6-6 6"/>')}</button></div><div class="kf-car-janela" tabindex="0"><div class="kf-car-trilho"></div></div><div class="kf-car-pontos" aria-hidden="true"></div>`;
    const jan = $('.kf-car-janela', el), tri = $('.kf-car-trilho', el), cont = $('.kf-car-cont', el), pts = $('.kf-car-pontos', el);
    cartoes.forEach((c, i) => { const s = document.createElement('div'); s.className = 'kf-car-slide'; s.setAttribute('role', 'group'); s.setAttribute('aria-roledescription', 'cartão'); s.appendChild(c); tri.appendChild(s); });
    pts.innerHTML = cartoes.map(() => '<i></i>').join('');
    const slides = [...tri.children];
    let i = Math.max(0, Math.min(n - 1, inicio));
    const largura = () => jan.clientWidth || 1;
    const pintar = (anim = true) => {
      const dur = anim && !semMovimento() ? MOV.toque : 0;
      tri.style.transition = dur ? `transform ${dur}ms ${MOV.css}` : 'none';
      jan.style.transition = dur ? `height ${dur}ms ${MOV.css}` : 'none';
      tri.style.transform = `translateX(${-i * 100}%)`;
      jan.style.height = slides[i].offsetHeight + 'px';
      slides.forEach((s, k) => { s.inert = k !== i; s.setAttribute('aria-hidden', String(k !== i)); s.setAttribute('aria-label', `${k + 1} de ${n}`); });
      cont.textContent = `${i + 1} de ${n}${rotulos[i] ? ' · ' + rotulos[i] : ''}`;
      [...pts.children].forEach((p, k) => p.classList.toggle('kf-on', k === i));
      $$('.kf-car-seta', el).forEach(b => { b.disabled = (+b.dataset.kfCar < 0 && i === 0) || (+b.dataset.kfCar > 0 && i === n - 1); });
    };
    const ir = (k, anim = true) => { const j = Math.max(0, Math.min(n - 1, k)); const mudou = j !== i; i = j; pintar(anim); if (mudou && aoMudar) try { aoMudar(i); } catch (e) { console.error(e); } };
    el.addEventListener('click', e => { const b = e.target.closest('[data-kf-car]'); if (b && el.contains(b)) ir(i + Number(b.dataset.kfCar)); });
    jan.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); ir(i - 1); } else if (e.key === 'ArrowRight') { e.preventDefault(); ir(i + 1); } });
    let x0 = null, y0 = 0, t0 = 0, dx = 0, eixo = '';
    jan.addEventListener('pointerdown', e => { if (e.button) return; x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); dx = 0; eixo = ''; });
    jan.addEventListener('pointermove', e => {
      if (x0 == null) return;
      const mx = e.clientX - x0, my = e.clientY - y0;
      if (!eixo) { if (Math.abs(mx) < 6 && Math.abs(my) < 6) return; eixo = Math.abs(mx) > Math.abs(my) ? 'x' : 'y'; if (eixo === 'x') try { jan.setPointerCapture(e.pointerId); } catch {} }
      if (eixo !== 'x') return;
      dx = (i === 0 && mx > 0) || (i === n - 1 && mx < 0) ? mx / 3 : mx;
      tri.style.transition = 'none'; tri.style.transform = `translateX(calc(${-i * 100}% + ${dx}px))`;
    });
    const soltar = () => {
      if (x0 == null) return; x0 = null;
      if (eixo !== 'x') return;
      const v = Math.abs(dx) / Math.max(1, performance.now() - t0);
      if (Math.abs(dx) > largura() / 4 || (v > .5 && Math.abs(dx) > 20)) ir(i + (dx < 0 ? 1 : -1)); else pintar(true);
    };
    jan.addEventListener('pointerup', soltar); jan.addEventListener('pointercancel', soltar);
    if (global.ResizeObserver) new ResizeObserver(() => pintar(false)).observe(slides[0]);
    pintar(false);
    return { ir, atual: () => i };
  }

  /* arrastar({ area, item, alvo, aoSoltar, aoFora }): arrastar e soltar do Kit, igual em todos os apps.
     Segurar (no toque, 300 ms parado; no mouse, mover) levanta o cartão inteiro sob o dedo, levemente inclinado; o
     alvo fica todo colorido; soltar no alvo faz o cartão encolher e entrar nele, que pisca e assenta. Vibração curta
     onde o aparelho permite; com movimento reduzido, a troca é direta. aoSoltar(itemEl, alvoEl) faz a mudança;
     aoFora(itemEl) é chamado se soltar fora de qualquer alvo (opcional).
     Toda ação de arrastar precisa de outro jeito sem arrastar no app (botão com lista de marcar): Código, Art. 16, X. */
  function arrastar({ area, item, alvo, aoSoltar, aoFora } = {}) {
    if (!area) return () => {};
    let st = null;
    const limpar = () => {
      if (!st) return;
      clearTimeout(st.tm);
      if (st.sobre) st.sobre.classList.remove('kf-arr-alvo');
      if (st.el) st.el.classList.remove('kf-arr-origem');
      document.body.classList.remove('kf-arrastando');
      st = null;
    };
    const levantar = () => {
      const r = st.el.getBoundingClientRect(), f = st.el.cloneNode(true);
      f.classList.add('kf-arr-fantasma'); f.removeAttribute('id'); f.setAttribute('aria-hidden', 'true');
      Object.assign(f.style, { width: r.width + 'px', height: r.height + 'px', transform: `translate(${r.left}px,${r.top}px)` });
      document.body.appendChild(f);
      st.f = f; st.dx = st.x - r.left; st.dy = st.y - r.top; st.casa = r; st.no = true;
      st.el.classList.add('kf-arr-origem'); document.body.classList.add('kf-arrastando');
      requestAnimationFrame(() => f.classList.add('kf-arr-no-ar'));
      try { navigator.vibrate && navigator.vibrate(12); } catch {}
    };
    const mover = (x, y) => {
      st.f.style.transform = `translate(${x - st.dx}px,${y - st.dy}px)`;
      st.f.style.visibility = 'hidden';
      const sob = document.elementFromPoint(x, y); st.f.style.visibility = '';
      const a = sob && sob.closest && sob.closest(alvo);
      const ok = a && a !== st.el && area.contains(a) ? a : null;
      if (ok !== st.sobre) { if (st.sobre) st.sobre.classList.remove('kf-arr-alvo'); st.sobre = ok; if (ok) { ok.classList.add('kf-arr-alvo'); try { navigator.vibrate && navigator.vibrate(6); } catch {} } }
    };
    const pousar = () => {
      const { f, el, sobre, casa } = st, rapido = semMovimento();
      const fim = () => { f.remove(); };
      if (sobre) {
        const r = sobre.getBoundingClientRect();
        f.classList.add('kf-arr-entra');
        f.style.transform = `translate(${r.left + r.width / 2 - casa.width / 2}px,${r.top + r.height / 2 - casa.height / 2}px)`;
        setTimeout(fim, rapido ? 0 : MOV.toque);
        if (!rapido) { sobre.classList.remove('kf-arr-pisca'); void sobre.offsetWidth; sobre.classList.add('kf-arr-pisca'); setTimeout(() => sobre.classList.remove('kf-arr-pisca'), 700); }
        try { navigator.vibrate && navigator.vibrate(18); } catch {}
        limpar();
        try { aoSoltar && aoSoltar(el, sobre); } catch (e) { console.error(e); }
      } else {
        f.classList.remove('kf-arr-no-ar'); f.classList.add('kf-arr-volta');
        f.style.transform = `translate(${casa.left}px,${casa.top}px)`;
        setTimeout(fim, rapido ? 0 : MOV.toque);
        limpar();
        try { aoFora && aoFora(el); } catch (e) { console.error(e); }
      }
    };
    const down = e => {
      if (e.button || st) return;
      const el = e.target.closest && e.target.closest(item);
      if (!el || !area.contains(el) || e.target.closest('button,a,input,select,textarea')) return;
      st = { el, x: e.clientX, y: e.clientY, id: e.pointerId, toque: e.pointerType !== 'mouse', no: false };
      if (st.toque) st.tm = setTimeout(() => { if (st && !st.no) { levantar(); try { area.setPointerCapture(st.id); } catch {} } }, 300);
    };
    const move = e => {
      if (!st || e.pointerId !== st.id) return;
      const d = Math.hypot(e.clientX - st.x, e.clientY - st.y);
      if (!st.no) {
        if (st.toque) { if (d > 8) limpar(); return; }      // no toque, mexer antes do tempo é rolar a tela
        if (d < 6) return;
        levantar(); try { area.setPointerCapture(st.id); } catch {}
      }
      e.preventDefault(); st.x = e.clientX; st.y = e.clientY; mover(e.clientX, e.clientY);
    };
    const up = e => { if (!st || e.pointerId !== st.id) return; if (st.no) pousar(); else limpar(); };
    const cancel = () => { if (st && st.no) { st.sobre = null; pousar(); } else limpar(); };
    const semMenu = e => { if (st && st.no) e.preventDefault(); };
    const semRolar = e => { if (st && st.no) e.preventDefault(); };
    area.addEventListener('pointerdown', down); area.addEventListener('pointermove', move); area.addEventListener('pointerup', up); area.addEventListener('pointercancel', cancel);
    area.addEventListener('contextmenu', semMenu); area.addEventListener('touchmove', semRolar, { passive: false });
    return () => { limpar(); area.removeEventListener('pointerdown', down); area.removeEventListener('pointermove', move); area.removeEventListener('pointerup', up); area.removeEventListener('pointercancel', cancel); area.removeEventListener('contextmenu', semMenu); area.removeEventListener('touchmove', semRolar); };
  }


  /* ======================================================================================================
     Kit 0.7.0 · peças do Conta Fácil levadas ao Kit (Código 0.7, Art. 93; Anexo II, "Peças a levar ao Kit")
     ====================================================================================================== */

  /* ================= janelas: um mecanismo só (Código, Arts. 16, IX, 68, § 3º, e 72-A) =================
     A regra é sempre a mesma (FLIP): mede onde a janela está à vista, deixa o desenho mudar de uma vez, mede onde ela
     ficou e anima só a diferença, com transform. Vale para nascer, para o teclado que abre ou fecha, para o conteúdo que
     muda de altura e para uma janela que entra no lugar de outra. Como só existe um movimento, sempre medido na hora, a
     janela não salta nem volta: se algo muda no meio do caminho, o movimento novo parte de onde ela está.
     Relógio: nascer, sair, trocar e mudar de altura duram MOV.ms (600 ms), na curva do Kit, iguais em todas as janelas.
     Só acompanhar o teclado tem relógio próprio, porque quem abre o teclado é o sistema, em cerca de 300 ms. */
  const janelas = (() => {
    const html = document.documentElement, vv = global.visualViewport, anima = Element.prototype.animate;
    const TK_MS = 320, TK_CURVA = 'cubic-bezier(.32,.72,0,1)';  // acompanhar o teclado do sistema
    const parado = () => semMovimento() || !anima;
    const campo = el => campoDeTexto(el) && !el.matches('select') && !el.disabled && !el.readOnly;
    const abertas = () => $$('.kf-ov').filter(o => !o.closest('#kf-saidas'));
    const janela = () => { const o = abertas().pop(); return o ? o.querySelector('.kf-dlg') : null; };
    const demonstrando = () => demo.ativo();
    // traz o campo para dentro da parte visível da janela, rolando só o corpo dela (nunca a página)
    const aVista = (el, suave) => {
      const cx = el && el.closest && el.closest('.kf-dlg-corpo'); if (!cx || !el.isConnected) return;
      const r = el.getBoundingClientRect(), c = cx.getBoundingClientRect(), folga = 14;
      const d = r.bottom > c.bottom - folga ? r.bottom - (c.bottom - folga) : r.top < c.top + folga ? -(c.top + folga - r.top) : 0;
      if (d) cx.scrollTo({ top: cx.scrollTop + d, behavior: suave && !parado() ? 'smooth' : 'instant' });
    };
    const sobe = y => `translateY(${Math.round(y * 10) / 10}px)`;
    const parar = el => { if (el && el._kfFlip) { el._kfFlip.cancel(); el._kfFlip = null; } };
    // anima um elemento do deslocamento dy até o lugar dele
    const partir = (el, dy, dur = MOV.ms) => {
      parar(el);
      if (parado() || Math.abs(dy) < 1) return;
      const a = el._kfFlip = anima.call(el, [{ transform: sobe(dy) }, { transform: sobe(0) }], { duration: dur, easing: MOV.css });
      a.onfinish = a.oncancel = () => { if (el._kfFlip === a) el._kfFlip = null; };
    };

    /* 1. o teclado: a área visível que o navegador informa diz quanto do pé da tela ele cobre.
       `tk` é o teclado de agora; `tkDesenho` é o teclado para o qual a janela está desenhada. */
    let tk = 0, tkDesenho = 0, tkQuando = 0;
    const celular = () => matchMedia('(max-width:719px)').matches;
    const topoSeguro = () => { const b = $$('.kf-barra').find(x => x.getClientRects().length); return b ? parseFloat(getComputedStyle(b).paddingTop) || 0 : 0; };
    const desenhar = v => {
      tkDesenho = v; tkQuando = performance.now();
      html.style.setProperty('--kf-tk', v + 'px'); html.classList.toggle('kf-tk', v > 0);
      if (v && vv) html.style.setProperty('--kf-max', Math.max(220, Math.round(vv.height - topoSeguro() - 10)) + 'px'); else html.style.removeProperty('--kf-max');
    };
    // onde cada parte da janela está à vista: a janela, o conteúdo, o rodapé e a borda de baixo do conteúdo
    const partes = dlg => { const corpo = dlg.querySelector(':scope > .kf-dlg-corpo'); return { corpo, pe: dlg.querySelector(':scope > .kf-dlg-pe'), itens: corpo ? [...corpo.children] : [] }; };
    const foto = (dlg, P) => {
      const r = el => el.getBoundingClientRect(), rp = P.pe ? r(P.pe) : null, comPe = !!rp && rp.height > 0, capa = dlg._kfTk && dlg._kfTk.capa;
      return { d: r(dlg).top, c: P.itens[0] ? r(P.itens[0]).top : 0, p: comPe ? rp.top : null, op: comPe ? +getComputedStyle(P.pe).opacity : 0,
        e: capa ? r(capa).top : P.corpo ? r(P.corpo).bottom : r(dlg).bottom };
    };
    const soltar = dlg => {
      const t = dlg._kfTk; if (!t) return; dlg._kfTk = null; clearTimeout(t.relogio);
      t.lista.forEach(a => { a.onfinish = null; a.cancel(); });
      if (t.capa) t.capa.remove();
      if (t.pe) { t.pe.style.position = t.pePos; t.pe.style.zIndex = t.peZ; }
    };
    /* a janela acompanha o teclado. O desenho final só pode entrar de uma vez; o que se vê no caminho é sempre o
       desenho MAIS ALTO dos dois, com tudo movido por transform no mesmo relógio: a janela, o conteúdo (no lugar da
       rolagem), o rodapé e uma capa da cor da janela, que esconde o que fica abaixo da borda de baixo. */
    const acompanhar = (dlg, v) => {
      const P = partes(dlg), f = document.activeElement, noCampo = campo(f) && dlg.contains(f) ? f : null;
      const antes = foto(dlg, P), rolAntes = P.corpo ? P.corpo.scrollTop : 0, kAntes = tkDesenho, encolhe = v > kAntes;
      soltar(dlg); parar(dlg);
      // o que estiver abrindo ou recolhendo dentro da janela chega já ao fim: até o teclado assentar só há um movimento
      dlg.getAnimations({ subtree: true }).forEach(a => { try { if (isFinite(a.effect.getComputedTiming().endTime)) a.finish(); } catch {} });
      desenhar(v); if (v && noCampo) aVista(noCampo);
      const fim = foto(dlg, P), rolFim = P.corpo ? P.corpo.scrollTop : 0;
      let base = fim;
      if (encolhe) { desenhar(kAntes); if (P.corpo) P.corpo.scrollTop = rolAntes; base = foto(dlg, P); }
      const rel = X => { const d = X.d - base.d; return { d, c: X.c - base.c - d, e: X.e - base.e - d, p: X.p != null && base.p != null ? X.p - base.p - d : null }; };
      const A = rel(antes), B = rel(fim); if (A.p == null) A.p = B.p || 0; if (B.p == null) B.p = A.p || 0;
      const ops = { duration: TK_MS, easing: TK_CURVA, fill: 'forwards' }, lista = [];
      const an = (el, q0, q1) => { const a = anima.call(el, [q0, q1], ops); lista.push(a); return a; };
      const T = dlg._kfTk = { lista, capa: null, pe: null, relogio: 0 };
      an(dlg, { transform: sobe(A.d) }, { transform: sobe(B.d) });
      if (Math.abs(A.c) > .5 || Math.abs(B.c) > .5) P.itens.forEach(el => {
        if (getComputedStyle(el).transform === 'none') an(el, { transform: sobe(A.c) }, { transform: sobe(B.c) });
        else an(el, { translate: `0 ${A.c}px` }, { translate: `0 ${B.c}px` });
      });
      if (Math.abs(A.e) > .5 || Math.abs(B.e) > .5) {
        const capa = T.capa = document.createElement('div'); capa.setAttribute('aria-hidden', 'true');
        capa.style.cssText = `position:absolute;left:0;right:0;top:${base.e - base.d}px;height:200vh;z-index:5;pointer-events:none;background:${getComputedStyle(dlg).backgroundColor}`;
        dlg.appendChild(capa); an(capa, { transform: sobe(A.e) }, { transform: sobe(B.e) });
      }
      if (P.pe && base.p != null) {
        T.pe = P.pe; T.pePos = P.pe.style.position; T.peZ = P.pe.style.zIndex; P.pe.style.position = 'relative'; P.pe.style.zIndex = '6';
        an(P.pe, { transform: sobe(A.p), opacity: antes.p != null ? antes.op : 0 }, { transform: sobe(B.p), opacity: fim.p != null ? 1 : 0 });
      }
      const concluir = () => {
        if (dlg._kfTk !== T) return;
        if (encolhe) { desenhar(v); if (P.corpo && P.corpo.isConnected) P.corpo.scrollTop = rolFim; }
        soltar(dlg);
        if (encolhe) { const g = document.activeElement; if (campo(g) && dlg.contains(g)) aVista(g); }
      };
      lista[0].onfinish = concluir; T.relogio = setTimeout(concluir, TK_MS + 80);
    };
    const medir = () => {
      if (!vv) return;
      let v = Math.max(0, Math.round(html.clientHeight - vv.height - vv.offsetTop)); if (v < 80) v = 0; // barras do navegador não contam
      if (v === tk) return; tk = v;
      const dlg = janela();
      if (dlg && !demonstrando() && !parado() && celular()) return acompanhar(dlg, v);
      if (dlg) soltar(dlg);
      desenhar(v);
      const f = document.activeElement; if (v && dlg && campo(f) && dlg.contains(f)) aVista(f);
    };
    if (vv) {
      vv.addEventListener('resize', medir); vv.addEventListener('scroll', medir);
      // se, mesmo assim, o Safari empurrar a tela com uma janela aberta, ela volta para o lugar quando o teclado assenta
      let tPan = 0;
      vv.addEventListener('scroll', () => { clearTimeout(tPan); tPan = setTimeout(() => { if (tk > 0 && vv.offsetTop > 1 && janela() && !demonstrando()) global.scrollTo(0, 0); }, 140); });
    }
    // com o teclado já aberto, o campo que recebe o foco vem para a parte visível da janela
    document.addEventListener('focusin', e => { const el = e.target; if (tk > 0 && tkDesenho === tk && campo(el) && el.closest('.kf-dlg')) requestAnimationFrame(() => requestAnimationFrame(() => { if (el === document.activeElement && tkDesenho === tk) aVista(el, true); })); });

    /* tablet: com um campo de janela em foco, a camada da janela ocupa só a área visível acima do teclado */
    (() => {
      let toque = false; try { toque = matchMedia('(pointer: coarse)').matches; } catch {}
      let t = 0;
      const medirVV = () => { if (!vv) return; html.style.setProperty('--kf-vv-top', Math.round(vv.offsetTop) + 'px'); html.style.setProperty('--kf-vv-h', Math.round(vv.height) + 'px'); };
      if (vv) { vv.addEventListener('resize', medirVV); vv.addEventListener('scroll', medirVV); }
      document.addEventListener('focusin', e => { if (!toque || !campo(e.target) || !e.target.closest('.kf-ov')) return; clearTimeout(t); medirVV(); html.classList.add('kf-teclado'); });
      document.addEventListener('focusout', () => { clearTimeout(t); t = setTimeout(() => { if (!campo(document.activeElement)) html.classList.remove('kf-teclado'); }, 150); });
      // campo que some da tela com o foco (janela redesenhada): o navegador não avisa; confere depois de cada toque
      let tConf = 0;
      const conferir = () => { if (!campo(document.activeElement)) html.classList.remove('kf-teclado'); };
      ['pointerup', 'touchend', 'keyup', 'change', 'focusout'].forEach(ev => document.addEventListener(ev, () => { clearTimeout(tConf); tConf = setTimeout(conferir, 260); }, true));
    })();

    /* 2 e 3. nascer, trocar e mudar de altura */
    let alturaAnterior = 0, ocupadaAte = 0;
    // enquanto o app anima a altura de um trecho da janela, ninguém mais desliza a janela
    const ocupada = t => { ocupadaAte = Math.max(ocupadaAte, performance.now() + (t || MOV.ms) + 140); };
    const deslizar = (dlg, dy, dur = MOV.ms) => { let resto = 0; if (dlg._kfFlip) { try { resto = new DOMMatrix(getComputedStyle(dlg).transform).m42; } catch {} } partir(dlg, dy + resto, dur); };
    function nascer(ov, troca) {
      const dlg = ov.querySelector('.kf-dlg'); if (!dlg || dlg._kfJanela) return; dlg._kfJanela = true;
      if (tkDesenho !== tk) desenhar(tk); // a janela anterior saiu no meio do caminho do teclado
      const noCelular = celular();
      if (troca) {
        // uma janela no lugar de outra: sem escurecer de novo; a borda de cima vai da altura antiga para a nova
        ov.classList.add('kf-troca');
        if (noCelular && alturaAnterior) deslizar(dlg, dlg.offsetHeight - alturaAnterior);
        if (!parado()) anima.call(dlg.querySelector('.kf-dlg-corpo') || dlg, [{ opacity: .4 }, { opacity: 1 }], { duration: MOV.ms, easing: MOV.css });
      } else if (!parado()) {
        // nasce abaixo da tela e sobe (no computador, 28 px abaixo e apagada)
        if (noCelular) partir(dlg, Math.max(40, Math.round(innerHeight - dlg.getBoundingClientRect().top)));
        else anima.call(dlg, [{ transform: 'translateY(28px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: MOV.ms, easing: MOV.css });
      }
      let h = dlg.offsetHeight, ultima = 0; alturaAnterior = h;
      if (!global.ResizeObserver) return;
      const obs = new ResizeObserver(() => {
        if (!dlg.isConnected) { obs.disconnect(); return; }
        const agora = performance.now(), nova = dlg.offsetHeight, d = nova - h; h = nova; alturaAnterior = nova;
        const seguido = agora - ultima < 130; ultima = agora;
        if (!noCelular || seguido || dlg._kfTk || agora < ocupadaAte || agora - tkQuando < 200) return;
        deslizar(dlg, d);
      });
      obs.observe(dlg);
    }
    /* 4. a janela que fecha desce para fora da tela, no mesmo relógio e na mesma curva de quando nasceu, e o fundo
       clareia junto. O que sai é uma cópia (o "fantasma"); a janela de verdade sai na hora. */
    document.addEventListener('scroll', e => { const t = e.target; if (t && t.classList && t.classList.contains('kf-dlg-corpo')) t._kfRol = t.scrollTop; }, true);
    function sair(wrap) {
      if (parado() || !wrap.isConnected) return;
      const copia = fantasma(wrap, { 'kf-dlg': 'kf-dlg-x' }), dlg = copia.querySelector('.kf-dlg-x'); if (!dlg) return;
      caixaSaidas().appendChild(copia);
      const de = wrap.querySelector('.kf-dlg-corpo'), para = dlg.querySelector('.kf-dlg-corpo'); if (de && para) para.scrollTop = de._kfRol || de.scrollTop;
      const q = celular() ? [{ transform: sobe(0) }, { transform: sobe(Math.max(40, Math.round(innerHeight - dlg.getBoundingClientRect().top))) }] : [{ transform: 'none', opacity: 1 }, { transform: 'translateY(28px)', opacity: 0 }];
      const a = anima.call(dlg, q, { duration: MOV.ms, easing: MOV.css, fill: 'forwards' }), fim = () => copia.remove();
      a.onfinish = a.oncancel = fim; setTimeout(fim, MOV.ms + 150);
    }
    const fechou = () => { if (!abertas().length) alturaAnterior = 0; };

    /* iPhone: tocar num campo de uma janela não empurra a tela. O próprio Kit dá o foco, com o campo deslocado para o
       alto só naquele instante; o Safari acha que não há o que mostrar e não mexe na tela. */
    const ios = () => global.KF_TESTE_IOS || /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const semEmpurrar = (el, focar) => {
      const antes = el.style.transform; el.style.transform = 'translateY(-2000px)';
      if (focar) { try { el.focus({ preventScroll: true }); } catch { el.focus(); } }
      requestAnimationFrame(() => { el.style.transform = antes; });
    };
    let ini = null;
    document.addEventListener('touchstart', e => { const t = e.touches[0]; ini = e.touches.length === 1 && t ? { x: t.clientX, y: t.clientY, t: Date.now(), el: e.target } : null; }, { passive: true, capture: true });
    document.addEventListener('touchend', e => {
      const i = ini; ini = null; if (!i || !ios() || demonstrando()) return;
      const el = e.target.closest && e.target.closest('input, textarea'); if (!campo(el) || !el.closest('.kf-ov') || el !== (i.el.closest && i.el.closest('input, textarea'))) return;
      if (el === document.activeElement) return;
      const t = e.changedTouches[0]; if (!t || Math.hypot(t.clientX - i.x, t.clientY - i.y) > 10 || Date.now() - i.t > 600) return;
      e.preventDefault(); semEmpurrar(el, true);
    }, { passive: false, capture: true });
    document.addEventListener('focus', e => { const el = e.target; if (ios() && !demonstrando() && campo(el) && el.closest && el.closest('.kf-ov') && !/translateY\(-2000px\)/.test(el.style.transform)) semEmpurrar(el, false); }, true);

    /* 5. puxar a janela para baixo (Kit 0.8.0; Código, Art. 68, § 6º; Proposta 3 do Conta Fácil, item 3).
       Abaixo de 1024 px a janela tem uma barrinha no alto; quem puxa pelo cabeçalho leva a janela junto com o dedo, pela
       propriedade `translate`, que soma com o `transform` deste mecanismo. Soltou depois de um terço da altura (no máximo
       160 px) ou num puxão rápido, ela fecha, como no X, e a cópia que sai desce de onde o dedo deixou; soltou antes, volta.
       Fora da barrinha o dedo não move a janela: só rola o conteúdo que for maior que ela, parando no começo e no fim
       sem puxar a página. No computador, e para quem não arrasta, o X e o Esc continuam (Art. 16, X). Fora do guia. */
    (() => {
      const estreita = () => matchMedia('(max-width:1023px)').matches;
      const real = el => el && !el.closest('#kf-saidas');
      const noGuia = () => demonstrando() || guia.ativo();
      let p = null;   // { dlg, y0, dy, t, v, id }
      const largar = fechar => {
        if (!p) return; const { dlg, dy } = p; p = null;
        document.body.classList.remove('kf-puxando');
        if (!dlg.isConnected) return;
        if (fechar) { fecharDialogo(); return; }   // a cópia leva o `translate` e desce dali
        dlg.style.translate = '';
        if (dy > 1 && !parado()) anima.call(dlg, [{ translate: `0 ${dy}px` }, { translate: '0 0' }], { duration: MOV.ms / 2, easing: MOV.css });
      };
      document.addEventListener('pointerdown', e => {
        if (p || !estreita() || e.button > 0 || noGuia()) return;
        const cab = e.target.closest && e.target.closest('.kf-dlg-cab'); if (!cab || !real(cab) || e.target.closest('button, a, input')) return;
        const dlg = cab.closest('.kf-dlg'); if (!dlg || dlg.getAnimations().some(a => a.playState === 'running')) return;
        p = { dlg, y0: e.clientY, dy: 0, t: e.timeStamp, v: 0, id: e.pointerId };
        document.body.classList.add('kf-puxando');
      }, true);
      document.addEventListener('pointermove', e => {
        if (!p || e.pointerId !== p.id) return;
        const dy = Math.max(0, e.clientY - p.y0), dt = Math.max(1, e.timeStamp - p.t);
        p.v = .6 * p.v + .4 * ((dy - p.dy) / dt); p.dy = dy; p.t = e.timeStamp;
        p.dlg.style.translate = dy ? `0 ${Math.round(dy)}px` : '';
      }, true);
      const fim = e => { if (!p || e.pointerId !== p.id) return; largar(e.type === 'pointerup' && (p.dy > Math.min(160, p.dlg.offsetHeight / 3) || (p.dy > 24 && p.v > .5))); };
      document.addEventListener('pointerup', fim, true); document.addEventListener('pointercancel', fim, true);
      let ty = 0;
      const rolavel = (t, dlg) => { for (let el = t; el && el !== dlg; el = el.parentElement) { if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return el; } return null; };
      document.addEventListener('touchstart', e => { ty = e.touches[0] ? e.touches[0].clientY : 0; }, { passive: true, capture: true });
      document.addEventListener('touchmove', e => {
        if (p) return e.preventDefault();
        const t = e.target, dlg = t.closest && real(t) && t.closest('.kf-dlg'); if (!dlg || noGuia() || (e.touches && e.touches.length > 1)) return;
        const r = rolavel(t, dlg); if (!r) return e.preventDefault();
        const y = e.touches && e.touches[0] ? e.touches[0].clientY : ty, desce = y > ty, sobe = y < ty;
        if ((desce && r.scrollTop <= 0) || (sobe && r.scrollTop + r.clientHeight >= r.scrollHeight - 1)) e.preventDefault();
      }, { passive: false, capture: true });
    })();

    /* 6. o cursor só aparece com a janela parada (Kit 0.8.0; Proposta 3 do Conta Fácil, item 4). No iPhone, o cursor
       do campo é desenhado pelo sistema e não acompanha a janela que se move por `transform`: ficava para trás, fora da
       caixa. Enquanto a janela do campo em foco está a caminho (o teclado vai subir, ela sobe com ele ou algo dentro
       dela se move), o campo recebe a classe kf-sem-cursor; com a janela parada, o cursor volta. */
    (() => {
      let toque = false; try { toque = matchMedia('(pointer: coarse)').matches; } catch {}
      let alvo = null, raf = 0, t0 = 0;
      const aCaminho = el => {
        const dlg = el.closest('.kf-dlg'); if (!dlg) return false;
        const dt = performance.now() - t0;
        if (toque && tk === 0 && dt < 450) return true;                                         // o teclado ainda vai subir
        if (tk > 0 && (tkDesenho !== tk || dlg._kfTk) && dt < 1500) return true;               // a janela sobe com ele
        return dlg.closest('.kf-ov').getAnimations({ subtree: true }).some(a => a.playState === 'running' && a.effect && !a.effect.pseudoElement && a.effect.target && a.effect.target.contains(el));
      };
      const parar = () => { cancelAnimationFrame(raf); raf = 0; if (alvo) alvo.classList.remove('kf-sem-cursor'); alvo = null; };
      const olhar = () => {
        raf = 0; const el = alvo; if (!el || !el.isConnected || document.activeElement !== el) return parar();
        el.classList.toggle('kf-sem-cursor', aCaminho(el));
        raf = requestAnimationFrame(olhar);
      };
      document.addEventListener('focusin', e => {
        const el = e.target; if (!campo(el) || !el.closest('.kf-ov') || el.closest('#kf-saidas')) return;
        parar(); alvo = el; t0 = performance.now(); olhar();
      }, true);
      document.addEventListener('focusout', e => { if (e.target === alvo) parar(); }, true);
    })();

    return {
      nascer, sair, fechou, ocupada,
      teclado: () => tk,
      // o teclado já subiu e a janela já chegou ao lugar dela (a lista de sugestões espera por isso para abrir)
      tecladoAssentado: () => { const d = janela(); return tk > 0 && tkDesenho === tk && !(d && d._kfTk); },
    };
  })();

  /* ================= trecho redesenhado com movimento (Código, Art. 72) =================
     redesenhar(raiz, fn): compara o antes e o depois de um redesenho e anima o que mudou, em 600 ms:
       [data-kf-exp="chave"]  trecho que aparece ou some (abre crescendo, fecha encolhendo);
       [data-kf-morf="chave"] caixa cujo conteúdo troca (a altura desliza de uma para a outra).
     marca(el): como achar de novo o pai de um trecho depois do redesenho (padrão: id ou data-kf-marca). */
  const marcaPadrao = el => el.id ? '#' + CSS.escape(el.id) : el.dataset && el.dataset.kfMarca ? `[data-kf-marca="${CSS.escape(el.dataset.kfMarca)}"]` : '';
  function redesenhar(raiz, fn, { marca = marcaPadrao } = {}) {
    if (!raiz || !raiz.animate || semMovimento()) { fn(); return; }
    const o = { duration: MOV.ms, easing: MOV.css };
    const caminho = el => { const seg = []; for (let p = el; p && p !== raiz; p = p.parentElement) { const m = marca(p); if (m) { seg.unshift(m); return seg.join(' > '); } seg.unshift(`:nth-child(${[...p.parentElement.children].indexOf(p) + 1})`); } return seg.length ? ':scope > ' + seg.join(' > ') : ''; };
    if (raiz.closest && raiz.closest('.kf-dlg')) janelas.ocupada(o.duration);
    const antes = new Map(), alturas = new Map();
    raiz.querySelectorAll('[data-kf-exp]').forEach(e => { if (e.offsetHeight) antes.set(e.dataset.kfExp, { clone: e.cloneNode(true), pai: caminho(e.parentElement), i: [...e.parentElement.children].indexOf(e) }); });
    raiz.querySelectorAll('[data-kf-morf]').forEach(e => alturas.set(e.dataset.kfMorf, e.offsetHeight));
    fn();
    const medidas = e => { const cs = getComputedStyle(e), pai = e.parentElement && getComputedStyle(e.parentElement), vao = pai && /flex|grid/.test(pai.display) ? parseFloat(pai.rowGap) || 0 : 0;
      return [{ height: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: -vao + 'px', marginBottom: '0px', borderTopWidth: '0px', borderBottomWidth: '0px', opacity: 0 },
        { height: e.getBoundingClientRect().height + 'px', paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, marginTop: cs.marginTop, marginBottom: cs.marginBottom, borderTopWidth: cs.borderTopWidth, borderBottomWidth: cs.borderBottomWidth, opacity: 1 }]; };
    const vistos = new Set();
    raiz.querySelectorAll('[data-kf-exp]').forEach(e => {
      vistos.add(e.dataset.kfExp); if (antes.has(e.dataset.kfExp)) return;
      const q = medidas(e); e.style.overflow = 'hidden'; e.style.boxSizing = 'border-box';
      const a = e.animate(q, o); a.onfinish = a.oncancel = () => { e.style.overflow = ''; e.style.boxSizing = ''; };
    });
    for (const [k, x] of antes) {
      if (vistos.has(k)) continue;
      const pai = x.pai ? raiz.querySelector(x.pai) : raiz; if (!pai) continue;
      const f = x.clone; f.removeAttribute('data-kf-exp'); f.removeAttribute('id'); f.querySelectorAll('[id],[data-kf-exp],[data-kf-morf]').forEach(n => { n.removeAttribute('id'); n.removeAttribute('data-kf-exp'); n.removeAttribute('data-kf-morf'); });
      f.classList.add('kf-exp-fantasma'); f.setAttribute('aria-hidden', 'true'); f.inert = true;
      pai.insertBefore(f, pai.children[Math.min(x.i, pai.children.length)] || null);
      const q = medidas(f); f.style.overflow = 'hidden'; f.style.boxSizing = 'border-box';
      const a = f.animate([q[1], q[0]], { ...o, fill: 'forwards' }); a.onfinish = a.oncancel = () => f.remove();
    }
    raiz.querySelectorAll('[data-kf-morf]').forEach(e => {
      const h0 = alturas.get(e.dataset.kfMorf), h1 = e.offsetHeight; if (h0 == null || Math.abs(h0 - h1) < 3) return;
      e.style.overflow = 'hidden'; const a = e.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], o); a.onfinish = a.oncancel = () => { e.style.overflow = ''; };
    });
  }

  /* ================= campos: dinheiro, porcentagem, quantidade, chave e escolha (Código, Art. 65, XIII) =================
     Dinheiro: <input data-kf-dinheiro inputmode="numeric">: os dígitos entram como centavos, como nos apps de banco
     (1 → R$ 0,01; 1234 → R$ 12,34). Porcentagem: <input data-kf-pct inputmode="numeric">: 1 → 0,01%; 1000 → 10,00%.
     O primeiro número digitado depois de tocar no campo substitui o valor sugerido. */
  const real = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const pctTexto = h => (h / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
  const lerDinheiro = s => { s = String(s ?? '').replace(/[^\d,.]/g, ''); if (!s) return null; if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); const v = parseFloat(s); return isFinite(v) && v >= 0 ? Math.round(v * 100) : null; };
  const lerPct = s => { const dg = String(s ?? '').replace(/\D/g, ''); return dg ? Math.min(10000, parseInt(dg, 10)) / 100 : null; };
  const cursorNoFim = el => { try { const n = el.value.length - (el.matches('[data-kf-pct]') && el.value.endsWith('%') ? 1 : 0); el.setSelectionRange(n, n); } catch {} };
  function mascarar(el) {
    if (el.matches('[data-kf-pct]')) { const d = el.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 5); el.value = d ? pctTexto(Math.min(10000, parseInt(d, 10))) : ''; }
    else { const d = el.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9); el.value = d ? real(parseInt(d, 10)) : ''; }
    cursorNoFim(el);
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('input', e => {
      const el = e.target; if (!el.matches || !el.matches('[data-kf-dinheiro],[data-kf-pct]')) return;
      if (el.dataset.kfNovo === '1' && e.inputType && e.inputType.startsWith('insert') && e.data && /\d/.test(e.data)) el.value = e.data;
      el.dataset.kfNovo = '';
      // apagar o % apaga o último número
      if (el.matches('[data-kf-pct]') && e.inputType === 'deleteContentBackward' && el.value && !el.value.endsWith('%')) el.value = el.value.replace(/\d(?=\D*$)/, '');
      mascarar(el);
    }, true);
    ['focusin', 'click'].forEach(ev => document.addEventListener(ev, e => {
      const el = e.target; if (!el.matches || !el.matches('[data-kf-dinheiro],[data-kf-pct]')) return;
      if (ev === 'focusin') el.dataset.kfNovo = '1';
      // só leva o cursor ao fim quando nada está selecionado: quem selecionou tudo quer apagar ou trocar tudo
      setTimeout(() => { try { if (el.selectionStart !== el.selectionEnd) return; } catch {} cursorNoFim(el); }, 0);
    }));
    // passo a passo de quantidade: − e + mudam o número, dentro do mínimo e do máximo, e avisam o app (input e change)
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('[data-kf-passo]'); if (!b) return;
      const cx = b.closest('.kf-quantidade'), inp = cx && cx.querySelector('input'); if (!inp || inp.disabled) return;
      const min = inp.min !== '' ? +inp.min : -Infinity, max = inp.max !== '' ? +inp.max : Infinity;
      const v = Math.max(min, Math.min(max, (parseInt(inp.value, 10) || 0) + (+b.dataset.kfPasso || 0)));
      if (String(v) === inp.value) return;
      inp.value = String(v); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true }));
      atualizarPassos(cx);
    });
    document.addEventListener('input', e => { const cx = e.target.closest && e.target.closest('.kf-quantidade'); if (cx) atualizarPassos(cx); }, true);
  }
  function atualizarPassos(cx) {
    const inp = cx.querySelector('input'); if (!inp) return; const v = parseInt(inp.value, 10);
    cx.querySelectorAll('[data-kf-passo]').forEach(b => { const d = +b.dataset.kfPasso; b.disabled = d < 0 ? inp.min !== '' && v <= +inp.min : inp.max !== '' && v >= +inp.max; });
  }
  function dinheiroHTML({ id, valor = null, attrs = '', placeholder = 'R$ 0,00' } = {}) {
    return `<input ${id ? `id="${esc(id)}"` : ''} type="text" class="kf-entrada" data-kf-dinheiro inputmode="numeric" autocomplete="off" placeholder="${esc(placeholder)}" value="${valor == null ? '' : esc(real(valor))}" ${attrs}>`;
  }
  function porcentoHTML({ id, valor = null, attrs = '', placeholder = '0,00%' } = {}) {
    return `<input ${id ? `id="${esc(id)}"` : ''} type="text" class="kf-entrada" data-kf-pct inputmode="numeric" autocomplete="off" placeholder="${esc(placeholder)}" value="${valor == null ? '' : esc(pctTexto(Math.round(valor * 100)))}" ${attrs}>`;
  }
  function quantidadeHTML({ id, valor = 1, min = 1, max = 999, rotulo = '', attrs = '' } = {}) {
    const r = rotulo ? ` ${esc(rotulo)}` : '';
    return `<div class="kf-quantidade"><button type="button" data-kf-passo="-1" aria-label="Menos${r}"${valor <= min ? ' disabled' : ''}>${IC.menos}</button><input ${id ? `id="${esc(id)}"` : ''} type="number" min="${min}" max="${max}" step="1" inputmode="numeric" value="${esc(String(valor))}" ${attrs}><button type="button" data-kf-passo="1" aria-label="Mais${r}"${valor >= max ? ' disabled' : ''}>${IC.soma}</button></div>`;
  }
  /* chave: liga e desliga ajustes que valem dali em diante (Art. 65, X e XIII). O rótulo visível fica fora, num <label>. */
  function chaveHTML({ attrs = '', on = false, rotulo = '' } = {}) {
    return `<span class="kf-chave"><input type="checkbox" role="switch" ${attrs} ${on ? 'checked' : ''}${rotulo ? ` aria-label="${esc(rotulo)}"` : ''}><span class="kf-chave-trilho" aria-hidden="true"></span></span>`;
  }
  /* botões de escolha: poucas opções em linha, a escolhida cheia na cor de destaque (aria-pressed) */
  function escolhaHTML({ rotulo, on = false, attrs = '' } = {}) {
    return `<button type="button" class="kf-escolha" aria-pressed="${!!on}" ${attrs}>${esc(rotulo)}</button>`;
  }
  /* comportamento comum dos campos (opcional, ligado pelo app com KitFacil.campo.ligar()):
     tocar no fundo recolhe o teclado; Enter num campo solto confirma e fecha o teclado; o valor digitado é salvo ao
     sair do campo, mesmo quando o iPhone não dispara o evento de mudança (campos formatados durante a digitação). */
  let camposLigados = false;
  function ligarCampos() {
    if (camposLigados) return; camposLigados = true;
    const ehCampo = el => el && el.matches && el.matches('input:not([type=checkbox]):not([type=radio]), textarea, select');
    const INTERATIVO = 'input,textarea,select,label,button,a,summary,[role=button],[tabindex]:not([tabindex="-1"])';
    let toque = null;
    document.addEventListener('touchstart', e => { const t = e.touches[0]; toque = t ? { x: t.clientX, y: t.clientY, alvo: e.target } : null; }, { passive: true, capture: true });
    document.addEventListener('touchend', e => {
      const st = toque; toque = null;
      if (!st || !ehCampo(document.activeElement)) return;
      const t = e.changedTouches[0]; if (!t || Math.hypot(t.clientX - st.x, t.clientY - st.y) > 10) return;
      if (st.alvo.closest && st.alvo.closest(INTERATIVO)) return;
      e.preventDefault(); document.activeElement.blur();
      setTimeout(() => { if (ehCampo(document.activeElement)) document.activeElement.blur(); }, 60);
    }, { passive: false, capture: true });
    document.addEventListener('mousedown', e => { const a = document.activeElement; if (ehCampo(a) && !(e.target.closest && e.target.closest(INTERATIVO))) a.blur(); }, true);
    document.addEventListener('focusin', e => { const el = e.target; if (ehCampo(el) && el.tagName === 'INPUT') { el._kfIni = el.value; el._kfMudou = false; } });
    document.addEventListener('change', e => { if (e.target && e.target.tagName === 'INPUT') e.target._kfMudou = true; }, true);
    document.addEventListener('focusout', e => {
      const el = e.target;
      if (!ehCampo(el) || el.tagName !== 'INPUT' || el._kfMudou || el.form) return;
      if (el._kfIni !== undefined && el.value !== el._kfIni) { el._kfMudou = true; el.dispatchEvent(new Event('change', { bubbles: true })); }
    });
    document.addEventListener('keydown', e => { if (e.key !== 'Enter' || !ehCampo(e.target) || e.target.form || e.defaultPrevented) return; e.preventDefault(); e.target.blur(); });
  }
  /* preparar(raiz): tecla de confirmar do teclado do celular e sem preenchimento automático de contato */
  function prepararCampos(raiz = document) {
    $$('input:not([type=checkbox]):not([type=radio])', raiz).forEach(i => {
      if (!i.hasAttribute('enterkeyhint')) i.setAttribute('enterkeyhint', i.form ? 'go' : 'done');
      // o nome com "search" faz o Safari do iPhone não oferecer o preenchimento automático de contato
      if (!i.name && (i.type === 'text' || i.type === 'number')) i.name = 'search-' + (i.id || 'campo');
      if (!i.hasAttribute('autocomplete')) i.setAttribute('autocomplete', 'off');
    });
  }

  /* ================= campo com sugestões (Código, Art. 65, XII) =================
     sugestoes(campo, itens, aoEscolher): itens() devolve [{ label, right?, dim? }]. A lista abre abaixo do campo;
     quando o campo divide a linha com um botão (pai .kf-linha), abaixo da linha inteira. Abre e recolhe em 600 ms. */
  const dobrar = s => String(s || '').trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const ultimoToque = { alvo: null, em: 0 };
  if (typeof document !== 'undefined') document.addEventListener('pointerdown', e => { ultimoToque.alvo = e.target; ultimoToque.em = Date.now(); }, true);
  let toqueGrosso = false; try { toqueGrosso = matchMedia('(pointer: coarse)').matches; } catch {}
  function sugestoes(input, itensDe, aoEscolher) {
    if (!input || input._kfSg) return; input._kfSg = true;
    const wrap = document.createElement('div'); wrap.className = 'kf-sg';
    input.parentNode.insertBefore(wrap, input); wrap.appendChild(input);
    const box = document.createElement('div'); box.className = 'kf-sg-lista'; box.hidden = true; box.setAttribute('role', 'listbox');
    if (input.id) box.setAttribute('aria-label', 'Sugestões');
    const linha = input.closest('.kf-linha'); if (linha) { box.classList.add('kf-sg-fora'); linha.after(box); } else wrap.appendChild(box);
    let itens = [], ativo = -1, saindo = null;
    const mover = abrir => {
      if (semMovimento() || !box.animate || !box.isConnected) return null;
      if (box.closest('.kf-dlg')) janelas.ocupada(MOV.ms);
      const h = box.getBoundingClientRect().height + 'px', aberta = { height: h, opacity: 1 }, fechada = { height: '0px', opacity: 0, marginTop: '0px', borderTopWidth: '0px', borderBottomWidth: '0px' };
      return box.animate(abrir ? [fechada, aberta] : [aberta, fechada], { duration: MOV.ms, easing: MOV.css });
    };
    const fechar = () => {
      ativo = -1; if (box.hidden || saindo) return;
      const fim = () => { saindo = null; box.hidden = true; box.innerHTML = ''; box.style.pointerEvents = ''; };
      const a = mover(false); if (!a) return fim();
      saindo = a; box.style.pointerEvents = 'none'; a.onfinish = fim; a.oncancel = () => { saindo = null; box.style.pointerEvents = ''; };
    };
    const mostrar = () => {
      const q = dobrar(input.value);
      itens = (itensDe() || []).filter(x => !q || dobrar(x.label).includes(q)).filter(x => dobrar(x.label) !== q).slice(0, 6);
      if (!itens.length) return fechar();
      const nova = box.hidden; if (saindo) saindo.cancel();
      box.innerHTML = itens.map((x, i) => `<button type="button" class="kf-sg-item ${i === ativo ? 'kf-on' : ''}" data-i="${i}" role="option" aria-selected="${i === ativo}"><span>${esc(x.label)}</span>${x.right ? `<small class="${x.dim ? 'kf-sg-dim' : ''}">${esc(x.right)}</small>` : ''}</button>`).join('');
      box.hidden = false;
      if (nova) mover(true);
    };
    const escolher = i => { const x = itens[i]; if (!x) return; input.value = x.label; fechar(); aoEscolher && aoEscolher(x); };
    input.addEventListener('input', () => { ativo = -1; mostrar(); });
    // no celular, o toque no campo faz o teclado subir e a janela acompanhar; a lista abre em seguida
    input.addEventListener('focus', () => {
      const livre = () => !toqueGrosso || janelas.tecladoAssentado() || demo.ativo();
      if (livre()) return mostrar();
      const t0 = Date.now(), esperar = () => { if (document.activeElement !== input) return; if (livre() || Date.now() - t0 > 700) return mostrar(); setTimeout(esperar, 40); };
      esperar();
    });
    // ao sair do campo a lista fecha na hora; só espera o toque terminar quando ele foi num botão
    input.addEventListener('blur', () => {
      const t = ultimoToque.alvo, emBotao = t && Date.now() - ultimoToque.em < 600 && t.closest && t.closest('button, a, [role=button]') && !box.contains(t);
      if (!emBotao) return fechar();
      let feito = false; const fin = () => { if (feito) return; feito = true; document.removeEventListener('click', fin, true); setTimeout(fechar, 0); };
      document.addEventListener('click', fin, true);
      setTimeout(fin, 450);
    });
    input.addEventListener('keydown', e => {
      if (box.hidden) return;
      if (e.key === 'ArrowDown') { ativo = Math.min(itens.length - 1, ativo + 1); mostrar(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { ativo = Math.max(0, ativo - 1); mostrar(); e.preventDefault(); }
      else if (e.key === 'Enter' && ativo >= 0) { e.preventDefault(); e.stopPropagation(); escolher(ativo); }
      else if (e.key === 'Escape') { e.stopPropagation(); fechar(); }
    });
    // pointerdown evita que o campo perca o foco antes da escolha
    let press = null;
    box.addEventListener('pointerdown', e => { e.preventDefault(); const b = e.target.closest('[data-i]'); press = b ? { i: +b.dataset.i, x: e.clientX, y: e.clientY, id: e.pointerId } : null; });
    box.addEventListener('pointerup', e => {
      const p = press; press = null; if (!p || p.id !== e.pointerId) return;
      const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-i]');
      if (b && +b.dataset.i === p.i && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 12) escolher(p.i);
    });
    box.addEventListener('pointercancel', () => { press = null; });
    box.addEventListener('click', e => e.preventDefault());
    return { fechar, mostrar };
  }

  /* ================= Pix: código copia e cola e QR code (do apoio e de cobrança) (Código, Art. 13) ================= */
  function cpfValido(d) {
    if (!/^\d{11}$/.test(d) || /^(\d)\1{10}$/.test(d)) return false;
    const dv = n => { let s = 0; for (let i = 0; i < n; i++) s += +d[i] * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
    return dv(9) === +d[9] && dv(10) === +d[10];
  }
  /* chave do jeito que o Banco Central espera: e-mail e aleatória em minúsculas, CNPJ e CPF só com números, telefone
     com +55. Um número de 11 dígitos é CPF quando é válido e não parece telefone. */
  function normalizarChave(k) {
    k = String(k || '').trim();
    if (k.includes('@')) return k.toLowerCase();
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(k)) return k.toLowerCase();
    const dig = k.replace(/\D/g, '');
    if (k.startsWith('+')) return '+' + dig;
    if (dig.length === 14) return dig;
    const telefone = /[()]/.test(k) || /^\d{2}\s*9\d{4}-\d{4}$/.test(k);
    if (dig.length === 11 && !telefone && cpfValido(dig)) return dig;
    if (dig.length === 10 || dig.length === 11) return '+55' + dig;
    if (dig.length === 13 && dig.startsWith('55')) return '+' + dig;
    return k;
  }
  async function matrizQR(texto) {
    const q = await carregarQR(), qr = q(0, 'M'); qr.addData(texto); qr.make();
    const n = qr.getModuleCount(); return { n, dark: (r, c) => qr.isDark(r, c) };
  }
  function desenharQR(ctx, m, x, y, tam, fundo = '#FFFFFF', tinta = '#000000') {
    const quieta = 2, cel = tam / (m.n + quieta * 2);
    ctx.fillStyle = fundo; ctx.fillRect(x, y, tam, tam); ctx.fillStyle = tinta;
    for (let r = 0; r < m.n; r++) for (let c = 0; c < m.n; c++) if (m.dark(r, c)) ctx.fillRect(Math.floor(x + (c + quieta) * cel), Math.floor(y + (r + quieta) * cel), Math.ceil(cel), Math.ceil(cel));
  }
  /* põe o QR code de `codigo` dentro de `caixa` (um <canvas> de 480 px); sem internet, avisa e deixa o botão de copiar */
  function qrNaCaixa(caixa, codigo, { semInternet = 'Sem internet para mostrar o QR code agora. Use o botão de copiar o código.' } = {}) {
    return matrizQR(codigo).then(m => {
      if (!caixa.isConnected) return;
      const c = document.createElement('canvas'); c.width = c.height = 480; desenharQR(c.getContext('2d'), m, 0, 0, 480);
      caixa.innerHTML = ''; caixa.appendChild(c);
    }).catch(() => { if (caixa.isConnected) caixa.innerHTML = `<span class="kf-ajuda">${esc(semInternet)}</span>`; });
  }
  /* janela de cobrança: QR code e Pix copia e cola de um valor para alguém */
  function janelaPix({ titulo, sub = '', codigo, aoFechar }) {
    return abrirDialogo({ titulo, sub, aoFechar, nome: 'pix',
      corpo: `<div class="kf-pix"><div class="kf-qr kf-qr-g" data-kf-qr role="img" aria-label="QR code do Pix"><span class="kf-carregando">Preparando o QR code…</span></div>
        <div class="kf-campo"><span class="kf-rotulo" id="kf-pix-cc">Pix copia e cola</span><textarea class="kf-entrada kf-pix-codigo" readonly rows="4" aria-labelledby="kf-pix-cc">${esc(codigo)}</textarea></div></div>`,
      pe: `<button type="button" class="kf-btn kf-pri" data-kf-pix-copiar>${IC.copiar}Copiar Pix copia e cola</button>`,
      aoMontar: d => {
        $('[data-kf-pix-copiar]', d).onclick = () => copiar(codigo, 'Pix copia e cola copiado.');
        qrNaCaixa($('[data-kf-qr]', d), codigo, { semInternet: 'Não deu para gerar o QR code agora. Use o Pix copia e cola.' });
      } });
  }

  /* ================= presente: ícone em traço na barra, pequeno em Sobre e em 3D na janela do apoio ================= */
  /* pequeno, para Sobre o aplicativo: caixa isométrica nas cores do app (--kf-presente e --kf-presente-fita) */
  const presenteMini = () => `<svg class="kf-presente-mini" viewBox="0 0 48 48" aria-hidden="true"><path class="kf-pm-l1" d="M24 20 6 14v22l18 8z"/><path class="kf-pm-l2" d="M24 20l18-6v22l-18 8z"/><path class="kf-pm-t1" d="M4 10l20 6 20-6-20-6z"/><path class="kf-pm-t2" d="M4 10v6l20 6v-6z"/><path class="kf-pm-t3" d="M44 10v6l-20 6v-6z"/>
    <path class="kf-pm-f1" d="M13 12.7v25.8l4 1.4V14zM31 14v25.9l4-1.4V12.7z"/><path class="kf-pm-f2" d="M11.5 7.8 31 14l4-1.3L15.5 6.5zM36.5 7.8 17 14l-4-1.3 19.5-6.2z"/><path class="kf-pm-f1 kf-pm-laco" d="M24 9c-3-6-10-5-8-1 1.2 2.2 5 1.8 8 1zm0 0c3-6 10-5 8-1-1.2 2.2-5 1.8-8 1z"/></svg>`;
  const presente3dHTML = (L = 112) => `<div class="kf-o3d" data-o3d="presente" data-d="${L}" tabindex="0" role="img" aria-label="Presente. Deslize o dedo ou use as setas para girar." style="width:${L * 2}px;height:${L * 2}px">${presenteMini()}<canvas aria-hidden="true" hidden></canvas></div>`;

  /* ================= peça opcional: tampinhas, níveis e objetos em 3D (comum/kit-jogo.js) =================
     O app que usa carrega comum/kit-jogo.js logo depois do kit; os outros só precisam do presente em 3D, que o Kit
     busca quando a janela do apoio abre. O arquivo se pendura em KitFacil.jogo. */
  const jogo = {};
  let jogoPromessa = null;
  jogo.carregar = () => {
    if (jogo.girar) return Promise.resolve(jogo);
    if (!jogoPromessa) jogoPromessa = new Promise((ok, falhou) => {
      const base = ($$('script[src*="kit-facil.js"]')[0] || {}).src || 'comum/kit-facil.js';
      const s = document.createElement('script'); s.src = base.replace(/kit-facil\.js(\?.*)?$/, 'kit-jogo.js$1');
      s.onload = () => jogo.girar ? ok(jogo) : falhou(new Error('jogo')); s.onerror = () => { jogoPromessa = null; falhou(new Error('jogo')); };
      document.head.appendChild(s);
    });
    return jogoPromessa;
  };

  /* ================= navegação: barra de baixo com a ação principal no centro e trilho (Arts. 59 a 61) =================
     barra({ itens: [{ id, rotulo, icone, atual }], centro: { id, rotulo, icone, atual, selo, nome }, mais: { atual } })
       até 5 posições: dois itens, a ação principal no centro, um item e "Mais" (que é uma tela, com os Ajustes por último).
     trilho({ destaque: { id, rotulo, icone, atual, selo }, itens: [...], mais: { atual } }): a marca fica no app;
       no pé, Mais e Ajustes.
     Os botões levam data-kf-ir="<id>" (o app abre a tela) e id "kf-nav-<id>" ou "kf-trilho-<id>". */
  const itNav = (pre, { id, rotulo, icone = '', atual = false, selo = '', nome = '' }, cls = '') => `<button type="button" class="${pre}-it ${cls}" data-kf-ir="${esc(id)}" id="${pre}-${esc(id)}"${atual ? ' aria-current="page"' : ''}${nome ? ` aria-label="${esc(nome)}"` : ''}>${icone}<span class="${pre}-l">${esc(rotulo)}</span>${selo}</button>`;
  function barraHTML({ itens = [], centro = null, mais = {} } = {}) {
    const meio = Math.ceil(itens.length / 2), it = x => itNav('kf-nav', x);
    const c = centro ? `<button type="button" class="kf-nav-it kf-nav-centro" data-kf-ir="${esc(centro.id)}" id="kf-nav-${esc(centro.id)}"${centro.atual ? ' aria-current="page"' : ''} aria-label="${esc(centro.nome || centro.rotulo)}"><span class="kf-nav-bola">${centro.icone || IC.soma}</span>${centro.selo || ''}<span class="kf-nav-l kf-so-leitor">${esc(centro.rotulo)}</span></button>` : '';
    return `<div class="kf-nav-in${centro ? ' kf-nav-com-centro' : ''}">${itens.slice(0, meio).map(it).join('')}${c}${itens.slice(meio).map(it).join('')}${it({ id: 'mais', rotulo: 'Mais', icone: IC.mais, atual: !!mais.atual || !!(C.emAjustes && C.emAjustes()) })}</div>`;
  }
  function trilhoHTML({ destaque = null, itens = [], mais = {} } = {}) {
    const em = !!(C.emAjustes && C.emAjustes());
    return `${destaque ? itNav('kf-trilho', destaque, 'kf-trilho-destaque') : ''}${itens.map(x => itNav('kf-trilho', x)).join('')}
      <div class="kf-trilho-fim">${itNav('kf-trilho', { id: 'mais', rotulo: 'Mais', icone: IC.mais, atual: !!mais.atual && !em })}<button type="button" class="kf-trilho-it" data-kf="ajustes" id="kf-trilho-ajustes"${em ? ' aria-current="page"' : ''}>${IC.ajustes}<span class="kf-trilho-l">Ajustes</span></button></div>`;
  }
  /* a tela "Mais": linhas para o que não cabe na barra e, por último, os Ajustes (Art. 60, II).
     linhas: [{ id, titulo, texto, icone }] (data-kf-ir) ou { kf: 'acao' } para ações do Kit. */
  function maisHTML({ linhas = [] } = {}) {
    const lin = ({ id, titulo, texto = '', icone = '', attrs = '' }) => `<button type="button" class="kf-mais-lin" ${id ? `data-kf-ir="${esc(id)}"` : ''} ${attrs}>${icone ? `<span class="kf-mais-ic">${icone}</span>` : ''}<span class="kf-mais-tx"><b>${esc(titulo)}</b>${texto ? `<small>${esc(texto)}</small>` : ''}</span>${IC.chev}</button>`;
    return `<div class="kf-mais">${linhas.map(lin).join('')}${lin({ titulo: 'Ajustes', texto: 'Conta, sincronização, aparência e privacidade', icone: IC.ajustes, attrs: 'data-kf="ajustes"' })}</div>`;
  }

  /* ================= abertura de quatro telas (Código, Art. 75; Anexo VI) =================
     abertura.abrir({ telas: [{ arte, titulo, texto, extra, falada }], rever, fim, extra: { rotulo, mostrar }, aoMontar, aoFechar })
       arte: HTML ou função (redesenhada a cada vez que a tela aparece); falada: a arte é lida pelo leitor de tela;
       fim: rótulo do último botão (texto ou função); extra: link abaixo do pé, só na última tela.
       aoFechar({ como: 'fim' | 'pular' | 'extra', el }) roda antes de a abertura sair (o app lê o que foi digitado).
     A abertura aparece uma vez (chave <prefixo>abertura); "Rever a apresentação" fica na guia própria dos Ajustes. */
  let aberturaEl = null;
  const chaveAbertura = () => (C.prefixo || `kitfacil.${C.app}.`) + 'abertura';
  function aberturaAbrir({ telas = [], rever = false, fim = 'Começar', extra = null, aoMontar, aoFechar, rotulo } = {}) {
    if (aberturaEl || !telas.length) return null;
    const n = telas.length, ant = document.activeElement; let i = 0;
    const el = document.createElement('div'); el.className = 'kf-abertura'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', rotulo || `Apresentação do ${C.nome || 'app'}`);
    el.innerHTML = `<div class="kf-ab-in">
        <div class="kf-ab-topo"><div class="kf-ab-pontos" aria-hidden="true">${telas.map(() => '<i></i>').join('')}</div><button type="button" class="kf-btn kf-link" id="kf-ab-pular">Pular</button></div>
        <div class="kf-ab-palco" id="kf-ab-palco" aria-live="polite"></div>
        <div class="kf-ab-pe"><button type="button" class="kf-btn kf-sec" id="kf-ab-volta">Voltar</button><button type="button" class="kf-btn kf-comecar" id="kf-ab-prox">Continuar</button></div>
        <button type="button" class="kf-btn kf-link kf-ab-ex" id="kf-ab-ex" hidden>${extra ? esc(extra.rotulo) : ''}</button>
      </div>`;
    document.body.appendChild(el); aberturaEl = el; document.body.classList.add('kf-com-abertura');
    const palco = $('#kf-ab-palco', el), pontos = $$('.kf-ab-pontos i', el);
    const pintar = (dir = 1) => {
      const t = telas[i], arte = typeof t.arte === 'function' ? t.arte() : (t.arte || '');
      palco.innerHTML = `<div class="kf-ab-tela ${dir > 0 ? 'kf-vem-dir' : 'kf-vem-esq'}"><div class="kf-ab-arte"${t.falada ? '' : ' aria-hidden="true"'}>${arte}</div><h2 class="kf-ab-t" id="kf-ab-t" tabindex="-1">${esc(t.titulo)}</h2><p class="kf-ab-p">${esc(t.texto)}</p>${t.extra || ''}</div>`;
      pontos.forEach((p, k) => p.classList.toggle('kf-on', k === i));
      $('#kf-ab-volta', el).hidden = i === 0;
      $('#kf-ab-prox', el).textContent = i === n - 1 ? (typeof fim === 'function' ? fim() : fim) : 'Continuar';
      $('#kf-ab-ex', el).hidden = !(i === n - 1 && extra && (!extra.mostrar || extra.mostrar()));
      $('#kf-ab-pular', el).hidden = i === n - 1;
      $('#kf-ab-t', el).focus({ preventScroll: true });
    };
    const fechar = como => {
      if (aberturaEl !== el) return;
      gravar(chaveAbertura(), '1');
      let depois = null;
      try { depois = aoFechar && aoFechar({ como, i, ultima: i === n - 1, el }); } catch (e) { console.error(e); }
      document.removeEventListener('keydown', tecla, true);
      el.classList.add('kf-sai'); document.body.classList.remove('kf-com-abertura');
      setTimeout(() => el.remove(), semMovimento() ? 0 : MOV.ms);
      aberturaEl = null;
      try { ant && ant.focus && ant.focus({ preventScroll: true }); } catch {}
      if (typeof depois === 'function') depois();
    };
    const ir = k => { const dir = k > i ? 1 : -1; if (k < 0) return; if (k >= n) return fechar('fim'); i = k; pintar(dir); };
    const tecla = e => {
      if (aberturaEl !== el) return;
      if (e.key === 'Escape') { e.preventDefault(); fechar('pular'); return; }
      if (e.target.matches && e.target.matches('input')) { if (e.key === 'Enter') { e.preventDefault(); ir(i + 1); } return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); ir(Math.min(n - 1, i + 1)); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); ir(i - 1); }
      if (e.key === 'Tab') { const f = $$('button:not([hidden]), input', el).filter(x => x.getClientRects().length); if (!f.length) return; const k = f.indexOf(document.activeElement); e.preventDefault(); f[(k + (e.shiftKey ? f.length - 1 : 1) + f.length) % f.length].focus(); }
    };
    document.addEventListener('keydown', tecla, true);
    $('#kf-ab-prox', el).onclick = () => ir(i + 1);
    $('#kf-ab-volta', el).onclick = () => ir(i - 1);
    $('#kf-ab-pular', el).onclick = () => fechar('pular');
    $('#kf-ab-ex', el).onclick = () => fechar('extra');
    // deslizar para o lado troca de tela
    let gx = null;
    palco.addEventListener('touchstart', e => { gx = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
    palco.addEventListener('touchend', e => { if (!gx) return; const t = e.changedTouches[0], dx = t.clientX - gx.x, dy = t.clientY - gx.y; gx = null; if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6) ir(dx < 0 ? Math.min(n - 1, i + 1) : i - 1); }, { passive: true });
    if (aoMontar) aoMontar(el, { redesenharArte: () => { const a = $('.kf-ab-arte', palco), t = telas[i]; if (a) a.innerHTML = typeof t.arte === 'function' ? t.arte() : (t.arte || ''); } });
    pintar(1);
    return el;
  }

  /* ================= guia único, numa demonstração que não grava nada (Código, Arts. 77 a 79; Anexo VI) =================
     guia.demonstrar({ passos: [{ t, d, se?, continua?, acao: async m => {…} }], comecar(), terminar({ concluiu }), foto(), restaurar(f),
       limpar(), maos(m, g) => ({ … mãos próprias }), cabecalhoFixo() => elemento, aoConcluir() })
     A janela do guia tem um lugar só dela, acima da barra de baixo: não cobre nada e não sai do lugar. Antes de cada passo
     ela pisca e a moldura se esvazia no sentido do relógio; só então o passo acontece, de verdade.
     Mãos: acha, some, tocar, digitar, apontar, arrastar, rolar, fechar, espera. */
  const GUIA_CANCELA = { cancelado: true };
  const dorme = ms => new Promise(r => setTimeout(r, ms));
  const quadro = () => new Promise(r => requestAnimationFrame(r));
  const IG = {
    pausa: svg('<path d="M9 5.5v13M15 5.5v13"/>'), tocar: svg('<path d="M8 5.5v13l10.5-6.5z"/>'),
    anterior: svg('<path d="M18 6v12l-8.5-6zM6.5 6v12"/>'), seguinte: svg('<path d="M6 6v12l8.5-6zM17.5 6v12"/>'),
  };
  const demo = (() => {
    let g = null, cfg = null;
    const ativo = () => !!g;
    const semAviso = () => $$('.kf-toast').forEach(e => { e.hidden = true; });
    function limparTela() { fecharDialogo(true); semAviso(); $('#kf-gu-dedo')?.classList.remove('kf-ver'); $('#kf-gu-anel')?.classList.remove('kf-ver'); try { cfg.limpar && cfg.limpar(); } catch (e) { console.warn(e); } }
    function iniciar(o) {
      if (g || aberturaEl) return false;
      cfg = o;
      if (cfg.comecar && cfg.comecar() === false) { cfg = null; return false; }
      fecharDialogo(true);
      g = { i: 0, passos: (o.passos || []).filter(p => !p.se || p.se()), fotos: [], pausado: false, rapido: false, tk: null, fase: '' };
      montar(); rodar();
      return true;
    }
    function parar({ concluiu = false } = {}) {
      const atualG = g; if (!atualG) return;
      g = null;
      limparTela();
      ['#kf-gu-doca', '#kf-gu-escudo', '#kf-gu-dedo', '#kf-gu-anel'].forEach(q => $(q)?.remove());
      document.body.classList.remove('kf-com-guia');
      document.removeEventListener('keydown', tecla, true); removeEventListener('resize', moldura);
      const c = cfg; cfg = null;
      try { c.terminar && c.terminar({ concluiu }); } catch (e) { console.error(e); }
    }
    function tecla(e) { if (g && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); parar(); } }
    function moldura() {
      const cx = $('.kf-gu-cx'); if (!cx) return;
      const w = cx.clientWidth, h = cx.clientHeight, r = 19, a = 1.5;
      const d = `M${w / 2} ${a}H${w - r}A${r - a} ${r - a} 0 0 1 ${w - a} ${r}V${h - r}A${r - a} ${r - a} 0 0 1 ${w - r} ${h - a}H${r}A${r - a} ${r - a} 0 0 1 ${a} ${h - r}V${r}A${r - a} ${r - a} 0 0 1 ${r} ${a}Z`;
      $$('.kf-gu-moldura path', cx).forEach(p => p.setAttribute('d', d));
    }
    function montar() {
      document.body.classList.add('kf-com-guia');
      const escudo = document.createElement('div'); escudo.id = 'kf-gu-escudo'; escudo.className = 'kf-gu-escudo'; escudo.setAttribute('aria-hidden', 'true');
      const doca = document.createElement('section'); doca.id = 'kf-gu-doca'; doca.className = 'kf-gu-doca'; doca.setAttribute('aria-label', 'Guia do app');
      doca.innerHTML = `<div class="kf-gu-cx"><svg class="kf-gu-moldura" aria-hidden="true"><path class="kf-gu-m-trilho"/><path class="kf-gu-m-tempo" pathLength="1" stroke-dasharray="1 1"/></svg>
          <div class="kf-gu-tx" aria-live="polite"><p class="kf-gu-t" id="kf-gu-t"></p><p class="kf-gu-d" id="kf-gu-d"></p></div>
          <div class="kf-gu-pe"><span class="kf-gu-n"><span id="kf-gu-n"></span><i aria-hidden="true"><b id="kf-gu-prog"></b></i></span>
            <button type="button" class="kf-gu-b" id="kf-gu-volta" aria-label="Voltar um passo">${IG.anterior}</button>
            <button type="button" class="kf-gu-b kf-pri" id="kf-gu-pausa" aria-label="Pausar o guia">${IG.pausa}</button>
            <button type="button" class="kf-gu-b" id="kf-gu-pula" aria-label="Pular para o próximo passo">${IG.seguinte}</button>
            <button type="button" class="kf-gu-b" id="kf-gu-sai" aria-label="Sair do guia">${IC.x}</button></div></div>`;
      const dedo = document.createElement('div'); dedo.id = 'kf-gu-dedo'; dedo.className = 'kf-gu-dedo'; dedo.setAttribute('aria-hidden', 'true');
      const anel = document.createElement('div'); anel.id = 'kf-gu-anel'; anel.className = 'kf-gu-anel'; anel.setAttribute('aria-hidden', 'true');
      document.body.append(escudo, doca, anel, dedo);
      $('#kf-gu-volta').onclick = () => { if (!g) return; g.i = g.fase === 'acao' ? g.i : Math.max(0, g.i - 1); g.rapido = false; g.pausado = false; g.tk = {}; limparTela(); try { cfg.restaurar && cfg.restaurar(g.fotos[g.i]); } catch (e) { console.warn(e); } };
      $('#kf-gu-pausa').onclick = () => { if (!g) return; g.pausado = !g.pausado; pintar(); };
      $('#kf-gu-pula').onclick = () => { if (!g) return; g.pausado = false; g.rapido = true; pintar(); };
      $('#kf-gu-sai').onclick = () => parar();
      document.addEventListener('keydown', tecla, true); addEventListener('resize', moldura);
      moldura();
    }
    function pintar() {
      if (!g) return;
      const p = g.passos[g.i], n = g.passos.length;
      if ($('#kf-gu-t').textContent !== p.t) { $('#kf-gu-t').textContent = p.t; $('#kf-gu-d').textContent = p.d; }
      $('#kf-gu-n').textContent = `${g.i + 1} de ${n}`; $('#kf-gu-prog').style.width = Math.round((g.i + 1) / n * 100) + '%';
      const b = $('#kf-gu-pausa'); b.innerHTML = g.pausado ? IG.tocar : IG.pausa; b.setAttribute('aria-label', g.pausado ? 'Continuar o guia' : 'Pausar o guia');
      $('#kf-gu-volta').disabled = g.i === 0 && g.fase !== 'acao';
    }
    // a janela pisca para chamar a atenção; depois a moldura se esvazia como um relógio e o passo começa
    async function contagem(G, tk, p) {
      const vivo = () => { if (g !== G || G.tk !== tk) throw GUIA_CANCELA; };
      const cx = $('.kf-gu-cx'), tempo = $('.kf-gu-m-tempo');
      tempo.style.strokeDashoffset = '0'; tempo.style.opacity = '1';
      cx.classList.remove('kf-pisca'); void cx.offsetWidth; cx.classList.add('kf-pisca');
      const dur = Math.min(3800, 1900 + (p.t.length + p.d.length) * 17);
      let t = -900, ult = performance.now();
      while (t < dur && !G.rapido) {
        await quadro(); vivo();
        const agora = performance.now(); if (!G.pausado) t += Math.min(100, agora - ult); ult = agora;
        if (t > 0) tempo.style.strokeDashoffset = String(-Math.min(1, t / dur));
      }
      cx.classList.remove('kf-pisca'); tempo.style.strokeDashoffset = '-1'; tempo.style.opacity = '0';
    }
    // as mãos do guia: acham o alvo, trazem para a área livre da tela, levam o dedo até ele e tocam, escrevem ou arrastam
    function maos(G, tk) {
      const dedo = $('#kf-gu-dedo');
      const vivo = () => { if (g !== G || G.tk !== tk) throw GUIA_CANCELA; };
      const espera = async ms => { let t = ms; for (;;) { vivo(); if (G.pausado) { await dorme(60); continue; } if (G.rapido || t <= 0) return; const d = Math.min(50, t); await dorme(d); t -= d; } };
      const visivel = e => e.getClientRects().length && !e.closest('#kf-saidas');
      const acha = async (q, { prazo = 3500, opcional = false } = {}) => {
        const fim = Date.now() + prazo;
        for (;;) {
          vivo();
          const el = typeof q === 'string' ? $$(q).find(visivel) : (q && q.isConnected ? q : null);
          if (el) return el;
          if (Date.now() > fim) { if (opcional) return null; throw new Error('guia: não achei ' + q); }
          await dorme(40);
        }
      };
      const some = async (q, prazo = 2500) => { const fim = Date.now() + prazo; while (Date.now() < fim) { vivo(); if (!$$(q).some(visivel)) return; await dorme(40); } };
      const suave = () => (G.rapido || semMovimento() ? 'auto' : 'smooth');
      /* Kit 0.9.0 (Proposta 4 do Conta Fácil, itens 2 e 4): o alvo vem para a parte à vista de quem rola de verdade. Numa
         janela, o conteúdo rola por baixo do pé: o alvo podia estar "na tela" e escondido atrás dele. Agora os limites são os
         da caixa que rola (o conteúdo da janela, uma tela cheia do app ou a página), sempre acima da janela do guia. */
      const rolavel = el => { for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) { const oy = getComputedStyle(p).overflowY; if ((oy === 'auto' || oy === 'scroll') && p.scrollHeight > p.clientHeight + 1) return p; } return null; };
      const mostrar = async (el, caixa = () => el.getBoundingClientRect()) => {
        if (el.closest('.kf-nav, .kf-barra, .kf-trilho')) return;
        const doca = $('#kf-gu-doca')?.getBoundingClientRect().top || innerHeight, cx = rolavel(el); let r = caixa();
        if (cx) {
          const c = cx.getBoundingClientRect(), folga = 14, topo = c.top + folga, fundo = Math.min(c.bottom, doca) - folga;
          if (!(r.top >= topo && r.bottom <= fundo)) {
            const d = r.height > fundo - topo ? r.top - topo : r.top + r.height / 2 - (topo + fundo) / 2;
            cx.scrollTo({ top: Math.max(0, cx.scrollTop + d), behavior: suave() });
            await espera(520);
          }
        }
        // janela e tela cheia ficam presas na tela: a página não rola por elas
        for (let p = el; p && p !== document.body; p = p.parentElement) if (p.matches('.kf-dlg, [data-kf-tela-cheia]') || getComputedStyle(p).position === 'fixed') return;
        r = caixa();
        const cab = cfg.cabecalhoFixo && cfg.cabecalhoFixo();
        const barra = $$('.kf-barra').find(x => x.getClientRects().length);
        const topo = Math.max(barra ? barra.getBoundingClientRect().bottom : 0, cab ? cab.getBoundingClientRect().bottom : 0) + 10, fundo = doca - 12;
        if (r.top >= topo && r.bottom <= fundo) return;
        global.scrollBy({ top: r.top + Math.min(r.height, fundo - topo) / 2 - (topo + fundo) / 2, behavior: suave() });
        await espera(480);
      };
      const por = (x, y) => { dedo.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; };
      const levar = async (el, caixa = () => el.getBoundingClientRect()) => {
        await mostrar(el, caixa); vivo();
        const r = caixa();
        dedo.classList.add('kf-ver'); por(Math.max(20, Math.min(innerWidth - 20, r.left + r.width / 2)), r.top + Math.min(r.height / 2, 80));
        await espera(620);
      };
      const tocar = async (q, { clique = true, depois = 480, ...o } = {}) => {
        const el = await acha(q, o); if (!el) return null;
        await levar(el); vivo();
        dedo.classList.add('kf-toca'); await espera(170); vivo();
        if (clique && el.isConnected) el.click();
        // no guia ninguém digita de verdade: o campo que ganhar o foco solta, para o teclado do celular não aparecer
        const foco = document.activeElement; if (foco && foco.matches && foco.matches('input, textarea, select')) foco.blur();
        await espera(210); dedo.classList.remove('kf-toca'); await espera(depois);
        return el;
      };
      const valor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      const digitar = async (q, texto, { ritmo = 55 } = {}) => {
        const el = await acha(q); await levar(el); vivo();
        dedo.classList.add('kf-toca'); await espera(150); dedo.classList.remove('kf-toca');
        el.classList.add('kf-gu-escreve');
        try {
          valor.call(el, '');
          for (const ch of texto) { vivo(); valor.call(el, el.value + ch); el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: ch })); await espera(ritmo); }
          el.dispatchEvent(new Event('change', { bubbles: true }));
        } finally { el.classList.remove('kf-gu-escreve'); }
        await espera(280);
      };
      // destaque: um anel que acompanha o alvo, desenhado por cima de tudo
      const anel = $('#kf-gu-anel');
      /* Kit 0.9.0 (Proposta 4, item 4): o alvo pode ser um elemento, uma lista de elementos ou um trecho de texto (Range);
         o anel abraça a união de todos, medida a cada quadro, e por isso acompanha a rolagem. */
      const apontar = async (q, ms = 1400, o) => {
        const L = [];
        for (const x of Array.isArray(q) ? q : [q]) { const e = x instanceof Range ? x : await acha(x, o); if (e) L.push(e); }
        if (!L.length) return null;
        const no = L[0] instanceof Range ? L[0].commonAncestorContainer : L[0], el = no.nodeType === 1 ? no : no.parentElement, um = L.length === 1 && L[0] === el;
        const caixa = () => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
          for (const e of L) { const r = e.getBoundingClientRect(); if (!r.width && !r.height) continue; x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); }
          return x0 === Infinity ? el.getBoundingClientRect() : { left: x0, top: y0, right: x1, bottom: y1, width: x1 - x0, height: y1 - y0 }; };
        await levar(el, caixa);
        const raio = Math.min(18, (um ? parseFloat(getComputedStyle(el).borderRadius) || 8 : 8) + 5) + 'px';
        const segue = () => { if (!el.isConnected) return; const r = caixa(), f = 5, x = Math.max(3, r.left - f), y = Math.max(3, r.top - f), w = Math.min(innerWidth - 3, r.right + f) - x, h = r.bottom + f - y;
          anel.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; anel.style.width = w.toFixed(1) + 'px'; anel.style.height = h.toFixed(1) + 'px'; anel.style.borderRadius = raio; };
        let ligado = true; const laco = () => { if (!ligado) return; segue(); requestAnimationFrame(laco); };
        segue(); anel.classList.add('kf-ver'); laco();
        try { await espera(ms); } finally { ligado = false; anel.classList.remove('kf-ver'); }
        return el;
      };
      // dentro de uma janela, traz um trecho para o alto da parte que rola
      const rolar = async (q, folga = 8) => {
        const el = await acha(q), cx = el.closest('.kf-dlg-corpo') || el.closest('.kf-dlg'); if (!cx) return;
        const alvo = cx.scrollTop + el.getBoundingClientRect().top - cx.getBoundingClientRect().top - folga;
        cx.scrollTo({ top: Math.max(0, alvo), behavior: suave() }); await espera(520);
      };
      // fecha a janela aberta pelo X, como a pessoa faria
      const fechar = async () => { const x = await acha('.kf-dlg .kf-dlg-cab [data-kf-fechar], .kf-dlg [data-kf-fechar]', { opcional: true, prazo: 800 }); if (x) { await tocar(x, { depois: 200 }); await some('.kf-dlg'); } };
      // arrasta o dedo de lado sobre um objeto (é assim que a tampinha e o presente giram)
      const arrastar = async (q, dx, { dur = 1000 } = {}) => {
        const el = await acha(q); await levar(el); vivo();
        const r = el.getBoundingClientRect(), y = r.top + r.height / 2, x0 = r.left + r.width / 2 - dx / 2;
        const ev = (tipo, x) => el.dispatchEvent(new PointerEvent(tipo, { bubbles: true, clientX: x, clientY: y, pointerId: 77, pointerType: 'touch', isPrimary: true, button: 0 }));
        por(x0, y); await espera(380); vivo();
        dedo.style.transition = 'opacity .2s'; dedo.classList.add('kf-toca'); ev('pointerdown', x0);
        try {
          const n = G.rapido || semMovimento() ? 3 : Math.max(8, Math.round(dur / 16));
          for (let k = 1; k <= n; k++) { vivo(); const x = x0 + dx * (0.5 - Math.cos(Math.PI * k / n) / 2); ev('pointermove', x); por(x, y); await quadro(); }
        } finally { ev('pointerup', x0 + dx); dedo.classList.remove('kf-toca'); dedo.style.transition = ''; }
        await espera(900);
      };
      const m = { espera, acha, some, tocar, digitar, apontar, arrastar, rolar, fechar, vivo, levar, por, dedo, quadro, rapido: () => G.rapido, semAviso, sumir: () => dedo.classList.remove('kf-ver') };
      if (cfg.maos) Object.assign(m, cfg.maos(m));
      return m;
    }
    async function rodar() {
      const G = g;
      while (g === G && G.i < G.passos.length) {
        const tk = G.tk = {}, p = G.passos[G.i], m = maos(G, tk);
        try {
          /* Kit 0.9.0 (Código, Art. 78, IV): o passo com `continua: true` acontece na janela que o passo anterior deixou
             aberta, e o Kit não a fecha. Ao voltar um passo a janela é fechada; por isso o passo que continua confere se
             ela está aberta (KitFacil.dialogo.aberto()) e, se não estiver, abre e se põe no lugar sozinho. */
          if (dialogoAberto() && !p.continua) limparTela();
          if (!G.fotos[G.i] && cfg.foto) G.fotos[G.i] = cfg.foto();
          G.fase = 'conta'; pintar();
          await contagem(G, tk, p);
          G.fase = 'acao'; pintar();
          await p.acao(m);
          await m.espera(700); m.sumir();
        } catch (e) {
          if (g !== G) return;
          if (e === GUIA_CANCELA) continue; // voltou um passo: o laço recomeça no passo escolhido
          console.warn('guia', e);
        }
        if (g !== G) return;
        G.rapido = false;
        if (G.tk === tk) G.i++;
      }
      if (g === G) parar({ concluiu: true });
    }
    return { iniciar, parar, ativo, semAviso, estado: () => (g ? { i: g.i, fase: g.fase, rapido: g.rapido, pausado: g.pausado, n: g.passos.length } : null) };
  })();

  global.KitFacil = Object.freeze({
    VERSAO, FAMILIA, IC, iniciar, avisar, esc, canon, novoId, haQuanto,
    dialogo: { abrir: abrirDialogo, fechar: fecharDialogo, aberto: dialogoAberto, confirmar },
    apontar,
    copiar,
    feedback: { abrir: abrirFeedback, escolha: abrirEscolhaFeedback, pendentes: () => fila.quantos(), reenviar: () => fila.tentar(), _enviar: enviarRegistro, _fila: fila, _campos: camposFS, CATEGORIAS, GRAVIDADES },
    sobre: { abrir: abrirSobre },
    topo: { html: topoHTML, atualizar: atualizarTopo, estado: estadoNuvem, ESTADOS },
    nav: { ajustes: navAjustesHTML, organizar: organizarNav, MAX: NAV_MAX, barra: barraHTML, trilho: trilhoHTML, mais: maisHTML },
    ui: { cabecalho: cabecalhoHTML, criar: criarHTML, vazio: vazioHTML, abas: abasHTML, faixa: faixaHTML, adicionar: adicionarHTML, fato: fatoHTML, quantidade: quantidadeHTML, chave: chaveHTML, escolha: escolhaHTML },
    destacar, carrossel, arrastar,
    escolha: { ligar: escolhaLigar },
    data: { ligar: dataLigar },
    hora: { ligar: horaLigar },
    secao: { abrir: secaoAbrir, fechar: secaoFechar, alternar: secaoAlternar, aberta: secaoAberta },
    movimento: { ms: MOV.ms, curto: MOV.curto, curva: MOV.curva, css: MOV.css, reduzido: semMovimento, entrar, redesenhar },
    apoio: { abrir: abrirApoio, ativo: apoioAtivo, codigo: codigoPix, presente: presente3dHTML, mini: presenteMini },
    pix: { codigo: codigoPix, chave: normalizarChave, matriz: matrizQR, desenhar: desenharQR, qr: qrNaCaixa, janela: janelaPix },
    janela: { ocupada: janelas.ocupada, teclado: janelas.teclado, tecladoAssentado: janelas.tecladoAssentado },
    campo: { dinheiro: { formatar: real, ler: lerDinheiro, html: dinheiroHTML }, porcento: { formatar: pctTexto, ler: lerPct, html: porcentoHTML }, ligar: ligarCampos, preparar: prepararCampos },
    sugestoes,
    abertura: { abrir: aberturaAbrir, ativa: () => !!aberturaEl, vista: () => String(ler(chaveAbertura(), '')) === '1' },
    jogo,
    novidades: { abrir: abrirNovidades, daVersao: novidadesDaVersao },
    boasVindas: { abrir: abrirBoasVindas },
    apresentacao: { abrir: abrirApresentacao, ligada: apresLigada, definir: apresDefinir },
    // guia: demonstrar/emDemonstracao/pararDemonstracao são o guia único (Kit 0.7.0); escolher/iniciar/parar/ativo são o guia em
    // níveis do Kit 0.6.0, que vale nos apps até a vez de cada um seguir o Conta Fácil (Código, Art. 93, § 2º)
    guia: { demonstrar: o => demo.iniciar(o), emDemonstracao: () => demo.ativo(), pararDemonstracao: o => demo.parar(o), estado: () => demo.estado(),
      escolher: escolherGuia, iniciar: n => guia.iniciar(n), parar: () => guia.parar(), ativo: () => guia.ativo() || demo.ativo(), posicionar: () => guia.posicionar(), passos: passosDoNivel, NIVEIS, alvoAtual: () => guia.ativo() ? guia.alvo(guia.lista[guia.i]) : null },
    nuvem: { abrir: abrirDialogoNuvem, estado: estadoNuvem, detalhe: detalheNuvem },
    ajustes: { SECOES, html: ajustesHTML, ligar: ligarAjustes, abrir: abrirSecao, ir: irAjustes, resumo: resumoAjustes },
    tema,
    instalarHTML,
    copia: { envelope: copiaEnvelope, baixar: baixarCopia, ler: lerCopia },
    armazenamento: { bytes: () => bytesDe(prefixosApp()), apagar: apagarDadosDoAparelho, restaurarFabrica: apagarDadosDoAparelho },
    sync: { criar: criarSync },
  });
})(window);
