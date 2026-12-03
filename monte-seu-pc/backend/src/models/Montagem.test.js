const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

const Montagem = require("./Montagem");

describe("Modelo Montagem", () => {
  const montagemValida = {
    nome: "PC Gamer",
    user: new mongoose.Types.ObjectId(),
    componentes: [
      new mongoose.Types.ObjectId(),
      new mongoose.Types.ObjectId()
    ]
  };

  it("deve aceitar uma montagem válida", async () => {
    const montagem = new Montagem(montagemValida);

    await assert.doesNotReject(async () => {
      await montagem.validate();
    });
  });

  it("deve rejeitar o nome obrigatório ausente", async () => {
    const montagem = new Montagem({
      ...montagemValida,
      nome: undefined
    });

    await assert.rejects(montagem.validate(), erro => {
      assert.ok(erro.errors.nome);
      return true;
    });
  });

  it("deve rejeitar o usuário obrigatório ausente", async () => {
    const montagem = new Montagem({
      ...montagemValida,
      user: undefined
    });

    await assert.rejects(montagem.validate(), erro => {
      assert.ok(erro.errors.user);
      return true;
    });
  });

  it("deve rejeitar identificadores de usuário inválidos", async () => {
    const montagem = new Montagem({
      ...montagemValida,
      user: "id-invalido"
    });

    await assert.rejects(montagem.validate(), erro => {
      assert.ok(erro.errors.user);
      return true;
    });
  });

  it("deve rejeitar identificadores de componentes inválidos", async () => {
    const montagem = new Montagem({
      ...montagemValida,
      componentes: ["id-invalido"]
    });

    await assert.rejects(montagem.validate(), erro => {
      assert.ok(erro.errors["componentes.0"]);
      return true;
    });
  });

  it("deve habilitar timestamps automaticamente", () => {
    assert.equal(Montagem.schema.options.timestamps, true);
  });
});
