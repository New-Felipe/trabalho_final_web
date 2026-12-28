# Unicidade dos componentes

## Objetivo

Garantir que componentes com a mesma identificação não sejam
cadastrados mais de uma vez no MongoDB.

## Identificação dos componentes

A chave de identificação é formada por:

- `nome`
- `marca`
- `categoria`

O modelo `Component` declara um índice único composto:

`uniq_component_nome_marca_categoria`

O índice utiliza `collation` com `locale: pt` e `strength: 2`,
permitindo comparações sem diferenciar maiúsculas e minúsculas.

## Normalização

O modelo Mongoose e o importador normalizam os campos `nome`
e `marca`, removendo espaços nas extremidades e substituindo
sequências de espaços por um único espaço.

Essa normalização não modifica automaticamente registros antigos
nem é aplicada a gravações realizadas diretamente no MongoDB.

## Importação

O script `backend/scripts/importComponents.js` utiliza:

- `upsert` para inserir componentes ausentes.
- `$setOnInsert` para preservar os dados de registros existentes.
- `collation` compatível com o índice único.
- Até três tentativas para recuperar conflitos `E11000`.

Erros diferentes de `E11000` não são repetidos automaticamente.

A importação pode atualizar especificações técnicas explicitamente
fornecidas pelo catálogo. Preços e descrições de componentes
existentes não são sobrescritos pelo importador.

## Duplicações preexistentes

Antes de criar o índice em um banco existente, é necessário
verificar possíveis duplicações.

Registros duplicados devem ser analisados individualmente.
O sistema não realiza exclusões ou mesclagens automáticas.

## Limitações

O índice único não elimina diferenças de espaçamento em
gravações feitas diretamente no MongoDB.

O mecanismo de recuperação depende da identificação correta
dos erros retornados pelo driver e não substitui a restrição
de unicidade aplicada pelo banco de dados.

## Validação

Foram realizados testes de:

- Bloqueio de duplicações com erro `E11000`.
- Importação repetida de 30 componentes.
- Duas importações simultâneas.
- Recuperação de conflitos e gravações parciais.
- Normalização de nome e marca.

A suíte completa do backend apresentou 71 testes aprovados,
sem falhas ou cancelamentos.

Os testes de integração utilizaram bancos isolados,
sem modificar o banco principal.

## Referências

- Issue #37 — Garantir unicidade dos componentes no MongoDB.
- Issue #21 — Catálogo oficial.
- PR #34 — Catálogo oficial com 30 componentes.