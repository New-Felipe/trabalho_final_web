const errorMiddleware = (error, req, res, next) => {
  console.error("Erro no processamento da requisição:", error);

  if (res.headersSent) {
    return next(error);
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Requisição inválida."
    });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({
      message: "Payload muito grande."
    });
  }

  return res.status(500).json({
    message: "Erro interno do servidor."
  });
};

module.exports = errorMiddleware;
