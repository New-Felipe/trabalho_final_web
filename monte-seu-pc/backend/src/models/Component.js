const mongoose = require('mongoose');

const componentSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: true,
      trim: true
    },

    categoria: {
      type: String,
      required: true,
      enum: [
        "Processadores",
        "Placas de Vídeo",
        "Placas-mãe",
        "Memória RAM",
        "Armazenamento",
        "Fontes de Alimentação"
      ]
    },

    marca: {
      type: String,
      required: true,
      trim: true
    },

    preco: {
      type: Number,
      required: true,
      min: 0
    },

    descricao: {
      type: String,
      required: true,
      trim: true
    },

    especificacoes: {
      type: new mongoose.Schema(
        {
          soquete: {
            type: String,
            trim: true,
            validate: {
              validator: (valor) => valor == null || valor.length > 0,
              message: 'O soquete não pode estar vazio.'
            }
          },

          tiposMemoria: {
            type: [
              {
                type: String,
                trim: true,
                enum: ['DDR4', 'DDR5']
              }
            ],
            default: undefined
          },

          tipoMemoria: {
            type: String,
            trim: true,
            enum: ['DDR4', 'DDR5']
          },

          capacidadeGB: {
            type: Number,
            min: 1,
            validate: {
              validator: (valor) => valor == null || Number.isInteger(valor),
              message: 'A capacidade da memória RAM deve ser um número inteiro.'
            }
          }
        },
        { _id: false }
      ),
      default: undefined
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Component', componentSchema);