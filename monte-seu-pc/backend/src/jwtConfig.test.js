const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

test("deve bloquear JWT_SECRET fraca em producao", () => {
  const resultado = spawnSync(
    process.execPath,
    [path.join(__dirname, "server.js")],
    {
      env: {
        ...process.env,
        NODE_ENV: "production",
        JWT_SECRET: "123456"
      },
      encoding: "utf8",
      timeout: 10000
    }
  );

  assert.equal(resultado.status, 1);
  assert.match(
    resultado.stderr,
    /JWT_SECRET deve ser configurada com uma chave segura/
  );
});
