# Motor de compatibilidade de componentes

## Objetivo

Documentar o funcionamento do motor de compatibilidade técnica do **Monte Seu PC**, responsável por verificar determinadas regras de compatibilidade entre processadores, placas-mãe e memórias RAM.

O motor utiliza especificações técnicas estruturadas, armazenadas no MongoDB, e não depende de informações técnicas enviadas pelo frontend.

## Regras implementadas

O motor realiza três verificações:

1. **Processador e placa-mãe:** compara os soquetes informados nos dois componentes.
2. **Placa-mãe e memória RAM:** verifica se o padrão da memória, como DDR4 ou DDR5, é suportado pela placa-mãe.
3. **Processador e memória RAM:** verifica se o processador declara suporte ao padrão da memória selecionada.

Processadores que declaram suporte a mais de um padrão de memória são considerados conforme os valores cadastrados no campo `tiposMemoria`.

## Estados de compatibilidade

| Estado | Significado |
|---|---|
| `COMPATIVEL` | Todas as regras implementadas foram verificadas e aprovadas. |
| `INCOMPATIVEL` | Pelo menos uma regra identificou incompatibilidade. |
| `NAO_VERIFICADO` | Não foram encontradas incompatibilidades, mas existem verificações inconclusivas por falta de dados suficientes ou especificações não reconhecidas. |

### Prioridade dos estados

O resultado geral é determinado pela seguinte prioridade:

1. Se alguma regra retornar `INCOMPATIVEL`, o resultado geral será `INCOMPATIVEL`.
2. Caso contrário, se alguma regra retornar `NAO_VERIFICADO`, o resultado geral será `NAO_VERIFICADO`.
3. Somente quando todas as regras retornarem `COMPATIVEL`, o resultado geral será `COMPATIVEL`.

**Importante:** `COMPATIVEL` não significa que o computador inteiro seja compatível. O estado considera exclusivamente as regras implementadas nesta etapa.

## Endpoint da API

**Método:** `POST`

**Rota:** `/api/components/compatibilidade`

### Corpo da requisição

```json
{
  "processadorId": "ID_DO_PROCESSADOR",
  "placaMaeId": "ID_DA_PLACA_MAE",
  "memoriaRAMId": "ID_DA_MEMORIA_RAM"
}
```

Os três identificadores devem corresponder a componentes existentes no MongoDB e pertencentes às categorias esperadas.

### Estrutura da resposta

Uma resposta bem-sucedida utiliza o código HTTP `200` e apresenta a seguinte estrutura:

```json
{
  "status": "COMPATIVEL",
  "regras": [
    {
      "regra": "PROCESSADOR_PLACA_MAE",
      "status": "COMPATIVEL",
      "motivo": "Soquete AM5 compatível entre processador e placa-mãe.",
      "especificacoesAusentes": []
    },
    {
      "regra": "MEMORIA_PLACA_MAE",
      "status": "COMPATIVEL",
      "motivo": "A placa-mãe suporta o padrão DDR5 da memória RAM.",
      "especificacoesAusentes": []
    },
    {
      "regra": "PROCESSADOR_MEMORIA",
      "status": "COMPATIVEL",
      "motivo": "O processador declara suporte ao padrão DDR5.",
      "especificacoesAusentes": []
    }
  ]
}
```

O exemplo acima é ilustrativo e representa uma combinação aprovada nas três regras implementadas.

Cada resultado individual contém:

- `regra`: identificação da verificação realizada.
- `status`: resultado da regra.
- `motivo`: explicação do resultado.
- `especificacoesAusentes`: lista de campos técnicos ausentes, quando identificados.

## Tratamento de erros

A API utiliza os seguintes códigos HTTP:

| Código | Significado |
|---|---|
| `200` | Avaliação realizada, independentemente do estado de compatibilidade. |
| `400` | Dados de entrada inválidos ou componentes pertencentes a categorias incorretas. |
| `404` | Um ou mais componentes não foram encontrados. |
| `500` | Erro inesperado durante a avaliação. |

Uma combinação incompatível não representa erro HTTP: a avaliação pode retornar `200` com status `INCOMPATIVEL`.

## Limitações atuais

Esta implementação ainda não verifica:

- Compatibilidade de BIOS e versões de firmware.
- Suporte detalhado à geração de processadores.
- Capacidade máxima de memória RAM.
- Quantidade de módulos e slots disponíveis.
- Compatibilidade física com gabinetes e sistemas de refrigeração.
- Potência e conectores de fontes de alimentação.
- Desempenho ou gargalo entre componentes.

A ausência de informações técnicas nunca deve ser interpretada como garantia de compatibilidade.

## Integração futura

O motor poderá ser utilizado pelo frontend para apresentar alertas de compatibilidade durante a montagem de computadores, conforme a **Issue #23**.

As informações apresentadas na interface deverão respeitar os resultados retornados pelo backend.

## Referências

- Issue #20 — Especificações técnicas estruturadas.
- Issue #21 — Ampliação do catálogo oficial.
- Issue #22 — Motor de compatibilidade.
- Issue #23 — Alertas de compatibilidade no frontend.
- PR #35 — Implementação do motor de compatibilidade.
- `docs/especificacoes-componentes.md` — Estrutura dos atributos técnicos.
