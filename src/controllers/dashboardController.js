
var dashboardModel = require("../models/dashboardModel");

// As perguntas do quiz: 5 de personalidade e 3 dados do público
var COLUNAS_QUIZ = [
  "p1",
  "p2",
  "p3",
  "p4",
  "p5",
  "plataforma",
  "canal",
  "faixa_etaria"
];

// Transforma [{ nome: "Teto", total: 5 }] em { "Teto": 5 }
function virarObjeto(linhas) {
  var obj = {};

  for (var i = 0; i < linhas.length; i++) {
    obj[linhas[i].nome] = linhas[i].total;
  }

  return obj;
}

// Resumo geral da dashboard
function resumo(req, res) {
  Promise.all([
    dashboardModel.contarArtistas(),
    dashboardModel.contar("plataforma"),
    dashboardModel.contar("p5"),
    dashboardModel.contar("faixa_etaria"),
    dashboardModel.contar("p3")
  ])
    .then(function (r) {
      res.json({
        artistas: virarObjeto(r[0]),
        plataformas: virarObjeto(r[1]),
        momento: virarObjeto(r[2]),
        faixaEtaria: virarObjeto(r[3]),
        importa: virarObjeto(r[4])
      });
    })
    .catch(function (erro) {
      console.log(erro);

      res.status(500).json({
        mensagem: "Erro ao carregar o resumo da dashboard"
      });
    });
}

// Resultado individual comparado com o público
function individual(req, res) {
  var usuarioId = parseInt(req.params.usuarioId);

  if (isNaN(usuarioId) || usuarioId <= 0) {
    res.status(400).send("Id inválido");
    return;
  }

  Promise.all([
    dashboardModel.ultimaDoUsuario(usuarioId),
    dashboardModel.todasRespostas()
  ])
    .then(function (r) {
      var minhas = r[0];
      var todas = r[1];

      if (minhas.length == 0) {
        res.status(404).send("Essa pessoa ainda não fez o quiz");
        return;
      }

      var eu = minhas[0];

      // Pontuação de cada artista
      var pontos = {
        "Matuê": eu.pontos_matue,
        "Teto": eu.pontos_teto,
        "Brandão": eu.pontos_brandao,
        "Wiu": eu.pontos_wiu
      };

      // Soma os pontos de todos os artistas
      var somaPontos = 0;

      for (var nome in pontos) {
        somaPontos += Number(pontos[nome]) || 0;
      }

      // Calcula a porcentagem de afinidade com cada artista
      var afinidade = {};

      for (var nome in pontos) {
        afinidade[nome] = somaPontos > 0
          ? Math.round((pontos[nome] / somaPontos) * 100)
          : 0;
      }

      // Calcula a porcentagem do público que respondeu igual
      function pctIgual(coluna) {
        if (todas.length == 0 || eu[coluna] == null) {
          return 0;
        }

        var iguais = todas.filter(function (t) {
          return t[coluna] === eu[coluna];
        }).length;

        return Math.round((iguais / todas.length) * 100);
      }

      // Conta em quantas perguntas a resposta da pessoa
      // está entre as respostas mais comuns do público
      var coincidencias = 0;

      COLUNAS_QUIZ.forEach(function (coluna) {
        // Se a resposta não existe, não conta
        if (eu[coluna] == null) {
          return;
        }

        var contagem = {};

        todas.forEach(function (t) {
          if (t[coluna] != null) {
            contagem[t[coluna]] =
              (contagem[t[coluna]] || 0) + 1;
          }
        });

        var valores = Object.values(contagem);

        // Se não houver respostas para essa pergunta
        if (valores.length == 0) {
          return;
        }

        var maior = Math.max.apply(null, valores);

        // Considera coincidência se a resposta da pessoa
        // estiver entre as respostas mais comuns
        if (contagem[eu[coluna]] === maior) {
          coincidencias++;
        }
      });

      // Conta quantas pessoas tiveram o mesmo artista
      // como resultado do quiz
      var mesmoPerfil = todas.filter(function (t) {
        return t.artista_resultado === eu.artista_resultado;
      }).length;

      // Envia os dados para o frontend
      res.json({
        artista: eu.artista_resultado,

        afinidade: afinidade,

        respostas: {
          importa: eu.p3,
          momento: eu.p5,
          plataforma: eu.plataforma
        },

        publicoIgual: {
          importa: pctIgual("p3"),
          momento: pctIgual("p5"),
          plataforma: pctIgual("plataforma")
        },

        mesmoPerfil: mesmoPerfil,

        coincidencias: coincidencias,

        totalPerguntas: COLUNAS_QUIZ.length
      });
    })
    .catch(function (erro) {
      console.log(erro);

      res.status(500).json({
        mensagem: "Erro ao carregar o resultado individual"
      });
    });
}

module.exports = {
  resumo: resumo,
  individual: individual
};
