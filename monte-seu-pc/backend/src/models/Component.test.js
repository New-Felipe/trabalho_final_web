const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const Component = require('./Component');

describe('Modelo Component', () => {
  const componenteValido = {
    nome: 'Ryzen 5 5600 GT',
    categoria: 'Processadores',
    marca: 'AMD',
    preco: 899,
    descricao: 'Processador de 6 núcleos e 12 threads, soquete AM4.'
  };

  it('deve aceitar um componente válido', async () => {
    const componente = new Component(componenteValido);

    await assert.doesNotReject(async () => {
      await componente.validate();
    });
  });

  it('deve preservar componentes antigos sem especificações', async () => {
    const componente = new Component(componenteValido);

    await componente.validate();

    assert.equal(componente.especificacoes, undefined);

    const dados = componente.toObject();

    assert.equal(
      Object.hasOwn(dados, 'especificacoes'),
      false
    );
  });

  it('deve armazenar especificações técnicas de um processador', async () => {
    const componente = new Component({
      ...componenteValido,
      especificacoes: {
        soquete: 'AM4',
        tiposMemoria: ['DDR4']
      }
    });

    await componente.validate();

    assert.equal(componente.especificacoes?.soquete, 'AM4');
    assert.deepEqual(componente.especificacoes?.tiposMemoria, ['DDR4']);
  });

  it('deve rejeitar tipos de memória inválidos', async () => {
    const componente = new Component({
      ...componenteValido,
      especificacoes: {
        soquete: 'AM5',
        tiposMemoria: ['DDR9']
      }
    });

    await assert.rejects(
      componente.validate(),
      (erro) => {
        assert.ok(erro.errors['especificacoes.tiposMemoria.0']);
        return true;
      }
    );
  });

  it('deve armazenar especificações técnicas de memória RAM', async () => {
    const componente = new Component({
      ...componenteValido,
      nome: 'Kingston Fury Beast 16GB DDR5',
      categoria: 'Memória RAM',
      especificacoes: {
        tipoMemoria: 'DDR5',
        capacidadeGB: 16
      }
    });

    await componente.validate();

    assert.equal(componente.especificacoes?.tipoMemoria, 'DDR5');
    assert.equal(componente.especificacoes?.capacidadeGB, 16);
  });

  it('deve rejeitar tipo de memória RAM inválido', async () => {
    const componente = new Component({
      ...componenteValido,
      categoria: 'Memória RAM',
      especificacoes: {
        tipoMemoria: 'DDR9',
        capacidadeGB: 16
      }
    });

    await assert.rejects(
      componente.validate(),
      (erro) => {
        assert.ok(erro.errors['especificacoes.tipoMemoria']);
        return true;
      }
    );
  });

  it('deve rejeitar capacidade de memória RAM fracionária', async () => {
    const componente = new Component({
      ...componenteValido,
      categoria: 'Memória RAM',
      especificacoes: {
        tipoMemoria: 'DDR5',
        capacidadeGB: 16.5
      }
    });

    await assert.rejects(
      componente.validate(),
      (erro) => {
        assert.ok(erro.errors['especificacoes.capacidadeGB']);
        return true;
      }
    );
  });

  it('deve rejeitar capacidade de memória RAM igual a zero ou negativa', async () => {
    for (const capacidadeGB of [0, -8]) {
      const componente = new Component({
        ...componenteValido,
        categoria: 'Memória RAM',
        especificacoes: {
          tipoMemoria: 'DDR5',
          capacidadeGB
        }
      });

      await assert.rejects(
        componente.validate(),
        (erro) => {
          assert.ok(erro.errors['especificacoes.capacidadeGB']);
          return true;
        }
      );
    }
  });

  it('deve armazenar especificações técnicas de placa-mãe', async () => {
    const componente = new Component({
      ...componenteValido,
      nome: 'ASUS PRIME B650M-A II',
      categoria: 'Placas-mãe',
      marca: 'ASUS',
      especificacoes: {
        soquete: 'AM5',
        tiposMemoria: ['DDR5']
      }
    });

    await componente.validate();

    assert.equal(componente.especificacoes?.soquete, 'AM5');
    assert.deepEqual(componente.especificacoes?.tiposMemoria, ['DDR5']);
  });

  it('deve rejeitar soquetes vazios', async () => {
    const componente = new Component({
      ...componenteValido,
      especificacoes: {
        soquete: '   ',
        tiposMemoria: ['DDR5']
      }
    });

    await assert.rejects(
      componente.validate(),
      (erro) => {
        assert.ok(erro.errors['especificacoes.soquete']);
        return true;
      }
    );
  });

  it('deve rejeitar campos obrigatórios ausentes', async () => {
    const componente = new Component({});

    await assert.rejects(
      componente.validate(),
      (erro) => {
        assert.ok(erro.errors.nome);
        assert.ok(erro.errors.categoria);
        assert.ok(erro.errors.marca);
        assert.ok(erro.errors.preco);
        assert.ok(erro.errors.descricao);

        return true;
      }
    );
  });

  it('deve rejeitar preços negativos', async () => {
    const componente = new Component({
      ...componenteValido,
      preco: -100
    });

    await assert.rejects(
      componente.validate(),
      (erro) => {
        assert.ok(erro.errors.preco);
        return true;
      }
    );
  });

  it('deve rejeitar categorias inválidas', async () => {
    const componente = new Component({
      ...componenteValido,
      categoria: 'Categoria Inválida'
    });

    await assert.rejects(
      componente.validate(),
      (erro) => {
        assert.ok(erro.errors.categoria);
        return true;
      }
    );
  });
});
