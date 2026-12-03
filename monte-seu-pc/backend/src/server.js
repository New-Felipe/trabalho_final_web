require("dotenv").config();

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