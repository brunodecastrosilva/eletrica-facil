# Elétrica Fácil

Orçamento de serviços de elétrica, do pedido ao recibo, direto no celular, no tablet ou no computador.

Kit Fácil 0.9.5 · app web em <https://brunodecastrosilva.github.io/eletrica-facil/>

Faz parte do **Projeto Fácil** (Conta Fácil, Elétrica Fácil, Estudo Fácil e Guitarra Fácil) e segue o
[Código do Projeto Fácil](comum/CODIGO.md). Na 4.0.0 o app recomeçou enxuto, por decisão do Bruno: faz uma coisa só,
o orçamento de serviços de elétrica, e fecha a cobrança. A moldura, os componentes e o comportamento dos controles são
os da família; o fluxo, o desenho das telas e os ícones são do eletricista.

## O que o app faz

- **O quadro identificado (5.13.0).** Em Novo, **Quadro**: você diz quantos módulos tem cada fileira e o que há em cada
  posição (circuito, geral, DR, DPS, reserva ou outro; descrição, polos, corrente, condutor, tensão e DR). O app devolve
  a folha em PDF: as etiquetas de cada fileira em tamanho real, a Advertência (texto da ABNT NBR 5410:2004, 6.5.4.10) e
  o Perigo da tampa e a tabela de circuitos. É só identificação: nenhuma conta de dimensionamento. O quadro nasce
  sozinho ou de um orçamento (Mais opções, Identificar o quadro) e fica em Documentos. Desde a 5.14.0: descrições de
  todos os circuitos numa tela só, rótulo escolhido, mudança de fileira, medidas da etiqueta (17,5 ou 18 mm; 9 a 18 mm
  de altura) e régua de 100 mm na folha.

- **Dois documentos.** O **orçamento**, antes do serviço: o cliente aprova e você executa. O **relatório**, depois do
  serviço: para cobrar o que já foi feito.
- **Um caminho só, com o próximo passo no pé da tela.** Orçamento: Rascunho → Enviado → Aprovado → Recebido (a trilha aparece no painel depois de enviar).
  Relatório: Rascunho → Enviado → Recebido. O botão do pé muda sozinho: Somar serviço, Enviar, Aprovou, Receber e
  Enviar recibo. Depois de aprovado, enviado (relatório) ou pago, mexer no documento pede um "sim" antes (5.12.0). Os três pontinhos guardam o resto: ver o PDF, duplicar, voltar uma etapa, o cliente recusou e excluir.
- **Somar serviço.** Os seus serviços, agrupados por categoria, com o filtro pela ação e a busca. Cada toque no + soma
  um; o − tira um. A busca fica no alto e a soma, no pé; a lista não sai do lugar enquanto a janela está aberta (5.18.0):
  os mais usados sobem para o alto na próxima vez. O que você ainda não tem nasce em **Novo serviço** (objeto, ação e
  preço) e fica salvo nos seus Preços; a busca também sugere do banco do app. O que é só daquele documento entra como
  linha avulsa.
- **Linha do documento.** Toque na linha para mudar a descrição, a quantidade, a unidade e o preço só naquele documento.
- **Condições.** Pagamento (à vista, entrada de 30% a 70% ou a combinar), validade do orçamento, dia do serviço (no
  relatório), garantia, desconto e observações.
- **Enviar.** O cliente vem do começo do documento. O documento sai em PDF (com o seu nome, o logotipo e o QR code do
  Pix) ou como mensagem de WhatsApp.
- **Receber.** QR code do Pix com o valor (a entrada primeiro; depois, o que falta) e Pix copia e cola. O pagamento
  pode entrar em partes; quando quita, o documento vira Recebido. Cada pagamento tem o seu **recibo**, em PDF (com o
  valor por extenso) ou em mensagem.
- **Início.** Um quadro de distribuição (5.6.0). O app abre com o quadro fechado, com a etiqueta de perigo na porta; a
  porta abre sozinha, e a identificação dos circuitos, colada por dentro dela, é o menu: **Novo** (orçamento ou
  relatório), **Documentos**, **Preços** e **Mais**. Sem contas e sem lista. Ver "O Início é um quadro".
- **Documentos.** O resumo (quanto há para receber, o que espera resposta, o que está aprovado para fazer e o recebido
  no mês) e todos os orçamentos e relatórios, com busca e filtro, em dois grupos: em andamento e, depois, recebidos e
  recusados.
- **Preços.** Só o que você criou (5.3): a sua hora no alto, a busca, os chips das categorias (com Todas) e as linhas
  agrupadas por categoria: nome, tempo (ou "fixo"), preço e seta para editar. A tabela começa vazia; mostra as
  categorias com itens e as que você criou, cada uma com o lápis para editar o nome e o ícone. O material fica na sua
  seção, no fim. Uma linha de adicionar: "Novo serviço ou material". O app não traz preço nem tempo de fábrica: traz um
  **banco** de 8 categorias, 10 ações, 90 objetos de serviço e 30 materiais de eletricista predial de baixa tensão
  (Regras do app, Art. 9º).
- **O raio.** De tempos em tempos um raio rasga a tela, sozinho, com ou sem toque. É enfeite: não recebe toque, não
  cai com alguém digitando nem com janela aberta, respeita o movimento reduzido e pode ser desligado em Ajustes
  (Animações e apresentação), onde também se desliga a animação do quadro do Início.
- **Da família:** primeiro uso de quatro telas (a proposta, os seus dados, a sua hora e o convite ao guia), guia único (o app faz cada passo na tela), sincronização entre
  aparelhos, cópia de segurança, temas claro, escuro e automático, avaliação e apoio.

