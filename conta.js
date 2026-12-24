/* App de orçamento · login com o Google (Firebase Authentication) e os dados de cada pessoa na nuvem (Firestore).
   Passa por cima da sincronização do Kit, que usa o GitHub (Código, Art. 14, § 2º; motivo no README).
   Cada conta tem um documento só, orcamento/<uid>, com os dados dela compactados. A regra do banco só deixa a própria pessoa
   ler e gravar. Neste aparelho fica uma conta por vez; sem conta, os dados ficam só aqui.
   A configuração web do Firebase é pública por natureza: quem protege os dados são as regras (firestore.rules). */
"use strict";
const CONTA = (() => {
  const FB = { projeto: 'conta-facil-2c1f9', chave: 'AIzaSyDKdtdRernEqoaC0BQdMW8P7KiZ-UNcEN0', app: '1:862201011516:web:ce36fbe3494eabff045239', site: '6LfLExcuAAAAAFzn0nPzTgN8K7aJoALdTKvVDDqM', v: '10.12.2' };
  const LIMITE = 1000000, ZERO = { uid: '', nome: '', email: '', lastSync: 0, ut: '', sujo: 0, err: '', st: {}, del: {} };
  const est = { ...ZERO, ...LS.get('conta', {}) };
  let foto = null, sdk = null, user = null, situacao = 'ok', timer = null, rodando = null, deNovo = false;
  const erro = code => Object.assign(new Error(code), { code });
  const guardar = () => LS.set('conta', est);
  const ligada = () => !!est.uid;
  const meusDados = c => DB[c];

  /* ---------- carimbos: a mudança mais recente vence, registro a registro ---------- */
  function fotografar() { foto = {}; for (const c of COLLS) foto[c] = new Map(meusDados(c).map(r => [r.id, JSON.stringify(r)])); }
  function carimbar() {
    if (!ligada()) return; if (!foto) { fotografar(); return; }
    const t = Date.now(); let mudou = false;
    for (const c of COLLS) {
      const m = foto[c], vistos = new Set();
      for (const r of meusDados(c)) { vistos.add(r.id); const j = JSON.stringify(r); if (m.get(r.id) !== j) { m.set(r.id, j); est.st[c + ':' + r.id] = t; delete est.del[c + ':' + r.id]; mudou = true; } }
      for (const id of [...m.keys()]) if (!vistos.has(id)) { m.delete(id); delete est.st[c + ':' + id]; est.del[c + ':' + id] = t; mudou = true; }
    }
    if (mudou) { est.sujo = t; guardar(); }
  }
  const pacote = () => { const o = { v: 1 }; for (const c of COLLS) o[c] = meusDados(c); return { ...o, st: est.st, del: est.del }; };
  function juntarListas(L, R, lt, rt, del, veio) {
    const rm = new Map(R.map(x => [x.id, x])), usados = new Set(), out = [];
    for (const x of L) {
      usados.add(x.id); const r = rm.get(x.id), d = del(x.id) || 0;
      if (r) { if (d && d >= Math.max(lt(x.id), rt(r.id))) continue; if (rt(r.id) > lt(x.id)) { out.push(r); veio(r); } else out.push(x); }
      else if (!(d && d >= lt(x.id))) out.push(x);
    }
    for (const r of R) if (!usados.has(r.id) && !(del(r.id) && del(r.id) >= rt(r.id))) { out.push(r); veio(r); }
    return out;
  }
  // o que vem da nuvem passa pela mesma arrumação do aparelho
  function lerPacote(R) {
    const b = arrumar(R); if (!b) return null;
    const nums = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => COLLS.includes(k.split(':')[0]) && Number.isFinite(v)));
    return { ...b, st: nums(R.st), del: nums(R.del) };
  }
  function aplicar(R) {
    const st = { ...est.st }, del = { ...est.del }, rs = R.st; for (const k in R.del) del[k] = Math.max(del[k] || 0, R.del[k]);
    const corte = Date.now() - 400 * DIA; for (const k in del) if (del[k] < corte) delete del[k];
    const antes = KitFacil.canon(pacote());
    for (const c of COLLS) {
      DB[c] = juntarListas(meusDados(c), R[c], id => st[c + ':' + id] || 0, id => rs[c + ':' + id] || 0, id => del[c + ':' + id] || 0, r => { const t = rs[c + ':' + r.id]; if (t) st[c + ':' + r.id] = t; });
      const vivos = new Set(DB[c].map(r => String(r.id))); for (const k of Object.keys(st)) if (k.startsWith(c + ':') && !vivos.has(k.slice(c.length + 1))) delete st[k];
    }
    est.st = st; est.del = del; LS.set('dados', DB); fotografar();
    return antes !== KitFacil.canon(pacote());
  }

  /* ---------- Firebase: a biblioteca só é baixada quando a pessoa usa o login ---------- */
  function carregar() {
    return sdk ||= (async () => {
      const b = `https://www.gstatic.com/firebasejs/${FB.v}`;
      const [fa, au, ac] = await Promise.all(['app', 'auth', 'app-check'].map(x => import(`${b}/firebase-${x}.js`)));
      const app = fa.initializeApp({ apiKey: FB.chave, authDomain: `${FB.projeto}.firebaseapp.com`, projectId: FB.projeto, appId: FB.app }, 'orcamento');
      const auth = au.getAuth(app); auth.languageCode = 'pt-BR';
      let cracha = null; try { cracha = ac.initializeAppCheck(app, { provider: new ac.ReCaptchaEnterpriseProvider(FB.site), isTokenAutoRefreshEnabled: false }); } catch (e) { console.warn('App Check', e); }
      await auth.authStateReady(); user = auth.currentUser;
      au.onAuthStateChanged(auth, u => { user = u; });
      return { au, auth, cracha: async () => { try { return cracha ? (await ac.getToken(cracha, false)).token : ''; } catch { return ''; } } };
    })().catch(e => { sdk = null; console.warn('login', e.message); throw erro('offline'); });
  }
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const passar = async (u8, fluxo) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(fluxo)).arrayBuffer());
  async function fechar(o) { const u = new TextEncoder().encode(JSON.stringify(o)); return typeof CompressionStream === 'function' ? { z: true, dados: await passar(u, new CompressionStream('gzip')) } : { z: false, dados: u }; }
  async function abrir(f) { const u = Uint8Array.from(atob(f.dados.bytesValue || ''), c => c.charCodeAt(0)); return JSON.parse(new TextDecoder().decode(f.z.booleanValue ? await passar(u, new DecompressionStream('gzip')) : u)); }
  async function pedir(metodo, uid, { query = '', corpo, novo = false } = {}) {
    const s = await carregar(); if (!user || user.uid !== uid) throw erro('auth');
    let ficha; try { ficha = await user.getIdToken(novo); } catch (e) { throw erro(/network/.test(e.code) ? 'offline' : 'auth'); }
    const headers = { Authorization: 'Bearer ' + ficha, ...(corpo ? { 'Content-Type': 'application/json' } : {}) }, c = await s.cracha(); if (c) headers['X-Firebase-AppCheck'] = c;
    let r; try { r = await fetch(`https://firestore.googleapis.com/v1/projects/${FB.projeto}/databases/(default)/documents/orcamento/${encodeURIComponent(uid)}?key=${FB.chave}${query}`, { method: metodo, headers, body: corpo && JSON.stringify(corpo), cache: 'no-store' }); } catch { throw erro('offline'); }
    if (r.status === 401 && !novo) return pedir(metodo, uid, { query, corpo, novo: true });
    if (r.ok) return r.json(); if (r.status === 404 && metodo === 'GET') return null;
    const j = await r.json().catch(() => ({})), st = (j.error || {}).status;
    throw erro(st === 'FAILED_PRECONDITION' || st === 'ABORTED' || st === 'ALREADY_EXISTS' || r.status === 409 ? 'outro' : r.status === 401 ? 'auth' : r.status === 403 ? 'recusado' : 'http');
  }
  async function lerNuvem(uid) { const d = await pedir('GET', uid); if (!d) return null; let R = null; try { R = lerPacote(await abrir(d.fields)); } catch {} if (!R) throw erro('formato'); return { ut: d.updateTime, R }; }
  async function gravarNuvem(uid, o, ut) {
    const f = await fechar(o); if (f.dados.length > LIMITE) throw erro('cheio');
    const d = await pedir('PATCH', uid, { query: ut ? `&currentDocument.updateTime=${encodeURIComponent(ut)}` : '&currentDocument.exists=false', corpo: { fields: { esquema: { integerValue: '1' }, z: { booleanValue: f.z }, dados: { bytesValue: b64(f.dados) }, em: { timestampValue: new Date().toISOString() } } } });
    return d.updateTime;
  }

  /* ---------- sincronizar ---------- */
  const TEXTO_ERRO = { offline: 'Sem internet agora. As alterações ficam neste aparelho e sobem quando a conexão voltar.', auth: 'O Google pediu para entrar de novo. Os seus dados continuam neste aparelho.', recusado: 'O servidor não aceitou os dados. Tente de novo em instantes.', cheio: 'Os dados passaram do limite da nuvem. Eles continuam neste aparelho: baixe uma cópia de segurança.', formato: 'Não foi possível ler os dados da nuvem. Os deste aparelho continuam aqui.' };
  const textoErro = () => TEXTO_ERRO[est.err] || 'Não foi possível sincronizar agora. Tente de novo em instantes.';
  function agora({ manual = false } = {}) {
    if (!ligada()) return Promise.resolve(false); if (rodando) { deNovo = true; return rodando; }
    clearTimeout(timer); timer = null; carimbar(); const inicio = Date.now(), uid = est.uid;
    rodando = (async () => {
      situacao = 'busy'; pintar(); let mudou = false, ok = false;
      try {
        for (let vez = 0; ; vez++) {
          const n = await lerNuvem(uid); if (est.uid !== uid) return false;
          // a conta foi excluída em outro aparelho: o que está aqui continua aqui, sem conta, e nada volta para a nuvem
          if (!n && est.lastSync) { soltar(); avisar('Esta conta foi excluída em outro aparelho. Os dados daqui continuam só neste aparelho.'); return false; }
          if (n && n.ut !== est.ut) mudou = aplicar(n.R) || mudou;
          const sai = pacote();
          if (n && KitFacil.canon(sai) === KitFacil.canon({ v: 1, ...Object.fromEntries(COLLS.map(c => [c, n.R[c]])), st: n.R.st, del: n.R.del })) { est.ut = n.ut; break; }
          try { est.ut = await gravarNuvem(uid, sai, n && n.ut); break; } catch (e) { if (e.code !== 'outro' || vez > 3) throw e; }
        }
        if (est.uid !== uid) return false;
        est.lastSync = Date.now(); est.err = ''; if (est.sujo <= inicio) est.sujo = 0; situacao = 'ok'; ok = true;
      } catch (e) { if (est.uid !== uid) return false; est.err = e.code || 'http'; situacao = est.err === 'offline' ? 'offline' : 'error'; if (!e.code) console.warn('nuvem', e); if (manual) avisar(textoErro()); }
      guardar(); if (mudou) redesenhar(); return ok;
    })().finally(() => { rodando = null; if (situacao === 'busy') situacao = 'ok'; pintar(); if (deNovo) { deNovo = false; agendar(400); } });
    return rodando;
  }
  function agendar(ms = 2500) { if (!ligada()) return; carimbar(); if (!est.sujo) return; clearTimeout(timer); timer = setTimeout(() => agora(), ms); pintar(); }
  // não redesenha a tela no meio de uma digitação ou com uma janela aberta: espera
  let espera = false; const ocupado = () => KitFacil.dialogo.aberto() || KitFacil.abertura.ativa() || tab === 'pergunta' || !!(document.activeElement && document.activeElement.matches('input:not([type=checkbox]),textarea,select'));
  function redesenhar() { if (ocupado()) { espera = true; return; } espera = false; render(); }
  setInterval(() => { if (espera) redesenhar(); }, 1500);

  /* ---------- entrar, sair e excluir ---------- */
  const largar = () => { clearTimeout(timer); timer = null; Object.assign(est, ZERO, { st: {}, del: {} }); foto = null; situacao = 'ok'; guardar(); };
  function soltar() { largar(); sdk && sdk.then(s => s.au.signOut(s.auth)).catch(() => {}); pintar(); render(); }
  const TEXTO_ENTRAR = { 'auth/popup-blocked': 'O navegador bloqueou a janela do Google. Libere as janelas deste site e tente de novo.', 'auth/network-request-failed': 'Sem internet. Entre quando estiver on-line.', 'auth/operation-not-allowed': 'O login com o Google ainda não está disponível.', 'auth/user-disabled': 'Esta conta foi desativada.' };
  async function entrar() {
    let s; try { s = await carregar(); } catch { avisar('Sem internet. Entre quando estiver on-line.'); return false; }
    let u; try { const g = new s.au.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' }); u = (await s.au.signInWithPopup(s.auth, g)).user; }
    catch (e) { if (!/popup-closed|cancelled-popup/.test(e.code)) { console.warn('entrar', e.code); avisar(TEXTO_ENTRAR[e.code] || 'O Google não concluiu o login. Tente de novo.'); } return false; }
    user = u;
    if (ligada() && est.uid !== u.uid) { await s.au.signOut(s.auth); user = null; avisar(`Este aparelho está com a conta ${est.email}. Saia dela antes de entrar com outra.`); return false; }
    if (ligada()) { est.err = ''; guardar(); return agora({ manual: true }); }
    return ligar(u);
  }
  async function ligar(u) {
    let n; try { n = await lerNuvem(u.uid); } catch (e) { est.err = e.code; avisar(textoErro()); est.err = ''; const s = await carregar().catch(() => null); if (s) s.au.signOut(s.auth); return false; }
    // o que já estava neste aparelho entra na conta; se o mesmo registro existe nos dois, vale o da conta
    Object.assign(est, ZERO, { uid: u.uid, nome: txt(u.displayName, 80), email: txt(u.email, 120) }, { st: {}, del: {} });
    foto = Object.fromEntries(COLLS.map(c => [c, new Map()]));
    if (n) { aplicar(n.R); est.ut = n.ut; for (const c of COLLS) for (const r of DB[c]) if (!est.st[c + ':' + r.id]) est.st[c + ':' + r.id] = Date.now(); }
    if (!eu().nome && est.nome) mudarEu({ nome: est.nome });
    est.sujo = Date.now(); guardar(); salvar(); const ok = await agora({ manual: true });
    if (ok) avisar('Conta conectada. Os seus documentos estão guardados nela.'); return ok;
  }
  // sair ou excluir tira os dados deste aparelho
  function esvaziar() { DB = { v: 1, eu: [], clientes: [], servicos: [], docs: [] }; LS.del('fluxo'); docAberto = ''; salvar(); irPara('inicio'); }
  async function sair() {
    carimbar(); if (est.sujo && !(await agora())) { avisar('Há alterações que ainda não foram para a nuvem. Conecte à internet antes de sair.'); return; }
    confirmar('Sair da conta?', 'Os documentos, os clientes e os serviços saem deste aparelho e continuam guardados na conta.', 'Sair da conta', () => { largar(); carregar().then(s => s.au.signOut(s.auth)).catch(() => {}); esvaziar(); avisar('Você saiu da conta.'); }, 'Entre de novo para trazer tudo de volta.');
  }
  function excluir() {
    confirmar('Excluir a conta?', 'Saem da nuvem e deste aparelho os documentos, os recibos, os clientes, os serviços e os seus dados. Para guardar os dados, baixe antes uma cópia de segurança.', 'Excluir conta', async () => {
      try { const s = await carregar(); if (!user) throw erro('auth'); await pedir('DELETE', est.uid);
        try { await s.au.deleteUser(user); } catch (e) { if (e.code !== 'auth/requires-recent-login') throw e; await s.au.reauthenticateWithPopup(user, new s.au.GoogleAuthProvider()); await s.au.deleteUser(user); }
        largar(); esvaziar(); avisar('Conta excluída.');
      } catch (e) { console.warn('excluir', e.code); avisar(e.code === 'offline' ? TEXTO_ERRO.offline : 'A exclusão não terminou. Entre de novo na conta e repita.'); }
    });
  }
  /* ---------- na tela ---------- */
  const estado = () => !ligada() ? 'desligada' : situacao === 'busy' ? 'sincronizando' : situacao === 'offline' || navigator.onLine === false ? 'offline' : situacao === 'error' ? 'erro' : est.sujo || !est.lastSync ? 'pendente' : 'sincronizado';
  const ROTULO = { desligada: 'Sem conta', sincronizando: 'Sincronizando', offline: 'Sem internet', erro: 'Erro na sincronização', pendente: 'Alterações a enviar', sincronizado: 'Sincronizado' };
  const detalhe = e => ({ desligada: 'Os seus documentos ficam só neste aparelho.', sincronizando: 'Enviando e recebendo as alterações.', offline: TEXTO_ERRO.offline, erro: textoErro(), pendente: 'Há alterações deste aparelho esperando para subir.', sincronizado: `Tudo guardado na sua conta ${est.lastSync ? KitFacil.haQuanto(est.lastSync) : ''}.` })[e];
  const NUVEM = { ...KitFacil.topo.ESTADOS }, icone = e => `${KitFacil.IC.nuvem}${(NUVEM[e] || {}).selo ? `<span class="kf-selo" aria-hidden="true"><svg viewBox="0 0 12 12">${NUVEM[e].selo}</svg></span>` : ''}`;
  const G = '<svg class="g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>';
  const botao = (t = 'Entrar com o Google') => `<button type="button" class="kf-btn kf-sec bt-google" data-act="conta-entrar">${G}${t}</button>`;
  const cartao = () => { const e = estado(); return `<div class="kf-estado" data-estado="${e}" role="status"><span class="kf-nuvem kf-estado-ic" data-estado="${e}">${icone(e)}</span><div><b>${ROTULO[e]}</b><p>${esc(detalhe(e))}</p></div></div>`; };
  const corpo = () => `<div data-conta-corpo>${cartao()}${ligada() ? `<dl class="dados"><div><dt>Conta Google</dt><dd>${esc(est.email || est.nome)}</dd></div><div><dt>Última sincronização</dt><dd>${est.lastSync ? KitFacil.haQuanto(est.lastSync) : 'Nunca'}</dd></div></dl><div class="acoes">${est.err === 'auth' ? botao('Entrar de novo') : `<button type="button" class="kf-btn kf-sec" data-act="conta-agora">Sincronizar agora</button>`}<button type="button" class="kf-btn kf-sec" data-act="conta-sair">Sair da conta</button></div>`
    : `<p class="kf-texto">Entre com a sua conta Google para ter os mesmos documentos no celular, no tablet e no computador. O que já está neste aparelho entra na conta.</p>${botao()}<p class="kf-ajuda">Do Google, o app recebe o seu nome e o seu e-mail. Os documentos, os clientes e os seus dados vão para o banco de dados do app no Firebase (Google). Só a sua conta abre os seus dados no app; o criador do app, que administra o banco, também tem acesso técnico a eles.</p>`}</div>`;
  function pintar() {
    const e = estado(); for (const b of $$('[data-conta-nuvem]')) if (b.dataset.estado !== e) { b.dataset.estado = e; b.innerHTML = icone(e); b.setAttribute('aria-label', `Conta: ${ROTULO[e]}. Ver detalhes`); b.title = `Conta: ${ROTULO[e]}`; }
    for (const x of $$('[data-conta-corpo]')) { const h = corpo(); if (x.dataset.e !== e + est.lastSync) { const f = x.contains(document.activeElement) && document.activeElement.dataset.act; x.outerHTML = h; if (f) $(`[data-conta-corpo] [data-act="${f}"]`)?.focus({ preventScroll: true }); } }
    for (const x of $$('[data-conta-resumo]')) x.textContent = x.dataset.contaResumo === 'conta' ? resumoConta() : resumoNuvem();
  }
  const resumoConta = () => ligada() ? est.email || est.nome : 'Entre com o Google', resumoNuvem = () => ligada() ? ROTULO[estado()] : 'Desligada · dados só neste aparelho';
  // o botão da nuvem do Kit passa a ser o da conta
  function ligarTopo() { const b = $('.kf-topo [data-kf-nuvem]'); if (!b) return; b.removeAttribute('data-kf'); b.removeAttribute('data-kf-nuvem'); b.dataset.contaNuvem = ''; b.dataset.act = 'conta'; b.dataset.estado = ''; pintar(); }
  // nos Ajustes, os textos do Kit sobre o GitHub dão lugar aos da conta Google
  function ligarAjustes(v) {
    const bloco = (id, i = 0) => $$(`[data-kf-aj-sec="${id}"] .kf-aj-corpo > .kf-bloco`, v)[i];
    bloco('conta').innerHTML = `<h3>Sua conta</h3>${corpo()}`; bloco('sincronizacao').innerHTML = `<h3>Sincronização entre aparelhos</h3>${corpo()}`;
    const pv = bloco('privacidade'); for (const li of $$('li', pv)) if (/GitHub/.test(li.textContent)) li.textContent = 'Conta Google: só quando você entra, o app recebe o seu nome e o seu e-mail, e os documentos, os clientes e os seus dados vão para o banco de dados do app no Firebase (Google), que pode ficar fora do Brasil. No app, só a sua conta abre os seus dados; o criador do app, que administra o banco, tem acesso técnico a eles. Ficam lá até você excluir a conta.';
    bloco('privacidade', 1).innerHTML = `<h3>Segurança</h3>${ligada() ? `<p class="kf-ajuda">Quem usa este aparelho desbloqueado vê os seus documentos e clientes. Em aparelho emprestado, saia da conta no fim.</p><div class="acoes"><button type="button" class="kf-btn kf-sec" data-act="conta-sair">Sair da conta</button><button type="button" class="kf-btn kf-perigo-sec" data-act="conta-excluir">Excluir conta</button></div>` : '<p class="kf-ajuda">Nenhuma conta está conectada neste aparelho.</p>'}`;
    for (const id of ['conta', 'sincronizacao']) { const x = $(`[data-kf-aj-resumo="${id}"]`, v); x.removeAttribute('data-kf-aj-resumo'); x.dataset.contaResumo = id; } pintar();
  }
  function janela() { carregar().catch(() => {}); abrirJanela({ titulo: ligada() ? 'Sua conta' : 'Entrar', corpo: corpo() }); }
  async function fabrica() { largar(); await carregar().then(s => s.au.signOut(s.auth)).catch(() => {}); }

  document.addEventListener('visibilitychange', () => { if (!ligada()) return; if (document.visibilityState === 'hidden') { if (est.sujo) agora(); } else if (Date.now() - est.lastSync > 10000) agora(); });
  addEventListener('online', () => { if (ligada()) agora(); else pintar(); }); addEventListener('offline', pintar);
  addEventListener('storage', e => { if (e.key === KEY + 'conta') { Object.assign(est, ZERO, LS.get('conta', {})); foto = null; pintar(); } });
  setInterval(() => { if (ligada() && document.visibilityState === 'visible') agora(); }, 120000);
  return { est, ligada, estado, agora, agendar, entrar, sair, excluir, fabrica, janela, corpo, botao, preparar: () => carregar().catch(() => {}), ligarTopo, ligarAjustes, resumoConta, resumoNuvem,
    recarregar: () => { if (ligada()) { Object.assign(est, LS.get('conta', {})); fotografar(); } }, iniciar: () => { if (ligada()) { fotografar(); agora(); } } };
})();
