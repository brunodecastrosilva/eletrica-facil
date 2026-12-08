/* Elétrica Fácil 5 · roteiro do guia: um só, do começo ao fim, na ordem de uso (Código, Arts. 77 a 80).
   Cada passo faz a função de verdade, numa demonstração que não grava nada (casca.js troca os dados e devolve no fim).
   Só o envio (PDF e WhatsApp) é mostrado sem tocar: ele abriria outro app do aparelho.
   Cada passo se põe no lugar sozinho, porque a pessoa pode voltar um passo. */
'use strict';
const gVisivel = e => !!e && e.getClientRects().length > 0;
const gDoc = () => docs.find(d => !d.exemplo);
// põe o documento da demonstração na tela, sem dedo, quando o passo recomeça depois de um "voltar"
async function gNoDoc(m) { const d = gDoc(); if (d && (rota().nome !== 'doc' || rota().id !== d.id)) { ir('/d/' + d.id, true); await m.espera(300); } return m.acha('#pe-doc'); }
// troca de tela como a pessoa faria: pela barra de baixo, pelo trilho ou, no Início, pela linha do menu na porta do quadro
async function gPelaBarra(m, id, sel) { if (!gVisivel($(sel))) { await m.tocar([$(`#kf-nav-${id}`), $(`#kf-trilho-${id}`), $(`#qd-${id}`)].find(gVisivel), { depois: 520 }); } return m.acha(sel); }
async function gSomar(m) { await gNoDoc(m); if (!gVisivel($('#so-q'))) await m.tocar('#conteudo [data-somar], #pe-doc [data-prox="somar"]', { depois: 600 }); return m.acha('#so-q'); }

