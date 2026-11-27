
var database = require("../database/config");

// Escapa textos para não quebrar o SQL
function escapar(texto) {
  return String(texto)
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "''");
}

function salvar(artista, respostas, pontos, usuarioId) {
  var uid = usuarioId === null ? "NULL" : usuarioId;

  // 1. Salva os dados gerais do quiz
  var inserirResposta = `
    INSERT INTO quiz_resposta
    (id_usuario, plataforma, canal, faixa_etaria)
    VALUES (
      ${uid},
      '${escapar(respostas[5])}',
      '${escapar(respostas[6])}',
      '${escapar(respostas[7])}'
    );
  `;

  return database.executar(inserirResposta).then(function (resultado) {
    var idResposta = resultado.insertId;

    // 2. Salva as cinco respostas
    var promessas = [];

    for (var i = 0; i < 5; i++) {
      var idPergunta = i + 1;
      var textoResposta = escapar(respostas[i]);

      var inserirItem = `
        INSERT INTO quiz_resposta_item
        (id_quiz_resposta, id_pergunta, id_opcao)
        SELECT
          ${idResposta},
          ${idPergunta},
          id_opcao
        FROM opcao
        WHERE id_pergunta = ${idPergunta}
          AND texto = '${textoResposta}'
        LIMIT 1;
      `;

      promessas.push(
        database.executar(inserirItem).then(function (resultadoItem) {
          if (resultadoItem.affectedRows == 0) {
            throw new Error("Opção de resposta não encontrada");
          }

          return resultadoItem;
        })
      );
    }

    return Promise.all(promessas).then(function () {
      // 3. Salva a pontuação dos quatro artistas
      var inserirPontos = `
        INSERT INTO pontuacao
        (id_quiz_resposta, id_artista, pontos)
        VALUES
          (${idResposta}, 1, ${pontos.matue}),
          (${idResposta}, 2, ${pontos.teto}),
          (${idResposta}, 3, ${pontos.brandao}),
          (${idResposta}, 4, ${pontos.wiu});
      `;

      return database.executar(inserirPontos).then(function () {
        return {
          insertId: idResposta
        };
      });
    });
  });
}

function vincular(idResposta, usuarioId) {
  var instrucao = `
    UPDATE quiz_resposta
    SET id_usuario = ${usuarioId}
    WHERE id_quiz_resposta = ${idResposta}
      AND id_usuario IS NULL;
  `;

  return database.executar(instrucao);
}

module.exports = {
  salvar,
  vincular
};
