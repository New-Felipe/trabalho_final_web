const Component = require("../models/Component");
const {
  avaliarCompatibilidade
} = require("../services/compatibilidadeService");

const compatibilidadeController = async (req, res) => {
  try {
    const {
      processadorId,
      placaMaeId,
      memoriaRAMId
    } = req.body;

    const [processador, placaMae, memoriaRAM] = await Promise.all([
      Component.findById(processadorId),
      Component.findById(placaMaeId),
      Component.findById(memoriaRAMId)
    ]);

    if (!processador || !placaMae || !memoriaRAM) {
      return res.status(404).json({
        message: "Um ou mais componentes não foram encontrados."
      });
    }

    const categoriasEsperadas = [
      [processador, "Processadores", "processadorId"],
      [placaMae, "Placas-mãe", "placaMaeId"],
      [memoriaRAM, "Memória RAM", "memoriaRAMId"]
    ];

    const componenteInvalido = categoriasEsperadas.find(
      ([componente, categoria]) => componente.categoria !== categoria
    );

    if (componenteInvalido) {
      return res.status(400).json({
        message: "Um ou mais componentes pertencem a categorias incorretas."
      });
    }

    const resultado = avaliarCompatibilidade({
      processador,
      placaMae,
      memoriaRAM
    });

    return res.status(200).json(resultado);
  } catch (error) {
    console.error("Erro ao avaliar compatibilidade:", error);

    return res.status(500).json({
      message: "Erro ao avaliar compatibilidade."
    });
  }
};

module.exports = {
  compatibilidadeController
};