const GUIA = [
  { t: 'Primeiro, a sua hora', d: 'Ela é a base dos preços. Cada serviço guarda um tempo, e o preço é o tempo vezes a sua hora.',
    acao: async m => { await gPelaBarra(m, 'precos', '#conteudo .hora-pn'); await m.apontar('#conteudo .hora-pn', 1900); } },
  { t: 'Comece pelo Novo', d: 'O Novo cria o documento. Orçamento é para antes do serviço; relatório, para cobrar o que já foi feito.',
    acao: async m => {
      if (rota().nome !== 'inicio') { ir('/', true); await m.espera(300); }
      // no Início, o Novo é a primeira linha do menu, na porta do quadro: um toque mostra Orçamento e Relatório
      if ($('#qd-novo').getAttribute('aria-expanded') !== 'true') await m.tocar('#qd-novo', { depois: 700 });
      await m.apontar('#qd-rel', 900); await m.apontar('#qd-orc', 900);
      await m.tocar('#qd-orc', { depois: 900 });
    } },
  { t: 'Primeiro, o cliente', d: 'Nome, telefone e endereço do serviço. Saem no documento e identificam o cliente.',
    acao: async m => {
      if (!$('#cl-nome')) { fecharJanela(true); ir('/', true); await m.espera(300); novoDocumento('orc'); await m.espera(900); }
      await m.digitar('#cl-nome', 'Mariana Souza'); await m.digitar('#cl-fone', '11988887777'); await m.digitar('#cl-end', 'Rua das Acácias, 120');
      await m.tocar('.kf-dlg [data-salvar]', { depois: 700 }); await m.acha('#pe-doc');
    } },
  { t: 'Crie o seu primeiro serviço', d: 'O app não traz preço de fábrica. Em Novo serviço, escolha o objeto e a ação, e gire as rodas até o tempo que leva.',
    acao: async m => {
      await gSomar(m);
      if (!$('#it-corpo')) await m.tocar('.kf-dlg [data-novo-serv]', { depois: 700 });
      await m.tocar('.kf-dlg [data-it-obj="tomada 10 A"]', { depois: 600 }); await m.apontar('.kf-dlg [data-it-acao="instalacao"]', 1100);
      await m.tocar('.kf-dlg #it-t', { depois: 700 }); await m.tocar('.kf-dlg [data-rm="40"]', { depois: 600 }); await m.apontar('.kf-dlg [role="status"]', 1300);
      await m.tocar('.kf-dlg [data-salvar]', { depois: 800 }); await m.acha('#so-q');
    } },
  { t: 'Da próxima vez, é um toque', d: 'O serviço ficou nos seus Preços. Cada toque no + soma um.',
    acao: async m => {
      await gSomar(m); const mais = '.kf-dlg [data-soma]';
      await m.tocar(mais, { depois: 320 }); await m.tocar(mais, { depois: 500 });
      await m.apontar('#so-conta', 1400);
    } },
  { t: 'Ou busque pelo nome', d: 'A busca acha nos seus Preços e sugere do banco do app o que você ainda não tem.', continua: true,
    acao: async m => {
      await gSomar(m); await m.digitar('#so-q', 'chuveiro');
      await m.tocar('.kf-dlg [data-sug]', { depois: 700 }); await m.apontar('.kf-dlg #it-t', 900);
      await m.tocar('.kf-dlg [data-salvar]', { depois: 800 }); await m.acha('#so-q');
      await m.fechar(); await m.apontar('#conteudo .itens', 1500);
    } },
  { t: 'Defeito desconhecido? Dá para cobrar pelo tempo', d: 'O diagnóstico entra pelo tempo que levou. O deslocamento é uma linha própria, por ida.',
    acao: async m => {
      await gSomar(m); await m.tocar('.kf-dlg [data-diag-mais]', { depois: 500 });
      await m.tocar('.kf-dlg #so-dg', { depois: 600 }); await m.tocar('.kf-dlg [data-rh="1"]', { depois: 400 }); await m.tocar('.kf-dlg [data-rm="0"]', { depois: 500 });
      await m.tocar('.kf-dlg [data-ida="1"]', { depois: 500 });
      await m.apontar('#so-conta', 1300); await m.fechar(); await m.apontar('#conteudo .itens', 1500);
    } },
  { t: 'Na visita, dá para levantar por cômodo', d: 'Em cada cômodo, o que há para fazer. O material também se conta, e a lista de compras sai pronta.',
    acao: async m => { await gNoDoc(m); await m.apontar('#conteudo [data-levantar], #conteudo .crs', 1900); } },
  { t: 'Mude a quantidade ou o preço', d: 'Toque numa linha para mudar. Ali também fica a condição: normal, difícil ou muito difícil.',
    acao: async m => {
      await gNoDoc(m); await m.tocar('#conteudo .itens .item:nth-child(2)', { depois: 600 });
      await m.apontar('.kf-dlg .kf-quantidade', 1200); await m.tocar('.kf-dlg [data-kf-passo="1"]', { depois: 400 });
      await m.tocar('.kf-dlg [data-salvar]', { depois: 600 });
    } },
  { t: 'O pagamento: como o cliente preferir', d: 'À vista, com entrada ou a combinar. A linha das condições, no painel, guarda também validade, garantia e desconto.',
    acao: async m => {
      await gNoDoc(m); await m.tocar('#conteudo [data-cond]', { depois: 600 }); await m.tocar('.kf-dlg [data-j="pag"]', { depois: 600 });
      await m.tocar('.kf-dlg [data-pag="entrada"]', { depois: 600 }); await m.apontar('.kf-dlg [role="status"]', 1500); await m.fechar();
    } },
  { t: 'O prazo do serviço', d: 'O orçamento diz quando o serviço começa e quantos dias leva. A lei pede as datas de início e término.',
    acao: async m => {
      await gNoDoc(m); await m.tocar('#conteudo [data-cond]', { depois: 600 }); await m.tocar('.kf-dlg [data-j="prazo"]', { depois: 700 });
      const d = getDoc(rota().id); if (d && !d.inicio) { d.inicio = Date.now() + 3 * 864e5; tocarDoc(d); }
      await m.tocar('.kf-dlg [data-pz="2"]', { depois: 600 }); await m.apontar('.kf-dlg [role="status"]', 1500); fecharJanela(true); await m.espera(400);
    } },
  { t: 'Envie ao cliente', d: 'O botão do pé é sempre o próximo passo. O documento sai com o cliente, o prazo e a garantia da lei.',
    acao: async m => {
      await gNoDoc(m); await m.apontar('#pe-doc .pe-in', 1300);
      await m.tocar('#pe-doc [data-prox="enviar"]', { depois: 600 }); await m.digitar('#ev-nome', 'Mariana Souza');
      await m.apontar('.kf-dlg .envios', 1700); await m.tocar('.kf-dlg [data-ja]', { depois: 800 });
    } },
  { t: 'O cliente aprovou', d: 'Quando ele responder, toque em Aprovou. Se ele recusar, a opção fica nos três pontinhos.',
    acao: async m => { await gNoDoc(m); await m.apontar('#conteudo .pnl-trilha', 1300); await m.tocar('#pe-doc [data-prox="aprovou"]', { depois: 800 }); } },
  { t: 'Receba por Pix', d: 'Em Receber, o QR code já sai com o valor. Depois, registre o que entrou.',
    acao: async m => {
      await gNoDoc(m); await m.tocar('#pe-doc [data-prox="receber"]', { depois: 700 });
      await m.apontar('#rc-pix', 1500, { opcional: true, prazo: 900 }); await m.apontar('#rc-v', 1200);
      await m.tocar('.kf-dlg [data-recebi]', { depois: 800 });
    } },
  { t: 'Mande o recibo', d: 'O painel mostra o que ainda falta. Cada pagamento tem o seu recibo, em PDF ou em mensagem.',
    acao: async m => {
      await gNoDoc(m); await m.apontar('#pnl .pnl-t', 1300);
      await m.tocar('#conteudo [data-recibo]', { depois: 600 }); await m.apontar('.kf-dlg .envios', 1500); await m.fechar();
    } },
  { t: 'Acompanhe em Documentos', d: 'Documentos mostra quanto há para receber e, em cada documento, o próximo passo.',
    acao: async m => {
      if (rota().nome !== 'docs') { ir('/docs', true); await m.espera(350); }
      await m.apontar('#conteudo .painel', 1700); await m.apontar('#conteudo .docs .doc', 1300);
    } },
  { t: 'Ajuste os seus preços', d: 'Em Preços fica tudo o que você criou. Toque na linha para mudar o tempo ou o preço.',
    acao: async m => {
      await gPelaBarra(m, 'precos', '#conteudo .prc-sec'); await m.tocar('#conteudo [data-fcat="c-tomadas"]', { depois: 600 });
      await m.tocar('#conteudo [data-preco]', { depois: 700 }); await m.apontar('.kf-dlg [data-it-modo]', 1500); await m.fechar();
    } },
  { t: 'E o quadro, identificado', d: 'No Novo, o Quadro guarda o que há em cada posição e faz a folha: etiquetas, advertência da tampa e tabela de circuitos.',
    acao: async m => {
      if (rota().nome !== 'inicio') { ir('/', true); await m.espera(350); }
      if ($('#qd-novo').getAttribute('aria-expanded') !== 'true') await m.tocar('#qd-novo', { depois: 700 });
      await m.apontar('#qd-qdr', 1900);
    } },
  { t: 'Seu nome e seu Pix', d: 'Em Mais, Ajustes: os seus dados saem nos documentos, e a chave Pix faz o QR code.',
    acao: async m => { if (rota().nome !== 'mais') { ir('/mais', true); await m.espera(350); } await m.apontar('#conteudo .kf-mais [data-kf="ajustes"]', 1900); } },
];
