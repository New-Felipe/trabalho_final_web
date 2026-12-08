const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");

const app = require("../app");

describe("Middleware global de erros", () => {
  it("deve retornar erro genérico para JSON malformado", async (t) => {
    t.mock.method(console, "error", () => {});

    const response = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send('{"email":');

    assert.equal(response.status, 400);
    assert.deepEqual(response.body, {
      message: "Requisição inválida."
    });

    assert.equal(JSON.stringify(response.body).includes("SyntaxError"), false);
  });

  it("deve retornar erro genérico para payload acima de 10 KB", async (t) => {
    t.mock.method(console, "error", () => {});

    const payload = JSON.stringify({
      data: "a".repeat(11 * 1024)
    });

    const response = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send(payload);

    assert.equal(response.status, 413);
    assert.deepEqual(response.body, {
      message: "Payload muito grande."
    });

    assert.equal(JSON.stringify(response.body).includes("PayloadTooLargeError"), false);
  });

  it("deve preservar a resposta de rota não encontrada", async () => {
    const response = await request(app).get("/api/rota-inexistente");

    assert.equal(response.status, 404);
    assert.deepEqual(response.body, {
      message: "Rota não encontrada."
    });
  });
});
