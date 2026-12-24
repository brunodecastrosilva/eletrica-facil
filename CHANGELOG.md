# Mudanças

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
