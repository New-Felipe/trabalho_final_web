require("dotenv").config();

const { describe, it, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");

const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const request = require("supertest");

const app = require("../app");
const User = require("../models/User");
const Component = require("../models/Component");
const Montagem = require("../models/Montagem");

const criarUsuario = async (email) => {
  return User.create({
    name: "Usuário de Teste",
    email,
    password: "a".repeat(60)
  });
};

const gerarToken = (user) => {
  return jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
};

const criarComponente = async () => {
  return Component.create({
    nome: "Ryzen 5 5600 GT",
    categoria: "Processadores",
    marca: "AMD",
    preco: 899,
    descricao: "Processador de teste."
  });
};

describe("Rotas de Montagens", () => {
  before(async () => {
    const mongoUriTest = process.env.MONGO_URI_TEST;

    if (!mongoUriTest) {
      throw new Error(
        "MONGO_URI_TEST não configurada. Os testes exigem um banco exclusivo."
      );
    }

    let uriTest;

    try {
      uriTest = new URL(mongoUriTest);
    } catch {
      throw new Error("MONGO_URI_TEST contém uma URI inválida.");
    }

    const nomeBanco = uriTest.pathname.replace(/^\/+|\/+$/g, "");

    if (nomeBanco !== "monte-seu-pc-test") {
      throw new Error(
        "Banco inseguro: MONGO_URI_TEST deve apontar para monte-seu-pc-test."
      );
    }

    if (mongoUriTest === process.env.MONGO_URI) {
      throw new Error(
        "MONGO_URI_TEST não pode utilizar a mesma conexão do banco principal."
      );
    }

    await mongoose.connect(mongoUriTest);
  });

  beforeEach(async () => {
    await Promise.all([
      Montagem.deleteMany({}),
      Component.deleteMany({}),
      User.deleteMany({})
    ]);
  });

  after(async () => {
    await mongoose.disconnect();
  });

  it("deve rejeitar todas as operações sem autenticação", async () => {
    const id = "507f1f77bcf86cd799439011";

    const responses = await Promise.all([
      request(app).get("/api/montagens"),
      request(app).post("/api/montagens").send({ nome: "PC" }),
      request(app).get(`/api/montagens/${id}`),
      request(app).put(`/api/montagens/${id}`).send({ nome: "PC" }),
      request(app).delete(`/api/montagens/${id}`)
    ]);

    for (const response of responses) {
      assert.equal(response.status, 401);
    }
  });

  it("deve criar uma montagem associada ao usuário autenticado", async () => {
    const user = await criarUsuario("usuario1@email.com");
    const token = gerarToken(user);
    const componente = await criarComponente();

    const response = await request(app)
      .post("/api/montagens")
      .set("Authorization", `Bearer ${token}`)
      .send({
        nome: "Meu PC Gamer",
        componentes: [componente._id.toString()]
      });

    assert.equal(response.status, 201);
    assert.equal(response.body.montagem.nome, "Meu PC Gamer");
    assert.equal(response.body.montagem.user, user._id.toString());

    const montagemSalva = await Montagem.findById(
      response.body.montagem._id
    );

    assert.ok(montagemSalva);
    assert.equal(montagemSalva.user.toString(), user._id.toString());
    assert.equal(
      montagemSalva.componentes[0].toString(),
      componente._id.toString()
    );
  });

  it("deve listar somente as montagens do usuário autenticado", async () => {
    const usuario1 = await criarUsuario("usuario1@email.com");
    const usuario2 = await criarUsuario("usuario2@email.com");

    await Montagem.create([
      {
        nome: "PC do Usuário 1",
        user: usuario1._id
      },
      {
        nome: "PC do Usuário 2",
        user: usuario2._id
      }
    ]);

    const response = await request(app)
      .get("/api/montagens")
      .set("Authorization", `Bearer ${gerarToken(usuario1)}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.length, 1);
    assert.equal(response.body[0].nome, "PC do Usuário 1");
  });

  it("deve buscar uma montagem pertencente ao usuário autenticado", async () => {
    const user = await criarUsuario("usuario1@email.com");

    const montagem = await Montagem.create({
      nome: "PC para Trabalho",
      user: user._id
    });

    const response = await request(app)
      .get(`/api/montagens/${montagem._id}`)
      .set("Authorization", `Bearer ${gerarToken(user)}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.nome, "PC para Trabalho");
  });

  it("não deve permitir consultar montagem de outro usuário", async () => {
    const dono = await criarUsuario("dono@email.com");
    const outroUsuario = await criarUsuario("outro@email.com");

    const montagem = await Montagem.create({
      nome: "PC Particular",
      user: dono._id
    });

    const response = await request(app)
      .get(`/api/montagens/${montagem._id}`)
      .set("Authorization", `Bearer ${gerarToken(outroUsuario)}`);

    assert.equal(response.status, 404);
  });

  it("deve atualizar uma montagem do próprio usuário", async () => {
    const user = await criarUsuario("usuario1@email.com");
    const componente = await criarComponente();

    const montagem = await Montagem.create({
      nome: "PC Antigo",
      user: user._id
    });

    const response = await request(app)
      .put(`/api/montagens/${montagem._id}`)
      .set("Authorization", `Bearer ${gerarToken(user)}`)
      .send({
        nome: "PC Atualizado",
        componentes: [componente._id.toString()]
      });

    assert.equal(response.status, 200);
    assert.equal(response.body.montagem.nome, "PC Atualizado");
    assert.equal(response.body.montagem.componentes.length, 1);

    const montagemAtualizada = await Montagem.findById(montagem._id);

    assert.equal(montagemAtualizada.nome, "PC Atualizado");
    assert.equal(
      montagemAtualizada.componentes[0].toString(),
      componente._id.toString()
    );
  });

  it("deve rejeitar atualização sem campos informados", async () => {
    const user = await criarUsuario("usuario1@email.com");

    const montagem = await Montagem.create({
      nome: "PC Original",
      user: user._id
    });

    const response = await request(app)
      .put(`/api/montagens/${montagem._id}`)
      .set("Authorization", `Bearer ${gerarToken(user)}`)
      .send({});

    assert.equal(response.status, 400);

    const montagemOriginal = await Montagem.findById(montagem._id);
    assert.equal(montagemOriginal.nome, "PC Original");
  });

  it("não deve permitir atualizar montagem de outro usuário", async () => {
    const dono = await criarUsuario("dono@email.com");
    const outroUsuario = await criarUsuario("outro@email.com");

    const montagem = await Montagem.create({
      nome: "PC Particular",
      user: dono._id
    });

    const response = await request(app)
      .put(`/api/montagens/${montagem._id}`)
      .set("Authorization", `Bearer ${gerarToken(outroUsuario)}`)
      .send({
        nome: "PC Invadido"
      });

    assert.equal(response.status, 404);

    const montagemOriginal = await Montagem.findById(montagem._id);

    assert.equal(montagemOriginal.nome, "PC Particular");
  });

  it("deve impedir alteração do proprietário da montagem", async () => {
    const user = await criarUsuario("usuario1@email.com");
    const outroUsuario = await criarUsuario("outro@email.com");

    const montagem = await Montagem.create({
      nome: "PC Particular",
      user: user._id
    });

    const response = await request(app)
      .put(`/api/montagens/${montagem._id}`)
      .set("Authorization", `Bearer ${gerarToken(user)}`)
      .send({
        user: outroUsuario._id.toString()
      });

    assert.equal(response.status, 400);
  });

  it("deve excluir uma montagem do próprio usuário", async () => {
    const user = await criarUsuario("usuario1@email.com");

    const montagem = await Montagem.create({
      nome: "PC para Excluir",
      user: user._id
    });

    const response = await request(app)
      .delete(`/api/montagens/${montagem._id}`)
      .set("Authorization", `Bearer ${gerarToken(user)}`);

    assert.equal(response.status, 200);

    const montagemExcluida = await Montagem.findById(montagem._id);

    assert.equal(montagemExcluida, null);
  });

  it("não deve permitir excluir montagem de outro usuário", async () => {
    const dono = await criarUsuario("dono@email.com");
    const outroUsuario = await criarUsuario("outro@email.com");

    const montagem = await Montagem.create({
      nome: "PC Particular",
      user: dono._id
    });

    const response = await request(app)
      .delete(`/api/montagens/${montagem._id}`)
      .set("Authorization", `Bearer ${gerarToken(outroUsuario)}`);

    assert.equal(response.status, 404);

    const montagemOriginal = await Montagem.findById(montagem._id);

    assert.ok(montagemOriginal);
  });

  it("deve rejeitar um ID de montagem inválido", async () => {
    const user = await criarUsuario("usuario1@email.com");

    const response = await request(app)
      .get("/api/montagens/id-invalido")
      .set("Authorization", `Bearer ${gerarToken(user)}`);

    assert.equal(response.status, 400);
  });

  it("deve rejeitar IDs de componentes inválidos", async () => {
    const user = await criarUsuario("usuario1@email.com");

    const response = await request(app)
      .post("/api/montagens")
      .set("Authorization", `Bearer ${gerarToken(user)}`)
      .send({
        nome: "PC Inválido",
        componentes: ["id-invalido"]
      });

    assert.equal(response.status, 400);
  });

  it("deve rejeitar componentes que não existem no banco", async () => {
    const user = await criarUsuario("usuario1@email.com");
    const componenteInexistente = new mongoose.Types.ObjectId();

    const response = await request(app)
      .post("/api/montagens")
      .set("Authorization", `Bearer ${gerarToken(user)}`)
      .send({
        nome: "PC Inválido",
        componentes: [componenteInexistente.toString()]
      });

    assert.equal(response.status, 400);
  });

  it("deve rejeitar criação sem nome", async () => {
    const user = await criarUsuario("usuario1@email.com");

    const response = await request(app)
      .post("/api/montagens")
      .set("Authorization", `Bearer ${gerarToken(user)}`)
      .send({
        componentes: []
      });

    assert.equal(response.status, 400);
  });
});