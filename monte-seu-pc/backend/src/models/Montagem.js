const mongoose = require("mongoose");

const montagemSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: true,
      trim: true
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    componentes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Component"
      }
    ]
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Montagem", montagemSchema);
