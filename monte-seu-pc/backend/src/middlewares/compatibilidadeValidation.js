const { body } = require("express-validator");
const { validate } = require("./validation");

const compatibilidadeValidation = [
  body("processadorId")
    .isMongoId()
    .withMessage("ID do processador inválido."),

  body("placaMaeId")
    .isMongoId()
    .withMessage("ID da placa-mãe inválido."),

  body("memoriaRAMId")
    .isMongoId()
    .withMessage("ID da memória RAM inválido."),

  validate
];

module.exports = compatibilidadeValidation;
