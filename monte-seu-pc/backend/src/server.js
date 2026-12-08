require("dotenv").config();

if (
  process.env.NODE_ENV === "production" &&
  (
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET.trim().length < 32 ||
    process.env.JWT_SECRET === "chave_secreta_para_o_jwt"
  )
) {
  console.error("JWT_SECRET deve ser configurada com uma chave segura em produção.");
  process.exit(1);
}

const connectDatabase = require("./config/database");
const app = require("./app");

const PORT = process.env.PORT || 5000;

// Conexão MongoDB
connectDatabase()
  .then(() => {
    console.log("MongoDB conectado com sucesso!");

    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Erro ao conectar ao MongoDB:", error.message);
    process.exit(1);
  });