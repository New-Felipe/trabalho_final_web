const { describe, it } = require("node:test");
const assert = require("node:assert/strict");

const Component = require("../models/Component");
const {
  compatibilidadeController
} = require("./compatibilidadeController");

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

const criarResponse = () => ({
  statusCode: null,
  body: null,

  status(code) {
    this.statusCode = code;
    return this;
  },

  json(data) {
    this.body = data;
    return this;
  }
});

const criarRequest = () => ({
  body: {
    processadorId: "507f1f77bcf86cd799439011",
    placaMaeId: "507f1f77bcf86cd799439012",
    memoriaRAMId: "507f1f77bcf86cd799439013"
  }
});

describe("Controller de Compatibilidade", () => {
  it("deve avaliar os três componentes e retornar o resultado", async (t) => {
    const componentes = criarComponentes();
    const idsConsultados = [];

    t.mock.method(Component, "findById", async (id) => {
      idsConsultados.push(id);

      if (id === "507f1f77bcf86cd799439011") {
        return componentes.processador;
      }

      if (id === "507f1f77bcf86cd799439012") {
        return componentes.placaMae;
      }

      if (id === "507f1f77bcf86cd799439013") {
        return componentes.memoriaRAM;
      }

      return null;
    });

    const req = criarRequest();
    const res = criarResponse();

    await compatibilidadeController(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.status, "COMPATIVEL");
    assert.equal(res.body.regras.length, 3);
    assert.equal(idsConsultados.length, 3);

    assert.deepEqual(
      idsConsultados.sort(),
      [
        req.body.processadorId,
        req.body.placaMaeId,
        req.body.memoriaRAMId
      ].sort()
    );
  });

  it("deve retornar 404 quando um ou mais componentes não existirem", async (t) => {
    t.mock.method(Component, "findById", async () => null);

    const req = criarRequest();
    const res = criarResponse();

    await compatibilidadeController(req, res);

    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.body, {
      message: "Um ou mais componentes não foram encontrados."
    });
  });

  it("deve rejeitar componentes pertencentes a categorias incorretas", async (t) => {
    const componentes = criarComponentes();

    componentes.placaMae.categoria = "Placas de Vídeo";

    t.mock.method(Component, "findById", async (id) => {
      if (id === "507f1f77bcf86cd799439011") {
        return componentes.processador;
      }

      if (id === "507f1f77bcf86cd799439012") {
        return componentes.placaMae;
      }

      return componentes.memoriaRAM;
    });

    const req = criarRequest();
    const res = criarResponse();

    await compatibilidadeController(req, res);

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, {
      message: "Um ou mais componentes pertencem a categorias incorretas."
    });
  });

  it("deve retornar erro 500 quando ocorrer falha na consulta", async (t) => {
    t.mock.method(Component, "findById", async () => {
      throw new Error("Falha interna no banco de dados");
    });

    t.mock.method(console, "error", () => {});

    const req = criarRequest();
    const res = criarResponse();

    await compatibilidadeController(req, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
      message: "Erro ao avaliar compatibilidade."
    });

    assert.equal(
      JSON.stringify(res.body).includes("Falha interna"),
      false
    );
  });
});