Saíram na 4.0.0, com a aprovação do Bruno: conquistas e lâmpadas, Obra (levar, comprar, estoque e ferramentas),
deslocamento, adicionais, impostos, cartão com taxa, ambientes, composição de material e o relatório técnico em blocos.

## O Início é um quadro (versão 5.6)

Desenho escolhido pelo Bruno no concurso da tela inicial (30/11/2026; a prancha fica no Integrador). A tela inicial é um
menu de entrada, como o menu principal de um jogo: não é painel, não tem contas nem lista.

- **A cena.** Um quadro de distribuição embutido na parede, em 3D (desde a 5.11.0, o miolo é desenhado em WebGL com three.js, a partir de `quadro.js`; a parede, a moldura, a porta e o menu continuam em CSS; sem WebGL, tudo sai em CSS, como na 5.10.18; o desenho é o mesmo nos dois):
  disjuntor geral, interruptor diferencial (IDR), um DPS e quatro disjuntores, em duas
  fileiras de quatro módulos, nas medidas dos fabricantes (5.6.3; escala de 24 px por módulo de 17,5 mm: minidisjuntor
  17,5 × 85 × 69 mm e IDR 35 × 85 × 69 mm, pelas fichas da ABB; DPS 17,5 × 90 × 74 mm, pela ficha do Clamper Front;
  nariz de 45 mm). A ligação (5.8.0): geral, IDR e DPS na fileira de cima, nessa ordem; os quatro
  disjuntores dos circuitos na de baixo, com o pente nos bornes de cima. A alimentação entra por baixo e os circuitos
  saem por cima. Nenhum cabo passa por trás dos aparelhos: as fases sobem pela esquerda, os neutros e as proteções pela
  direita, em dois chicotes lado a lado. A fase do ramal sobe pela esquerda ao borne de cima do geral, dá a volta ao
  borne de cima do IDR e sai dele, preta, para o pente; a derivação do DPS sai do borne de entrada do IDR. Os dois
  barramentos ficam embaixo, na frente da caixa (5.9.0): o BEP à esquerda e o de neutro à direita. Cada cabo tem
  caminho em x, y e z, com avanços e recuos; cabos da mesma hierarquia correm na mesma altura (5.9.0). O neutro e o aterramento do ramal entram no BEP
  por baixo; do BEP o neutro, equipotencializado, sobe pela direita ao IDR (TN-S a partir do BEP); o neutro que sai do
  IDR e a descarga do DPS descem pela direita, ao barramento de neutro e ao BEP. Barramentos parafusáveis (Steck, 89 × 21 × 13 mm): barra de
  latão com um parafuso por terminal, em suportes azuis (neutro) e verdes (proteção). Cabos (5.7.0; do ilhós só se vê a luva, 5.8.0): pelo diâmetro
  externo do cabo flexível de 750 V (SIL Flexsil), 10 mm² no ramal principal e nas ligações internas, 2,5 mm² nos
  circuitos e 4 mm² no DPS, desenhados a 80% da medida (decisão do Bruno); toda ponta leva terminal ilhós, com a luva
  da cor da bitola; cores fortes, com contorno e sem sombra; chicote com cantos iguais e abraçadeiras. Os fios ocupam a profundidade da caixa e entram e saem pelas bocas dos eletrodutos, no
  teto e no piso dela; os eletrodutos seguem por dentro da parede e não aparecem (5.6.1). Os aparelhos e os barramentos
  não têm rótulo (5.6.1). Cores dos condutores pela NBR 5410.
- **A entrada (2,6 s, só quando o app abre).** 0,8 s com o quadro fechado; a porta abre; os aparelhos armam em fila; a
  câmera chega perto do menu. O desenho em 3D é preparado atrás da porta fechada (5.18.0): a entrada espera por ele até
  1,8 s; se ele não ficar pronto, ela toca com o miolo em CSS e a troca acontece quando a cena para. Depois, nada acende: nem os cabos (5.8.1), nem os disjuntores e os números do menu (5.8.2). Voltar ao Início não repete a entrada. Na primeira vez, ela espera a apresentação sair.
- **As etiquetas** seguem o modelo de etiquetas de quadro do Bruno: a de perigo na tampa (faixa zebrada, triângulo com o
  raio, "Perigo, risco de choque elétrico" e o eletricista responsável, que é o nome dos seus dados; sem nome, só o aviso (5.8.1)
  do app) e a identificação dos circuitos por dentro da tampa, que é o menu, só com as linhas (5.6.1: sem o nome, a
  marca e o cabeçalho).
- **Fechar e abrir (5.11.1 e 5.11.2).** Não há botão na tela: arrastar o dedo para os lados passa por três posições em
  fila, o menu, o quadro inteiro e o quadro fechado; tocar na porta fechada abre. Pelo teclado, o botão "Fechar quadro"
  existe e aparece ao receber o foco. Fechado, o menu sai do alcance do toque e do leitor de tela. O quadro fechado continua fechado ao voltar para o Início; ao abrir o app, ele abre sozinho.
- **O toque não espera a cena.** A cena inteira é enfeite (`aria-hidden`). Por cima dela há uma camada parada, com um
  botão no lugar final de cada linha do menu: responde desde o primeiro instante, com a porta ainda fechada, e nunca se
  mexe. O primeiro toque, ou o foco do teclado, pula a entrada. **Novo** mostra Orçamento e Relatório na própria linha
  (Esc recolhe). Arrastar para cima ou para baixo inclina o quadro; ao soltar, ele volta.
