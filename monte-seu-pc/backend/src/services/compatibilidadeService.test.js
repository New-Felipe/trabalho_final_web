const { describe, it } = require("node:test");
const assert = require("node:assert/strict");

const {
  STATUS,
  avaliarCompatibilidade
} = require("./compatibilidadeService");

const criarComponentes = () => ({
  processador: {
    categoria: "Processadores",
    especificacoes: {
      soquete: "AM5",
      tiposMemoria: ["DDR5"]
    }
  },
  placaMae: {
    categoria: "Placas-mãe",
    especificacoes: {
      soquete: "AM5",
      tiposMemoria: ["DDR5"]
    }
  },
  memoriaRAM: {
    categoria: "Memória RAM",
    especificacoes: {
      tipoMemoria: "DDR5",
      capacidadeGB: 16
    }
  }
});

describe("Serviço de compatibilidade", () => {
  it("deve considerar compatíveis componentes com especificações correspondentes", () => {
    const resultado = avaliarCompatibilidade(criarComponentes());

    assert.equal(resultado.status, STATUS.COMPATIVEL);
    assert.equal(resultado.regras.length, 3);

    for (const regra of resultado.regras) {
      assert.equal(regra.status, STATUS.COMPATIVEL);
      assert.ok(regra.motivo);
      assert.deepEqual(regra.especificacoesAusentes, []);
    }
  });

  it("deve identificar processador e placa-mãe com soquetes incompatíveis", () => {
    const componentes = criarComponentes();
    componentes.placaMae.especificacoes.soquete = "AM4";

    const resultado = avaliarCompatibilidade(componentes);

    assert.equal(resultado.status, STATUS.INCOMPATIVEL);
    assert.equal(resultado.regras[0].status, STATUS.INCOMPATIVEL);
    assert.match(resultado.regras[0].motivo, /AM5.*AM4/);
  });

  it("deve identificar memória RAM incompatível com a placa-mãe", () => {
    const componentes = criarComponentes();
    componentes.memoriaRAM.especificacoes.tipoMemoria = "DDR4";

    const resultado = avaliarCompatibilidade(componentes);

    assert.equal(resultado.status, STATUS.INCOMPATIVEL);
    assert.equal(resultado.regras[1].status, STATUS.INCOMPATIVEL);
    assert.match(resultado.regras[1].motivo, /DDR4/);
  });

  it("deve identificar memória RAM não suportada pelo processador", () => {
    const componentes = criarComponentes();

    componentes.processador.especificacoes.tiposMemoria = ["DDR4"];

    const resultado = avaliarCompatibilidade(componentes);

    assert.equal(resultado.status, STATUS.INCOMPATIVEL);
    assert.equal(resultado.regras[2].status, STATUS.INCOMPATIVEL);
    assert.match(resultado.regras[2].motivo, /DDR5/);
  });

  it("deve identificar incompatibilidade entre processador e RAM mesmo quando o soquete da placa-mãe corresponde", () => {
    const componentes = criarComponentes();

    componentes.processador.especificacoes.tiposMemoria = ["DDR4"];

    const resultado = avaliarCompatibilidade(componentes);

    assert.equal(resultado.status, STATUS.INCOMPATIVEL);
    assert.equal(resultado.regras[0].status, STATUS.COMPATIVEL);
    assert.equal(resultado.regras[1].status, STATUS.COMPATIVEL);
    assert.equal(resultado.regras[2].status, STATUS.INCOMPATIVEL);
    assert.match(resultado.regras[2].motivo, /DDR5/);
  });

  it("deve aceitar processador que suporta DDR4 e DDR5 quando os demais componentes correspondem", () => {
    const componentes = criarComponentes();

    componentes.processador.especificacoes.tiposMemoria = [
      "DDR4",
      "DDR5"
    ];

    const resultado = avaliarCompatibilidade(componentes);

    assert.equal(resultado.status, STATUS.COMPATIVEL);
    assert.equal(resultado.regras[2].status, STATUS.COMPATIVEL);
  });

  it("deve retornar NAO_VERIFICADO quando o soquete do processador estiver ausente", () => {
    const componentes = criarComponentes();

    delete componentes.processador.especificacoes.soquete;

    const resultado = avaliarCompatibilidade(componentes);

    assert.equal(resultado.regras[0].status, STATUS.NAO_VERIFICADO);
    assert.ok(
      resultado.regras[0].especificacoesAusentes.includes(
        "processador.especificacoes.soquete"
      )
    );
    assert.equal(resultado.status, STATUS.NAO_VERIFICADO);
  });

  it("deve informar as especificações ausentes da placa-mãe e da RAM", () => {
    const componentes = criarComponentes();

    delete componentes.placaMae.especificacoes.tiposMemoria;
    delete componentes.memoriaRAM.especificacoes.tipoMemoria;

    const resultado = avaliarCompatibilidade(componentes);

    assert.equal(resultado.regras[1].status, STATUS.NAO_VERIFICADO);
    assert.equal(resultado.regras[2].status, STATUS.NAO_VERIFICADO);

    assert.deepEqual(
      resultado.regras[1].especificacoesAusentes,
      [
        "placaMae.especificacoes.tiposMemoria",
        "memoriaRAM.especificacoes.tipoMemoria"
      ]
    );
  });

  it("deve retornar NAO_VERIFICADO quando não houver componentes informados", () => {
    const resultado = avaliarCompatibilidade();

    assert.equal(resultado.status, STATUS.NAO_VERIFICADO);

    for (const regra of resultado.regras) {
      assert.equal(regra.status, STATUS.NAO_VERIFICADO);
      assert.ok(regra.especificacoesAusentes.length > 0);
    }
  });

  it("deve preservar incompatibilidade geral mesmo quando outra regra não puder ser verificada", () => {
    const componentes = criarComponentes();

    componentes.placaMae.especificacoes.soquete = "AM4";
    delete componentes.memoriaRAM.especificacoes.tipoMemoria;

    const resultado = avaliarCompatibilidade(componentes);

    assert.equal(resultado.status, STATUS.INCOMPATIVEL);
    assert.equal(resultado.regras[0].status, STATUS.INCOMPATIVEL);
    assert.equal(resultado.regras[1].status, STATUS.NAO_VERIFICADO);
    assert.equal(resultado.regras[2].status, STATUS.NAO_VERIFICADO);
  });

  it("deve normalizar diferenças de maiúsculas e espaços nas especificações", () => {
    const componentes = criarComponentes();

    componentes.processador.especificacoes.soquete = " am5 ";
    componentes.placaMae.especificacoes.soquete = "AM5";
    componentes.processador.especificacoes.tiposMemoria = ["ddr5"];
    componentes.placaMae.especificacoes.tiposMemoria = [" DDR5 "];
    componentes.memoriaRAM.especificacoes.tipoMemoria = " ddr5 ";

    const resultado = avaliarCompatibilidade(componentes);

    assert.equal(resultado.status, STATUS.COMPATIVEL);
  });

  it("deve retornar NAO_VERIFICADO para padrões de memória desconhecidos", () => {
    const componentes = criarComponentes();

    componentes.memoriaRAM.especificacoes.tipoMemoria = "DDR6";

    const resultado = avaliarCompatibilidade(componentes);

    assert.equal(resultado.regras[1].status, STATUS.NAO_VERIFICADO);
    assert.equal(resultado.regras[2].status, STATUS.NAO_VERIFICADO);
  });
});
