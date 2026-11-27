
var database = require("../database/config");

// Conta respostas de plataforma, faixa etária ou pergunta do quiz
function contar(coluna) {
  var instrucao = "";

  if (coluna == "plataforma" || coluna == "faixa_etaria") {
    instrucao = `
      SELECT r.${coluna} AS nome, COUNT(*) AS total
      FROM quiz_resposta r
      WHERE r.${coluna} IS NOT NULL
      GROUP BY r.${coluna};
    `;
  } else if (
    coluna == "p1" ||
    coluna == "p2" ||
    coluna == "p3" ||
    coluna == "p4" ||
    coluna == "p5"
  ) {
    var idPergunta = Number(coluna.substring(1));

    instrucao = `
      SELECT o.texto AS nome, COUNT(*) AS total
      FROM quiz_resposta_item qi
      JOIN opcao o ON o.id_opcao = qi.id_opcao
      WHERE qi.id_pergunta = ${idPergunta}
      GROUP BY o.texto;
    `;
  } else {
    return Promise.reject(new Error("Coluna inválida"));
  }

  return database.executar(instrucao);
}

// Conta os resultados de cada artista
function contarArtistas() {
  var instrucao = `
    SELECT a.nome AS nome, COUNT(*) AS total
    FROM pontuacao p
    JOIN artista a ON a.id_artista = p.id_artista
    WHERE p.pontos = (
      SELECT MAX(p2.pontos)
      FROM pontuacao p2
      WHERE p2.id_quiz_resposta = p.id_quiz_resposta
    )
    GROUP BY a.id_artista, a.nome;
  `;

  return database.executar(instrucao);
}

// Conta quizzes realizados nos últimos 7 dias
function porDia() {
  var instrucao = `
    SELECT
      DATE_FORMAT(data_hora, '%d/%m') AS nome,
      COUNT(*) AS total
    FROM quiz_resposta
    WHERE data_hora >= DATE_SUB(NOW(), INTERVAL 7 DAY)
    GROUP BY DATE(data_hora), DATE_FORMAT(data_hora, '%d/%m')
    ORDER BY DATE(data_hora);
  `;

  return database.executar(instrucao);
}

// Busca uma resposta de cada pergunta para um quiz
function buscarResposta(idQuiz, idPergunta) {
  return `
    (SELECT o.texto
     FROM quiz_resposta_item qi
     JOIN opcao o ON o.id_opcao = qi.id_opcao
     WHERE qi.id_quiz_resposta = ${idQuiz}
       AND qi.id_pergunta = ${idPergunta}
     LIMIT 1)
  `;
}

// Busca o quiz mais recente de um usuário
function ultimaDoUsuario(usuarioId) {
  var instrucao = `
    SELECT
      r.id_quiz_resposta,
      r.plataforma,
      r.canal,
      r.faixa_etaria,

      ${buscarResposta("r.id_quiz_resposta", 1)} AS p1,
      ${buscarResposta("r.id_quiz_resposta", 2)} AS p2,
      ${buscarResposta("r.id_quiz_resposta", 3)} AS p3,
      ${buscarResposta("r.id_quiz_resposta", 4)} AS p4,
      ${buscarResposta("r.id_quiz_resposta", 5)} AS p5,

      (SELECT a.nome
       FROM pontuacao p
       JOIN artista a ON a.id_artista = p.id_artista
       WHERE p.id_quiz_resposta = r.id_quiz_resposta
       ORDER BY p.pontos DESC, a.id_artista
       LIMIT 1) AS artista_resultado,

      COALESCE((SELECT p.pontos
        FROM pontuacao p
        JOIN artista a ON a.id_artista = p.id_artista
        WHERE p.id_quiz_resposta = r.id_quiz_resposta
          AND a.nome = 'Matuê'), 0) AS pontos_matue,

      COALESCE((SELECT p.pontos
        FROM pontuacao p
        JOIN artista a ON a.id_artista = p.id_artista
        WHERE p.id_quiz_resposta = r.id_quiz_resposta
          AND a.nome = 'Teto'), 0) AS pontos_teto,

      COALESCE((SELECT p.pontos
        FROM pontuacao p
        JOIN artista a ON a.id_artista = p.id_artista
        WHERE p.id_quiz_resposta = r.id_quiz_resposta
          AND a.nome = 'Brandão'), 0) AS pontos_brandao,

      COALESCE((SELECT p.pontos
        FROM pontuacao p
        JOIN artista a ON a.id_artista = p.id_artista
        WHERE p.id_quiz_resposta = r.id_quiz_resposta
          AND a.nome = 'Wiu'), 0) AS pontos_wiu

    FROM quiz_resposta r
    WHERE r.id_usuario = ${usuarioId}
    ORDER BY r.id_quiz_resposta DESC
    LIMIT 1;
  `;

  return database.executar(instrucao);
}

// Busca as respostas de todos os quizzes para comparar com o público
function todasRespostas() {
  var instrucao = `
    SELECT
      r.id_quiz_resposta,
      r.plataforma,
      r.canal,
      r.faixa_etaria,

      ${buscarResposta("r.id_quiz_resposta", 1)} AS p1,
      ${buscarResposta("r.id_quiz_resposta", 2)} AS p2,
      ${buscarResposta("r.id_quiz_resposta", 3)} AS p3,
      ${buscarResposta("r.id_quiz_resposta", 4)} AS p4,
      ${buscarResposta("r.id_quiz_resposta", 5)} AS p5,

      (SELECT a.nome
       FROM pontuacao p
       JOIN artista a ON a.id_artista = p.id_artista
       WHERE p.id_quiz_resposta = r.id_quiz_resposta
       ORDER BY p.pontos DESC, a.id_artista
       LIMIT 1) AS artista_resultado

    FROM quiz_resposta r;
  `;

  return database.executar(instrucao);
}

module.exports = {
  contar: contar,
  contarArtistas: contarArtistas,
  porDia: porDia,
  ultimaDoUsuario: ultimaDoUsuario,
  todasRespostas: todasRespostas
};