- **Sem a barra de baixo e sem o trilho** (Anexo IX, Art. 59, parágrafo único): o menu tem os mesmos destinos. Nas
  outras telas a navegação continua, com o item Início.
- **Tamanho da tela.** A cena é desenhada para 390 px de largura e muda de escala; a porta, com o menu, cabe sempre na
  altura livre. Em tela larga, a porta e o quadro inteiro vão para o meio. Em tela baixa demais (celular deitado), a
  escala para em 0,72 e a tela rola, para a letra continuar legível. Fora desse caso o Início não rola nem estica com o
  dedo (5.6.1).
- **Tema escuro.** As peças ficam à meia-luz (cada cor é misturada com o fundo escuro do app) e a folha do menu segue as
  cores do tema.
- **Movimento reduzido** no aparelho, ou a chave "Animar o quadro" desligada em Ajustes: o quadro aparece aberto e
  parado.
- **Conferido** (01/12/2026, Chrome): contraste de todos os textos medido na tela, no claro e no escuro, com o Novo
  recolhido e aberto (o mais apertado dá 5,05:1; o limite é 4,5:1); alvos de toque de 44 px ou mais de 320 × 568 a
  1440 × 900; o menu responde com a porta fechada. Falta conferir num iPhone e num celular simples: com o WebGL, a cena guarda o three.js (552 kB) e um atlas de 157 kB,
  e cerca de 800 elementos em CSS continuam na página, sem ser desenhados.
- **Por que as faces não escondem o verso.** Com `backface-visibility: hidden`, o Chrome deixava de desenhar a porta por
  alguns quadros quando a câmera cruzava o plano de uma face lateral. Sem ele, quem decide o que fica na frente é a
  profundidade, e o defeito some. As letras da cena são escritas 3 vezes maiores e encolhidas, para ficarem nítidas com
  a câmera perto (e para não esbarrarem no tamanho mínimo de letra do navegador).

## A hora como base (versão 5)

O app serve para **orçar** (saber quanto cobrar) e **passar** (entregar uma proposta com cara de profissional). Na versão 5
os preços saem da hora de quem usa.

- **A sua hora.** Pedida na abertura (com Pular) e, para quem pulou, antes do primeiro serviço (5.3). Dois caminhos:
  digitar o valor ou "Descobrir minha hora" (quanto quer tirar por mês, mais os custos, dividido pelas horas cobradas).
  Fica no alto de Preços e em Ajustes, Hora e cobrança.
- **Cada serviço guarda o tempo típico.** O preço é o tempo vezes a hora. Mudar o preço reescreve o tempo. Com a chave
  "Seguir a minha hora" desligada, o preço é fixo. Material e diária têm preço fixo.
- **Diagnóstico por tempo e deslocamento por ida**, no fim de Somar serviço (o tempo nas rodas, 5.3.1). O deslocamento é fixo por ida ou por
  quilômetro (Ajustes, Hora e cobrança).
- **Mínimo por ida.** Se a mão de obra fica abaixo do mínimo vezes o número de idas, entra a linha "Atendimento mínimo".
  Começa desligado; o valor fica em Ajustes, Hora e cobrança, e vale para os documentos novos.
- **Condição do serviço.** Na linha: Normal, Difícil (+25%) ou Muito difícil (+50%), com as porcentagens em Ajustes.
- **Desconto em porcentagem**, com nome, até 100% (cortesia: o documento é concluído sem cobrança). Não incide sobre material.
- **Tempo real.** Depois do serviço, "Igual à tabela" num toque, ou o tempo nas rodas; com três anotações, o app sugere
  acertar o tempo da tabela.
- **O cliente não vê horas.** O PDF e a mensagem saem com preço fechado por serviço; o tempo só aparece no diagnóstico.
- Saíram do catálogo "Visita técnica", "Hora técnica" e "Localização de curto-circuito" (aprovação do Bruno, 21/11/2026).

**Da 4 para a 5.** Documentos e ajustes continuam. Na tabela de preços, os itens de fábrica passam a seguir o tempo típico
de fábrica (o preço que a pessoa tinha mudado neles não é mantido); os itens que a pessoa criou viram preço fixo, com o
valor que tinham. Os tempos de fábrica são um ponto de partida, a corrigir linha a linha ou pelo tempo real anotado.

As contas (`conta`, em `motor.js`): mão de obra, deslocamento e material somam separados; o mínimo por ida completa a mão
de obra; o desconto em porcentagem incide sobre mão de obra e deslocamento. O valor do mínimo é guardado no documento
quando ele é criado, e a linha guarda o preço do dia: documento já feito não muda quando a hora muda.

## Levantamento por cômodo e lista de materiais (versão 5.1)

- **Ação e objeto no cadastro**, opcionais ("Troca" + "tomada 10 A" = "Troca de tomada 10 A", editável). Em Somar
  serviço, dentro da categoria, uma fila de ações filtra a lista ("Todas" vem marcada); a busca acha também pelo objeto.
- **Levantar por cômodo**, no orçamento: escolhe o cômodo (ou escreve outro nome) e soma dentro dele. Cômodo repetido
  ganha número. "Repetir o <cômodo>" copia serviços e materiais para um cômodo vazio. Não é outro documento nem etapa.
- **Materiais contados**, na aba Materiais de Somar serviço, como os serviços: por cômodo, com complemento opcional e
  material novo pela busca. Ficam fora do total até "Pôr no orçamento".
