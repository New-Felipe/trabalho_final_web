const fs = require("node:fs/promises");
const path = require("node:path");

const Component = require("../src/models/Component");
const mongoose = require("mongoose");
const connectDatabase = require("../src/config/database");

function normalizarEspacos(valor) {
  return typeof valor === "string"
    ? valor.trim().replace(/\s+/g, " ")
    : valor;
}

const catalogoPath = path.resolve(
  __dirname,
  "../../frontend/src/data/componentes.json"
);

function criarOperacoesImportacao(componentes) {
  return componentes.map((item) => {
    const especificacoes = item.especificacoes ?? {};
    const nomeNormalizado = normalizarEspacos(item.nome);
    const marcaNormalizada = normalizarEspacos(item.marca);

    const atualizacoesEspecificacoes = Object.fromEntries(
      Object.entries(especificacoes).map(([campo, valor]) => [
        `especificacoes.${campo}`,
        valor,
      ])
    );

    return {
      updateOne: {
        filter: {
          nome: nomeNormalizado,
          marca: marcaNormalizada,
          categoria: item.categoria,
        },
        update: {
          $setOnInsert: {
            nome: nomeNormalizado,
            categoria: item.categoria,
            marca: marcaNormalizada,
            preco: item.preco,
            descricao: item.descricao,
          },
          ...(Object.keys(atualizacoesEspecificacoes).length > 0 && {
            $set: atualizacoesEspecificacoes,
          }),
        },
        upsert: true,
        collation: { locale: 'pt', strength: 2 },
      },
    };
  });
}

async function executarImportacaoComRetry(
  operacoes,
  executarBulkWrite = (ops) => Component.bulkWrite(ops)
) {
  const limiteTentativas = 3;
  let inseridosParciais = 0;

  for (let tentativa = 1; tentativa <= limiteTentativas; tentativa++) {
    try {
      const resultado = await executarBulkWrite(operacoes);

      const totalInseridos = inseridosParciais + resultado.upsertedCount;

      return {
        ...resultado,
        upsertedCount: totalInseridos,
        matchedCount: operacoes.length - totalInseridos,
      };
    } catch (error) {
      const erros = error.writeErrors;

      const erroUnicidade =
        Array.isArray(erros) && erros.length > 0
          ? erros.every((item) => (item.code ?? item.err?.code) === 11000)
          : error.code === 11000;

      if (!erroUnicidade || tentativa === limiteTentativas) {
        throw error;
      }

      inseridosParciais += error.result?.upsertedCount ?? 0;

      console.warn(
        `Conflito de unicidade (E11000). Repetindo importação: tentativa ${tentativa + 1}/${limiteTentativas}.`
      );
    }
  }
}

async function main() {
  require("dotenv").config();

  try {
    const conteudo = await fs.readFile(catalogoPath, "utf8");
    const componentes = JSON.parse(conteudo);

    if (!Array.isArray(componentes)) {
      throw new Error("O catálogo deve conter uma lista de componentes.");
    }

    for (const item of componentes) {
        const componente = new Component({
            nome: item.nome,
            categoria: item.categoria,
            marca: item.marca,
            preco: item.preco,
            descricao: item.descricao,
            especificacoes: item.especificacoes,
        });

        await componente.validate();
    }

    console.log(`Catálogo validado: ${componentes.length} componentes.`);

    await connectDatabase();

    const totalExistente = await Component.countDocuments();

    console.log("MongoDB conectado com sucesso!");
    console.log(`Componentes já cadastrados: ${totalExistente}.`);

    const operacoes = criarOperacoesImportacao(componentes);

    const resultado = await executarImportacaoComRetry(operacoes);

    console.log(`Componentes importados: ${resultado.upsertedCount}.`);
    console.log(`Componentes existentes preservados: ${resultado.matchedCount}.`);

  } catch (error) {
    console.error("Erro ao carregar o catálogo:", error.message);
    process.exitCode = 1;
  }

    finally {
        await mongoose.disconnect();
    }
}

if (require.main === module) {
  main();
}

module.exports = {
  criarOperacoesImportacao,
  executarImportacaoComRetry,
};
