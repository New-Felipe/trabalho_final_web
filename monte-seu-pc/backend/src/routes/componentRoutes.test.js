const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const request = require("supertest");

const Component = require("../models/Component");
const componentRoutes = require("./componentRoutes");

const criarApp = () => {
  const app = express();

  app.use(express.json());
  app.use("/api/components", componentRoutes);

  return app;
};

const idsValidos = {
  processadorId: "507f1f77bcf86cd799439011",
  placaMaeId: "507f1f77bcf86cd799439012",
  memoriaRAMId: "507f1f77bcf86cd799439013"
};

const criarComponentes = () => ({
  [idsValidos.processadorId]: {
    categoria: "Processadores",
    especificacoes: {
      soquete: "AM5",
      tiposMemoria: ["DDR5"]
    }
  },
  [idsValidos.placaMaeId]: {
    categoria: "Placas-mãe",
    especificacoes: {
      soquete: "AM5",
      tiposMemoria: ["DDR5"]
    }
  },
  [idsValidos.memoriaRAMId]: {
    categoria: "Memória RAM",
    especificacoes: {
      tipoMemoria: "DDR5",
      capacidadeGB: 16
    }
  }
});

describe("Rotas de Componentes", () => {
  it("deve rejeitar IDs inválidos antes de consultar o banco", async (t) => {
    let consultas = 0;

    t.mock.method(Component, "findById", async () => {
      consultas += 1;
      return null;
    });

    const resposta = await request(criarApp())
      .post("/api/components/compatibilidade")
      .send({
        processadorId: "id-invalido",
        placaMaeId: "outro-id-invalido",
        memoriaRAMId: "mais-um-id-invalido"
      });

    assert.equal(resposta.status, 400);
    assert.equal(consultas, 0);
    assert.equal(resposta.body.message, "Dados inválidos.");
    assert.equal(resposta.body.errors.length, 3);
  });

  it("deve retornar 404 quando os componentes não forem encontrados", async (t) => {
    t.mock.method(Component, "findById", async () => null);

    const resposta = await request(criarApp())
      .post("/api/components/compatibilidade")
      .send(idsValidos);

    assert.equal(resposta.status, 404);
    assert.deepEqual(resposta.body, {
      message: "Um ou mais componentes não foram encontrados."
    });
  });

  it("deve retornar 200 com o resultado da compatibilidade", async (t) => {
    const componentes = criarComponentes();

    t.mock.method(Component, "findById", async (id) => {
      return componentes[id] ?? null;
    });

    const resposta = await request(criarApp())
      .post("/api/components/compatibilidade")
      .send(idsValidos);

    assert.equal(resposta.status, 200);
    assert.equal(resposta.body.status, "COMPATIVEL");
    assert.equal(resposta.body.regras.length, 3);

    assert.ok(
      resposta.body.regras.every(
        (regra) => regra.status === "COMPATIVEL"
      )
    );
  });

  it("deve preservar o GET de listagem de componentes", async (t) => {
    const componentes = [
      {
        nome: "Processador de teste",
        categoria: "Processadores"
      },
      {
        nome: "Placa-mãe de teste",
        categoria: "Placas-mãe"
      }
    ];

    t.mock.method(Component, "find", async () => componentes);

    const resposta = await request(criarApp())
      .get("/api/components");

    assert.equal(resposta.status, 200);
    assert.deepEqual(resposta.body, componentes);
  });
});