- **Lista de materiais**, só para quem usa o app: no total ou por cômodo, com caixa de marcar. "Neste orçamento, o
  material: Eu levo | O cliente compra" é o padrão; a exceção se conta direto na outra parte. Mudar o padrão leva
  para lá o material que estava no padrão antigo. "Pôr no orçamento" soma só "Eu levo"; a lista do cliente sai sem preços.
- **Editar o cômodo**: toque no nome do cômodo, no orçamento, para renomear (vale para tudo o que está nele) ou apagar
  (sai junto o que está nele, com Desfazer). A linha e o material contado mudam de cômodo pela janela deles.
- **O cliente vê os cômodos**: PDF e mensagem agrupados, com o subtotal de cada cômodo; diagnóstico, deslocamento e
  atendimento mínimo em "Geral"; o material num grupo próprio. Sem cômodos, nada muda.

Dados: o documento ganha `comodos`, `mats` e `quem`; a linha ganha `com` (e `comp` no material); o preço ganha `acao`
e `obj`. **Da 5.0 para a 5.1** documentos, ajustes e a hora não mudam. No catálogo, os itens de fábrica ganham ação e
objeto; "Instalação de tomada ou interruptor", "Troca de tomada ou interruptor" e os três materiais "com placa" mudam
de nome só se o nome ainda for o de fábrica; entram 2 serviços e 10 materiais novos.

## Conforme a lei (versão 5.1.1)

- **Garantia (CDC, arts. 24, 25, 26, II, 50 e 51, I):** a garantia legal de 90 dias para reclamar de defeito no serviço
  sai sempre no documento, com o texto da lei. O eletricista só escolhe uma garantia contratual a mais: nenhuma, +3
  meses, +6 meses ou +1 ano (`garAd`, em meses). Garantia antiga menor que 90 dias sobe para a legal.
- **Orçamento prévio (CDC, art. 40):** mão de obra e material discriminados; condições de pagamento; início previsto e
  quantos dias leva (término calculado), obrigatórios para enviar; validade de fábrica de 10 dias (§ 1º); a linha "o
  orçamento aprovado obriga as duas partes e só muda por nova negociação" (§ 2º).
- **Cliente:** nome, telefone e endereço do serviço pedidos ao criar o documento, sem Pular (Código, Art. 64-D, § 2º).

## A cara nova (versão 5.2)

- **Painel fixo no alto do documento:** o cliente, o total grande, uma barra com a divisão entre mão de obra,
  deslocamento e material (com os valores escritos ao lado) e as condições numa linha só. Tocar na linha abre a janela
  **Condições** (serviço, pagamento, validade ou dia do serviço, prazo, garantia, desconto e observações). Em tela baixa
  (até 700 px de altura) o painel rola junto, para sobrar espaço.
- **Um cartão por cômodo**, que se desliza para o lado, com o subtotal, as linhas, as peças contadas e "Somar na Sala"
  (o código C1, C2… saiu do cartão na 5.18.0: no quadro identificado, C1 é o circuito 1). Depois vêm Geral (diagnóstico, deslocamento, atendimento mínimo), Material (quando posto no
  orçamento) e "+ Cômodo". **Ver em lista**, no painel, mostra todos os cômodos de uma vez. Sem cômodos, um cartão só, com
  "Separar por cômodo".
- **Uma ação só no pé**, amarela, e os três pontinhos. A trilha das etapas só aparece depois de enviar.
- **Animações do ofício** (`telas.js`, `estilo.css`): ao enviar, o disjuntor arma ao lado do total (900 ms); ao somar, uma
  faísca corre pelo cartão em que o valor subiu, até o subtotal (480 ms). Com movimento reduzido, nada se mexe.

## Os preços são do eletricista (versão 5.3)

- **Sem preço nem tempo de fábrica.** O app traz um **banco**: categorias, ações (Instalação, Troca, Ponto novo, Remoção,
  Manutenção, Reparo, Medição, Inspeção, Montagem e Passagem), objetos por categoria (com a unidade e a ação mais comum)
  e unidades. Os materiais do banco também não têm preço.
- **Novo serviço.** Categoria, objeto (do banco ou outro, escrito), ação (a mais comum já marcada; tocar de novo tira),
  o nome que se monta ("Troca de disjuntor geral", editável), a unidade e o preço: **pelo tempo** (nas rodas de horas e
  minutos, 5.3.1; o item segue a hora) ou **em reais** (fixo). Nasce em Preços ou dentro do orçamento; lá,
  o botão é "Salvar e somar", e o item já entra no documento. O mesmo nome na mesma categoria não entra duas vezes.
- **Somar serviço.** Os seus serviços primeiro, agrupados por categoria, os mais usados no alto, com o filtro pela ação
  e a busca. A busca sugere do banco o que você ainda não tem ("Criar a partir do banco"). "Novo serviço" no fim.
- **Por tempo, por ida e por dia.** Diagnóstico pelo tempo; deslocamento e diária com − e +. O primeiro deslocamento e
  a primeira diária pedem o valor, que fica em Ajustes, Hora e cobrança.
- **Materiais.** Contados como antes. Em "Pôr no orçamento", o app pede o preço do que não tem e o guarda nos Preços.
- **O que é pedido onde (Código, Art. 64-D):** na abertura, com Pular, os seus dados (nome e WhatsApp; empresa, cidade,
  CPF ou CNPJ, registro e e-mail, se quiser) e a sua hora; no primeiro orçamento, antes do primeiro serviço, o que
  faltou (e o nome e o WhatsApp de novo ao enviar, se faltarem); ao criar o documento, sem Pular, o cliente (nome,
  telefone e endereço do serviço), porque a lei exige.

