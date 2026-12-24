# App de orçamento (em construção)

App de orçamento para qualquer serviço, no celular, no tablet e no computador. **Começa do zero** (24/12/2026), no
repositório que era do Elétrica Fácil. O nome ainda não foi escolhido.

A versão está no `package.json` · endereço: <https://brunodecastrosilva.github.io/eletrica-facil/>

Faz parte do **Projeto Fácil** e segue o [Código do Projeto Fácil](comum/CODIGO.md).

## O que há aqui

- `comum/`: o Kit Fácil e o Código, iguais nos repositórios da família.
- `index.html`, `pagina.css` e `copia.js`: a página provisória. Ela mostra os documentos que o Elétrica Fácil deixou no
  aparelho e permite baixá-los. Só lê: não grava nem apaga dados.
- `sw.js`: apaga do aparelho o app antigo guardado para uso sem internet, e só ele.
- Testes automáticos: os do Kit. A verificação completa do padrão volta na primeira versão do app novo.

## O Elétrica Fácil

Saiu da `main` na 6.0.0 e continua no histórico do Git. A última versão é a 5.18.1, commit `36d3c7e`.
