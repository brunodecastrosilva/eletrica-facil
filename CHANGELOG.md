# Mudanças

Formato: versão, data e o que muda para quem usa. Versões no formato `maior.menor.correção`; enquanto a versão começar
com `0.`, o app está em fase de testes (rascunho).

## 8.11.0 · 2026-12-24

- Advertência, Perigo e legenda têm sempre a mesma largura, por decisão do Bruno: 200 mm de fábrica, ajustável de 120 a 200
  em cada quadro. As letras cresceram nos três, e o corte é sempre na moldura.
- A Advertência voltou a ter duas colunas. O Perigo diz "Apenas profissionais qualificados podem abrir o quadro energizado",
  com o mesmo termo da Advertência.
- Tamanho mínimo da letra nos três avisos: 11 pontos. O que não cabe quebra a linha ou vai para outra folha.
- Na folha única, a tira mais larga que 200 mm é cortada entre dois aparelhos.

## 8.10.0 · 2026-12-24

- A letra da Advertência cresceu: até 11,5 pontos, e nunca menos de 9,5 (o texto da norma saía com 8,5). Os dois itens ficam um
  embaixo do outro, na largura toda, e a altura do adesivo acompanha o texto.
- O PDF do quadro pede ao leitor para imprimir em tamanho real, sem "ajustar à página", que encolhia as etiquetas.

## 8.9.1 · 2026-12-24

- A folha única aceita tiras de até 180 mm deitadas (dez módulos de 18 mm). Antes, esse quadro gastava duas folhas.

## 8.9.0 · 2026-12-24

- Na janela da folha do quadro, duas escolhas novas, guardadas em cada quadro: uma folha só ou folhas separadas, e com ou
  sem a etiqueta RESERVA nas pontas das tiras. De fábrica, uma folha só e sem a reserva.

## 8.8.0 · 2026-12-24

- "Tudo" sai numa folha A4 só, quando cabe, para gastar uma folha de adesivo: as tiras vão sem a reserva das pontas, e os
  avisos e a legenda, sem a folga em volta (o corte é na moldura). Os tamanhos não mudam. Quando não cabe, sai como antes.

## 8.7.0 · 2026-12-24

- A folha do quadro traz a legenda dos circuitos, um adesivo da largura da Advertência para colar junto com os avisos: cada
  rótulo, com a cor da etiqueta, e o que ele liga. A reserva não entra, os DPS são um item só, e circuitos seguidos com a
  mesma descrição se juntam (C13 a C15). O circuito sem descrição sai com uma linha para escrever à caneta.
- A legenda entra no lugar da tabela de circuitos, que ocupava uma folha A4 inteira. A coluna DR virou uma nota, só quando
  alguns circuitos ficam sem DR.

## 8.6.0 · 2026-12-24

- O quadro só identifica, por decisão do Bruno: saíram a corrente, a sensibilidade do DR, o condutor e a tensão. A corrente
  já vem escrita no aparelho. A etiqueta traz só o rótulo, na altura toda, e a tabela em PDF fica com circuito, descrição
  e DR. O que estava guardado nesses campos é apagado do quadro.
- O botão com três pontos saiu do pé do quadro e dos documentos. O que ele escondia (ver o PDF, duplicar, voltar uma etapa,
  excluir) fica escrito no fim da tela, e o botão principal ocupa o pé inteiro.
- No computador, os PDFs e a cópia de segurança vão direto para os downloads. Antes, abria a janela Compartilhar do
  Windows, que não tem a opção de salvar. No celular e no tablet, o menu de compartilhar continua.

## 8.5.0 · 2026-12-24

- No computador e no tablet, o Mais saiu do menu ao lado: o que ele guardava aparece direto. Em "Seu trabalho" ficam Sua
  hora, Chave Pix, Padrões e Seus dados, com "Falta" no que não foi preenchido. No pé, Ver o guia, Abrir
  um exemplo e Ajustes. No celular, o Mais continua, porque a barra de baixo só tem cinco lugares.
- O fim do menu ao lado voltou para o pé da tela; ele ficava colado aos outros itens, no alto.
- No tablet, o botão Novo documento fica na cor da tinta, como no computador.

## 8.4.0 · 2026-12-24

- A folha do quadro sai igual ao modelo de etiquetas do Bruno (PDFs de 26/11/2026): as fontes do app dentro do PDF, o
  ícone, o triângulo de Perigo em relevo, a faixa listrada e a tabela com uma linha por posição.
- As tiras de até 190 mm saem na folha em pé e dividem a página com a Advertência e o Perigo; as mais largas, deitadas.
- O texto da Advertência é escolhido na janela da folha: o resumido, que é o de fábrica, ou o da NBR 5410 (6.5.4.10),
  na íntegra.
- A régua de 100 mm e o aviso de imprimir em tamanho real foram para o pé da folha.

## 8.3.0 · 2026-12-24

- O app não usa mais o Firebase, por decisão do Bruno. Saíram o banco das avaliações, o reCAPTCHA do Google e tudo o que
  o app buscava no Google.
- Avaliar o app e relatar um problema continuam. O app monta o texto, mostra na tela, e a pessoa manda pelo próprio
  e-mail ou copia. Nada é enviado nem guardado pelo app.
- Mensagens que esperavam envio e a contagem de envios são apagadas do aparelho. Orçamentos, clientes, preços e a
  sincronização (GitHub) não mudam.

## 8.2.0 · 2026-12-24

- O Elétrica Fácil saiu do Projeto Fácil, por decisão do Bruno, e passa a ser um app independente. Os documentos, os
  clientes, os preços e a sincronização continuam como estavam.
- A tela Sobre não lista mais outros apps nem a versão do Kit, e o texto do armazenamento deixou de falar em família.
- Ao ligar a sincronização, o app não oferece mais a chave usada por outro app do mesmo aparelho. Quem já sincroniza
  continua ligado.
- O Pix do presente ao criador sai com o nome "Eletrica Facil"; a chave é a mesma.
- A pasta `comum/` partiu do Kit Fácil 0.9.5 e agora é só deste app. O Código do Projeto Fácil e os Anexos ficam nela
  como histórico.

## 8.1.1 · 2026-12-24

- O Início não mostra mais nenhum valor em dinheiro, a pedido do Bruno. No alto fica quantos trabalhos estão em
  andamento; os valores continuam em Documentos e em cada documento.
- A barra de baixo e o trilho perderam o amarelo: o item atual fica na cor da tinta, com o rótulo mais forte e um traço
  no alto, e o botão do meio é escuro (claro, no tema escuro).

## 8.1.0 · 2026-12-24

Só a página inicial, refeita a pedido do Bruno, com foco no celular. O resto do app não muda.

- O Início mostra quanto há para receber, cria orçamento, relatório e quadro, e lista o que fazer agora: primeiro o que
  falta cobrar, depois os rascunhos e o que espera resposta. O botão de cada linha abre direto a janela do próximo passo.
- Sem documento ainda, o Início apresenta o app e oferece o exemplo e o guia.
- A barra de baixo (e o trilho, no tablet e no computador) passa a aparecer também no Início.
- O conteúdo do Início não tem ícones.
- Saiu o quadro de distribuição em 3D, com o three.js e os arquivos dele (cerca de 700 kB a menos para baixar), e a
  chave "Animar o quadro" dos Ajustes. O código está no commit `f342eed`.

## 8.0.0 · 2026-12-24

- O Elétrica Fácil voltou inteiro, como estava na 5.18.1, por decisão do Bruno. O app de orçamento para qualquer serviço
  (7.0.0 a 7.1.0) saiu do ar; o código dele está no histórico do Git (commit `cfc24ef`).
- Os orçamentos, os clientes e os preços guardados no aparelho são os mesmos de antes: o app que saiu nunca gravou neles.
- O que foi criado no app que saiu continua guardado, no aparelho (chaves `orcamentofacil.*`) e na conta Google de quem
  entrou (coleção `orcamento`), mas não aparece aqui.
- `firestore.rules` fica no repositório: é a cópia da regra que está no ar, com todos os apps.

## 7.1.0 · 2026-12-24

- O passo a passo saiu, a pedido do Bruno: era lento e só mostrava o todo no fim. No lugar, uma folha só, com cliente,
  itens, total e condições à vista. Cada linha abre ali mesmo, em qualquer ordem, e tudo é gravado enquanto se digita.
- Serviço já usado entra com um toque. O tempo pode ser digitado (1,5, 1h30 ou 45 min). O prazo acompanha o tempo dos
  serviços até a pessoa mudar o número.
- O valor da hora e a conta para descobrir ficam em uma janela só. Ao enviar, o app aponta o que falta, no lugar certo.
- Em tablet e computador, itens e condições lado a lado.

## 7.0.1 · 2026-12-24

- Em conexão lenta, o app acusava um erro no console enquanto carregava. A abertura não mostra mais o contorno de
  teclado no título.

## 7.0.0 · 2026-12-24

- App novo de orçamento, para qualquer serviço, no celular, no tablet e no computador. Nome provisório: Orçamento Fácil.
- Uma pergunta por vez, em quatro passos, a partir de um orçamento ou de um relatório de serviço já feito. No
  computador, o documento do cliente se monta ao lado.
- Preço pela hora de trabalho, com ajuda para descobrir quanto ela vale. O cliente nunca vê as horas.
- Serviços usados ficam salvos com o tempo e o preço, e entram com um toque.
- Envio por WhatsApp e PDF com QR code do Pix, aprovação, recebimentos e recibos numerados.
- Login com o Google (coleção `orcamento` do Firestore, regra em `firestore.rules`).
- Os documentos do Elétrica Fácil continuam no aparelho e abrem em Mais. O app novo não grava nas chaves antigas.
- A verificação completa do padrão voltou aos testes do GitHub.

## 6.0.0 · 2026-12-24

- O Elétrica Fácil saiu da `main`, por decisão do Bruno, para dar lugar a um app de orçamento para qualquer serviço.
  O app antigo e as mudanças dele até a 5.18.1 estão no histórico do Git (commit `36d3c7e`).
- O endereço mostra uma página provisória. Quem tem documentos guardados no aparelho pode baixá-los ali.

## 5.18.1 · 2026-12-23

- No celular, a janela que se abre sozinha (Novidades) não traz mais o contorno de quem usa o teclado, e digitar num
  campo também não o liga. Com um teclado de verdade, ele aparece na primeira tecla.

## 5.18.0 · 2026-12-23

Revisão do app inteiro, tela por tela e janela por janela (pedido do Bruno: "corrigir tudo o que tá ruim no app").

**Abertura e fluidez**

- **Abre quase na hora.** Cada arquivo perguntava à internet se tinha mudado, e só depois a tela aparecia: mais de 20
  idas e vindas a cada abertura. Agora é uma pergunta só, com 1 s de prazo, e o resto vem da cópia do aparelho. Num 4G
  lento simulado, o app instalado passou de 2,5 s para 0,3 s. Na primeira visita, a tela aparece em 0,9 s (eram 3,6 s).
- **Versão nova inteira.** Logo depois de uma publicação, o navegador podia juntar a página nova com arquivos antigos.
  Agora cada abertura vem toda de um lugar só, e a cópia do aparelho é sempre de uma versão só.
- **O quadro do Início entra sem travar.** O desenho em 3D era preparado no meio da porta abrindo, e a cena parava por
  meio segundo, ou mais num celular simples. Agora o preparo acontece atrás da porta fechada.
- **Troca de tela.** Só o conteúdo se move; a barra de cima e a navegação ficam paradas.
- **As fontes vêm no próprio app** e não são mais pedidas ao Google. O tema escuro vale desde a primeira pintura.

**Defeitos**

- **Somar serviço** mostrava a palavra "undefined" no lugar do ícone do Deslocamento, e a lista trocava de ordem e
  pulava debaixo do dedo. Agora a linha tocada fica onde estava, a busca fica no alto e a soma, no pé da janela.
- **Condições** em celular de tela baixa: as últimas opções ficavam cortadas, sem como chegar nelas.
- **Entrada paga em parte:** a tela, o PDF e a mensagem chamavam de "entrada" só o que faltava dela.
- **CNPJ com letras,** que a Receita emite desde 31/07/2026: entra no cadastro, nos documentos e na chave Pix. Antes o
  campo só abria o teclado de números, e a chave podia ser tomada por um telefone.
- **Guia:** os seus quadros apareciam no meio do exemplo.
- **Teclado:** ao excluir, o foco começa em Cancelar, não no botão vermelho; e, depois de cada ação, ele volta ao mesmo
  lugar, em vez de recomeçar do alto da tela.

**Desenho**

- **Documentos, Preços e Mais** mais curtos: o resumo em linhas, o cartão com quem, o quê e quanto, e a trilha das etapas
  só no que está em andamento; a sua hora numa linha só.
