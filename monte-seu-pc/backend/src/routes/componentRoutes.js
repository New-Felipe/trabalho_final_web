const express = require("express");

const {
  getComponents
} = require("../controllers/componentController");

const {
  compatibilidadeController
} = require("../controllers/compatibilidadeController");

const compatibilidadeValidation = require(
  "../middlewares/compatibilidadeValidation"
);

const router = express.Router();

router.get("/", getComponents);

router.post(
  "/compatibilidade",
  compatibilidadeValidation,
  compatibilidadeController
);

module.exports = router;
