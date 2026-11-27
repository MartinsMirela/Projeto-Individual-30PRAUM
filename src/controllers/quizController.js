
var quizModel = require("../models/quizModel");

var ARTISTAS = ["Matuê", "Teto", "Brandão", "Wiu"];

function salvar(req, res) {
  var artista = req.body.artista;
  var respostas = req.body.respostas;
  var pontos = req.body.pontos || {};

  if (
    !ARTISTAS.includes(artista) ||
    !Array.isArray(respostas) ||
    respostas.length != 8
  ) {
    return res.status(400).send("Dados inválidos");
  }

  // Verifica se todas as respostas são textos
  for (var i = 0; i < respostas.length; i++) {
    if (typeof respostas[i] !== "string" || respostas[i].trim() === "") {
      return res.status(400).send("Respostas inválidas");
    }
  }

  // Organiza a pontuação dos artistas
  function converterPontos(valor) {
    var numero = parseInt(valor);

    if (isNaN(numero) || numero < 0) {
      return 0;
    }

    return numero;
  }

  var pontosLimpos = {
    matue: converterPontos(pontos["Matuê"]),
    teto: converterPontos(pontos["Teto"]),
    brandao: converterPontos(pontos["Brandão"]),
    wiu: converterPontos(pontos["Wiu"])
  };

  // Se não estiver logado, o usuário será NULL
  var usuarioId = parseInt(req.body.usuarioId);

  if (isNaN(usuarioId) || usuarioId <= 0) {
    usuarioId = null;
  }

console.log("RESPOSTAS RECEBIDAS:", req.body.respostas);

  quizModel.salvar(artista, respostas, pontosLimpos, usuarioId)
    .then(function (resultado) {
      return res.status(201).json({
        id: resultado.insertId
      });
    })
    .catch(function (erro) {
      console.log(erro);
      return res.status(500).send("Erro ao salvar o quiz");
    });
}

function vincular(req, res) {
  var idResposta = parseInt(req.body.idResposta);
  var usuarioId = parseInt(req.body.usuarioId);

  if (
    isNaN(idResposta) ||
    idResposta <= 0 ||
    isNaN(usuarioId) ||
    usuarioId <= 0
  ) {
    return res.status(400).send("Dados inválidos");
  }

  quizModel.vincular(idResposta, usuarioId)
    .then(function (resultado) {
      if (resultado.affectedRows == 0) {
        return res.status(404).send("Quiz não encontrado ou já vinculado");
      }

      return res.status(200).send("Vinculado");
    })
    .catch(function (erro) {
      console.log(erro);
      return res.status(500).send("Erro ao vincular o quiz");
    });
}

module.exports = {
  salvar,
  vincular
};
