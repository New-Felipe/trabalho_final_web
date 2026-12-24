# Especificações técnicas dos componentes

## Objetivo

Documentar os atributos técnicos estruturados do modelo `Component`, utilizados como base para futuras verificações de compatibilidade do Monte Seu PC.

## Estrutura

O campo `especificacoes` é opcional e contém os seguintes atributos:

| Atributo | Tipo | Descrição |
|---|---|---|
| `soquete` | String | Soquete do processador ou da placa-mãe. |
| `tiposMemoria` | Array de strings | Padrões de memória suportados pelo componente. |
| `tipoMemoria` | String | Padrão de um módulo de memória RAM. |
| `capacidadeGB` | Number | Capacidade de um módulo de RAM em gigabytes. |

## Categorias

### Processadores

Utilizam `soquete` e `tiposMemoria`.

### Placas-mãe

Utilizam `soquete` e `tiposMemoria`.

### Memória RAM

Utiliza `tipoMemoria` e `capacidadeGB`.

## Validações implementadas

- O campo `especificacoes` é opcional.
- O soquete informado não pode estar vazio.
- Os padrões de memória aceitos atualmente são `DDR4` e `DDR5`.
- A capacidade deve ser um número inteiro maior ou igual a 1.
- Componentes antigos sem especificações continuam válidos.

## Unidades e nomenclaturas

- Capacidade de memória: gigabytes (`GB`).
- Tipos de memória: `DDR4` e `DDR5`.
- Soquetes: identificadores textuais, como `AM5` e `LGA1700`.

## Limitações atuais

O modelo ainda não exige atributos específicos conforme a categoria do componente.

O sistema possui um motor de compatibilidade que verifica soquetes entre processadores e placas-mãe, além dos padrões de memória RAM suportados. Essas verificações não garantem compatibilidade integral do computador.

Para conhecer as regras, os estados de resultado e as limitações do motor, consulte [Motor de compatibilidade](compatibilidade.md).

As especificações devem ser verificadas em fontes oficiais dos fabricantes antes de serem atribuídas a produtos reais.

Informações ausentes não devem ser interpretadas como garantia de compatibilidade.

## Evolução futura

As próximas implementações poderão ampliar os atributos técnicos, acrescentar validações específicas por categoria e expandir o motor de compatibilidade para incluir verificações de BIOS, capacidade de memória, dimensões físicas e alimentação elétrica.