- **Uma letra para cada papel.** Os textos de apoio tinham oito tamanhos, de 12 a 15,5 px; agora são dois, 14 e 12,5 px,
  e o dinheiro sai sempre na mesma fonte.
- **Campos e botões:** o campo de escolha tem o contorno do de escrever; os botões do pé cabem numa linha também em
  320 px; o X fica na altura do título; toda linha responde ao toque; o contorno do foco segue a forma de cada peça e só
  aparece para quem usa o teclado.
- **Quadro identificado:** na fileira, a letra tem o tamanho do módulo (eram 9,5 px) e o que sobra fica riscado. No
  orçamento, o cartão do cômodo perdeu o código C1, C2…, que no quadro é o número do circuito.
- **PDF** nas cores do app (era azul-marinho), com os valores na mesma coluna e "CPF" ou "CNPJ" antes do número.

**Textos:** os nomes dos Ajustes são os mesmos do Mais ("Hora e cobrança", "Chave Pix", "Padrões do documento"), e as
frases ficaram mais curtas.

## 5.17.1 · 2026-12-08

Kit Fácil 0.9.5: junta os três "0.9.4" publicados no mesmo dia (Conta Fácil 1.14.13, Elétrica Fácil 5.17.0 e Guitarra Fácil 0.13.0) e fica igual nos quatro apps. Para quem usa, o que muda além do que já veio na versão anterior:

- **Guias:** a barra de guias que não cabe esmaece a borda por onde continua e, ao abrir, rola até a guia escolhida.
- **Avaliação, Apagar tudo e Presente** sem "opcional" nem "se quiser"; **voltar** do aparelho com uma janela aberta fecha só a janela; botões de mais e menos com 44 px também em tela estreita; campo de dinheiro que respeita a seleção.

## 5.17.0 · 2026-12-08

As propostas da auditoria G-1 a G-11 (pedido do Bruno: "Faça todas as correções e melhorias apontadas"):

- **Sinal fraco.** O service worker buscava cada arquivo na rede antes de usar a cópia guardada, sem prazo: com 8 s de
  atraso por arquivo, o Início não abria em 60 s. Agora a rede tem 3 s; depois vale a cópia guardada (o Início abriu em
  3,2 s no mesmo teste), e a resposta da rede, se chegar, atualiza a cópia. Depois de um atraso, o resto da abertura vai
  direto à cópia, para não juntar arquivo novo com antigo.
- **DR1 e DR2.** Num quadro com dois DR, as duas etiquetas saíam "DR", sem dizer qual desligar. Agora levam número,
  que pula o rótulo escolhido à mão. Os DPS (um por fase, uma proteção só) continuam "DPS".
- **Kit Fácil 0.9.4** (feita aqui; copiar para os outros apps): os botões − e + da quantidade ficam com 44 px também
  abaixo de 360 px de largura; a escolha de um algarismo tem 44 px de largura; três textos perdem o "se quiser" (avaliação, contato e
  restauração); no Android, o botão voltar com uma janela aberta fecha a janela e não sai da tela.
- **Quadro do Início mais leve.** O atlas do 3D passou de PNG (976 kB) para WebP sem perda (157 kB), com os mesmos
  pixels. O gerador (`node ferramentas/quadro3d.mjs`) agora pede o Python com o Pillow para a conversão.
- **Dados da versão 3 (LGPD).** Os clientes e orçamentos antigos que a versão 3 deixava no aparelho, já convertidos e
  sem aparecer em lugar nenhum, são apagados na abertura (decisão do Bruno: "Apagar na próxima abertura"). A cópia da
  versão 3 na nuvem do GitHub, se existir, não é tocada.

## 5.16.1 · 2026-12-08

Kit Fácil 0.9.3 e Código 0.15.2, vindos da auditoria do Guitarra Fácil (pedido do Bruno: "Corrija os 3 pontos"):

- **Segmentos com 44 px de altura** (eram 40 px; o Código pede 44 px de alvo de toque). Muda em todas as telas que têm botões de escolha lado a lado.
- O Código e os Anexos só mudam no que é do Guitarra Fácil (fim do "em espera" e a cor de começar dele).

## 5.16.0 · 2026-12-08

Auditoria do banco de prompts (G-1 a G-11), com as correções que eram do Claude.

- **Janela que leva a outra (G-1).** Das Condições para o Pagamento, do Novo para o cliente, da Somar para o Novo
  serviço e nas outras 28 passagens: a janela velha descia pelo pé enquanto a nova subia do pé, as duas ao mesmo tempo.
  A causa era o app fechar a janela antes de abrir a seguinte, o que tirava do Kit a troca. Agora a janela fica aberta
  até o passo seguinte: se ele abre outra, o Kit faz a troca (a borda vai da altura antiga para a nova, num movimento
  só); se troca de tela, a troca de tela a fecha; se não faz nenhum dos dois, ela fecha depois.
- **Sem internet, instalado (G-8).** O PDF (jsPDF) e o QR code do Pix só eram baixados na primeira vez que se usavam:
  quem instalou e nunca fez um PDF com internet ficava sem PDF e sem QR code na obra. Agora vêm na instalação.
- **Rótulos do quadro (G-11).** Um circuito com o rótulo "C2" escolhido e o circuito seguinte, numerado pelo app,
  saíam os dois "C2" na etiqueta e na tabela. Agora a numeração pula o rótulo escolhido, e escolher um rótulo que já está
  no quadro é recusado, com o motivo.
- **Fluidez do Início (G-7).** O desenho em 3D lia a posição do quadro a cada quadro de vídeo, para sempre, mesmo
  parado. Agora ele para quando nada mexe e acorda com o dedo, com as animações e com a tela que muda de tamanho.
- **Pixel a pixel (G-2).** O filtro de Documentos em 320 px: "Orçamentos" passava 6 px da sua coluna e encostava em
  "Relatórios"; agora cada coluna tem a medida do nome. Os ícones das categorias em Somar serviço tinham 12 px num
  quadrado de 32 px; agora 20 px. Na miniatura da fileira, rótulo comprido num módulo (ex.: BOMBA) diminui para caber.
- **Textos e outros acertos.** Documentos com subtítulo e convite da busca mais curtos; Privacidade diz que os quadros e o logotipo também
  ficam no aparelho; o anel do convite ao guia pulsa três vezes, não para sempre; o "Pular para o conteúdo" com 44 px.

## 5.15.1 · 2026-12-08

Correção de uma leitura errada do Claude na 5.15.0. O Bruno pediu que a porta fechasse "para o outro lado" falando do
lado para onde o dedo desliza, não do lado da dobradiça.

- **A porta voltou para a esquerda.** A dobradiça fica à esquerda da caixa, como sempre foi: a porta aberta, com o menu,
  fica à esquerda, e a caixa à direita dela.
- **O arrasto mudou de sentido.** Arrastar para a direita avança: do menu ao quadro inteiro e, dele, fecha a porta, que
  vem da esquerda para a direita junto com o dedo. Arrastar para a esquerda volta: abre a porta e chega ao menu. Antes
  era o contrário, e a porta vinha contra o dedo.
- Fica o que a 5.15.0 trouxe: o quadro inteiro no meio da tela, a cena que acompanha o dedo e assenta com mola, e a
  sombra que só aparece com a porta quase encostada.

## 5.15.0 · 2026-12-08

O quadro do Início, depois de o Bruno gravar a tela no iPhone: fora do meio, movimento duro e a porta fechando contra o
dedo.

- **A porta fecha para o outro lado.** A dobradiça passou para a direita da caixa: a porta aberta, com o menu, fica à
  direita, e a caixa aparece à esquerda dela. Ao arrastar para a esquerda, a porta vem fechando da direita para a
  esquerda, junto com o dedo; ao arrastar para a direita, abre. Antes ela vinha da esquerda, contra o dedo.
- **O quadro inteiro fica no meio da tela.** Na segunda posição, a caixa e a porta aberta cabem inteiras na largura, com
  a mesma folga dos dois lados. Antes a caixa ficava grande e a porta, cortada na borda.
- **O movimento acompanha o dedo.** A cena anda com o dedo desde o primeiro instante: a câmera se afasta do menu até o
  quadro inteiro e, dali em diante, a porta gira conforme o dedo anda. Ao soltar, uma mola leva a cena à posição seguinte
  (se o dedo passou de um terço do caminho ou soltou com impulso) ou a devolve, partindo da velocidade do dedo. Antes a
  cena só deslizava para o lado e, ao soltar, a câmera e a porta trocavam de posição de uma vez, em 0,9 s.
- A sombra da porta na parede aparece só quando a porta está quase encostada. Antes ela aparecia inteira antes de a
  porta chegar.
- A altura da tela é medida de novo logo depois de o Início nascer e quando a área visível muda: no iPhone, com o app
  instalado, o quadro podia ficar mais baixo que o meio (palpite do Claude sobre a captura do Bruno; não deu para
  reproduzir fora do aparelho).
- As posições e a regra não mudaram: menu, quadro inteiro e quadro fechado; arrastar para a esquerda avança e para a
  direita volta; tocar na porta fechada abre. O miolo do quadro (aparelhos e cabos) é o mesmo.

## 5.14.0 · 2026-12-08

O que ficou ruim na primeira versão do quadro, corrigido (pedido do Bruno).

- **Descrições numa tela só.** Com dois circuitos ou mais, a tela do quadro tem a linha "Descrições dos circuitos": uma
  janela com todos os circuitos, um campo por linha; Enter passa para o seguinte e, no último, salva. Antes era uma
  janela por circuito.
- **Rótulo do circuito.** Dá para escrever o que vai na etiqueta (até 8 letras); em branco, o app numera sozinho.
- **Mudar de fileira.** Na janela do aparelho, "Fileira" leva para o fim de outra fileira, se couber.
- **Reserva com largura.** A reserva é uma linha só, com o número de módulos; na etiqueta, cada módulo continua com o
  seu "RESERVA".
- **Medidas da etiqueta.** Na Folha do quadro: módulo de 18 ou 17,5 mm e altura de 9, 12, 15 ou 18 mm, guardadas em
  cada quadro.
- **Régua de conferência.** A folha das etiquetas traz uma linha de 100 mm: se ela medir 100 mm no papel, a impressão
  saiu em tamanho real.
- **Guia e atalho.** O guia ganhou o passo do Quadro, e o ícone do app, o atalho "Novo quadro".
- O texto da Advertência foi conferido com duas reproduções inteiras na internet (um memorial descritivo e um artigo
  que cita o item 6.5.4.10); as duas divergem entre si em detalhes, e a norma oficial continua sem conferência.

## 5.13.0 · 2026-12-08

O quadro de distribuição identificado (pedido do Bruno, 08/12/2026).

- **Quadro, no Novo.** Ao lado de Orçamento e Relatório, no menu do Início e no botão +. O quadro nasce com o tamanho
  da caixa (módulos por fileira e número de fileiras) e não pede cliente.
- **O que há em cada posição.** Em cada fileira entram, na ordem do trilho: circuito, disjuntor geral, DR, DPS, reserva
  ou outro aparelho. Cada um guarda a descrição, os polos (que são a largura, em módulos), a corrente, o condutor, a
  tensão e se é protegido por DR. Os circuitos são numerados sozinhos (C1, C2…). "Quantos" soma vários iguais de uma
  vez, e o circuito novo começa igual ao último. Dá para mover para a esquerda e para a direita e tirar, com Desfazer.
- **Só identifica.** O app não calcula nem confere disjuntor, condutor ou DR: registra o que o eletricista informa.
  Só não deixa pôr mais aparelhos do que os módulos da fileira.
- **A folha em PDF**, inteira ou por parte: as etiquetas de cada fileira em tamanho real (18 mm por módulo, 15 mm de
  altura), a Advertência (176 × 91 mm) e o Perigo (141 × 63,5 mm) da tampa, com o nome e o telefone do eletricista, e
  a tabela de circuitos para a parte interna da tampa. O texto da Advertência é o do item 6.5.4.10 da ABNT NBR
  5410:2004, palavra por palavra.
- **Do orçamento ao quadro.** Em Mais opções do orçamento ou do relatório, "Identificar o quadro" cria o quadro com o
  cliente e o endereço do documento; na vez seguinte, abre o mesmo quadro.
- **Em Documentos.** Os quadros têm o seu grupo, o filtro Quadros e entram na busca. Entram também na cópia de
  segurança e na sincronização.

## 5.12.0 · 2026-12-03

Correções do review de 03/12/2026 (pedido do Bruno).

- **Documento com o cliente não muda sem aviso.** Mexer num orçamento aprovado, numa cobrança enviada ou num documento
  pago pede um "sim" antes, uma vez por etapa, com o motivo: aprovado, o orçamento só muda com o que for combinado de
  novo com o cliente (CDC, art. 40, § 2º). Antes dava para tirar serviços de um documento pago sem nenhum aviso.
