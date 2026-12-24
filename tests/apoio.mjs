/* App de orçamento · apoio dos testes: abrir o app, dados inventados, bibliotecas do PDF e o Google de mentira. */
import { readFile } from 'node:fs/promises';
import { aparelho } from '../comum/testes/ambiente.mjs';
export const HOJE = '2026-12-24';
const mod = f => new URL('../node_modules/' + f, import.meta.url);
export async function abrir(amb, { w = 390, h = 844, google, exemplo = false, caminho = '', ...o } = {}) {
  const a = await aparelho(amb, { viewport: { width: w, height: h }, caminho: '?hoje=' + HOJE + caminho, ...o });
  if (google) await google.ligar(a.ctx);
  // jsPDF: o arquivo do npm é o mesmo do cdnjs (a impressão digital do app confere); o QR code entra pronto
  await a.ctx.route('https://cdnjs.cloudflare.com/ajax/libs/jspdf/**', async r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: await readFile(mod('jspdf/dist/jspdf.umd.min.js')) }));
  await a.page.evaluate(await readFile(mod('qrcode-generator/qrcode.js'), 'utf8') + ';window.qrcode=qrcode');
  await a.page.emulateMedia({ reducedMotion: 'reduce' });
  if (exemplo) await a.page.evaluate(() => {
    mudarEu({ nome: 'Alves Reformas', fone: '61999990000', pix: 'pix@exemplo.org', cidade: 'Brasília', hora: 6500 });
    const cli = [['Renata Lima', '61988880000', 'Rua das Flores, 10'], ['Carlos Menezes', '', ''], ['Edifício Ipê', '6133330000', 'Quadra 2']].map(([nome, fone, end]) => { const c = { id: novoId(), nome, fone, end, doc: '' }; DB.clientes.push(c); return c; });
    const mk = (tipo, c, o, itens) => { const d = { ...novoDoc(tipo), cli: c.id, cliente: limparCliente(c), ...o }; d.itens = itens.map(i => limparItem({ id: novoId(), ...i })); if (o.etapa) darNumero(d); d.itens.forEach(guardarServico); DB.docs.push(d); return d; };
    mk('orc', cli[0], {}, [{ nome: 'Lixar e corrigir paredes', modo: 'hora', min: 240, hora: 6500 }, { nome: 'Pintar a sala, duas demãos', modo: 'hora', min: 600, hora: 6500 }, { tipo: 'mat', nome: 'Tinta branca, 18 litros', preco: 48500 }]);
    mk('orc', cli[1], { etapa: 'enviado', enviado: '2026-12-20', pag: 'metade' }, [{ nome: 'Assentar piso', q: 20, un: 'm²', preco: 14200 }]);
    mk('rel', cli[2], { etapa: 'enviado', enviado: '2026-12-22', feito: '2026-12-21', pagos: [{ id: 'p1', v: 50000, meio: 'Pix', em: '2026-12-22', tot: 216000 }] }, [{ nome: 'Trocar o portão da garagem', preco: 216000 }]);
    salvar(); render();
  });
  await a.page.waitForTimeout(250); return a;
}
export const ir = (p, t) => p.locator(`[data-kf-ir="${t}"]:visible`).first().click();
export const ok = p => p.locator('#p-ok').click();
export const titulo = p => p.locator('#p-t').innerText();

/* Google de mentira: a biblioteca do login (gstatic) e o banco, que repete a regra de firestore.rules */
export function googleFalso() {
  const g = { docs: new Map(), fora: false, conta: { uid: 'u1', displayName: 'Pessoa Teste', email: 'pessoa@exemplo.org' }, pedidos: 0, seq: 0 };
  const AUTH = `const K='google-teste';const mk=u=>u&&({...u,getIdToken:async()=>'ficha-'+u.uid});let L=[];
    const auth={languageCode:'',currentUser:mk(JSON.parse(localStorage.getItem(K)||'null')),authStateReady:async()=>{}};const muda=u=>{auth.currentUser=mk(u);u?localStorage.setItem(K,JSON.stringify(u)):localStorage.removeItem(K);L.forEach(f=>f(auth.currentUser))};
    export const getAuth=()=>auth;export const onAuthStateChanged=(a,f)=>{L.push(f);f(auth.currentUser)};export class GoogleAuthProvider{setCustomParameters(){}}
    export const signInWithPopup=async()=>{const u=await(await fetch('https://www.gstatic.com/firebasejs/quem')).json();if(!u)throw Object.assign(new Error('x'),{code:'auth/popup-closed-by-user'});muda(u);return{user:auth.currentUser}};
    export const reauthenticateWithPopup=signInWithPopup;export const signOut=async()=>muda(null);export const deleteUser=async()=>muda(null);`;
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,PATCH,DELETE' };
  g.ligar = async ctx => {
    await ctx.route('https://www.gstatic.com/firebasejs/**', r => { const u = r.request().url(); if (g.fora) return r.abort('internetdisconnected'); const js = body => r.fulfill({ headers: cors, contentType: 'text/javascript', body });
      if (u.endsWith('/quem')) return r.fulfill({ headers: cors, contentType: 'application/json', body: JSON.stringify(g.conta) });
      if (u.includes('firebase-auth')) return js(AUTH); if (u.includes('app-check')) return js("export class ReCaptchaEnterpriseProvider{};export const initializeAppCheck=()=>({});export const getToken=async()=>({token:'cracha'})"); return js('export const initializeApp=()=>({})'); });
    await ctx.route('https://firestore.googleapis.com/**', async r => {
      const q = r.request(), m = q.method(); if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: cors }); if (g.fora) return r.abort('internetdisconnected'); g.pedidos++;
      const u = new URL(q.url()), id = u.pathname.split('/').pop(), H = q.headers(), jr = (s, o) => r.fulfill({ status: s, headers: cors, contentType: 'application/json', body: JSON.stringify(o) });
      if (H['x-firebase-appcheck'] !== 'cracha' || H.authorization !== 'Bearer ficha-' + id) return jr(403, { error: { status: 'PERMISSION_DENIED' } });
      const d = g.docs.get(id); if (m === 'GET') return d ? jr(200, d) : jr(404, { error: { status: 'NOT_FOUND' } }); if (m === 'DELETE') { g.docs.delete(id); return jr(200, {}); }
      const f = JSON.parse(q.postData()).fields; if (Object.keys(f).sort().join() !== 'dados,em,esquema,z' || Buffer.from(f.dados.bytesValue, 'base64').length > 1e6) return jr(403, { error: { status: 'PERMISSION_DENIED' } });
      const ut = u.searchParams.get('currentDocument.updateTime'), ex = u.searchParams.get('currentDocument.exists'); if (ex === 'false' ? d : ut !== (d || {}).updateTime) return jr(400, { error: { status: 'FAILED_PRECONDITION' } });
      const n = { fields: f, updateTime: `2026-12-24T00:00:00.${String(++g.seq).padStart(6, '0')}Z` }; g.docs.set(id, n); return jr(200, n);
    });
  };
  return g;
}