**Da 5.2.1 para a 5.3.0.** Documentos, ajustes e a hora não mudam. Ficam nos Preços os itens que a pessoa criou e os de
fábrica que ela mudou (nome, unidade, categoria, tempo ou preço) ou em que anotou o tempo real; os de fábrica que ela
nunca mexeu saem e voltam ao banco. A "Diária técnica" vira o valor da diária em Ajustes, se o preço era dela; a
categoria "Diária", vazia e com o nome de fábrica, sai. Quem começa do zero recebe só as categorias do banco.

## Como usar

Abra o endereço em qualquer navegador, no celular, no tablet ou no computador. Para instalar:

- **iPhone:** no Safari, toque em **Compartilhar → Adicionar à Tela de Início**
- **Android:** no Chrome, menu **⋮ → Instalar app**
- **Computador:** ícone de instalar na barra de endereço do Chrome ou do Edge

Sem a sincronização, os dados ficam só no aparelho; toque na **nuvem** no alto da tela (ou vá em **Ajustes → Sincronização e armazenamento**).

## Onde ficam os dados

| Dado | Onde fica |
|---|---|
| Orçamentos, relatórios, quadros, dados dos clientes, preços, categorias e ajustes | neste aparelho (armazenamento do navegador, chaves `eletricafacil.docs`, `.quadros`, `.precos`, `.cats` e `.ajustes`) |
| Os mesmos dados, com a sincronização ligada | gist secreto na conta GitHub do usuário, criptografado no aparelho (AES-256), no arquivo `eletrica-facil-4.json` |
| Tema e apresentação vista | só neste aparelho (`eletricafacil.pref` e `eletricafacil.abertura`) |
| Documentos e recibos em PDF | gerados no aparelho; só saem quando o usuário compartilha |
| Avaliações e relatos de problema enviados | Firestore do projeto no Firebase (Google), coleção `feedback`; apagados depois de 2 anos |

O app guarda dados pessoais dos clientes de quem usa (nome, telefone, endereço, CPF ou CNPJ).
A guia **Ajustes → Privacidade e segurança** explica isso para quem usa o app.

**Da versão 3 para a 4.** O formato dos dados é novo (Regras do app, Art. 6º). Na primeira abertura, o app traz da
versão 3 os dados que saem nos documentos (nome, empresa, telefone, e-mail, CPF ou CNPJ, registro, cidade, chave Pix e
logotipo) e mantém a ligação da sincronização, que passa a usar um arquivo novo no gist; o arquivo da versão 3
(`eletrica-facil-3.json`) não é lido nem alterado. O resto do que a versão 3 deixava no aparelho (`eletricafacil.settings`,
`.quotes`, `.prices`, `.tools`, `.checks` e `.jogo`), que não aparecia no app, é apagado na abertura desde a 5.17.0
(LGPD; decisão do Bruno).

## Para desenvolver

O app não tem etapa de build nem dependências: o que está no repositório é o que vai para o ar.
O Node (22 ou mais novo) só é usado para o servidor local, os testes e a verificação do padrão.

```bash
npm start                         # abre em http://localhost:8080/eletrica-facil/
npm install                       # primeira vez: instala o Playwright e o axe, usados nos testes
npx playwright install chromium   # primeira vez: baixa o navegador dos testes
npm test                          # testes do Kit Fácil e do app, sem internet
npm run verificar                 # Código do Projeto Fácil, segredos e versão
```

Os testes simulam o GitHub (sincronização) e o Firebase (avaliações); nada toca nos dados reais.
O modo sem internet (service worker) funciona em `https` e em `localhost`. Depois de mudar `quadro.js` ou `quadro.css`,
`node ferramentas/quadro3d.mjs` refaz o desenho em 3D (pede o Playwright e o Python com o Pillow); um teste acusa quando
falta. Fontes, estilos ou código novos entram na lista `APP` do `sw.js`.

## Interface

- **Identidade (Código, Art. 56):** fundo neutro (`#F4F3EF` no claro, `#141518` no escuro), superfícies brancas ou
  grafite e tinta quase preta; o amarelo de alta tensão (`#FFD21F`) só no destaque: a ação principal, o item atual da
  navegação, o total aceso e o disjuntor. O que marca estado (chave, dia escolhido, chip escolhido, trilha) usa a tinta
  no claro e o amarelo no escuro, para ter contraste. Janelas da cor da tela. Títulos e dinheiro em Red Hat Display; o
  texto em Atkinson Hyperlegible. As fontes são arquivos do app (`fonts/`, licença OFL; 5.18.0): nada vem do Google.
- **Tamanhos de letra (5.18.0):** 34 e 28 nos títulos, 19 nos subtítulos, 17 e 16 no nome das linhas e no texto, 14 no
  apoio e 12,5 no que é etiqueta (trilha, legenda, "de 3 documentos"). Só as miniaturas da apresentação e o rótulo da
  navegação saem dessa escala.
- **Botões cheios (Art. 66):** amarelo com letra `#16171A` e uma borda de baixo mais escura, que afunda no toque
  (contraste acima de 12:1). Vermelho só para excluir.
- **Navegação (Art. 60):** Início, Documentos, o documento novo no centro, Preços e Mais. No tablet (a partir de 768 px)
  e no computador, o trilho lateral (5.3.1). No Início (5.6.0) não há barra nem trilho: o menu é a porta do quadro
  (Art. 59, parágrafo único).
