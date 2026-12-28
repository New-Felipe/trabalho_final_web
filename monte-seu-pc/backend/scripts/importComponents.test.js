const test = require("node:test");
const assert = require("node:assert/strict");

const {
    criarOperacoesImportacao,
    executarImportacaoComRetry,
} = require("./importComponents");

test("deve criar operações sem sobrescrever componentes existentes", () => {
    const componente = {
        id: 1,
        nome: "AMD Ryzen 5 7600",
        categoria: "Processadores",
        marca: "AMD",
        preco: 1299.90,
        descricao: "Processador AMD",
    };

    const operacoes = criarOperacoesImportacao([componente]);

    assert.equal(operacoes.length, 1);

    assert.deepEqual(operacoes[0].updateOne.filter, {
        nome: "AMD Ryzen 5 7600",
        marca: "AMD",
        categoria: "Processadores",
    });

    assert.equal(operacoes[0].updateOne.upsert, true);
    assert.deepEqual(operacoes[0].updateOne.collation, {
        locale: "pt",
        strength: 2,
    });

    assert.deepEqual(operacoes[0].updateOne.update, {
        $setOnInsert: {
            nome: "AMD Ryzen 5 7600",
            categoria: "Processadores",
            marca: "AMD",
            preco: 1299.90,
            descricao: "Processador AMD",
        },
    });
});

test("deve gerar uma operação para cada componente do catálogo", () => {
    const componentes = require("../../frontend/src/data/componentes.json");

    const operacoes = criarOperacoesImportacao(componentes);

    assert.ok(componentes.length > 0);
    assert.equal(operacoes.length, componentes.length);

    const identificadores = operacoes.map(({ updateOne }) => {
        assert.equal(updateOne.upsert, true);

        return JSON.stringify(updateOne.filter);
    });

    assert.equal(new Set(identificadores).size, componentes.length);
})

test("deve atualizar especificacoes sem sobrescrever outros dados", () => {
    const componente = {
        nome: "AMD Ryzen 5 7600",
        categoria: "Processadores",
        marca: "AMD",
        preco: 1299.90,
        descricao: "Processador AMD",
        especificacoes: {
            soquete: "AM5",
            tiposMemoria: ["DDR5"],
        },
    };

    const operacoes = criarOperacoesImportacao([componente]);
    const operacao = operacoes[0].updateOne;

    assert.equal(operacao.upsert, true);

    assert.deepEqual(operacao.update.$set, {
        "especificacoes.soquete": "AM5",
        "especificacoes.tiposMemoria": ["DDR5"],
    });

    assert.equal(
        operacao.update.$setOnInsert.preco,
        componente.preco
    );

    assert.equal(
        operacao.update.$setOnInsert.descricao,
        componente.descricao
    );

    assert.equal(
        Object.hasOwn(operacao.update.$set, "preco"),
        false
    );

    assert.equal(
        Object.hasOwn(operacao.update.$set, "descricao"),
        false
    );
});

test("nao deve atualizar especificacoes ausentes", () => {
    const componente = {
        nome: "MSI MAG A650BN 650W",
        categoria: "Fontes de Alimentação",
        marca: "MSI",
        preco: 449.90,
        descricao: "Fonte ATX de 650 W",
    };

    const operacoes = criarOperacoesImportacao([componente]);
    const operacao = operacoes[0].updateOne;

    assert.equal(
        Object.hasOwn(operacao.update, "$set"),
        false
    );

    assert.equal(operacao.upsert, true);
});

test("deve repetir a importacao apos um erro E11000", async () => {
    const operacoes = [{ updateOne: { upsert: true } }];
    let tentativas = 0;

    const executarBulkWrite = async (ops) => {
        assert.deepEqual(ops, operacoes);
        tentativas++;

        if (tentativas === 1) {
            const erro = new Error("E11000 duplicate key");
            erro.code = 11000;
            throw erro;
        }

        return {
            upsertedCount: 0,
            matchedCount: 1,
        };
    };

    const resultado = await executarImportacaoComRetry(
        operacoes,
        executarBulkWrite
    );

    assert.equal(tentativas, 2);
    assert.equal(resultado.upsertedCount, 0);
    assert.equal(resultado.matchedCount, 1);
});

