# App de orçamento (nome provisório: Orçamento Fácil)

Orçamento, relatório de serviço e recibo para profissionais autônomos de qualquer ofício, no celular, no tablet e no
computador. O nome definitivo é escolha do Bruno. O repositório ainda leva o nome do Elétrica Fácil, que saiu na 6.0.0
(última versão: 5.18.1, commit `36d3c7e`).

A versão está no `package.json` · endereço: <https://brunodecastrosilva.github.io/eletrica-facil/>

Faz parte do **Projeto Fácil** e segue o [Código do Projeto Fácil](comum/CODIGO.md).

## Arquivos

- `dados.js`: modelo, contas, armazenamento e Kit Fácil. `editor.js`: a folha de montar o documento. `telas.js`: Início, Documentos,
  Serviços, Clientes e Mais. `documento.js`: a folha do cliente, o PDF, as mensagens, o Pix e o recibo. `conta.js`: login
  com o Google e nuvem. `casca.js`: navegação, ações, Ajustes e arranque.
- `antigos.html`, `pagina.css`, `copia.js`: os documentos que o Elétrica Fácil deixou no aparelho. Só leitura.
- `firestore.rules`: a regra inteira do Firestore do projeto, com todos os apps. É a mais nova: a do `estudo-facil` não
  tem a coleção `orcamento`, e publicá-la fecharia o login deste app.
- `tests/`: contas, fluxo inteiro, login em dois aparelhos e acessibilidade. `npm test` roda tudo.

## Diferenças do padrão da família

- **Fonte e botões próprios** (Outfit, cantos redondos, botão principal de 58 px), aprovados pelo Bruno em 24/12/2026 só
  para este app: o visual do app anterior foi o motivo de recomeçar. Cantos e alturas entram pelas variáveis do Kit.
  Ao lado do botão laranja de salvar, Excluir é texto vermelho sem fundo; na confirmação, segue vermelho cheio.
- **Navegação sem ação no centro:** a ação principal já é a tela de Início inteira.
- **Sincronização pela conta Google**, no lugar do GitHub do Kit, como no Estudo Fácil. Os dados não vão cifrados: o
  administrador do Firebase tem acesso técnico a eles, e a tela de privacidade diz isso.
- `app: 'eletrica-facil'` no Kit: é o nome que a regra das avaliações aceita. O prefixo dos dados é `orcamentofacil.`; as
  chaves `eletricafacil.*` são do app antigo e nunca são gravadas nem apagadas.
