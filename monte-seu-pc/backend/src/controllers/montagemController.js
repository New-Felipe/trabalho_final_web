const Montagem = require("../models/Montagem");
const Component = require("../models/Component");

// Verifica se todos os componentes informados existem
const validarComponentes = async (componentes) => {
  if (!Array.isArray(componentes)) {
    return false;
  }

  const idsUnicos = [...new Set(componentes.map(String))];

  const encontrados = await Component.find({
    _id: { $in: idsUnicos }
  }).select("_id");

  return encontrados.length === idsUnicos.length;
};

// GET - Listar montagens do usuário autenticado
const getMontagens = async (req, res) => {
  try {
    const montagens = await Montagem.find({
      user: req.userId
    })
      .populate("componentes")
      .sort({ createdAt: -1 });

    return res.status(200).json(montagens);
  } catch (error) {
    console.error("Erro ao buscar montagens:", error);

    return res.status(500).json({
      message: "Erro ao buscar montagens."
    });
  }
};

// GET - Buscar uma montagem específica
const getMontagemById = async (req, res) => {
  try {
    const montagem = await Montagem.findOne({
      _id: req.params.id,
      user: req.userId
    }).populate("componentes");

    if (!montagem) {
      return res.status(404).json({
        message: "Montagem não encontrada."
      });
    }

    return res.status(200).json(montagem);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "ID da montagem inválido."
      });
    }

    console.error("Erro ao buscar montagem:", error);

    return res.status(500).json({
      message: "Erro ao buscar montagem."
    });
  }
};

// POST - Criar uma montagem
const createMontagem = async (req, res) => {
  try {
    const { nome, componentes = [] } = req.body;

    if (req.body.user !== undefined) {
      return res.status(400).json({
        message: "O proprietário é definido automaticamente."
      });
    }

    const componentesValidos = await validarComponentes(componentes);

    if (!componentesValidos) {
      return res.status(400).json({
        message: "Um ou mais componentes informados não existem."
      });
    }

    const montagem = await Montagem.create({
      nome,
      componentes,
      user: req.userId
    });

    return res.status(201).json({
      message: "Montagem criada com sucesso.",
      montagem
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Dados da montagem inválidos."
      });
    }

    console.error("Erro ao criar montagem:", error);

    return res.status(500).json({
      message: "Erro ao criar montagem."
    });
  }
};

// PUT - Atualizar uma montagem
const updateMontagem = async (req, res) => {
  try {
    if (req.body.user !== undefined) {
      return res.status(400).json({
        message: "Não é permitido alterar o proprietário."
      });
    }

    if (
      req.body.nome === undefined &&
      req.body.componentes === undefined
    ) {
      return res.status(400).json({
        message: "Informe ao menos o nome ou os componentes para atualizar."
      });
    }

    const montagem = await Montagem.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!montagem) {
      return res.status(404).json({
        message: "Montagem não encontrada."
      });
    }

    const { nome, componentes } = req.body;

    if (nome !== undefined) {
      montagem.nome = nome;
    }

    if (componentes !== undefined) {
      const componentesValidos = await validarComponentes(componentes);

      if (!componentesValidos) {
        return res.status(400).json({
          message: "Um ou mais componentes informados não existem."
        });
      }

      montagem.componentes = componentes;
    }

    await montagem.save();
    await montagem.populate("componentes");

    return res.status(200).json({
      message: "Montagem atualizada com sucesso.",
      montagem
    });
  } catch (error) {
    if (
      error.name === "CastError" ||
      error.name === "ValidationError"
    ) {
      return res.status(400).json({
        message: "ID ou dados da montagem inválidos."
      });
    }

    console.error("Erro ao atualizar montagem:", error);

    return res.status(500).json({
      message: "Erro ao atualizar montagem."
    });
  }
};

// DELETE - Excluir uma montagem
const deleteMontagem = async (req, res) => {
  try {
    const montagem = await Montagem.findOneAndDelete({
      _id: req.params.id,
      user: req.userId
    });

    if (!montagem) {
      return res.status(404).json({
        message: "Montagem não encontrada."
      });
    }

    return res.status(200).json({
      message: "Montagem excluída com sucesso."
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "ID da montagem inválido."
      });
    }

    console.error("Erro ao excluir montagem:", error);

    return res.status(500).json({
      message: "Erro ao excluir montagem."
    });
  }
};

module.exports = {
  getMontagens,
  getMontagemById,
  createMontagem,
  updateMontagem,
  deleteMontagem
};