- **Pago a mais.** Se o total fica menor do que o que o cliente já pagou, o resumo mostra "Pago a mais" e a frase do
  documento diz quanto. Antes continuava "Pago" com o valor recebido acima do total.
- **A frase da entrada.** Com entrada na aprovação, o orçamento aprovado diz que a entrada já pode entrar em Receber;
  antes dizia "depois do serviço". Paga a entrada, a frase fala do restante.
- **Recibos.** Cada pagamento tem o seu número (Recibo Nº 0001-1, 0001-2) e o seu arquivo, e o recibo diz se é a
  entrada, quanto falta ou que o valor está quitado; a mensagem de WhatsApp também.
- **Foco nas janelas de condição.** Depois de tocar num botão (pagamento, validade, prazo, garantia, desconto), o foco
  volta ao mesmo botão. Antes ele ia para o fim da página e o Esc parava de fechar a janela.
- **Novo serviço.** Cada categoria mostra só as ações que fazem sentido para ela (nada de "Passagem de tomada"); a busca
  sugere do mesmo jeito. Tocar de novo na ação marcada não a desmarca mais: "Sem ação" é um botão próprio. Aberto em
  Somar serviço, o Novo serviço não oferece mais a categoria Materiais, que tem a sua aba.
- **Resumo do documento** sem repetir o desconto e a entrada na linha das condições.
- Deslocamento e Diária ganharam ícone em Somar serviço, como o Diagnóstico.
- Textos: "Registro profissional" sugere CREA ou CFT (NR-10 é curso, não registro); textos que davam ordem foram
  reescritos; o guia não promete mais "dois minutos"; o passo do cliente não diz mais que a lei exige o telefone.
- Kit Fácil 0.9.2 (do Conta Fácil): a cópia da janela que fecha mantém o segmento e as caixas marcadas.

## 5.11.2 · 2026-12-03

- O arrasto para os lados foi refeito (o Bruno gravou a tela: o movimento estava estranho e não dava para ver o quadro
  inteiro). Agora são três posições em fila: o menu, o quadro inteiro e o quadro fechado. Arrastar para a esquerda
  avança; para a direita, volta. A cena acompanha o dedo e para na posição seguinte, em vez de voltar sempre.
- Durante o arrasto, a linha do menu debaixo do dedo não fica mais marcada.

## 5.11.1 · 2026-12-02

- Pedidos do Bruno: o disjuntor geral passa a ser C50, e o IDR, de 63 A e 30 mA (na frente dele, "63A" e "30mA").
- O botão "Fechar quadro" saiu da tela. Fecha-se arrastando o dedo para a direita e abre-se arrastando para a esquerda,
  de qualquer ponto, também de cima do menu. Tocar na porta fechada continua abrindo. Pelo teclado, o botão ainda existe
  e aparece quando recebe o foco.
- Arrastar para cima ou para baixo inclina o quadro; ao soltar, ele volta.

## 5.11.0 · 2026-12-02

- O miolo do quadro do Início passa a ser desenhado em 3D de verdade (escolha do Bruno): os cabos são tubos redondos, de
  qualquer ângulo, em vez de fitas. A parede, a moldura, a porta e o menu continuam como eram.
- Se o aparelho não tiver como desenhar em 3D (sem WebGL), o Início aparece como na 5.10.18, sem aviso e sem perder nada.
- Para quem mantém o app: o desenho continua saindo de `quadro.js`. Depois de mexer nele ou no `quadro.css`, rode
  `node ferramentas/quadro3d.mjs` para refazer `quadro3d/atlas.png` e `quadro3d/modelo.json`; um teste acusa se ficaram
  para trás. O three.js (licença MIT) vai junto, em `vendor/`, só com as partes usadas.
- O que se perde: com o 3D ligado, a animação de armar os aparelhos na chegada fica parada.

## 5.10.18 · 2026-12-02

- Parafusos refeitos de novo (pedido do Bruno): um desenho só, vetorial, para todos. Cabeça abaulada, com aro e brilho, e
  a cruz Phillips reta, centrada e rebaixada.
- Furos de verdade na caixa (pedido do Bruno): redondos, um por eletroduto, com a bucha em volta. No piso, um só, do
  eletroduto de entrada, de PEAD, preto; no teto, um por circuito, cada um com o seu eletroduto corrugado comum, amarelo.
  Os eletrodutos ficam por fora da caixa, dentro da parede: no app não aparecem; no modelo em 3D, sim.
- Para o furo de entrada caber entre os barramentos, o de terra ficou 6 px mais curto e os três últimos terminais dele
  chegaram mais perto um do outro.

## 5.10.17 · 2026-12-02

- As fases dos circuitos sobem na coluna do cabo que vai do disjuntor geral ao IDR (pedido do Bruno); antes subiam atrás
  da fase do ramal.

## 5.10.16 · 2026-12-02

- Parafusos refeitos (pedido do Bruno): cabeça abaulada, com brilho, e a cruz Phillips rebaixada e centrada, de braços
  mais largos no meio e mais finos na ponta. Antes era um disco chapado com dois riscos finos.

## 5.10.15 · 2026-12-02

- O conector do pente voltou a ser baixo, na frente do barramento, com o cabo do IDR entrando por cima. É a exceção à
  economia de curvas: ali o cabo desce, avança e desce (pedido do Bruno).
- Parafusos Phillips, com a cruz no lugar da fenda, em todos os aparelhos, nos barramentos e no conector.
- O neutro que sai do IDR desce na coluna dos neutros e entra reto no barramento, sem pista embaixo. Para isso o
  barramento de neutro andou 5 px para a direita.

## 5.10.14 · 2026-12-02

- Economia de curvas (pedido do Bruno): nenhum cabo desce ou sobe em duas etapas. Ele sai reto do terminal até a altura
  da sua pista e, se precisa mudar de plano, faz isso ali, na esquina; depois segue pela pista. Vale para as fases, os
  neutros e as proteções dos circuitos e para os cabos do geral, do IDR e do DPS.
- Para caber: no barramento de neutro, o neutro do IDR passou para a ponta direita; nos dois barramentos, o circuito mais
  fundo pega o terminal mais longe da lateral; a descarga do DPS e as proteções correm numa pista, os neutros noutra; a
  derivação do DPS corre rente ao teto.
- O conector do pente ficou mais alto e recebe o cabo do IDR por trás, numa curva só.

## 5.10.13 · 2026-12-02

- De frente, fase alinhada com fase, neutro com neutro e terra com terra (pedido do Bruno): as fases dos circuitos sobem
  atrás da fase do ramal; as proteções, atrás do terra do DPS; os neutros, atrás do neutro que vai ao IDR. As pistas
  deitadas também se alinham: as proteções com a descarga do DPS, os neutros com os neutros principais e, em cima, as
  fases com a fase do ramal.

## 5.10.12 · 2026-12-02

- Os chicotes dos circuitos viraram uma fita só (pedido do Bruno): também na lateral, as quatro fases sobem numa coluna
  única, um cabo atrás do outro; os quatro neutros, em outra; as quatro proteções, em outra. De frente e de trás, cada
  função aparece como uma linha.

## 5.10.11 · 2026-12-02

- Sem escada nos chicotes (pedido do Bruno): as quatro fases fazem a curva na mesma altura, numa linha só; os quatro
  neutros, em outra; as quatro proteções, em outra. Vale embaixo e em cima. Cabe porque cada circuito corre no seu
  plano de profundidade: na curva, um cabo fica atrás do outro, sem encostar.

## 5.10.10 · 2026-12-02

- Cabos revistos num giro de 360° (pedido do Bruno). Não sobra nenhuma peça em diagonal: também em cima e embaixo dos
  aparelhos da fileira de cima o cabo sai reto do borne e, se precisa mudar de plano, corre reto para o fundo.
- Só troca de plano quem precisa cruzar outro cabo: a derivação do DPS corre toda no plano dos bornes; o neutro do IDR
  desce já no plano do barramento; a volta do geral ao IDR só avança para cruzar a fase do ramal e chega reta ao IDR,
  numa pista própria rente ao teto.
- Na frente dos aparelhos fica só o texto principal: a curva e a corrente dos disjuntores, "40A" no IDR e "DPS". As
  marcações menores e o texto do pente saíram.
- Os aparelhos ganharam costas e fundo, e o borne do IDR que recebe dois cabos ganhou a boca mais larga.

## 5.10.9 · 2026-12-01

- Sem descida em diagonal (pedido do Bruno): junto dos barramentos e abaixo dos disjuntores, o cabo sai reto do
  terminal, passa do anilho com folga, dobra e corre reto para o fundo até o plano do seu chicote.
- Para dar essa folga, as pistas das fases, das proteções e dos neutros dos circuitos e a da descarga do DPS mudaram
  de altura em poucos pixels.

## 5.10.8 · 2026-12-01

- Um só eletroduto de entrada, no piso da caixa: a fase, o neutro e o aterramento do ramal chegam juntos (pedido do
  Bruno). A fase passa por trás do barramento de terra e sobe pela esquerda até o disjuntor geral.
- Cada cabo sai reto do terminal, no eixo dele, antes de recuar para o chicote; o anilho fica nesse trecho reto. Antes
  o cabo já saía inclinado do terminal do barramento.
- As alavancas ficaram mais finas e nascem dentro do aparelho; antes eram um bloco grosso, solto na frente dele.

## 5.10.7 · 2026-12-01

- Correção da 5.10.6, que tinha levantado os barramentos sobre isoladores: eles voltam a ficar deitados no piso da
  caixa, sobre a base baixa, como na 5.10.5 (pedido do Bruno).
- O aterramento e o neutro do ramal sobem da boca do piso no vão entre os dois barramentos, à vista do começo ao fim,
  fazem a volta por cima e descem para os terminais da ponta direita do BEP, em duas voltas encaixadas.
- O neutro que vai do BEP ao diferencial sai da ponta esquerda do BEP e cruza por trás dos outros cabos.
- As curvas encaixadas dos chicotes, da 5.10.6, continuam.

## 5.10.6 · 2026-12-01

Dois pontos do Bruno sobre os cabos.

- Sem escada nos chicotes: os cabos de proteção (e os neutros) saíam do barramento em alturas que se cruzavam, um por
  cima do caminho do outro. Agora fazem curvas encaixadas, uma dentro da outra, do barramento até a boca do circuito.
- O aterramento e o neutro do ramal pareciam interrompidos: subiam por trás do BEP e só apareciam acima dele. Agora
  sobem retos da boca do piso e entram no BEP por baixo, à vista do começo ao fim. Para isso os barramentos subiram um
  pouco e ficam presos pelas pontas em isoladores com o pé aparafusado no piso, com o vão livre por baixo.

## 5.10.5 · 2026-12-01

Pedidos do Bruno e uma medição pixel a pixel dos condutores.

- Faixas vermelhas nos disjuntores e no diferencial, como nas fotos (sem logotipo).
- O conector de alimentação fica na frente do pente, e o cabo que vem do diferencial entra nele direto, sem ilhós.
- Medição de cada um dos 21 cabos, sozinho na tela, de frente e com o quadro arrastado: todos são um pedaço só, sem
  falha. A largura não era uniforme: nas curvas feitas em plano muito inclinado o cabo engrossava (o neutro do circuito
  4 chegava a 24 px onde devia ter 14), e o aterramento e o neutro do ramal viravam um borrão de 33 px na volta sobre o
  BEP. Agora os trechos inclinados são retos e as curvas ficam nos planos de frente; o ramal sobe por trás do
  barramento e desce para o terminal na mesma vertical. Depois da correção: cabos de 2,5 mm² entre 12 e 15 px; de
  10 mm², entre 17 e 21 px (a diferença que sobra é a perspectiva: cabo mais ao fundo aparece menor).

## 5.10.4 · 2026-12-01

- Correção da 5.10.3: o último ressalto do pente encostava no cabo de descarga do DPS (pego pela conferência
  automática, depois do envio). Os ressaltos passaram para o lado esquerdo de cada pino.

## 5.10.3 · 2026-12-01

- Barramento tipo pente refeito pela foto que o Bruno abriu (pente DIN monofásico): perfil isolante cinza-claro, mais
  alto, deitado sobre os bornes dos disjuntores, com um ressalto por módulo, a impressão ao longo dele, a marca de cada
  pino e uma tampa em cada ponta. O conector de alimentação subiu junto.

## 5.10.2 · 2026-12-01

Os três aparelhos refeitos pelas fotos dos fabricantes que o Bruno abriu (ABB SJ201T e FH202; Clamper Front V), sem
logotipo: no lugar da faixa da marca, uma faixa no amarelo do app.

