
-- =========================================================
-- BANCO DE DADOS - 30PRAUM
-- Modelo definitivo do quiz de artistas
-- MySQL 8.0.16 ou superior
-- =========================================================

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS quiz_artistas
DEFAULT CHARACTER SET utf8mb4;

USE quiz_artistas;

-- =========================================================
-- 1. TABELA USUARIO
-- =========================================================

CREATE TABLE usuario (
    id_usuario INT NOT NULL AUTO_INCREMENT,
    nome VARCHAR(80) NOT NULL,
    email VARCHAR(100) NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    PRIMARY KEY (id_usuario),
    UNIQUE KEY uk_usuario_email (email)
);

-- =========================================================
-- 2. TABELA ARTISTA
-- =========================================================

CREATE TABLE artista (
    id_artista INT NOT NULL AUTO_INCREMENT,
    nome VARCHAR(45) NOT NULL,
    PRIMARY KEY (id_artista),
    UNIQUE KEY uk_artista_nome (nome)
);

-- =========================================================
-- 3. TABELA PERGUNTA
-- =========================================================

CREATE TABLE pergunta (
    id_pergunta INT NOT NULL AUTO_INCREMENT,
    texto VARCHAR(100) NOT NULL,
    ordem INT NOT NULL,
    PRIMARY KEY (id_pergunta),
    UNIQUE KEY uk_pergunta_ordem (ordem)
);

-- =========================================================
-- 4. TABELA OPCAO
-- =========================================================

CREATE TABLE opcao (
    id_opcao INT NOT NULL AUTO_INCREMENT,
    id_pergunta INT NOT NULL,
    texto VARCHAR(100) NOT NULL,
    PRIMARY KEY (id_opcao),
    UNIQUE KEY uk_opcao_pergunta_texto (id_pergunta, texto),
    CONSTRAINT fk_opcao_pergunta
        FOREIGN KEY (id_pergunta)
        REFERENCES pergunta (id_pergunta)
);

-- =========================================================
-- 5. TABELA OPCAO_PONTOS
-- =========================================================

CREATE TABLE opcao_pontos (
    id_opcao INT NOT NULL,
    id_artista INT NOT NULL,
    pontos INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id_opcao, id_artista),
    CONSTRAINT ck_opcao_pontos CHECK (pontos >= 0),
    CONSTRAINT fk_opcao_pontos_opcao
        FOREIGN KEY (id_opcao)
        REFERENCES opcao (id_opcao),
    CONSTRAINT fk_opcao_pontos_artista
        FOREIGN KEY (id_artista)
        REFERENCES artista (id_artista)
);

-- =========================================================
-- 6. TABELA QUIZ_RESPOSTA
-- =========================================================

CREATE TABLE quiz_resposta (
    id_quiz_resposta INT NOT NULL AUTO_INCREMENT,
    id_usuario INT NULL,
    data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    plataforma VARCHAR(60) NOT NULL,
    canal VARCHAR(60) NOT NULL,
    faixa_etaria VARCHAR(45) NOT NULL,
    PRIMARY KEY (id_quiz_resposta),
    CONSTRAINT fk_quiz_resposta_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuario (id_usuario)
);

-- =========================================================
-- 7. TABELA QUIZ_RESPOSTA_ITEM
-- =========================================================

CREATE TABLE quiz_resposta_item (
    id_quiz_resposta INT NOT NULL,
    id_pergunta INT NOT NULL,
    id_opcao INT NOT NULL,
    PRIMARY KEY (id_quiz_resposta, id_pergunta),
    CONSTRAINT fk_item_quiz_resposta
        FOREIGN KEY (id_quiz_resposta)
        REFERENCES quiz_resposta (id_quiz_resposta),
    CONSTRAINT fk_item_pergunta
        FOREIGN KEY (id_pergunta)
        REFERENCES pergunta (id_pergunta),
    CONSTRAINT fk_item_opcao
        FOREIGN KEY (id_opcao)
        REFERENCES opcao (id_opcao)
);

-- =========================================================
-- 8. TABELA PONTUACAO
-- =========================================================

CREATE TABLE pontuacao (
    id_quiz_resposta INT NOT NULL,
    id_artista INT NOT NULL,
    pontos INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id_quiz_resposta, id_artista),
    CONSTRAINT ck_pontuacao CHECK (pontos >= 0),
    CONSTRAINT fk_pontuacao_quiz_resposta
        FOREIGN KEY (id_quiz_resposta)
        REFERENCES quiz_resposta (id_quiz_resposta),
    CONSTRAINT fk_pontuacao_artista
        FOREIGN KEY (id_artista)
        REFERENCES artista (id_artista)
);

-- =========================================================
-- 9. DADOS DOS ARTISTAS
-- =========================================================

INSERT INTO artista (id_artista, nome) VALUES
(1, 'Matuê'),
(2, 'Teto'),
(3, 'Brandão'),
(4, 'Wiu');

-- =========================================================
-- 10. DADOS DAS PERGUNTAS
-- =========================================================

INSERT INTO pergunta (id_pergunta, texto, ordem) VALUES
(1, 'Onde você costuma ouvir música?', 1),
(2, 'Qual vibe você procura em uma música?', 2),
(3, 'O que mais chama sua atenção em uma música?', 3),
(4, 'Como é a sua playlist?', 4),
(5, 'Em que momento você mais ouve música?', 5);

-- =========================================================
-- 11. DADOS DAS OPÇÕES
-- =========================================================

INSERT INTO opcao (id_opcao, id_pergunta, texto) VALUES
(1, 1, 'Em casa, sozinho com fone'),
(2, 1, 'Num rolê com os amigos'),
(3, 2, 'Profundo'),
(4, 2, 'Leve'),
(5, 2, 'Confiante'),
(6, 2, 'Misterioso'),
(7, 3, 'Flow e atitude'),
(8, 3, 'Letra'),
(9, 3, 'Batida e clima'),
(10, 4, 'Viajante, noturna'),
(11, 4, 'Emocional'),
(12, 4, 'Animada pra cantar junto'),
(13, 4, 'Pesada e cheia de ego'),
(14, 5, 'Na academia ou na rua'),
(15, 5, 'Dirigindo à noite'),
(16, 5, 'Antes de dormir'),
(17, 5, 'Com os amigos');

-- =========================================================
-- 12. PONTUAÇÃO DE CADA OPÇÃO POR ARTISTA
-- =========================================================

INSERT INTO opcao_pontos (id_opcao, id_artista, pontos) VALUES
(1, 3, 1),
(2, 4, 1),
(3, 3, 1),
(4, 4, 1),
(5, 2, 1),
(6, 1, 1),
(7, 2, 1),
(8, 3, 1),
(9, 1, 1),
(10, 1, 1),
(11, 3, 1),
(12, 4, 1),
(13, 2, 1),
(14, 2, 1),
(15, 1, 1),
(16, 3, 1),
(17, 4, 1);

select * from usuario; 
