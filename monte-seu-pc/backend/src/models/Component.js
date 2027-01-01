const mongoose = require('mongoose');


function normalizarEspacos(valor) {
  return typeof valor === 'string'
    ? valor.trim().replace(/\s+/g, ' ')
    : valor;
}

const componentSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: true,
      trim: true,
      set: normalizarEspacos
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
      trim: true,
      set: normalizarEspacos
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

componentSchema.index(
  { nome: 1, marca: 1, categoria: 1 },
  {
    unique: true,
    name: 'uniq_component_nome_marca_categoria',
    collation: { locale: 'pt', strength: 2 }
  }
);

module.exports = mongoose.model('Component', componentSchema);