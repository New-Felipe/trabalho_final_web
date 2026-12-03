const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");

const {
  getMontagens,
  getMontagemById,
  createMontagem,
  updateMontagem,
  deleteMontagem
} = require("../controllers/montagemController");

const {
  validate,
  montagemIdValidation,
  createMontagemValidation,
  updateMontagemValidation
} = require("../middlewares/validation");

const router = express.Router();

// Todas as rotas exigem autenticação
router.use(authMiddleware);

// GET - Listar montagens do usuário
router.get("/", getMontagens);

// POST - Criar montagem
router.post(
  "/",
  createMontagemValidation,
  validate,
  createMontagem
);

// GET - Buscar montagem por ID
router.get(
  "/:id",
  montagemIdValidation,
  validate,
  getMontagemById
);

// PUT - Atualizar montagem
router.put(
  "/:id",
  montagemIdValidation,
  updateMontagemValidation,
  validate,
  updateMontagem
);

// DELETE - Excluir montagem
router.delete(
  "/:id",
  montagemIdValidation,
  validate,
  deleteMontagem
);

module.exports = router;
