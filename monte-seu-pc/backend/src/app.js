const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoSanitize = require("@exortek/express-mongo-sanitize");

const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const componentRoutes = require("./routes/componentRoutes");
const montagemRoutes = require("./routes/montagemRoutes");
const errorMiddleware = require("./middlewares/errorMiddleware");

const app = express();

const allowedOrigin =
  process.env.CLIENT_URL || "http://localhost:5173";

// Segurança HTTP
app.use(helmet());

// CORS
app.use(
  cors({
    origin: allowedOrigin,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

// JSON
app.use(
  express.json({
    limit: "10kb"
  })
);

// Sanitização MongoDB
app.use(mongoSanitize());

// Rotas
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/components", componentRoutes);
app.use("/api/montagens", montagemRoutes);

// Rota de teste
app.get("/api/health", (req, res) => {
  res.json({
    message: "API funcionando."
  });
});

// Erro de rota
app.use((req, res) => {
  res.status(404).json({
    message: "Rota não encontrada."
  });
});

// Tratamento global de erros
app.use(errorMiddleware);

module.exports = app;
