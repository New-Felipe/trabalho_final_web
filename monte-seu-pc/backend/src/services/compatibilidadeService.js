const STATUS = Object.freeze({
  COMPATIVEL: "COMPATIVEL",
  INCOMPATIVEL: "INCOMPATIVEL",
  NAO_VERIFICADO: "NAO_VERIFICADO"
});

const TIPOS_MEMORIA_VALIDOS = ["DDR4", "DDR5"];

const obterEspecificacoes = (componente) =>
  componente?.especificacoes ?? {};

const normalizarSoquete = (soquete) =>
  typeof soquete === "string" ? soquete.trim().toUpperCase() : "";

const normalizarTipoMemoria = (tipo) =>
  typeof tipo === "string" ? tipo.trim().toUpperCase() : "";

const criarResultado = (
  regra,
  status,
  motivo,
  especificacoesAusentes = []
) => ({
  regra,
  status,
  motivo,
  especificacoesAusentes
});

const verificarSoquete = (processador, placaMae) => {
  const soqueteProcessador = normalizarSoquete(
    obterEspecificacoes(processador).soquete
  );

  const soquetePlacaMae = normalizarSoquete(
    obterEspecificacoes(placaMae).soquete
  );

  const ausentes = [];

  if (!soqueteProcessador) {
    ausentes.push("processador.especificacoes.soquete");
  }

  if (!soquetePlacaMae) {
    ausentes.push("placaMae.especificacoes.soquete");
  }

  if (ausentes.length > 0) {
    return criarResultado(
      "PROCESSADOR_PLACA_MAE",
      STATUS.NAO_VERIFICADO,
      "Não foi possível comparar os soquetes porque faltam especificações técnicas.",
      ausentes
    );
  }

  if (soqueteProcessador !== soquetePlacaMae) {
    return criarResultado(
      "PROCESSADOR_PLACA_MAE",
      STATUS.INCOMPATIVEL,
      `Soquetes incompatíveis: processador ${soqueteProcessador} e placa-mãe ${soquetePlacaMae}.`
    );
  }

  return criarResultado(
    "PROCESSADOR_PLACA_MAE",
    STATUS.COMPATIVEL,
    `Soquete ${soqueteProcessador} compatível entre processador e placa-mãe.`
  );
};

const verificarMemoriaPlacaMae = (placaMae, memoriaRAM) => {
  const tiposSuportados = obterEspecificacoes(placaMae).tiposMemoria;
  const tipoMemoria = normalizarTipoMemoria(
    obterEspecificacoes(memoriaRAM).tipoMemoria
  );

  const ausentes = [];

  if (
    !Array.isArray(tiposSuportados) ||
    tiposSuportados.length === 0
  ) {
    ausentes.push("placaMae.especificacoes.tiposMemoria");
  }

  if (!tipoMemoria) {
    ausentes.push("memoriaRAM.especificacoes.tipoMemoria");
  }

  if (ausentes.length > 0) {
    return criarResultado(
      "MEMORIA_PLACA_MAE",
      STATUS.NAO_VERIFICADO,
      "Não foi possível verificar o padrão de memória por falta de especificações técnicas.",
      ausentes
    );
  }

  const tiposValidos = tiposSuportados
    .map(normalizarTipoMemoria)
    .filter((tipo) => TIPOS_MEMORIA_VALIDOS.includes(tipo));

  if (
    tiposValidos.length === 0 ||
    !TIPOS_MEMORIA_VALIDOS.includes(tipoMemoria)
  ) {
    return criarResultado(
      "MEMORIA_PLACA_MAE",
      STATUS.NAO_VERIFICADO,
      "As especificações de memória informadas não permitem uma comparação confiável."
    );
  }

  if (!tiposValidos.includes(tipoMemoria)) {
    return criarResultado(
      "MEMORIA_PLACA_MAE",
      STATUS.INCOMPATIVEL,
      `A memória ${tipoMemoria} não é suportada pela placa-mãe. Padrões suportados: ${tiposValidos.join(", ")}.`
    );
  }

  return criarResultado(
    "MEMORIA_PLACA_MAE",
    STATUS.COMPATIVEL,
    `A placa-mãe suporta o padrão ${tipoMemoria} da memória RAM.`
  );
};

const verificarMemoriaProcessador = (processador, memoriaRAM) => {
  const tiposSuportados = obterEspecificacoes(processador).tiposMemoria;
  const tipoMemoria = normalizarTipoMemoria(
    obterEspecificacoes(memoriaRAM).tipoMemoria
  );

  const ausentes = [];

  if (
    !Array.isArray(tiposSuportados) ||
    tiposSuportados.length === 0
  ) {
    ausentes.push("processador.especificacoes.tiposMemoria");
  }

  if (!tipoMemoria) {
    ausentes.push("memoriaRAM.especificacoes.tipoMemoria");
  }

  if (ausentes.length > 0) {
    return criarResultado(
      "PROCESSADOR_MEMORIA",
      STATUS.NAO_VERIFICADO,
      "Não foi possível verificar o padrão de memória por falta de especificações técnicas.",
      ausentes
    );
  }

  const tiposValidos = tiposSuportados
    .map(normalizarTipoMemoria)
    .filter((tipo) => TIPOS_MEMORIA_VALIDOS.includes(tipo));

  if (
    tiposValidos.length === 0 ||
    !TIPOS_MEMORIA_VALIDOS.includes(tipoMemoria)
  ) {
    return criarResultado(
      "PROCESSADOR_MEMORIA",
      STATUS.NAO_VERIFICADO,
      "As especificações de memória informadas não permitem uma comparação confiável."
    );
  }

  if (!tiposValidos.includes(tipoMemoria)) {
    return criarResultado(
      "PROCESSADOR_MEMORIA",
      STATUS.INCOMPATIVEL,
      `O processador não declara suporte ao padrão ${tipoMemoria}. Padrões suportados: ${tiposValidos.join(", ")}.`
    );
  }

  return criarResultado(
    "PROCESSADOR_MEMORIA",
    STATUS.COMPATIVEL,
    `O processador declara suporte ao padrão ${tipoMemoria}.`
  );
};

const avaliarCompatibilidade = ({
  processador,
  placaMae,
  memoriaRAM
} = {}) => {
  const regras = [
    verificarSoquete(processador, placaMae),
    verificarMemoriaPlacaMae(placaMae, memoriaRAM),
    verificarMemoriaProcessador(processador, memoriaRAM)
  ];

  let status = STATUS.COMPATIVEL;

  if (regras.some((regra) => regra.status === STATUS.INCOMPATIVEL)) {
    status = STATUS.INCOMPATIVEL;
  } else if (
    regras.some((regra) => regra.status === STATUS.NAO_VERIFICADO)
  ) {
    status = STATUS.NAO_VERIFICADO;
  }

  return {
    status,
    regras
  };
};

module.exports = {
  STATUS,
  avaliarCompatibilidade
};