test("nao deve repetir a importacao para erros diferentes de E11000", async () => {
    const operacoes = [{ updateOne: { upsert: true } }];
    let tentativas = 0;

    const executarBulkWrite = async () => {
        tentativas++;

        const erro = new Error("Erro de conexao com MongoDB");
        erro.code = 91;
        throw erro;
    };

    await assert.rejects(
        executarImportacaoComRetry(operacoes, executarBulkWrite),
        (erro) => {
            assert.equal(erro.code, 91);
            return true;
        }
    );

    assert.equal(tentativas, 1);
});

test("deve interromper apos tres tentativas com erro E11000", async () => {
    const operacoes = [{ updateOne: { upsert: true } }];
    let tentativas = 0;

    const executarBulkWrite = async () => {
        tentativas++;

        const erro = new Error("E11000 duplicate key");
        erro.code = 11000;
        throw erro;
    };

    await assert.rejects(
        executarImportacaoComRetry(operacoes, executarBulkWrite),
        (erro) => {
            assert.equal(erro.code, 11000);
            return true;
        }
    );

    assert.equal(tentativas, 3);
});

test("deve preservar operacoes parcialmente concluidas apos E11000", async () => {
    const operacoes = [{ id: "CPU" }, { id: "RAM" }];
    const componentesPersistidos = new Set();
    let tentativas = 0;

    const executarBulkWrite = async (ops) => {
        assert.deepEqual(ops, operacoes);
        tentativas++;

        // Simula a primeira operacao sendo concluida.
        componentesPersistidos.add("CPU");

        if (tentativas === 1) {
            const erro = new Error("E11000 duplicate key");
            erro.code = 11000;
            throw erro;
        }

        // Na segunda tentativa, conclui o restante.
        componentesPersistidos.add("RAM");

        return {
            upsertedCount: 1,
            matchedCount: 1,
        };
    };

    await executarImportacaoComRetry(
        operacoes,
        executarBulkWrite
    );

    assert.equal(tentativas, 2);
    assert.equal(componentesPersistidos.size, 2);
    assert.deepEqual(
        [...componentesPersistidos].sort(),
        ["CPU", "RAM"]
    );
});

test("deve contabilizar insercoes de uma tentativa parcial", async () => {
    const operacoes = [{ id: "CPU" }, { id: "RAM" }];
    let tentativas = 0;

    const executarBulkWrite = async () => {
        tentativas++;

        if (tentativas === 1) {
            const erro = new Error("E11000 duplicate key");
            erro.code = 11000;

            // Uma insercao foi concluida antes do erro.
            erro.result = {
                upsertedCount: 1,
                matchedCount: 0,
            };

            throw erro;
        }

        return {
            upsertedCount: 1,
            matchedCount: 1,
        };
    };

    const resultado = await executarImportacaoComRetry(
        operacoes,
        executarBulkWrite
    );

    assert.equal(tentativas, 2);
    assert.equal(resultado.upsertedCount, 2);
});

test("deve normalizar nome e marca no filtro e na insercao", () => {
    const componente = {
        nome: "  AMD  Ryzen  5 7600  ",
        marca: "  AMD  ",
        categoria: "Processadores",
        preco: 1299.90,
        descricao: "Processador AMD",
    };

    const operacao = criarOperacoesImportacao([componente])[0].updateOne;

    assert.deepEqual(operacao.filter, {
        nome: "AMD Ryzen 5 7600",
        marca: "AMD",
        categoria: "Processadores",
    });

    assert.equal(
        operacao.update.$setOnInsert.nome,
        "AMD Ryzen 5 7600"
    );

    assert.equal(
        operacao.update.$setOnInsert.marca,
        "AMD"
    );
});