- Minidisjuntor: alavanca cinza-clara, larga e baixa; a curva e a corrente em letra pequena logo abaixo da faixa.
  Saíram a corrente em letra grande, a janela vermelha e as marcas 1 e 2.
- Diferencial: alavanca estreita, preta, à direita, num rasgo escuro; botão de teste redondo, à esquerda, com "TEST";
  dados em linhas e o esquema elétrico.
- DPS: etiqueta branca na frente, com os dados em linhas e a janela de estado embaixo, à direita; "L" em cima e "N/PE"
  embaixo.
- Bornes: furo redondo e fundo, com o parafuso lá dentro.

## 5.10.1 · 2026-12-01

Refinamento dos aparelhos, a pedido do Bruno, com consulta a catálogos (ABB FH200, Siemens 5ST3, Steck e VIOX).

- Disjuntores, diferencial e DPS: a boca de cada borne, em cima e embaixo, por onde o cabo entra; as marcas gravadas
  junto dos bornes (1 e 2; N no diferencial; L e PE no DPS); no diferencial, o "T" do botão de teste e a corrente
  residual (IΔn 0,03 A).
- Pente: pinos de cobre na medida de catálogo (4 mm de largura, um a cada módulo) e tampas nas duas pontas.
- Conector de alimentação: um borne genérico preso no pente recebe o cabo que vem do diferencial. Antes, o cabo
  entrava direto no corpo do pente.

## 5.10.0 · 2026-12-01

Os cabos do quadro do Início, repensados do zero, a pedido do Bruno: a geometria anterior era uma grade de retas e
cantos e ficava engessada.

- Cada cabo é uma curva contínua, do borne ao destino. Onde ele avança ou recua, faz isso aos poucos, num plano
  inclinado, sem emenda à vista.
- Os cabos de um chicote correm lado a lado, como uma fita, e se abrem em leque ao chegar aos barramentos e às bocas.
- O aterramento e o neutro do ramal saem da boca do piso atrás do BEP, fazem a volta por cima e descem para o terminal.
- O BEP ganhou 4 de largura e o barramento de neutro andou para a direita, para o leque caber.
- A conferência automática continua: os 21 cabos, medidos pelo eixo, sem nenhum ocupar o lugar de outro.

## 5.9.8 · 2026-12-01

- Correção: ao arrastar o quadro, a tela ia e não voltava (defeito da 5.9.6). Ao soltar, o quadro volta ao lugar, como
  antes. O menu é uma camada parada por cima da cena; com a cena deslocada, os toques do menu ficavam fora do lugar.

## 5.9.7 · 2026-12-01

Sete pontos da avaliação do quadro, a pedido do Bruno.

- Aparelhos: a impressão de fábrica na frente (corrente nominal, tensão e capacidade de interrupção; no diferencial,
  40 A e 30 mA; no DPS, 275 V e 20 kA) e a janela vermelha dos contatos fechados. Não é rótulo de circuito.
- Pente: corpo isolante com um dente de cobre descendo para o borne de cada disjuntor.
- Terminais com volume: contorno, luz, sombra e o colarinho onde a capa do cabo acaba.
- Emenda dos cabos inclinados: o contorno fica atrás no eixo da tela, e a linha fina que sobrava saiu.
- Curvas mais abertas: o raio cresce com a bitola.
- Anilhos amarelos de identificação nos condutores dos circuitos, junto dos terminais; nos trechos inclinados dos cabos
  finos, uma barriga leve de folga.
- O botão "Fechar quadro" saiu do canto do polegar: ficou menor, em cima, à direita, logo abaixo da barra do app.

## 5.9.6 · 2026-12-01

Exame de perto do quadro do Início, a pedido do Bruno.

- Achado por conferência automática: em cada circuito, a proteção cruzava o neutro na lateral direita e o neutro
  cruzava a fase em cima, no mesmo lugar. Os três foram reordenados (na lateral, a proteção por dentro e o neutro por
  fora; na boca, fase, proteção e neutro, da esquerda para a direita). Um teste novo mede a distância entre todos os
  cabos e entre cada cabo e os aparelhos, o pente, os trilhos e os barramentos, e falha se algum ocupar o lugar de outro.
- Emendas dos cabos limpas: o contorno fica atrás e a cor na frente, com as pontas redondas.
- As bases dos dois barramentos se sobrepunham no meio; foram separadas. Cada base mostra os dois parafusos que a
  prendem no piso da caixa.
- O quadro fica onde o dedo o deixa; antes, voltava sozinho ao soltar. Fechar o quadro o devolve ao lugar.
- Saiu o balanço sem fim da cena, que não servia a nada e gastava bateria.

## 5.9.5 · 2026-12-01

Pedidos do Bruno, pela foto do quadro de referência.

- Saíram os círculos nas curvas dos cabos. Onde o cabo avança ou recua, ele agora faz um trecho reto inclinado, que
  emenda nos vizinhos sem marca.
- Barramentos parafusados no corpo do quadro: a barra deita no piso da caixa, sobre uma base isolante baixa, com um
  parafuso em cada ponta. Saíram os pés.
- Todos os cabos entram nos barramentos por cima, como na referência. O aterramento e o neutro do ramal saem da boca do
  piso atrás do BEP, sobem e entram por cima.

## 5.9.4 · 2026-12-01

Pedido do Bruno: corrigir o app depois das versões 5.9.1 a 5.9.3 e deixar cada elemento como um objeto, sem um ocupar o
lugar do outro.

- O quadro voltou a ficar leve. A fiação da 5.9.3 era uma malha de 3.133 faces (6.676 elementos na tela, 1,4 MB de
  desenho); agora cada cabo é um objeto com poucos trechos (647 elementos, 82 kB). Na medição do Claude, 60 quadros de
  animação caíram de 14,4 s para 2,0 s.
- Nenhum cabo ocupa o lugar de outro. Cada circuito tem a sua camada de profundidade no chicote; cabos da mesma
  hierarquia correm na mesma altura, um atrás do outro, com folga; onde dois se cruzam, um passa à frente.
- Os terminais das proteções no BEP mudaram de lugar, para os cabos que recuam não atravessarem a fase do ramal.
- Saíram as abraçadeiras, que eram desenhadas por cima dos cabos.

## 5.9.3 · 2026-12-01

- Condutores com curvas contínuas em três dimensões, disjuntores separados e barramentos apoiados sobre bases de fixação.
- Aviso da tampa realinhado. Fechar e abrir o quadro preserva a posição das alavancas.

## 5.9.2 · 2026-12-01

- Refinados os materiais, relevos e sombras da caixa, da tampa, dos aparelhos e da fiação do quadro inicial.
- O nome acessível do botão da tampa acompanha o texto visível.

## 5.9.1 · 2026-12-01

- Novo acabamento visual no quadro do Início, com mais contraste na moldura, mais margem em telas largas e indicadores nos atalhos.

## 5.9.0 · 2026-12-01

Pedidos do Bruno, depois do review do menu e de olhar o quadro de perto.

- Fiação em três dimensões: cada cabo tem caminho próprio em x, y e z, com avanços e recuos, em vez de ficar chapado num
  plano. Os trechos em profundidade têm o mesmo contorno e o mesmo brilho do cabo, com uma junta em cada ponta: os
  condutores ficam contínuos de qualquer ângulo.
- Barramentos na frente da caixa, de pé no piso, e não mais no fundo. Os cabos avançam para entrar neles por cima.
- Mesma hierarquia, mesma altura: em cima, a fase ao geral, a volta ao diferencial, a derivação do DPS e o neutro ao
  diferencial; no vão entre as fileiras, as saídas do geral, do diferencial e do DPS.
- Arrastar o quadro só mexe para os lados; o balanço da cena também. Saiu a inclinação vertical.
- Menu: saíram os números das linhas; as três linhas ficaram com o mesmo fundo; os textos de apoio ficaram maiores e
  mais escuros, e "A sua hora e os seus serviços" virou "Hora e serviços"; o botão diz "Fechar quadro" e "Abrir quadro"
  (em tela estreita, "Fechar" e "Abrir"); no tema escuro, o interior do quadro escurece junto com a porta.

## 5.8.2 · 2026-12-01

- Pedido do Bruno: saiu o disjuntor que acendia a cada 10 s, e com ele o número que acendia na linha do menu. Na
  entrada, os aparelhos continuam armando em fila.

## 5.8.1 · 2026-12-01

Cinco acertos do Bruno, depois de abrir a 5.8.0 no iPhone e arrastar o quadro.

- Etiqueta da porta: saíram a frase "Apenas pessoas qualificadas podem abrir o quadro energizado" e a linha com a marca
  do app. Com o nome nos seus dados, a linha "Eletricista responsável" continua.
- Os cabos entram nas bocas: a boca do piso cobre os três cabos do ramal; em cima, os três condutores de cada circuito
  sobem juntos para a boca dele, e a ponta escurece ao entrar.
- Os terminais encostam: nos aparelhos, a luva do ilhós entra no borne; nos barramentos, os três cabos que vêm da frente
  (os dois neutros do diferencial e a descarga do DPS) recuam até o plano do barramento, em vez de parar no ar.
- Saiu a corrente que corria pelos cabos. O disjuntor e o número da linha do menu continuam acendendo.
- Cabos da mesma hierarquia numa linha só, sem escada: as fases que saem dos disjuntores, as proteções e os neutros dos
  circuitos.

## 5.8.0 · 2026-12-01

Pedidos do Bruno, com a foto de um quadro de verdade como referência: o quadro do Início foi reorganizado.

- Em cima, o disjuntor geral, o interruptor diferencial e o DPS, nessa ordem; embaixo, os quatro disjuntores dos
  circuitos, com o pente nos bornes de cima. A alimentação continua entrando por baixo e os circuitos saindo por cima.
- Nenhum cabo passa por trás dos aparelhos: todos vão pelas laterais. As fases sobem pela esquerda; os neutros e os
  condutores de proteção, pela direita, em dois chicotes lado a lado. Os cabos do ramal ficam no plano da frente.
- Os dois barramentos ficam embaixo, presos no fundo da caixa: o BEP à esquerda e o de neutro à direita. Os cabos chegam
  neles por cima; só o neutro e o aterramento do ramal entram no BEP por baixo.
- Geral e diferencial com a entrada no borne de cima. A saída do diferencial para o pente é preta.
- Do terminal ilhós só aparece a luva. Cabos com volume (contorno e brilho) e aparelhos com relevo nos bornes.

## 5.7.0 · 2026-12-01

Pedido do Bruno, com fotos de quadros de verdade como referência: a fiação foi refeita.

- Terminal ilhós no lugar do olhal: a ponta de cada cabo leva a luva da cor da bitola (2,5 mm² azul, 4 mm² cinza,
  10 mm² vermelha) e o tubo de metal entra no furo do barramento ou no borne do aparelho. Barramentos parafusáveis, com
  um parafuso por terminal.
- Chicote arrumado: os cabos correm retos e juntos, com cantos iguais e abraçadeiras, pelas laterais da caixa.
- A alimentação entra por baixo e os circuitos saem por cima. Os disjuntores dos circuitos subiram para a fileira de
  cima, com o pente nos bornes de baixo; geral, diferencial e DPS desceram. O barramento de neutro fica em cima, junto
  às saídas; o BEP, embaixo, junto à entrada.
- Cabos a 80% da medida real (decisão do Bruno), em cores mais fortes, com contorno escuro e sem sombra.

## 5.6.5 · 2026-12-01

Pedido do Bruno: bitolas normalizadas e terminal olhal nos barramentos.

- Bitolas na escala dos aparelhos, pelo diâmetro externo do cabo flexível de 750 V (catálogo SIL Flexsil): 10 mm²
  (5,9 mm) no ramal principal e nas ligações internas que levam a corrente toda (geral, diferencial, pente, neutro e
  aterramento); 2,5 mm² (3,4 mm) nos quatro circuitos; 4 mm² (4,0 mm) no DPS.
- Terminal olhal em todo condutor que chega a um barramento: o anel fica preso pelo parafuso do terminal, e o corpo
  prensado cobre a ponta do cabo. O cabo não parece mais entrar na barra.

## 5.6.4 · 2026-12-01

Pedido do Bruno: disjuntor geral, neutro equipotencializado e barramentos como os de um quadro de verdade.

- Disjuntor geral de 1 polo antes do interruptor diferencial: a fase da alimentação entra nele e segue, por uma volta
  pela lateral, para o diferencial. A fileira de cima ficou com o geral, o diferencial (2 módulos) e um DPS.
- O neutro da alimentação vai primeiro ao barramento de proteção (o BEP) e só dali sobe para o diferencial. Com o neutro
  equipotencializado no BEP, fica um DPS só, entre a fase e o BEP.
