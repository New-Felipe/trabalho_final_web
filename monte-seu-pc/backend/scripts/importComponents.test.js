const test = require("node:test");
const assert = require("node:assert/strict");

const {
    criarOperacoesImportacao,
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