- **Mais (5.4.0):** "Seu trabalho" (Hora e cobrança, Chave Pix, Padrões do documento, Seus dados e logotipo, com o valor
  ou "Falta" à direita; cada uma abre a guia dos Ajustes, e a volta leva ao Mais), "Ajuda" (o guia e o exemplo) e, por
  último, Ajustes.
- **Telas internas (Art. 64, parágrafo único):** o documento e a categoria de preços têm, no pé, uma faixa da cor da tela
  com os três pontinhos e a ação da tela; no documento o total fica no painel do alto.
- **Ícones (Art. 57):** todos da [Lucide](https://lucide.dev) (licença ISC, em `icones/lucide/LICENSE`), grade de 24,
  traço de 2 e pontas redondas. Os SVG usados ficam copiados em `icones/lucide`; `icones.js` é gerado deles por
  `node ferramentas/icones.mjs` (sem CDN). Onde há Pix, o ícone é um QR code (Regras do app, Art. 12). O ícone do app
  (o raio amarelo) é do app. Os ícones que vêm do Kit (nuvem, presente, balão, Mais e as guias comuns dos Ajustes)
  ainda são os desenhados do Kit; ver "Peças do Kit passadas por cima".
- **Ajustes (Art. 62):** as oito guias comuns e quatro do app: Hora e cobrança, Chave Pix, Padrões do documento e Animações e
  apresentação. Os dados que
  saem nos documentos ficam como extra de Conta e perfil.
- **Referências de design.** Princípios tirados de apps premiados e onde entram: a informação que importa fica na
  frente (Flighty, Apple Design Award 2023): Documentos abre com o que há para receber; mostrar só o passo atual
  (Crouton, Apple Design Award 2024): o botão do pé é o próximo passo; tema e paleta coesos e dados claros (Tide Guide,
  Apple Design Award 2026, Visuais e gráficos): duas cores e uma fonte de números em tudo; uso simples e começo fácil
  (Moonlitt, Apple Design Award 2026, Interação): somar um serviço é um toque no +; nada só pela cor (Guitar Wiz,
  Apple Design Award 2026, Inclusão): toda etapa tem nome escrito.

## Estrutura

| Arquivo | O que tem |
|---|---|
| `index.html` | a página, a política de segurança de conteúdo e a ordem dos arquivos (os scripts esperam a página, com `defer`) |
| `tema.js` | o tema escolhido, posto antes da primeira pintura (é o único script que não espera) |
| `estilo.css` | cores e peças do app; botões, campos, janelas e avisos são os do Kit |
| `fonts/` | as três fontes, só com as letras do português, e a licença OFL |
| `icones.js` | os ícones (Lucide), gerado a partir de `icones/lucide` por `ferramentas/icones.mjs` |
| `icones/lucide/` | os SVG da Lucide usados no app e a licença ISC |
| `motor.js` | utilidades, banco de fábrica (categorias, ações, objetos e unidades), dados, contas, sincronização, janelas e rotas |
| `documento.js` | PDF do orçamento e do relatório, recibo, mensagem de WhatsApp, código do Pix e cópia de segurança |
| `quadro.js`, `quadro.css` | o Início: o quadro de distribuição em 3D, as etiquetas, a entrada e a camada dos toques do menu |
| `quadro3d.js`, `quadro3d/`, `vendor/` | o miolo do quadro em WebGL: o desenho, o modelo e as imagens geradas de `quadro.js`, e o three.js |
| `ferramentas/` | geradores usados só no desenvolvimento: ícones, modelo 3D e o recorte do three.js |
| `icons/perigo.png` | o triângulo com o raio da etiqueta de perigo (do modelo de etiquetas do Bruno) |
| `telas.js` | Início (chama o quadro), Documentos, o documento e as suas janelas, Preços e Mais |
| `circuitos.js` | o quadro identificado: a tela, as janelas e a folha em PDF (etiquetas, tampa e tabela); os dados ficam em `motor.js` |
| `raio.js` | o raio (o desenho é o da versão 3) e a hora de cair |
| `guia.js` | o roteiro do guia único |
| `casca.js` | troca de tela, navegação, Ajustes, apresentação e cadastro, troca de dados do guia e arranque |
| `sw.js`, `manifest.webmanifest`, `icons/` | uso sem internet, abertura rápida e instalação |
| `comum/` | Kit Fácil 0.9.5, igual nos quatro repositórios (não se altera aqui) |
| `tests/` | testes do app, do service worker e varredura de acessibilidade (axe, WCAG 2.2 AA, claro e escuro) |

**Como o app abre (5.18.0).** Na instalação, o `sw.js` guarda todos os arquivos de uma versão. A cada abertura, ele faz
uma pergunta só à rede: o `package.json`, com a versão e a data da publicação. Igual ao que ele tem, ou sem resposta em
1 s, o app abre inteiro da cópia. Se saiu versão nova, aquela abertura vem toda da rede e a cópia é refeita.

As contas ficam em `motor.js` (`conta`, `cobrarAgora`, `proximo`): mão de obra, deslocamento e material somam
separados, o mínimo por ida completa a mão de obra e o desconto em porcentagem não incide sobre material (ver "A hora
como base"); o material contado no levantamento fica fora do total até "Pôr no orçamento"; a entrada é a porcentagem do total, arredondada no centavo, e o restante é o total menos a
entrada; o que falta é o total menos o que já entrou. A etapa acompanha o que falta (`acertaEtapa`, em `telas.js`).

## Serviços externos e configuração

| Serviço | Para quê | Custo | O que configurar |
|---|---|---|---|
| GitHub (gist) | sincronização entre aparelhos | gratuito | nada no projeto; cada pessoa usa a própria conta |
| Firebase (projeto `conta-facil-2c1f9`, compartilhado pelo projeto) | receber as avaliações | plano gratuito | publicar a regra inteira de [`firestore.rules`](firestore.rules), que tem todos os apps; a de `comum/` só tem as avaliações, e publicá-la sozinha fecharia o login do Estudo Fácil |
| cdnjs | QR code e PDF | gratuito | nada |

O PDF usa o jsPDF 2.5.1 e o QR code usa o qrcode-generator 1.4.4, os dois pelo cdnjs, com versão fixa e impressão
digital (SRI), baixados só quando a função é usada (Código, Art. 21).

## Peças do Kit passadas por cima (Art. 30-A)

- **Testes comuns que ainda procuram a navegação antiga:** `abrirAjustesPelaNav` e `irPelaNav`
  (`comum/testes/ambiente.mjs`) e a varredura `comum/testes/acessibilidade.test.mjs` procuram os Ajustes na barra de
  baixo ou numa janela "Mais". Com a navegação do Kit 0.7.0, Mais é uma tela. O app usa a sua varredura
  (`tests/acessibilidade.test.mjs`), como o Conta Fácil; por isso `npm test` lista os arquivos em vez de chamar
  `comum/testar.mjs`. Desde o Kit 0.9.1, `abrirAjustesPelaNav` e a varredura comum já conhecem a tela Mais; falta
  `irPelaNav` (fila do Kit, no Painel do Integrador).
- **Apresentação em tela baixa:** no Kit, o palco da abertura encolhe (`min-height:0`) e, em celular pequeno, o texto
  passa por baixo dos botões. Aqui o palco não encolhe além do conteúdo e a abertura rola (`estilo.css`). Na fila do Kit (Painel do
  Integrador): o Kit fazer o mesmo.
- **Marca que leva ao começo:** no Conta Fácil a marca do alto é um botão; o teste comum `conferirTopo` acusa qualquer
  botão a mais em `.kf-barra-in`. Aqui a marca ficou sem toque. Na fila do Kit (Painel do Integrador): o Kit dizer qual dos dois vale.
- **Rótulo da navegação em celular de 320 px:** o Kit corta com reticências o rótulo que não cabe, e "Documentos"
  sairia "Docume…". Só nessa largura (até 359 px), o app diminui a letra do rótulo para 10 px, tira a margem lateral do
  item e diminui o nome da marca na barra de cima (`estilo.css`, fim do arquivo). Na fila do Kit (Painel do Integrador): a
  navegação do Kit ajustar a letra quando há cinco itens e a tela é estreita.
- **Título da tela na fonte de caráter:** `.kf-titulo` usa a fonte do texto; aqui ele usa `--kf-font-display`
  (`estilo.css`), como o Art. 56, IV, permite. Na fila do Kit (Painel do Integrador): o título do Kit já usar a fonte de caráter.
- **Aviso rápido nas telas internas:** o Kit põe o aviso logo acima do lugar da barra de baixo; nas telas internas ele
  cobriria a doca do pé (e o botão do próximo passo). Só nelas o aviso sobe para cima da doca (`estilo.css`). Na fila do Kit
  (Painel do Integrador): o Kit medir a barra fixa do app, como já mede o pé das janelas.
- **Guia nas telas internas:** a janela do guia fica acima do lugar da barra de baixo, mesmo quando a tela não tem a
  barra; o conteúdo aparecia nessa fresta. Só nelas o app fecha a fresta com a cor da página (`estilo.css`). Na fila do Kit
  (Painel do Integrador): a janela do guia descer até o pé quando a tela não tem barra de baixo.
- **Cores do destaque nas peças do Kit:** o Kit usa `--kf-accent` tanto para o botão cheio quanto para o que marca estado
  (chave ligada, dia escolhido). No claro, amarelo sobre branco não dá 3:1; então `--kf-accent` é a tinta, e o app pinta
  o botão cheio e o de começar de amarelo (`estilo.css`). Não muda medida nem comportamento. Na fila do Kit (Painel do Integrador):
  o Kit separar a cor do botão cheio da cor de estado.

- **Linhas do Mais com valor à direita (5.4.0):** o Mais do Kit (`KitFacil.nav.mais`) só tem ícone, título, apoio e
  seta. As linhas de "Seu trabalho" e "Ajuda" usam as mesmas classes do Kit, com o valor à direita (`telas.js`,
  `linhaMais`); a linha de Ajustes continua vindo do Kit. Na fila do Kit (Painel do Integrador): o Kit aceitar `valor` na linha.
- **Aviso que cobria botões e campos (5.3.1):** o Kit põe o aviso no pé e, com janela aberta, acima dos botões do pé
  dela; em janela alta e na abertura ele cobria campos e botões. Com janela ou abertura na tela, o app procura o primeiro
  lugar livre (o do Kit, logo acima da janela, o alto da tela) e, ao trocar de tela, tira o aviso da tela anterior
  (`casca.js`, `posicionarAviso`). Na fila do Kit (Painel do Integrador): o Kit fazer isso.
- **Trilho no tablet (5.3.1):** o Kit liga o trilho lateral só a partir de 1024 px. De 768 a 1023 px o app aplica as
  mesmas regras (cópia dos blocos `min-width:1024px` do Kit e do app, no fim do `estilo.css`). Na fila do Kit (Painel do
  Integrador): o Kit ligar o trilho a partir de 768 px.
- **Duração em rodas (5.3.1):** o relógio do Kit marca a hora do dia (0 a 23, "Agora"). Para tempo de serviço o app
  usa o mesmo desenho e o mesmo comportamento, com horas de 0 a 12, minutos de 5 em 5 e o texto "1h30" (`telas.js`,
  `rodaTempo`). Na fila do Kit (Painel do Integrador): o Kit ter o seletor de duração.

- **Primeiro uso numa abertura só (5.5.0):** a abertura do Kit tem até quatro telas e o "Pular" dela fecha tudo. O app
  usa uma abertura só, de quatro telas (a proposta, os seus dados, a sua hora e o convite ao guia), e faz o "Pular"
  passar só a tela em que se está; "Continuar" confere os dados e a hora (`casca.js`, `aberturaAbrir`). O pé da abertura
  fica preso ao pé da tela, e o título não mostra a moldura de foco (`estilo.css`). Na fila do Kit (Painel do Integrador): o Kit ter
  Pular tela a tela, pé preso e título sem moldura.

- **Acertos da revisão da 5.18.0** (`estilo.css`, `casca.js` e `motor.js`; todos na fila do Kit, no Painel do Integrador):
  - **Foco:** o Kit dá canto de 8 px a tudo o que recebe o foco, também ao campo tocado, que mudava de forma. Aqui o
    contorno segue a forma de cada peça, só aparece para quem usa o teclado (depois de um toque, só nos campos de
    escrever) e a janela, que recebe o foco ao abrir, fica sem moldura.
  - **Janelas:** os botões do pé dividem a linha pelo tamanho do nome (o Kit pede 140 px de cada um, e em 320 px dois
    botões quebravam); o X fica na altura do título; o conteúdo rola sem ser espremido (em tela baixa, uma caixa cortava
    as próprias linhas).
  - **Excluir:** o foco começa em Cancelar; o Kit o põe no botão vermelho.
  - **Campo de escolha:** mesmo fundo e contorno do campo de escrever. **Quantidade:** o número ocupa a altura toda do
    controle (o alvo tinha 22 px).
  - **Ajustes:** títulos e nomes dos grupos na fonte de caráter, sem caixa alta; apoio das linhas com 14 px.
  - **Barra de cima no computador:** a volta e o nome do documento acompanham a coluna do texto.
  - **Chave Pix:** o Kit não conhece o CNPJ com letras e pode tomá-lo por um telefone; `chavePix` (`motor.js`) confere antes.
  - **Troca de tela:** só o conteúdo e o pé entram; a barra de cima e a navegação ficam paradas.

- **Ícones do Kit:** a nuvem, o presente, o balão, o Mais da navegação e as guias comuns dos Ajustes são desenhados no
  Kit (`comum/kit-facil.js`) e iguais nos quatro apps. O app não os troca, para não quebrar a família (Art. 3º).
  Na fila do Kit (Painel do Integrador): o Kit adotar a Lucide nesses ícones, nos quatro apps.

As cores e a fonte dos títulos do Elétrica Fácil (fundo `#F4F3EF` e `#141518`; destaque e começar `#FFD21F` com letra
`#16171A` nos dois temas; Red Hat Display) estão no Anexo I desde o Código 0.13.1 (27/11/2026).

## Exceções ao padrão

- **O guia no Início:** a janela do guia fica no pé e, no Início, cobre a última linha do menu (Mais) enquanto o guia
  roda. O guia não usa essa linha: vai ao Mais direto.

- **Lista de escolha e calendário do Kit perto do pé de uma janela:** o Kit só rola quando a lista passa do fim da
  janela do navegador; dentro de uma janela do app, a lista pode ficar atrás do rodapé. O app completa: depois de
  abrir, rola o que falta para o último item aparecer (correção em `casca.js`, sem mexer no `comum/`). A levar ao
  Integrador como correção do Kit, para os quatro apps.
- **three.js no repositório (5.11.0), e não por CDN** (Código, Art. 10): o miolo do quadro em WebGL precisa dele para
  abrir sem internet desde a primeira visita, e a versão em `vendor/` leva só as partes usadas (`ferramentas/three-entrada.js`).
  Licença MIT em `vendor/three.LICENSE`. A confirmar pelo Bruno (Art. 3º) e a levar ao Painel.
- **Quantidade só em número inteiro:** o passo a passo de quantidade do Kit (Art. 65, XIII) não aceita vírgula. Metro
  quebrado entra arredondado, ou como duas linhas.

## Publicação

GitHub Pages a partir da branch `main`, pasta raiz. Desde 24/11/2026, por decisão do Bruno, toda alteração vai direto
para a `main`, sem esperar aprovação, para ele ver no celular; só se publica com `npm test` e `npm run verificar`
passando, e o relato diz o commit publicado. Antes de publicar: `npm run verificar` e os testes da parte que mudou
(Código, Art. 23, I); o guia inteiro só roda quando a mudança mexe no guia, e a bateria completa (`npm test`), quando
mexe nas contas ou em `comum/`. Confira o app no celular e no computador, no claro e no escuro. Se o app abrir com erro
no ar, desfaça o envio na hora (`git revert`) e só depois investigue.
O que mudou em cada versão está no [`CHANGELOG.md`](CHANGELOG.md).

## Uso do código

O código está público durante a fase de testes, sem licença de uso definida: todos os direitos reservados.