- Barramentos refeitos pelo modelo de um quadro de verdade (Steck, 8 terminais, 89 × 21 × 13 mm): barra de latão com um
  parafuso por terminal, em suportes azuis (neutro) e verdes (proteção). Cada condutor sai do seu terminal.
- O condutor de aterramento desce do BEP para o eletrodo pela esquerda.

## 5.6.3 · 2026-12-01

Pedido do Bruno: aparelhos mais realistas, pelos desenhos dos fabricantes, e a instalação revista em TN-S.

- Os aparelhos seguem as medidas dos fabricantes, na mesma escala: minidisjuntor de 1 polo (17,5 × 85 × 69 mm, nariz de
  45 mm), interruptor diferencial de 2 polos (35 × 85 × 69 mm, com botão de teste) e DPS monopolar vermelho
  (17,5 × 90 × 74 mm, com a faixa branca e o visor de estado). A caixa ficou mais funda, para o aparelho caber.
- A ligação foi revista em esquema TN-S: a alimentação entra direto no interruptor diferencial, e os DPS saem em
  derivação curta, antes dele; neutro e proteção não se juntam no quadro.
- O barramento verde é o BEP: recebe a proteção da alimentação, os DPS, a proteção de cada circuito e o condutor de
  aterramento, que desce para o eletrodo por uma boca própria.

## 5.6.2 · 2026-12-01

- O botão de fechar o quadro fica no canto de baixo da tela em qualquer tamanho (em tela larga ele saía da tela) e ficou
  menor, só "Fechar" e "Abrir", para não cobrir o menu em celular estreito.

## 5.6.1 · 2026-12-01

Acertos do Bruno, depois de abrir o Início novo no iPhone.

- O quadro fecha e abre: o botão "Fechar o quadro" fica embaixo da tela; fechado, tocar na porta também abre.
- Os fios ocupam a profundidade da caixa: entram e saem pelas bocas dos eletrodutos, em vez de ficarem no fundo.
- Os eletrodutos não aparecem mais: seguem por dentro da parede.
- Os aparelhos e os barramentos ficaram sem rótulo.
- A tampa interna ficou só com o menu: saíram o nome "Quadro de distribuição", a marca e o cabeçalho.
- O Início não rola nem estica com o dedo. Só rola em tela baixa demais para o menu caber (celular deitado).

## 5.6.0 · 2026-12-01

O Início novo, escolhido pelo Bruno no concurso da tela inicial (30/11/2026): um quadro de distribuição.

- O Início agora é um quadro de distribuição: a porta abre, e a identificação dos circuitos é o menu.
- Novo, Documentos, Preços e Mais ficam na porta do quadro. O Início não tem mais a barra de baixo.
- O que há para receber e os documentos em andamento passaram para Documentos.
- As animações do quadro se desligam em Ajustes, em Animações e apresentação.

Também:

- **O app abre com o quadro fechado**, com a etiqueta de perigo na porta ("Perigo, risco de choque elétrico" e o nome do
  eletricista responsável, tirado dos seus dados). A porta abre sozinha, os aparelhos armam em fila e a câmera chega
  perto do menu. A entrada leva 2,6 s e toca só quando o app abre; o menu responde desde o primeiro instante, com a porta
  ainda fechada, e o primeiro toque pula a entrada.
- **As etiquetas seguem o modelo de etiquetas de quadro do Bruno:** a de perigo na tampa (faixa zebrada, triângulo com o
  raio e o eletricista responsável), a identificação dos circuitos por dentro da tampa (a tabela "Quadro de
  distribuição", que é o menu) e a etiqueta de cada aparelho da fileira, com o nome e a corrente.
- **O quadro é montado como um de verdade:** DDR geral, dois DPS e quatro disjuntores, em duas fileiras de quatro
  módulos. De cada circuito saem a fase do disjuntor, um neutro do barramento azul e um condutor de proteção do
  barramento verde, no mesmo eletroduto. A cada 10 s a corrente sai por um circuito, e o número dele acende no aparelho e
  na linha do menu.
- **Novo** mostra Orçamento e Relatório dentro da própria linha; a tecla Esc recolhe. Nas outras telas, o + da barra
  continua abrindo a janela de escolha.
- **Documentos** ganhou o resumo que abria o Início (para receber, esperando resposta, aprovados e recebido no mês) e
  mostra a lista em dois grupos: em andamento e, depois, recebidos e recusados.
- **Tema escuro:** o quadro fica à meia-luz, e a folha do menu segue as cores do tema.
- **Movimento reduzido** no aparelho, ou a chave "Animar o quadro" desligada: o quadro aparece aberto e parado.
- **Guia e apresentação** começam pelo Novo do quadro; o passo "Acompanhe no Início" virou "Acompanhe em Documentos".
- A guia "Raio e apresentação" dos Ajustes passou a se chamar **Animações e apresentação**.
- Regra comum mudada com o "sim" do Bruno (Anexo IX, Arts. 59, 60 e 64): a tela inicial pode ser um menu de entrada,
  sem a barra de baixo, sem o trilho e sem o título grande.

## 5.5.2 · 2026-11-25

- Textos revistos: o app mostra o que dá para fazer, sem dar ordens.

Também: pedido do Bruno, as descrições mostram possibilidades e não criam obrigação. Mudaram 25 textos: as frases do
painel do documento, as telas vazias, as dicas de Somar serviço e de Preços, quatro títulos do guia, o exemplo do nome
do serviço e da empresa, e o resumo do app. Ficaram as mensagens do que falta para continuar (respondem ao que a pessoa
tentou) e a do prazo, que diz o motivo: a lei pede as datas.

## 5.5.1 · 2026-11-25

- A proposta da primeira tela tem um QR code de verdade, desenhado nítido.
- "O cliente recebe a proposta em PDF, aprova e pode pagar por Pix."

## 5.5.0 · 2026-11-25

Primeiro uso refeito, a partir do teste do Bruno no celular.

- Primeiro uso novo: a proposta que o cliente recebe, os seus dados, a sua hora e o convite para fazer o guia.
- O telefone toma forma enquanto você digita: (61) 98136-7100.
- O botão de continuar fica sempre à vista, também nos seus dados.

Também:

- **Uma sequência só, de quatro telas, com os mesmos pontinhos.** Saíram as quatro telas de apresentação (o app em
  quatro telas, somar com um toque, o botão do pé, orçamento e relatório), que não diziam o que o app entrega. Ficou uma
  tela com a proposta em PDF que o cliente recebe, com o total e o Pix, e o aviso "PDF enviado ao cliente".
- **Pular passa só a tela** em que se está; "Continuar" confere os dados e a hora, como antes.
- **A última tela convida para o guia:** "Fazer o guia" começa o guia; "Agora não" fecha. O exemplo segue em Mais.
- **Rever a apresentação** (Ajustes) mostra a primeira tela e o convite ao guia.
- **O título da tela não ganha mais a moldura de foco** que o Safari desenhava ao abrir o app; o foco continua indo ao
  título, para o leitor de tela.

## 5.4.0 · 2026-11-24

O Mais com atalhos do trabalho (opção B do Bruno, item 14 das simulações).

- O Mais ganhou atalhos para o seu trabalho: hora e cobrança, chave Pix, padrões do orçamento e seus dados.
- Cada atalho mostra o que falta, e a volta leva de novo ao Mais.

Também:

- **Seu trabalho:** Hora e cobrança (à direita, o valor da hora ou "Sem valor"), Chave Pix ("Falta" se vazia),
  Padrões do orçamento e Seus dados e logotipo ("Falta" sem o nome ou o WhatsApp, decisão do Claude). Cada linha abre a
  guia certa dos Ajustes: Cobrança, Pix, Documento novo e Conta e perfil.
- **Ajuda:** Ver o guia e Abrir um exemplo. Por último, Ajustes (Código, Art. 60, II).
- **A volta:** numa guia aberta pelo Mais, o botão de voltar diz "Mais" e leva ao Mais; o voltar do aparelho também.
- As linhas têm a forma das do Kit, com o valor à direita, que o Kit não tem (proposta para o Integrador).

## 5.3.1 · 2026-11-24

Acertos depois das simulações de uso da 5.3.0, aprovados pelo Bruno.

- O tempo agora se escolhe em rodas, horas e minutos, igual em todas as telas.
- O aviso não cobre mais botões nem campos, e some quando você troca de tela.
- Novo serviço mostra 8 objetos e "Ver todos"; a fila de categorias mostra que rola.
- No tablet, o menu fica do lado, como no computador.
- A seta de um documento volta a Documentos, se você veio de lá, ou ao Início.

Também:

- **Duração em rodas.** No Novo serviço, em Preços, no diagnóstico de Somar serviço, na janela do diagnóstico e em
  "Quanto tempo levou": horas de 0 a 12 e minutos de 5 em 5, com o desenho e o comportamento do relógio do Kit (tocar
  na hora, depois no minuto). Mostra "20 min", "1h30". Começa no tempo daquele serviço (no "Quanto tempo levou", no
  último tempo anotado) ou em 30 min. Saíram as duas listas de botões de tempo, que eram diferentes entre si e não
  tinham 20 min. Com o tempo já em 30 min, criar e somar um serviço novo de dentro de Somar serviço cai de 4 para 3
  toques. O diagnóstico entra com um "+" (no último tempo usado, ou 30 min) e o tempo muda nas rodas, ao lado.
- **Aviso.** Com uma janela ou a abertura na tela, o aviso procura um lugar que não cubra botão nem campo: o de antes,
  logo acima da janela ou o alto da tela (casos: Seus dados e a hora na abertura, cliente faltando, Enviar com "Tempo
  anotado"). Troca de tela, na navegação e na abertura, tira o aviso da tela anterior.
- **Novo serviço.** 8 objetos à vista e "Ver todos (N)"; o objeto escolhido aparece mesmo se for dos outros. As filas
  que rolam para o lado (categorias, cômodos, filtros) terminam em degradê do lado em que há mais.
- **Depois de "Salvar e somar"**, Somar serviço volta com a busca limpa e sem abrir o teclado (Código, Arts. 16, IX,
  e 68, § 5º).
- **Seta do documento:** volta a Documentos se a pessoa veio de lá; de qualquer outro lugar (Mais, Preços, documento
  novo), vai ao Início.
- **Início:** saiu o raio de enfeite do cartão "Para receber", que parecia um botão.
- **Tablet:** de 768 a 1023 px, o trilho lateral e o documento na largura da tela, como no computador.
- **Carrossel de cômodos:** setas nos lados, só com mouse; no toque, continua "deslize".
- **Textos:** "Foi no tempo da tabela" virou "Igual à tabela". Os rótulos do Início, do documento e da lista de
  documentos ("Para receber", "Total", "Orçamento") saem sem caixa alta, como no Conta Fácil.

Kit passado por cima (Art. 30-A, propostas para o Integrador no README): a posição do aviso e o trilho a partir de
768 px.

## 5.3.0 · 2026-11-23

Os preços passam a ser só do eletricista.

- Os preços agora são só seus: o app não traz nenhum preço nem tempo de fábrica.
- Novo serviço em poucos toques: escolha o objeto e a ação, e dê o preço em reais ou pelo tempo.
- O serviço que você cria no orçamento fica salvo nos seus Preços, para a próxima vez.
- Na primeira vez, o app pede os seus dados e a sua hora. Dá para pular e informar no primeiro orçamento.

Também:

- **Banco de fábrica.** O app traz só categorias (8), ações (10), objetos (90 de serviço e 30 materiais) e unidades.
  O serviço nasce de objeto + ação ("Troca de disjuntor geral"), com o nome editável, a unidade e o preço. O objeto traz
  a ação mais comum já marcada (disjuntor geral: Troca; fiação: Passagem); tocar de novo na ação a tira. Pelo tempo, o
  item segue a hora (como na 5.0); em reais, o preço é fixo. Material só em reais.
- **Somar serviço.** Primeiro os seus serviços, agrupados por categoria (os mais usados no alto), com o filtro pela
  ação e a busca. A busca também sugere do banco o que você ainda não tem ("Criar a partir do banco"). "Novo serviço"
  fica no fim da lista. Saíram os blocos de categoria: com a lista só sua, eles eram um toque a mais.
  Contagem de toques (teste automático): criar e somar um serviço novo, de dentro de Somar serviço, são 4 toques
  (Novo serviço, objeto, tempo, Salvar e somar) quando a categoria já é a marcada, e 5 quando não é; somar um já salvo é 1 toque
  (3 contando abrir e fechar a janela).
- **Materiais sem preço.** Os materiais do banco são contados como antes, sem preço. Em "Pôr no orçamento", o app
  pede o preço do que ainda não tem, e o guarda nos seus Preços. Material novo pela busca: o preço é opcional.
- **Deslocamento e diária.** Nenhum valor vem de fábrica: a primeira ida pede o valor por ida (ou por km) e a primeira
  diária pede o valor da diária; os dois ficam em Ajustes, Cobrança, que ganhou o campo "Diária". A diária deixou de
  ser um item de Preços e virou a linha "Diária", com − e +, ao lado do diagnóstico e do deslocamento.
- **Primeiro uso (Código 0.13.0, Arts. 64-D e 75).** Depois das quatro telas de apresentação vêm duas de cadastro: os
  seus dados na proposta (nome e WhatsApp, e, se quiser, empresa, cidade, CPF ou CNPJ, registro e e-mail) e a sua hora
  (digitar ou "Descobrir minha hora"). "Pular" na tela dos dados passa para a da hora; na da hora, "Pular por agora"
  fecha. O que foi escrito fica. Quem pulou recebe os dois pedidos no primeiro orçamento, antes de somar o primeiro
  serviço, e de novo ao enviar, se o nome ou o WhatsApp faltarem. O cliente continua pedido ao criar o documento, sem
  Pular, porque a lei exige o cliente identificado; deixou de ser exceção ao Código (Art. 64-D, § 2º).
- **Preços.** A tabela começa vazia e mostra só as categorias com itens (e as que você criou, para poder editar ou
  excluir). Uma linha só de adicionar: "Novo serviço ou material". A janela do item é a mesma de Novo serviço.
- **Orçamento de exemplo** sai pela sua hora (ou a hora de exemplo), sem usar os seus Preços.
- **Guia:** os passos "Crie o seu primeiro serviço", "Da próxima vez, é um toque" e "Ou busque pelo nome" mostram o
  Novo serviço e as sugestões do banco.

**Dados (da 5.2.1 para a 5.3.0).** Documentos, ajustes (nome, Pix, deslocamento, mínimo, condições, padrões) e a
hora ficam como estão. Ficam nos Preços os itens que a pessoa criou e os de fábrica que ela mudou (nome, unidade,
categoria, tempo ou preço) ou em que anotou o tempo real. Os itens de fábrica que ela nunca mexeu saem dos Preços e
voltam ao banco (a busca os sugere de novo). A "Diária técnica" vira o valor da diária em Ajustes, se o preço era
dela; a categoria "Diária", vazia e com o nome de fábrica, sai. Os documentos já feitos não mudam: cada linha guarda o
preço do dia. Quem começa do zero recebe só as categorias do banco.
- Novo serviço escolhido pela busca ou pelo banco abre direto no preço: categoria, objeto e ação numa linha, com Mudar.
- Seus dados na abertura: "Também saem na proposta e no recibo" no lugar de "Se quiser, já deixe pronto".

## 5.2.1 · 2026-11-22

Refino da cara nova.

- Preços virou uma tabela: busque, filtre pela categoria e veja todos os preços de uma vez.
- Ícones novos e mais claros em todo o app.
- Uma ação só em cada lugar: o + da barra de baixo cria o documento.

Também: na tabela, cada linha traz o nome, o tempo típico (ou "fixo", escrito, quando o preço não segue a hora), o preço
e a seta para editar; cada categoria termina com a linha de adicionar e tem o lápis para editar a categoria; o material
fica na sua seção, no fim. Saíram o botão flutuante "Novo documento" do Início (repetia o + da barra e cobria o cartão em
andamento) e o "Somar serviço" do cartão quando o pé já diz "Somar serviço". Os ícones do app passam a ser todos da
Lucide (licença ISC), copiados para o repositório em `icones/lucide`, sem CDN; as categorias, em Somar serviço, também.
O ícone do app não mudou. Os dados não mudam.

## 5.2.0 · 2026-11-22

Cara nova, em todas as telas, no claro e no escuro.

- Cara nova: fundo neutro e o amarelo só no que importa, no claro e no escuro.
- No documento, o total fica sempre no alto, com a divisão entre mão de obra, deslocamento e material.
- Cada cômodo é um cartão: deslize para o lado ou toque em Ver em lista.

Também: o painel do documento traz o cliente, o total, a barra da divisão e as condições numa linha só (um toque abre
todas, inclusive o nome do serviço); a trilha das etapas só aparece depois de enviar; o pé tem uma ação só, grande, e os
três pontinhos. Duas animações do ofício: ao enviar, um disjuntor arma ao lado do total (900 ms); ao somar, uma faísca
corre pelo cartão do cômodo até o subtotal (480 ms). Com movimento reduzido, as duas viram troca direta. Sem cômodos, o
documento mostra um cartão só, com "Separar por cômodo". Os cartões levam o código do circuito (C1, C2…, G de Geral).
Os pictogramas das categorias passam a ser só de linha; as janelas têm a cor da tela; a barra de cima e a de baixo
ficam neutras, e o item atual da navegação ganha uma pílula amarela com contorno. Os dados não mudam.

## 5.1.1 · 2026-11-22

O documento fica conforme o Código de Defesa do Consumidor.

- Garantia conforme a lei: os 90 dias do Código de Defesa do Consumidor saem sempre no documento; você escolhe só a garantia a mais.
- O orçamento traz o início e o término previstos do serviço, como pede a lei.
- O documento começa pelo cliente: nome, telefone e endereço do serviço.

Também: a validade de fábrica passa a 10 dias (CDC, art. 40, § 1º); o PDF e a mensagem discriminam mão de obra e
material ("não incluído" quando não há) e dizem que o orçamento aprovado obriga as duas partes (art. 40, § 2º); a
exclusão de mau uso e de alteração por terceiros passa a citar a lei (art. 14, § 3º, II) em vez de reduzir a garantia;
garantia antiga menor que 90 dias sobe para a da lei, e a maior vira o menor adicional que a cobre; o orçamento só é
enviado com o início e o prazo; textos de campo vazio dizem o que vai nele, sem "opcional" nem "se quiser". O cliente
obrigatório na criação segue o Código do Projeto Fácil, Art. 64-D, § 2º (desde o Código 0.13.0).

## 5.1.0 · 2026-11-21

Na visita técnica, o orçamento se faz cômodo por cômodo, e o material sai numa lista de compras.

- Levantamento por cômodo: na visita, some o que há para fazer, cômodo por cômodo.
- Conte o material no cômodo e saia com a lista de compras.
- Lista de materiais com o que você leva e o que o cliente compra.
- Ação e objeto no cadastro: o nome se monta sozinho e o filtro acha rápido.
- O cliente vê o orçamento separado por cômodo.

Também: toque no nome do cômodo, no orçamento, para renomear ou apagar (com Desfazer); a linha e o material contado
mudam de cômodo pela janela deles; "Repetir o cômodo" copia serviços e materiais para um cômodo vazio; o cômodo repetido ganha número (Quarto 1,
Quarto 2); complemento curto na linha do material ("20 A, curva C"), em linha separada; material que não está na lista
entra pela busca, com preço opcional; "Pôr no orçamento" soma só a parte "Eu levo"; a lista do cliente sai pelo
WhatsApp, sem preços; o PDF e a mensagem saem agrupados por cômodo, com o subtotal de cada um, e o material num grupo
próprio. Em Somar serviço, o bloco Materiais saiu da grade de serviços: o material é contado na aba Materiais. No
catálogo de fábrica, "tomada ou interruptor" virou dois itens na instalação e na troca, os materiais perderam o "com
placa" no nome e entraram 10 materiais novos. Da 5.0 para a 5.1, documentos, ajustes e a hora não mudam; no catálogo, só
muda o que ainda estava como saiu de fábrica.

## 5.0.0 · 2026-11-21

A hora de quem usa vira a base dos preços. O app passa a ajudar a saber quanto cobrar, e não só a apresentar o orçamento.

- A sua hora é a base dos preços: diga quanto vale, ou descubra pela conta do mês.
- Cada serviço guarda o tempo típico. Mudou a hora, os preços acompanham.
- Diagnóstico por tempo, deslocamento por ida e valor mínimo por ida entram no documento.
- Condição do serviço num toque: normal, difícil ou muito difícil.
- Desconto em porcentagem, com nome: o cliente vê o valor cheio e o desconto.
- Anote o tempo real depois do serviço e a tabela passa a ter os seus tempos.

Também: o cliente não vê horas no PDF nem na mensagem (o tempo só aparece no diagnóstico); guia Cobrança em Ajustes;
dois passos novos no guia (a hora e o diagnóstico por tempo); saíram do catálogo "Visita técnica", "Hora técnica" e
"Localização de curto-circuito", e a troca de disjuntor virou dois itens (de circuito e geral). Da 4 para a 5, os itens
de fábrica da tabela passam a seguir o tempo típico e os itens criados pela pessoa viram preço fixo; documentos e
ajustes continuam.

## 4.0.0 · 2026-11-20

O Elétrica Fácil recomeçou enxuto, por decisão do Bruno: o app faz uma coisa só, o orçamento de serviços de elétrica, e fecha a cobrança. Telas, ícones, dados, contas, documentos, apresentação, guia e testes são novos. O raio é o mesmo; mudou a hora em que ele cai.

- Elétrica Fácil recomeçou enxuto: o app agora faz uma coisa, o orçamento de serviços de elétrica, do pedido ao recibo.
- Dois documentos: o orçamento, antes do serviço, e o relatório, para cobrar o que já foi feito.
- O botão do pé é sempre o próximo passo: Enviar, Aprovou, Receber e Enviar recibo.
- Preços em blocos por categoria, com ícones. Toque no bloco e mude o preço na hora.
- Visual novo, com o amarelo na frente, e ícones desenhados para o app.
- O raio agora cai sozinho, de vez em quando. Dá para desligar em Ajustes.
- Saíram as conquistas, a Obra, o estoque e as ferramentas. Os dados da versão anterior continuam guardados no aparelho, mas não aparecem aqui.

Mais detalhes:

- **Orçamento e relatório:** o orçamento segue Rascunho, Enviado, Aprovado e Recebido; o relatório, Rascunho, Enviado e Recebido, sem entrada e com o dia em que o serviço foi feito. Os dois saem da mesma tela e do mesmo PDF.
- **Somar serviço:** a lista de preços abre numa janela, em blocos por categoria; cada toque no + soma um e o − tira um. Tem busca, os mais usados no alto e a linha avulsa para o que não está na lista.
- **Receber:** QR code do Pix com o valor (a entrada primeiro; depois, o que falta) e o registro do pagamento, que pode entrar em partes. Valor maior que o que falta é recusado. Cada pagamento tem o seu recibo, em PDF ou em mensagem.
- **Início:** um painel com o que há para receber, o que espera resposta, o que está aprovado para fazer e o recebido no mês; abaixo, os documentos em andamento, cada um com o próximo passo.
- **Documentos:** a lista de tudo, com busca e filtro por tipo.
- **Preços:** grade de blocos grandes, um por categoria, com pictograma. Dentro do bloco, os preços; dá para criar, renomear e excluir categorias e escolher o ícone entre 18. Catálogo de fábrica com 9 categorias e 65 itens de predial de baixa tensão.
- **Visual:** amarelo `#FFD21F` e azul-noite `#0B1128`; títulos e números grandes em Red Hat Display. Dois jogos de ícones desenhados para o app: 36 de linha e 18 pictogramas em dois tons. O Pix continua sendo um QR code.
- **Raio:** o desenho é o da versão 3. Agora ele cai sozinho: o primeiro entre 20 e 70 segundos depois de abrir o app, os seguintes a cada 1,5 a 4 minutos, ao acaso. Não cai com alguém digitando, com janela aberta, no guia nem na apresentação; respeita o movimento reduzido; desliga em Ajustes, Raio e apresentação.
- **Apresentação e guia:** quatro telas novas, com um bloco de verdade para tocar; guia único de 12 passos, do + ao recibo.
- **Dados (Regras do app, Art. 6º):** o formato é novo, mas nada da versão 3 é apagado: orçamentos, preços, estoque e ajustes antigos continuam no aparelho, nas chaves antigas, e só não aparecem aqui. Vêm de lá os dados que saem nos documentos (nome, empresa, telefone, e-mail, CPF ou CNPJ, registro, cidade, Pix e logotipo) e a ligação da sincronização, que passa a usar um arquivo novo no gist (`eletrica-facil-4.json`). A cópia de segurança da versão 3 não abre na 4.
- **Saíram, com a aprovação do Bruno (Regras do app, Art. 8º):** conquistas e lâmpadas em 3D, Obra (levar, comprar, estoque e ferramentas), deslocamento, adicionais, impostos, cartão com taxa da maquininha, ambientes, composição de material, relatório técnico em blocos e a folha como tela.
- **Passado por cima do Kit (Art. 30-A):** título da tela na fonte de caráter, aviso rápido acima da doca nas telas internas, a fresta abaixo da janela do guia nas telas internas, o rótulo "Documentos" em celular de 320 px e as cores da linha fina por lugar. Propostas para o Integrador registradas no README.
- **Testes:** 12 testes do app (fluxo do orçamento e do relatório, contas, PDF, recibo, Pix, sincronização entre dois aparelhos, o começo sem apagar a versão 3, raio, apresentação e guia), a varredura de acessibilidade em 42 telas e janelas, no claro e no escuro, e os 59 testes do Kit.

## 3.0.0 · 2026-11-18

O Elétrica Fácil foi refeito do zero, a partir do desenho aprovado pelo Bruno: telas, fluxo, navegação, apresentação, guia, raio e testes são novos. As contas e os documentos (PDF, Pix, recibo e mensagens) continuam os mesmos.

- Elétrica Fácil refeito: o orçamento agora é montado na própria folha que o cliente recebe. O que é tracejado é só seu e não sai no documento.
- O botão amarelo do pé é sempre o próximo passo: Enviar, Aprovou, Concluir, Receber e Recibo.
- Orçamentos abre o app, num quadro por etapa: rascunhos, esperando resposta, para executar e para receber.
- Navegação nova: Orçamentos, Tabela, o botão de novo orçamento no centro, Obra e Mais. A antiga Gestão virou Obra: Levar, Comprar, Estoque e Ferramentas.
- Mudou um preço numa linha do orçamento? Dá para guardar na tabela ali mesmo.
- Apresentação nova, sem pedir o seu nome: ele fica em Ajustes, Conta e perfil.
- O raio de surpresa ficou mais parecido com um raio de verdade. A tempestade saiu.
- Esta versão começa limpa: os orçamentos, preços e ajustes guardados pelas versões anteriores neste aparelho foram apagados.

Mais detalhes:

- **A folha é a tela:** cabeçalho, cliente, serviço, itens, totais, condições, Pix, observações e assinaturas aparecem como no documento. Tocar numa linha abre a quantidade e o preço ali mesmo; tocar numa condição abre a sua janela (Pagamento, Prazo e datas, Garantia e validade, Observações, Acertar o total).
- **Somar:** a tabela de preços abre numa janela, em seções por categoria; cada toque soma um, e a folha atrás acompanha.
- **Bastidor:** acima da folha, um quadro grafite com as cinco etapas (Rascunho, Enviado, Aprovado, Concluído, Recebido) e o que fazer em cada uma.
- **Concluir** pede a data e dá baixa no estoque na mesma janela. **Receber** mostra o QR code do Pix do que falta e registra o pagamento.
- **Tabela:** seções por categoria, uma aberta de cada vez. O preço que vem com o app aparece em letra fina e o seu, em letra forte; a letra fina agora passa no contraste, e a exceção antiga do cinza claro acabou.
- **Obra:** a lista de levar aparece direto, sem seção para abrir; a lista de compras virou a guia Comprar.
- **Apresentação:** quatro telas escuras. A lâmpada começa apagada e termina acesa; saíram o interruptor e o pedido do nome. A conquista Primeira luz acende quando você diz o seu nome em Ajustes.
- **Começo limpo (Regras do app, Art. 6º):** na primeira abertura, a versão 3 apaga o que as versões 1 e 2 guardaram neste aparelho (fica só o tema). A sincronização usa um arquivo novo (`eletrica-facil-3.json`): o arquivo antigo do gist não é lido nem alterado, e um aparelho ainda na versão antiga não devolve dados velhos.
- **Não mudou:** as contas (`compute`), os documentos em PDF, o código do Pix, o recibo, as mensagens, o catálogo de fábrica, as conquistas e a lâmpada em 3D.
- **Passado por cima do Kit (Art. 30-A):** no celular de 320 px, o rótulo "Orçamentos" da navegação saía cortado; o app diminui a letra só nessa largura (`estilo.css`). Proposta para o Integrador registrada no README.
- **Por dentro:** arquivo novo `folha.js` (a tela do orçamento); `inicio.js`, `guia.js` e `raio.js` reescritos; saíram as migrações de formato antigo. Testes reescritos: `tests/app.test.mjs` (17 testes) e `tests/acessibilidade.test.mjs` (cerca de 45 telas e janelas, nos temas claro e escuro, sem nada excluído da varredura); `tests/novo.test.mjs` saiu.
- **Fica para a próxima versão:** as janelas de aprovação, situação, recibo, material e ferramentas ainda têm o desenho da versão anterior; "Acertar o total" ainda não abre uma seção por vez; o PDF continua em Helvetica; e há estilos antigos sem uso em `estilo.css`.

## 2.0.1 · 2026-11-17

- **Correção:** com a internet lenta, a janela de Novidades ainda podia abrir junto com a apresentação: o Kit confere as novidades 0,7 s depois de começar, antes de o resto do app chegar. Achado na conferência da 2.0.0 no ar. Agora, quem ainda vai ver a apresentação tem as novidades marcadas como vistas antes de o Kit começar, como no Conta Fácil. A correção da 1.1.1 cobria só a espera de 30 segundos.

## 2.0.0 · 2026-11-17

O Elétrica Fácil foi refeito com o Código novo (0.10.0, "cada app com personalidade própria"; publicado já com o 0.11.0): o fluxo e o desenho das telas agora são pensados para o eletricista, não copiados da comanda de bar. Decisões do Bruno: o orçamento nasce na tabela de preços ("Tabela na mão") e a Tabela fica na barra de baixo.

- **Tabela na mão:** Novo orçamento abre direto na sua tabela de preços. Cada toque no + soma um serviço; − tira; tocar no número abre o item para digitar a quantidade ou mudar o preço. O total fica no pé, num visor. Uma tira de categorias (com "Mais usados", quando você já tem histórico) e a busca, que acha mão de obra e material juntos, levam ao item. Fora da tabela, dá para somar um item só daquele orçamento.
- **O nome do cliente só é pedido na proposta (Código, Art. 64-D):** nada de nome antes de começar. Ao tocar em Ver proposta, o app pergunta para quem é: só o nome é obrigatório; WhatsApp, endereço, CPF ou CNPJ e o serviço em uma linha são opcionais. Quem quiser dizer antes toca em "Cliente e serviço", no orçamento. Enquanto não há cliente, o orçamento aparece pelo serviço em todas as listas.
- **Início refeito:** um bloco amarelo com a fita zebrada e o botão Novo orçamento; "Pede a sua atenção", com o que cobrar, executar e receber; e o mês num visor grafite, com números amarelos. O rascunho em andamento continua à mão.
- **Orçamento refeito:** saiu a prancheta. A tela mostra a linha do cliente e os blocos (serviços e material, valores, pagamento e datas, observações); os itens chegam abertos quando você volta da tabela. Somar mão de obra ou material leva à tabela, e não mais a uma janela.
- **Barra de baixo:** Início, Orçamentos, Novo (no centro), Tabela e Mais. Gestão e Conquistas ficam em Mais (no computador, continuam no trilho).
- **Tabela (antes Preços):** a mesma lista do orçamento, aqui para mudar o preço: tira de categorias, linhas com o preço à direita e um medidor de quantos preços já são seus.
- **Gestão:** o alto de Materiais, Ferramentas e Checklist deixou de ter quadrinhos de dados lado a lado (Código, Art. 67): agora é um filtro com as contagens e a linha da lista de compras.
- **Catálogo só de eletricista predial de baixa tensão:** saíram os itens de cabeamento estruturado, rede e segurança eletrônica: ponto de rede, ponto de antena ou TV, câmera, alarme, sensor de alarme e cerca elétrica (serviços); cabo de rede, cabo coaxial, cabo de alarme, conectores RJ45 e F, módulo RJ45, câmera, fonte de câmera e sensor de alarme (materiais); testador de cabo de rede e alicate crimpador RJ45 (ferramentas). Campainha, interfone, fechadura elétrica e motor de portão ficaram, numa categoria própria ("Portão, campainha e interfone").
- **Catálogo ampliado, só com o que é do ofício:** mão de obra de 92 para 111 itens (tomada dupla ou tripla, conjunto de interruptor e tomada, tomada industrial, four-way, troca de lâmpada, luminária tubular, minuteria, relé de impulso, ventilador de parede, circuito exclusivo para chuveiro, chave boia, barramentos, troca de fusíveis por disjuntores, quadro de comando de bomba, alimentação do medidor ao quadro, identificação de circuitos e outros); material de 170 para 207 (barramentos bipolar e tripolar, DPS classe I e II, disjuntor tripolar 40 a 63 A, conectores de torção, porcelana e sindal, terminais de compressão, placa cega, tomada tripla, relé térmico, disjuntor motor, relé de nível e outros); 18 ferramentas novas (lâmpada de teste, alicate terrômetro, chave de grifo, dobrador e tarraxa de eletroduto, brocas escalonadas, faca de eletricista, vestimenta antichama e outras).
- **Preços de fábrica revistos:** a mão de obra foi realinhada com médias publicadas de tabelas de 2026 (por exemplo, instalação de tomada de R$ 45 para R$ 60; montagem de quadro de R$ 450 para R$ 900; padrão de entrada de R$ 900 para R$ 1.500; diária de R$ 600 para R$ 450). Continuam ilustrativos e em cinza. Quem já tinha a tabela guardada recebe os preços novos só nos itens que ainda eram de fábrica; preço que você mudou não é tocado, e item com estoque ou usado em orçamento não sai.
- **Valores:** primeiro a conta (mão de obra, adicionais, material, deslocamento, desconto e imposto, até o total) e, abaixo, o que muda o total.
- **Pagamento, Prazo e datas, Garantia e validade:** viraram três blocos, cada um com o seu resumo.
- **Alterar preço:** a janela abre no valor, maior; descrição, categoria e tipo vêm depois. Preço novo continua na ordem 1. Categoria, 2. Item.
- **Guia:** refeito para o fluxo novo (26 passos): começa pela tabela, mostra a busca, pede o cliente na proposta e ganhou os passos do relatório técnico e do registro de pagamento.
- **Limpeza:** saíram do `estilo.css` os estilos da prancheta, da folha e da janela de escolher itens (109 seletores, 10 kB a menos).
- **Não mudou:** as contas, os documentos em PDF, o Pix, o recibo, o relatório técnico, as conquistas, o raio, a apresentação e os dados guardados (mesmas chaves e formatos: nada se perde).
- **Por dentro:** arquivo novo `montar.js` (tabela na mão e a janela do cliente); a janela de escolher itens (`pickerSheet`) saiu. Testes: 3 refeitos (Início, navegação, acessibilidade) e 1 novo (tabela na mão e cliente na proposta). A varredura de acessibilidade agora passa por todas as telas novas e deixa de fora só o cinza dos preços de fábrica, que é exceção aprovada.
- **Ficou igual na composição:** as janelas de material em estoque e de ferramenta, que já seguem a ordem 1. Categoria, 2. Item.
- **Ainda não testado num celular de verdade:** a tela nova com o teclado do iPhone (busca da tabela e janela do cliente).

## 1.1.1 · 2026-11-15

- **Correção:** quem vinha de uma versão anterior e ainda não tinha visto a apresentação recebia, depois de 30 segundos, a janela de Novidades por cima dela. Agora, quem vê a apresentação não recebe as Novidades naquela abertura (como no Conta Fácil). O defeito já existia na 1.0.0.

## 1.1.0 · 2026-11-15

Mais personalidade: a apresentação, o ícone e as brincadeiras agora são do Elétrica Fácil, e de mais nenhum app.

- **Apresentação nova, com a cara do app:** as quatro telas foram refeitas. Na primeira, um interruptor de parede acende a lâmpada. Na segunda, a planta de uma casa: cada toque num cômodo soma um ponto de tomada, e o total sobe. Na terceira, quatro lâmpadas num fio acendem uma depois da outra: Enviada, Aprovada, Concluído, Recibo. Na última, o seu nome aparece no cartão da proposta enquanto você escreve, e a lâmpada acende. A apresentação começa com um raio.
- **Um raio de surpresa:** de vez em quando, ao trocar de tela, um raio rasga a tela de cima a baixo, com clarão, galhos e um tremor; mais raro, cai uma tempestade, com céu fechado, chuva e três raios. É só enfeite: não recebe toque, não interrompe nada e some em um segundo. Não cai com janela aberta, com alguém digitando, no guia nem nos primeiros segundos, e vem no máximo uma vez a cada cinco minutos. Dá para desligar (e para soltar um raio ou uma tempestade na hora) em Ajustes → Conquistas e apresentação.
- **A lâmpada pisca mais forte:** na ficha de uma lâmpada, toque nela ou no fundo e ela dá um clarão, um por toque. Deslizar o dedo continua girando.
- **O varal balança:** cada lâmpada do varal é um pêndulo. Passe o dedo pelo varal e elas balançam. No celular, o varal acompanha o aparelho: inclinado, as lâmpadas pendem para o lado de baixo; chacoalhado, balançam. No iPhone, o movimento só chega depois do toque em "Balançar com o celular", porque o aparelho pede licença.
- **Ícone novo:** o mesmo raio, agora grafite sobre uma placa amarela com luz e cantos arredondados. A marca no alto da tela e o cartão da proposta usam o mesmo ícone.
- **Guia:** o passo das Conquistas mostra o piscar da lâmpada, e há um passo novo no fim, com o raio (22 passos).
- **Cuidados (Código, Art. 16):** quem pede movimento reduzido no aparelho não vê raio, tempestade, piscar nem varal balançando. Cada raio dá no máximo dois clarões, e os raios da tempestade caem com mais de um segundo entre eles (WCAG 2.3.1: nunca mais de três clarões por segundo).
- **Por dentro:** arquivo novo `raio.js`; 2 testes novos (raio de surpresa; piscar e varal) e o da apresentação refeito.
- **Ainda não testado num celular de verdade:** o varal com o movimento do aparelho. Os sinais da aceleração mudam entre iPhone e Android; se as lâmpadas penderem para o lado errado, é um ajuste de uma linha.

## 1.0.0 · 2026-11-15

Elétrica Fácil refeito, na vez dele de seguir o Conta Fácil (Código, Art. 93, § 2º). A estrutura é a comum da família; a
identidade é a dele: ferramenta de obra. O motor (contas, prazos, impostos, deslocamento, Pix, PDF, relatório, recibo e
sincronização) é o mesmo da 0.5.1, e os dados de quem já usa o app continuam valendo.

- **Início novo, com a prancheta:** "Para quem é o serviço?". Escreva o nome e toque em Começar orçamento; cliente que já tem orçamento traz o telefone e o endereço. O rascunho em andamento aparece logo abaixo, com Continuar e Excluir (com Desfazer).
- **O mês numa lista:** aprovado no mês, aguardando resposta, aprovados a executar, a receber e aprovação em 90 dias, um embaixo do outro (antes, quatro quadrinhos lado a lado).
- **O orçamento é uma folha só, presa na prancheta:** as seções viraram as linhas da folha. "Excluir orçamento" fica logo abaixo dela, em vermelho; saiu do menu ⋯, que ficou com Alterar situação, Gerar recibo e Duplicar.
- **Navegação nova:** Início, Orçamentos, o orçamento novo no centro, Conquistas e Mais. Preços, Gestão, o guia, o orçamento de exemplo e os Ajustes ficam em Mais. No computador, o trilho lateral tem tudo.
- **Conquistas:** 18 lâmpadas num varal, que vai se iluminando. Cada passo bem dado (primeiro orçamento, proposta enviada, serviço concluído, chave Pix, seus preços, checklist…) acende uma lâmpada e conta para o nível, de Aprendiz a Mestre. Nenhuma conquista premia cobrar mais. Dá para desligar em Ajustes → Conquistas e apresentação; com elas desligadas, Preços volta para a barra.
- **Lâmpadas em 3D:** cada lâmpada é um objeto 3D de verdade (WebGL), com vidro transparente, rosca de metal e o filamento na forma do ícone da conquista. Deslize o dedo de lado para girar (ou use as setas do teclado); parada, ela volta a girar sozinha, devagar. Acesa, o vidro continua transparente e o filamento brilha como néon, com um clarão em volta. A lâmpada nova chega apagada, dá uma volta e acende piscando. No varal, cada lâmpada é uma miniatura do mesmo modelo 3D, pendurada num fio com barriga, balançando de leve. Sem WebGL, vale um desenho em canvas comum; quem pede movimento reduzido vê a lâmpada parada, já acesa.
- **Apresentação nova:** quatro telas na primeira abertura, com uma demonstração para tocar. Quem diz como assina os orçamentos já acende a primeira lâmpada. Dá para rever nos Ajustes. Saiu a janela que aparecia a cada abertura.
- **Guia refeito:** um só, com 21 passos na ordem de uso. O app faz cada passo na tela (cliente, itens, quantidade, ambientes, deslocamento, adicionais, pagamento, proposta, resposta do cliente, conclusão, recibo, preços, gestão, conquistas e ajustes), numa demonstração que não grava nada. Só o envio (PDF e WhatsApp) é mostrado sem tocar, porque abriria outro app. Saiu o guia em três níveis.
- **Identidade:** grafite, papel e amarelo de segurança; títulos em Barlow Semi Condensed. Duas cores de botão: amarelo para a ação principal e grafite com letra amarela para começar. Todo botão que exclui é vermelho e cheio.
- **Janelas:** nenhuma abre com a caixa de texto selecionada, e nenhuma tem mais "Pronto" ou "Fechar" sozinho no pé (escolher itens, material e ferramenta fecham no X).
- **Ícone do Pix:** os botões de Pix e a guia Pix dos Ajustes mostram um QR code no lugar do losango.
- **Preços e Gestão:** o botão flutuante de criar deu lugar à linha de adicionar no fim da lista.
- **Ambientes:** as opções de cada ambiente saíram do título (um botão dentro de outro atrapalhava o leitor de tela) e ficam numa linha própria, dentro do ambiente.
- **Acessibilidade:** contraste corrigido no "opcional" dos campos e nas notas do pé da proposta. A varredura automática (WCAG 2.2 AA) agora passa também pela abertura, pela folha com as seções abertas, pela proposta, por Conquistas, Preços e Gestão, nos temas claro e escuro.
- **Por dentro:** o código saiu de um arquivo só para `motor.js`, `orcamento.js`, `telas.js`, `jogo.js`, `inicio.js`, `guia.js` e `casca.js`; o estilo saiu do `index.html` para `estilo.css`. 6 testes novos (Início, navegação, conquistas, lâmpada 3D, abertura e guia) e os 24 antigos adaptados à navegação nova.
- **Regras do app que mudaram (aprovadas pelo Bruno em 15/11/2026):** Art. 10 (seções recolhidas → folha única), Art. 15 (barra de baixo), Art. 16 (guia própria nova: Conquistas e apresentação) e Art. 17 (o app passa a ter abertura).
- **Kit passado por cima (Art. 30-A):** os testes comuns ainda procuram a navegação antiga, e o app usa os seus; o motor 3D do Kit só conhece a tampinha e o presente, e a lâmpada fica em `lampada.js` (veja o README).

## 0.5.1 · 2026-11-15

- **Kit Fácil 0.9.0 (Código 0.9, Proposta 4 do Conta Fácil):** para quem usa este app, muda:
  - **Avaliação e feedback:** as duas opções ("Avaliar o app" e "Relatar um problema") são linhas com ícone, título, apoio e seta. Antes saíam amassadas, com borda de pílula e o apoio em negrito.
  - **Janelas sem "Fechar" sozinho no pé:** Avaliação e feedback, Sobre o aplicativo, Mensagem enviada e Mais fecham pelo X (Código, Art. 68, § 1º).
  - **"O que é enviado e para onde":** a linha abre com a seta do Kit.
- **Por dentro:** o CSS do Kit perdeu 184 regras repetidas (19 kB a menos), sem mudar o desenho, e a verificação passou a acusá-las. O guia único do Kit ganhou o que o Conta Fácil pediu (alvo à vista dentro da janela, janela aberta de um passo para o outro, destaque de área e tela cheia); este app passa a usá-lo na sua vez (Art. 93, § 2º).

## 0.5.0 · 2026-11-15

- **Kit Fácil 0.8.0 (Código 0.8, Proposta 3 do Conta Fácil):** para quem usa este app, muda:
  - **Puxar a janela:** no celular e no tablet, a janela tem uma barrinha no alto; puxe pelo cabeçalho para fechar, ou solte antes e ela volta. Arrastar no meio da janela não move mais a página por trás. O X e o Esc continuam.
  - **Teclado:** com o teclado aberto, o pé da janela se recolhe (nenhum botão sobe para cima dele) e o cursor só aparece com a janela parada.
  - **Excluir em vermelho:** os botões de perigo do Kit (como Restaurar padrões de fábrica e Desconectar) e toda confirmação que exclui, remove ou apaga são cheios e vermelhos, com texto branco. No modo escuro, antes o contraste era perto de 2,5:1; agora é 5,9:1.
  - **Janela que fecha:** com lista de escolha, data ou hora, a janela não dá mais um pulo para cima antes de descer.
  - **Avaliação:** em Relatar um problema, sem descrição o campo fica marcado, sem abrir o teclado sozinho.
- **Ainda não muda (a vez deste app, Art. 93, § 2º):** focos automáticos próprios do app em caixas de texto e botões de excluir próprios do app que não usam o Kit.

## 0.4.0 · 2026-11-15

- **Kit Fácil 0.7.0 (Código 0.7, Art. 93):** o Kit trouxe as peças do Conta Fácil. Para quem usa este app, muda:
  - **um relógio só:** tudo o que o Kit abre ou fecha dura 600 ms, na mesma curva (janelas, fundo escuro, seções, listas de escolha, calendário, relógio, avisos, troca de tela e de guia);
  - **janelas:** um mecanismo só para nascer, acompanhar o teclado, mudar de altura e trocar de janela; a janela que fecha desce pelo pé da tela e o fundo clareia junto; nenhuma janela abre com a caixa de texto selecionada;
  - **presente:** na barra de cima, o ícone de traço, da cor da nuvem e do balão (antes, o presente colorido que girava); a janela do apoio mostra o presente em 3D, que gira com o dedo, nas cores do app, e diz "É opcional: o Elétrica Fácil continua igual para todos, com presente ou sem.";
  - **medidas:** cantos um pouco maiores (botões e campos 14 px, cartões 20 px, janelas 28 px) e barra de baixo mais baixa (54 px).
- **Ainda não muda (Art. 93, § 2º):** a navegação, o guia em níveis, a apresentação e o resto do desenho continuam os de antes até a vez deste app seguir o Conta Fácil (D14). A verificação do padrão avisa disso.

## 0.3.0 · 2026-11-12

- **Presente no lugar do chopp (Kit Fácil 0.6.0, Código 0.5):** o convite de apoio agora é "Gostando do app? Mande um presente para o criador!". O ícone é um presente colorido, em 3D, que dá uma volta quando o app abre e ao ser tocado; quem pede menos movimento no aparelho vê o presente parado. A janela do Pix e *Sobre o aplicativo* mostram o presente maior, com papel de bolinhas e laço.

## 0.2.1 · 2026-11-11

- **Aviso rápido (Kit Fácil 0.5.0, Código 0.4):** o aviso com Desfazer não some enquanto tem o foco ou o ponteiro em cima; ao sair, a contagem recomeça.
- **Guias mais visíveis no tema claro:** o sublinhado da guia escolhida passa a usar o amarelo de texto (contraste de 6,45:1; antes, 1,6:1).
- **Por dentro:** varredura automática de acessibilidade (WCAG 2.2 AA) e tela de 320 px nos testes.

## 0.2.0 · 2026-11-11

- **Janelas mais confortáveis (Kit Fácil 0.4.0, Código 0.3):** com o teclado aberto num campo de janela, no celular e no tablet, a janela fica acima do teclado; quando muda de lugar, desliza em 240 ms em vez de pular; o aviso rápido aparece acima dos botões do pé da janela aberta; a linha de apoio da janela vem abaixo do título.
- **Kit Fácil 0.4.0, peças novas para os próximos desenhos:** linha de adicionar no fim da lista, botão de fato (pago, feito) com Desfazer, item novo que a tela mostra e que pisca, carrossel de cartões, arrastar e soltar, texto só para leitor de tela e escala única de letras nas listas. Seções que abrem descontam o cabeçalho fixo do app.
- **Kit Fácil 0.2.0 e 0.3.0:** o app sai do Kit 0.1.0. No guia, o dedo fica na ponta direita dos campos de texto e o cartão não cobre a parte que a pessoa está conhecendo; o guia em vídeo do Kit fica disponível, mas o app continua com o guia em dois níveis.

## 0.1.0 · 2026-11-08

- **Recomeço da numeração:** o Elétrica Fácil e o Kit Fácil recomeçam em 0.1.0, junto com o Código do Projeto Fácil 0.1 (rascunho). Tudo o que existia na 2.24.3 continua igual.
- **Segurança:** o código do app saiu de dentro do `index.html` para o `app.js`, e a política de segurança de conteúdo (CSP) não aceita mais script escrito dentro da página.
- **Kit Fácil 0.1.0:** teste das regras do Firestore no projeto de verdade (`npm run testar-regras`); verificação do padrão confere a CSP sem script dentro da página; Código e Anexos revisados (`comum/CODIGO.md` e `comum/ANEXOS.md`).
